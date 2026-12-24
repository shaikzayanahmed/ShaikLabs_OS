import React, { useEffect, useRef } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { interpretHandLandmarks } from '../engine/gestureInterpreter';
import type {
  GestureMode,
  HandGestureState,
  NormalizedLandmark,
} from '../types/universal';

export interface ARCameraLayerProps {
  cameraEnabled: boolean;
  onGestureUpdate: (gesture: HandGestureState) => void;
  onCameraStatus: (status: 'initializing' | 'active' | 'denied' | 'off') => void;
}

const WASM_ROOT =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],// Ring
  [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [5, 9], [9, 13], [13, 17],            // Palm bridge
];

const FINGERTIP_INDICES = new Set<number>([4, 8, 12, 16, 20]);

const IDLE_GESTURE: HandGestureState = {
  mode: 'IDLE',
  handsDetected: 0,
  pointerNDC: null,
  splitTarget: null,
  orbitDelta: null,
  confidence: 0,
};

function drawStarkHandOverlay(
  ctx: CanvasRenderingContext2D,
  hands: NormalizedLandmark[][],
  mode: GestureMode,
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);
  if (hands.length === 0) return;

  const isAmberActive = mode === 'PINCH' || mode === 'SPLIT_BOMB';
  const boneColor = isAmberActive
    ? 'rgba(245, 158, 11, 0.85)'
    : 'rgba(34, 211, 238, 0.82)';
  const boneGlow = isAmberActive ? '#f59e0b' : '#22d3ee';

  ctx.save();

  for (const landmarks of hands) {
    // Draw bone connections
    ctx.strokeStyle = boneColor;
    ctx.lineWidth = 2;
    ctx.shadowColor = boneGlow;
    ctx.shadowBlur = 12;
    ctx.beginPath();

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const a = landmarks[startIdx];
      const b = landmarks[endIdx];
      if (!a || !b) continue;
      ctx.moveTo((1 - a.x) * width, a.y * height);
      ctx.lineTo((1 - b.x) * width, b.y * height);
    }
    ctx.stroke();

    // Draw joints and Stark-style fingertip reticles
    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i];
      const cx = (1 - lm.x) * width;
      const cy = lm.y * height;
      const isTip = FINGERTIP_INDICES.has(i);
      const isWrist = i === 0;

      ctx.beginPath();
      ctx.arc(cx, cy, isTip ? 4.5 : isWrist ? 5 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = isTip || isWrist ? '#fbbf24' : '#67e8f9';
      ctx.shadowColor = isTip || isWrist ? '#f59e0b' : '#06b6d4';
      ctx.shadowBlur = isTip ? 14 : 8;
      ctx.fill();

      if (i === 4 || i === 8) {
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.strokeStyle =
          mode === 'PINCH'
            ? 'rgba(251, 191, 36, 0.9)'
            : 'rgba(34, 211, 238, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    }

    // Draw arc-link between thumb and index tip during pinch
    if (mode === 'PINCH' && landmarks[4] && landmarks[8]) {
      const thumb = landmarks[4];
      const index = landmarks[8];
      ctx.beginPath();
      ctx.moveTo((1 - thumb.x) * width, thumb.y * height);
      ctx.lineTo((1 - index.x) * width, index.y * height);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 16;
      ctx.stroke();
    }
  }

  // Draw two-hand tether in SPLIT_BOMB mode
  if (mode === 'SPLIT_BOMB' && hands.length >= 2) {
    const p1 = hands[0][9];
    const p2 = hands[1][9];
    if (p1 && p2) {
      ctx.beginPath();
      ctx.setLineDash([6, 6]);
      ctx.moveTo((1 - p1.x) * width, p1.y * height);
      ctx.lineTo((1 - p2.x) * width, p2.y * height);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ctx.restore();
}

export const ARCameraLayer: React.FC<ARCameraLayerProps> = ({
  cameraEnabled,
  onGestureUpdate,
  onCameraStatus,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevPalmRef = useRef<{ x: number; y: number } | null>(null);
  const onGestureUpdateRef = useRef(onGestureUpdate);
  const onCameraStatusRef = useRef(onCameraStatus);

  onGestureUpdateRef.current = onGestureUpdate;
  onCameraStatusRef.current = onCameraStatus;

  useEffect(() => {
    if (!cameraEnabled) {
      prevPalmRef.current = null;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      onGestureUpdateRef.current(IDLE_GESTURE);
      onCameraStatusRef.current('off');
      return;
    }

    let cancelled = false;
    let rafId: number | null = null;
    let stream: MediaStream | null = null;
    let handLandmarker: HandLandmarker | null = null;
    let lastTimestamp = -1;

    const cleanup = () => {
      cancelled = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (stream) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        stream = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (handLandmarker) {
        handLandmarker.close();
        handLandmarker = null;
      }
      prevPalmRef.current = null;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const startARPipeline = async () => {
      onCameraStatusRef.current('initializing');

      if (!navigator.mediaDevices?.getUserMedia) {
        onCameraStatusRef.current('denied');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          cleanup();
          return;
        }

        const video = videoRef.current;
        if (!video) {
          cleanup();
          return;
        }

        video.srcObject = stream;
        await video.play();

        const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
        if (cancelled) {
          cleanup();
          return;
        }

        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
        });

        if (cancelled) {
          cleanup();
          return;
        }

        onCameraStatusRef.current('active');

        const renderFrame = () => {
          if (cancelled) return;

          const activeVideo = videoRef.current;
          const canvas = canvasRef.current;

          if (
            activeVideo &&
            canvas &&
            handLandmarker &&
            activeVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
            activeVideo.videoWidth > 0 &&
            activeVideo.videoHeight > 0
          ) {
            if (
              canvas.width !== activeVideo.videoWidth ||
              canvas.height !== activeVideo.videoHeight
            ) {
              canvas.width = activeVideo.videoWidth;
              canvas.height = activeVideo.videoHeight;
            }

            const now = performance.now();
            if (now > lastTimestamp) {
              lastTimestamp = now;
              const results = handLandmarker.detectForVideo(activeVideo, now);
              const hands: NormalizedLandmark[][] = (
                results.landmarks ?? []
              ).map((hand) =>
                hand.map((lm) => ({
                  x: lm.x,
                  y: lm.y,
                  z: lm.z,
                }))
              );

              const { gesture, nextPalmCenter } = interpretHandLandmarks(
                hands,
                prevPalmRef.current
              );
              prevPalmRef.current = nextPalmCenter;

              const ctx = canvas.getContext('2d');
              if (ctx) {
                drawStarkHandOverlay(
                  ctx,
                  hands,
                  gesture.mode,
                  canvas.width,
                  canvas.height
                );
              }

              onGestureUpdateRef.current(gesture);
            }
          }

          rafId = requestAnimationFrame(renderFrame);
        };

        rafId = requestAnimationFrame(renderFrame);
      } catch {
        if (!cancelled) {
          cleanup();
          onCameraStatusRef.current('denied');
        }
      }
    };

    void startARPipeline();

    return cleanup;
  }, [cameraEnabled]);

  if (!cameraEnabled) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-slate-950">
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="h-full w-full scale-x-[-1] object-cover opacity-80"
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
};

export default ARCameraLayer;

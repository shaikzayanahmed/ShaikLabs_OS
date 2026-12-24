import type { HandGestureState, NormalizedLandmark } from '../types/universal';

const dist2D = (a: NormalizedLandmark, b: NormalizedLandmark): number =>
  Math.hypot(a.x - b.x, a.y - b.y);

const isFingerExtended = (
  landmarks: NormalizedLandmark[],
  tipIdx: number,
  pipIdx: number,
  wristIdx = 0
): boolean => {
  const tipDist = dist2D(landmarks[tipIdx], landmarks[wristIdx]);
  const pipDist = dist2D(landmarks[pipIdx], landmarks[wristIdx]);
  return tipDist > pipDist * 1.12;
};

/**
 * Pure interpreter converting MediaPipe 21-point hand landmarks into
 * ShaikLab OS spatial desk gestures:
 * - Two hands both pinching / spreading -> SPLIT_BOMB (Exploded View)
 * - Single hand thumb + index pinch -> PINCH (Select / Grab)
 * - Single hand open palm (4 fingers extended) -> ORBIT
 * - Single hand index extended only -> POINT (Hover inspect)
 */
export function interpretHandLandmarks(
  hands: NormalizedLandmark[][],
  prevPalmCenter: { x: number; y: number } | null
): { gesture: HandGestureState; nextPalmCenter: { x: number; y: number } | null } {
  if (hands.length === 0) {
    return {
      gesture: {
        mode: 'IDLE',
        handsDetected: 0,
        pointerNDC: null,
        splitTarget: null,
        orbitDelta: null,
        confidence: 0,
      },
      nextPalmCenter: null,
    };
  }

  // Two-hand Split-Bomb Exploded View: measure distance between wrists / index MCPs
  if (hands.length >= 2) {
    const h1 = hands[0];
    const h2 = hands[1];
    const span = dist2D(h1[9], h2[9]);
    // Map comfortable two-hand span [0.18 .. 0.72] -> [0 .. 1]
    const splitTarget = Math.min(1, Math.max(0, (span - 0.18) / 0.54));

    return {
      gesture: {
        mode: 'SPLIT_BOMB',
        handsDetected: hands.length,
        pointerNDC: null,
        splitTarget,
        orbitDelta: null,
        confidence: 0.95,
      },
      nextPalmCenter: null,
    };
  }

  const hand = hands[0];
  const thumbTip = hand[4];
  const indexTip = hand[8];
  const palmCenter = {
    x: 1 - hand[9].x, // mirrored webcam X
    y: hand[9].y,
  };

  // Mirror X for natural AR cursor alignment
  const pointerNDC = {
    x: (1 - indexTip.x) * 2 - 1,
    y: -(indexTip.y * 2 - 1),
  };

  const pinchDist = dist2D(thumbTip, indexTip);
  const indexExt = isFingerExtended(hand, 8, 6);
  const middleExt = isFingerExtended(hand, 12, 10);
  const ringExt = isFingerExtended(hand, 16, 14);
  const pinkyExt = isFingerExtended(hand, 20, 18);

  // Pinch threshold normalized to hand scale (wrist to middle MCP)
  const handScale = Math.max(0.08, dist2D(hand[0], hand[9]));
  if (pinchDist < handScale * 0.38) {
    return {
      gesture: {
        mode: 'PINCH',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta: null,
        confidence: 0.92,
      },
      nextPalmCenter: palmCenter,
    };
  }

  // Open palm -> Orbit camera
  if (indexExt && middleExt && ringExt && pinkyExt) {
    const orbitDelta = prevPalmCenter
      ? {
          dx: palmCenter.x - prevPalmCenter.x,
          dy: palmCenter.y - prevPalmCenter.y,
        }
      : { dx: 0, dy: 0 };

    return {
      gesture: {
        mode: 'ORBIT',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta,
        confidence: 0.9,
      },
      nextPalmCenter: palmCenter,
    };
  }

  // Index pointing -> Hover inspect
  if (indexExt && !middleExt && !ringExt) {
    return {
      gesture: {
        mode: 'POINT',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta: null,
        confidence: 0.85,
      },
      nextPalmCenter: palmCenter,
    };
  }

  return {
    gesture: {
      mode: 'IDLE',
      handsDetected: 1,
      pointerNDC,
      splitTarget: null,
      orbitDelta: null,
      confidence: 0.7,
    },
    nextPalmCenter: palmCenter,
  };
}


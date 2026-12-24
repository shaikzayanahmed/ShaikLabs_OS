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

const isFingerCurled = (
  landmarks: NormalizedLandmark[],
  tipIdx: number,
  pipIdx: number,
  wristIdx = 0
): boolean => {
  const tipDist = dist2D(landmarks[tipIdx], landmarks[wristIdx]);
  const pipDist = dist2D(landmarks[pipIdx], landmarks[wristIdx]);
  return tipDist < pipDist * 1.08;
};

const isThumbExtendedUpward = (
  landmarks: NormalizedLandmark[],
  handScale: number
): boolean => {
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  // In MediaPipe normalized image coords, smaller Y is higher on screen
  const pointingUp =
    thumbTip.y < thumbIp.y - handScale * 0.06 &&
    thumbIp.y < thumbMcp.y + handScale * 0.04;
  const separatedFromPalm = dist2D(thumbTip, indexMcp) > handScale * 0.42;
  return pointingUp && separatedFromPalm;
};

const isThumbCurled = (
  landmarks: NormalizedLandmark[],
  handScale: number
): boolean => {
  const thumbTip = landmarks[4];
  const indexMcp = landmarks[5];
  const middleMcp = landmarks[9];
  const distToPalm = Math.min(
    dist2D(thumbTip, indexMcp),
    dist2D(thumbTip, middleMcp)
  );
  return distToPalm < handScale * 0.62;
};

/** Estimate normalized hand depth (-1 = far, +1 = close) from apparent hand scale. */
const estimateHandDepthZ = (handScale: number): number => {
  const normalized = (handScale - 0.22) / 0.16;
  return Math.max(-1, Math.min(1, normalized));
};

/**
 * Pure interpreter converting MediaPipe 21-point hand landmarks into
 * ShaikLab OS spatial desk gestures (7 active gestures + IDLE):
 * - Two hands spreading -> SPLIT_BOMB (Exploded View)
 * - Thumb + Index pinch -> PINCH (3D Grab / Hold / Wire Port Select)
 * - Peace / V-sign (Index + Middle extended, Ring + Pinky curled) -> PEACE_WIRE (Toggle Wire Mode)
 * - Thumbs Up (Thumb up, 4 fingers curled) -> THUMBS_UP (Toggle Physics / Simulation)
 * - Fist (All 4 fingers + thumb curled) -> FIST_LOCK (Release / Lock Grab)
 * - Open Palm (All 4 fingers extended) -> ORBIT (Rotate Camera)
 * - Index Point (Only Index extended) -> POINT (Hover / Inspect)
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
        handDepthZ: 0,
        isGrabbing: false,
        confidence: 0,
      },
      nextPalmCenter: null,
    };
  }

  // 1. Two-Hand Spread -> SPLIT_BOMB Exploded View
  if (hands.length >= 2) {
    const h1 = hands[0];
    const h2 = hands[1];
    const span = dist2D(h1[9], h2[9]);
    // Map comfortable two-hand span [0.18 .. 0.72] -> [0 .. 1]
    const splitTarget = Math.min(1, Math.max(0, (span - 0.18) / 0.54));
    const avgScale =
      (Math.max(0.08, dist2D(h1[0], h1[9])) +
        Math.max(0.08, dist2D(h2[0], h2[9]))) /
      2;

    return {
      gesture: {
        mode: 'SPLIT_BOMB',
        handsDetected: hands.length,
        pointerNDC: null,
        splitTarget,
        orbitDelta: null,
        handDepthZ: estimateHandDepthZ(avgScale),
        isGrabbing: false,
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

  const handScale = Math.max(0.08, dist2D(hand[0], hand[9]));
  const handDepthZ = estimateHandDepthZ(handScale);
  const pinchDist = dist2D(thumbTip, indexTip);

  const indexExt = isFingerExtended(hand, 8, 6);
  const middleExt = isFingerExtended(hand, 12, 10);
  const ringExt = isFingerExtended(hand, 16, 14);
  const pinkyExt = isFingerExtended(hand, 20, 18);

  const indexCurled = isFingerCurled(hand, 8, 6);
  const middleCurled = isFingerCurled(hand, 12, 10);
  const ringCurled = isFingerCurled(hand, 16, 14);
  const pinkyCurled = isFingerCurled(hand, 20, 18);

  const allFourCurled = indexCurled && middleCurled && ringCurled && pinkyCurled;

  // 2. Pinch -> 3D Grab / Hold / Wire Port Select
  if (pinchDist < handScale * 0.38) {
    return {
      gesture: {
        mode: 'PINCH',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta: null,
        handDepthZ,
        isGrabbing: true,
        confidence: 0.92,
      },
      nextPalmCenter: palmCenter,
    };
  }

  // 3. Peace / V-Sign -> Toggle Wire Mode
  if (indexExt && middleExt && !ringExt && !pinkyExt) {
    return {
      gesture: {
        mode: 'PEACE_WIRE',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta: null,
        handDepthZ,
        isGrabbing: false,
        confidence: 0.9,
      },
      nextPalmCenter: palmCenter,
    };
  }

  // 4. Thumbs Up -> Toggle Physics / Simulation
  if (allFourCurled && isThumbExtendedUpward(hand, handScale)) {
    return {
      gesture: {
        mode: 'THUMBS_UP',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta: null,
        handDepthZ,
        isGrabbing: false,
        confidence: 0.89,
      },
      nextPalmCenter: palmCenter,
    };
  }

  // 5. Fist -> Release / Lock Current Grab
  if (allFourCurled && isThumbCurled(hand, handScale)) {
    return {
      gesture: {
        mode: 'FIST_LOCK',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta: null,
        handDepthZ,
        isGrabbing: false,
        confidence: 0.88,
      },
      nextPalmCenter: palmCenter,
    };
  }

  // 6. Open Palm -> Orbit camera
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
        handDepthZ,
        isGrabbing: false,
        confidence: 0.9,
      },
      nextPalmCenter: palmCenter,
    };
  }

  // 7. Index Point -> Hover / Inspect
  if (indexExt && !middleExt && !ringExt && !pinkyExt) {
    return {
      gesture: {
        mode: 'POINT',
        handsDetected: 1,
        pointerNDC,
        splitTarget: null,
        orbitDelta: null,
        handDepthZ,
        isGrabbing: false,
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
      handDepthZ,
      isGrabbing: false,
      confidence: 0.7,
    },
    nextPalmCenter: palmCenter,
  };
}


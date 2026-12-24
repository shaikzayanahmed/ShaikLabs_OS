# ShaikLab OS — Spatial Hand & Finger Gesture Guide

Control your 3D engineering workbench **hands-free** using your webcam and MediaPipe 21-point hand tracking — built for Tony Stark-style grabbing, holding, orbiting, breadboard wiring, and exploded-view inspection.

---

## Quick Reference Table

| Gesture Mode | Hand(s) | Finger Pose | Reticle Color | Action |
| :--- | :---: | :--- | :---: | :--- |
| **`SPLIT_BOMB`** | 2 Hands | Both hands visible; move closer or apart | — | **Exploded View** (`splitTarget` `0..1`) |
| **`PINCH`** | 1 Hand | Thumb tip + Index tip pinched together | Amber (`#fbbf24`) | **3D Grab & Hold** part (or **Select Port** in Wire Mode / **Spawn Voxel** on empty floor) |
| **`PEACE_WIRE`** | 1 Hand | Index + Middle extended (V-sign), Ring + Pinky curled | Emerald (`#34d399`) | **Toggle Wire Mode** for breadboard / Arduino pin wiring |
| **`THUMBS_UP`** | 1 Hand | Thumb pointing upward, all 4 other fingers curled | Violet (`#a78bfa`) | **Toggle Physics / Simulation** |
| **`FIST_LOCK`** | 1 Hand | Closed fist (all 4 fingers + thumb curled) | Rose (`#fb7185`) | **Release & Lock** the currently grabbed part |
| **`ORBIT`** | 1 Hand | Open palm (all 4 fingers extended) | Cyan (`#22d3ee`) | **Orbit Camera** smoothly around the workbench |
| **`POINT`** | 1 Hand | Only Index finger extended | Cyan (`#22d3ee`) | **Hover / Inspect** with the 3D holographic reticle |
| **`IDLE`** | 0–1 Hand | No hands detected or neutral pose | Cyan (`#22d3ee`) | Passive tracking (no active command) |

---

## Detailed Gesture Breakdown

All thresholds are normalized relative to **`handScale`** (the 2D distance between Wrist landmark `0` and Middle MCP landmark `9`), so gestures work reliably whether your hand is close to or far from the webcam.

### 1. Two-Hand Spread (`SPLIT_BOMB`)
- **Pose:** Hold both hands up in front of the webcam.
- **Behavior:** Measures the span between both hands' palm centers (landmark `9`) and maps `[0.18 .. 0.72]` → `0..1` (`splitTarget`).
- **Tip:** Pull your hands apart to explode assemblies into individual sub-components; bring them back together to reassemble.

### 2. Pinch (`PINCH`)
- **Pose:** Touch your **Thumb tip (`4`)** to your **Index tip (`8`)** so the distance is `< handScale * 0.38`.
- **Behavior:** Sets `isGrabbing: true`, outputs mirrored `pointerNDC`, and estimates `handDepthZ` (`-1` far → `+1` close).
- **Normal Mode:** Grabs the 3D part under the reticle and holds it while you move your hand across the desk.
- **Wire Mode:** Selects the nearest glowing `SnapPort` sphere to start or complete a jumper wire.
- **Voxel Mode:** Pinches on empty floor space to spawn a new voxel block snapped to the integer grid.

### 3. Peace / V-Sign (`PEACE_WIRE`)
- **Pose:** Extend **Index (`8`)** and **Middle (`12`)** fingers in a "V"; curl **Ring (`16`)** and **Pinky (`20`)**.
- **Behavior:** Edge-triggered toggle for **Wire Mode**, revealing all electrical, mechanical, fluid, and voxel `SnapPort` spheres across every part.

### 4. Thumbs Up (`THUMBS_UP`)
- **Pose:** Point your **Thumb (`4`)** straight upward with **all 4 other fingers curled** into your palm.
- **Behavior:** Toggles live **Physics / Simulation** playback so you can test gravity, circuit outputs, servo angles, motors, and rocket thrusters without touching the keyboard.

### 5. Fist (`FIST_LOCK`)
- **Pose:** Close **all 4 fingers and thumb** into a compact fist.
- **Behavior:** Immediately releases and locks the currently held part at its final `(x, y, z)` coordinates, committing the change via `onMovePart(partId, newPos)`.

### 6. Open Palm (`ORBIT`)
- **Pose:** Spread **Index, Middle, Ring, and Pinky** fingers open.
- **Behavior:** Tracks frame-to-frame palm movement (`orbitDelta`) to smoothly orbit the 3D camera azimuth and polar angle.

### 7. Index Point (`POINT`)
- **Pose:** Extend **only your Index finger (`8`)** while keeping Middle, Ring, and Pinky curled.
- **Behavior:** Projects the glowing cyan 3D reticle onto the desk plane so you can aim cleanly before pinching.

---

## How 3D Grabbing, Holding & Moving Works

ShaikLab OS renders a **3D Holographic Hand Reticle** directly inside the scene (at desk plane `y = 0.35`, or at the held part's plane while dragging) projected from your mirrored webcam `pointerNDC`:

1. **Aim** using **Index Point (`POINT`)** — the cyan double-ring reticle glides smoothly across the workbench.
2. **Pinch (`PINCH`)** over any component — the system raycasts against all 3D part meshes (with an automatic fallback to the nearest projected part center or `selectedPartId` if close).
3. **Hold & Move** — the reticle turns **amber**, the grabbed part displays an **amber wireframe outline**, and it smoothly glides across the horizontal `y = grabbedY` plane without jumping (using the initial grab offset).
4. **Release or Fist (`FIST_LOCK`)** — open your pinch or make a fist to drop and lock the part at its new coordinates on the desk (automatically clamped within `[-8, 8]` on X/Z so parts never get lost).

> **Note:** Grabbing is handled directly inside the Three.js `useFrame` loop via mutable refs, keeping dragging buttery-smooth at 60 FPS with zero React re-render overhead.

---

## Breadboard & Arduino Wiring with Gestures

You can wire complete electronic circuits using **only your hands**:

1. Show a **Peace Sign (`PEACE_WIRE`)** to enter Wire Mode — cyan/amber/emerald `SnapPort` spheres appear on all parts.
2. Move your **Index Point (`POINT`)** reticle near the source pin (e.g., Arduino `D13`).
3. **Pinch (`PINCH`)** — the nearest `SnapPort` within NDC radius `0.18` is selected and pulses **yellow**.
4. Move the reticle to the destination pin (e.g., LED Anode or Breadboard rail).
5. **Pinch (`PINCH`)** again — a dynamic 3D curved jumper wire automatically snaps between both pins.
6. Flash a **Peace Sign (`PEACE_WIRE`)** to exit Wire Mode, then give a **Thumbs Up (`THUMBS_UP`)** to run the live simulation!

---

## Voice Commands Overview

Combine hand gestures with built-in voice commands for effortless multitasking:

| Example Voice Command | Action |
| :--- | :--- |
| *"Explode view"* / *"Split"* | Expands the assembly into Exploded View |
| *"Assemble"* / *"Reset view"* | Reassembles parts and resets camera |
| *"Wire mode"* | Toggles interactive `SnapPort` wiring |
| *"Run simulation"* / *"Toggle physics"* | Starts/pauses live physics & circuit simulation |
| *"Hologram mode"* | Switches between PBR realistic and Stark wireframe hologram visuals |

---

## Tips for Best Webcam Tracking

- **Lighting:** Use even front-facing lighting; avoid strong backlighting directly behind your hands.
- **Distance:** Keep your hand about **0.4–0.8 meters** (1.5–2.5 ft) from the webcam so all 21 landmarks stay inside the frame.
- **Background:** Plain, uncluttered backgrounds improve landmark confidence and prevent accidental jitter.
- **Mirrored View:** Horizontal X coordinates are automatically mirrored (`1 - x`) so moving your hand right moves the 3D reticle right.
- **Mouse Fallback:** You can always click parts to select, drag to orbit, scroll to zoom, and **Shift + Click** the floor to move the selected part precisely.

---

## TypeScript State Contract

Defined in [`src/types/universal.ts`](src/types/universal.ts) and produced by [`src/engine/gestureInterpreter.ts`](src/engine/gestureInterpreter.ts):

```ts
export type GestureMode =
  | 'IDLE'
  | 'PINCH'
  | 'ORBIT'
  | 'SPLIT_BOMB'
  | 'POINT'
  | 'PEACE_WIRE'
  | 'THUMBS_UP'
  | 'FIST_LOCK';

export interface HandGestureState {
  mode: GestureMode;
  handsDetected: number;
  pointerNDC: { x: number; y: number } | null;
  splitTarget: number | null;
  orbitDelta: { dx: number; dy: number } | null;
  handDepthZ?: number; // -1 (far) .. +1 (close)
  isGrabbing?: boolean;
  confidence: number;
}
```

# ShaikLab OS — Google Stitch Design Specification

- **Stitch Project Title:** `ShaikLab OS — Spatial AR Desk`
- **Stitch Project ID:** `2491227895762957963` (`projects/2491227895762957963`)
- **Stitch Web URL:** `https://stitch.withgoogle.com/projects/2491227895762957963`
- **Active Design System:** **Nebula Obsidian** (`assets/12522276979038014380`)

---

## Visual Theme: Nebula Obsidian (Dark Blue + Electric Violet)

### Color Palette
| Token | Value | Usage |
|---|---|---|
| **Background** | `#050816` | Deep midnight blue spatial AR canvas & perspective grid |
| **Surface / Glass Panel** | `#0B122B` (`72%` opacity + `backdrop-filter: blur`) | Floating glassmorphic HUD panels, modals, inspector cards |
| **Panel Border** | `1px solid rgba(139, 92, 246, 0.35)` | Crisp violet hairline framing on glass panels |
| **Primary Accent** | `#7C3AED` / `#8B5CF6` | Electric violet — primary CTAs, active tabs, Split-Bomb slider |
| **Secondary Accent** | `#3B82F6` / `#60A5FA` | Cobalt dark blue — secondary buttons, PWM bars, ultrasonic controls |
| **Active Glow** | `#A78BFA` | Soft lavender — active selection borders, reticle highlights, active gesture pill |
| **Primary Text** | `#F1F5F9` | High-contrast titles, labels, and active readouts |
| **Muted Text** | `#94A3B8` | Subtitles, secondary descriptions, inactive tabs |

### Typography
| Role | Font Family | Usage |
|---|---|---|
| **Headings** | `Space Grotesk` | Hero title, modal headers, panel headers, brand wordmark |
| **UI / Body** | `Inter` | Controls, descriptions, navigation items, buttons |
| **Code / Telemetry** | `JetBrains Mono` | Arduino C++ editor, serial monitor, pin tags, hotbar indices, gesture tokens, voice commands |

---

## Generated Multi-Page Screens (Nebula Obsidian)

### Page 1: Launchpad / Home
- **Screen ID:** `ad991058b9514b5eb4c81a470e91d222`
- **Resource:** `projects/2491227895762957963/screens/ad991058b9514b5eb4c81a470e91d222`
- **Dimensions:** `2560 × 2048` (Desktop)
- **Notes:** Minimal midnight-blue hero (`ShaikLab OS` / `"Universal Spatial AR Engineering Desk"`), primary violet CTA (`Launch AR Desk`), secondary button (`View Gestures & Voice`), and 4 real module cards: **Arduino & Electronics**, **Hyperion Rocket Engine**, **Apex EV Drivetrain**, and **Voxel Ark Reactor**.
- **Screenshot Asset:** `projects/2491227895762957963/files/ce36bb1cfe1645e58d8aa54c4309c13f`
- **HTML Code Asset:** `projects/2491227895762957963/files/896e686cddc14441ac309879823972c0`

### Page 2: Spatial AR Workbench HUD
- **Screen ID:** `34ad0d181ae140a5b72ab786bcf2840d`
- **Resource:** `projects/2491227895762957963/screens/34ad0d181ae140a5b72ab786bcf2840d`
- **Dimensions:** `4798 × 2126` (Widescreen Desktop)
- **Notes:** Full-screen `#050816` spatial AR grid with holographic Arduino Uno R3, Breadboard, HC-SR04 Ultrasonic, DHT11, Potentiometer, Push Button & SG90 Servo; top bar with brand pill, 4 workbench tabs (`Electronics`, `Aerospace`, `Automotive`, `Voxels`), and Studio Actions (`Catalog`, `Wire`, `Physics`, `Voice`, `AR Cam`, `Holo X-Ray`, `Code`); floating right Inspector & Virtual Sensors (`Potentiometer 0–1023`, `Ultrasonic HC-SR04 2–400 cm`, `Push Button`); bottom-center 1–9 Minecraft Hotbar, Gesture pill (`PINCH` / `ORBIT` / `SPLIT_BOMB`), and Split-Bomb slider (`0%–100%`).
- **Screenshot Asset:** `projects/2491227895762957963/files/ddc3f24fd53540bcaffdd6c50c8202ec`
- **HTML Code Asset:** `projects/2491227895762957963/files/2f18ac8ca2d84f988757fbbbbc3abe12`

### Page 3: Minecraft-Style 3D Creative Catalog
- **Screen ID:** `939eb1cfd1504bbea1048dffc78093ad`
- **Resource:** `projects/2491227895762957963/screens/939eb1cfd1504bbea1048dffc78093ad`
- **Dimensions:** `2560 × 2048` (Desktop)
- **Notes:** Category tabs (`All`, `MCU`, `Sensors`, `Actuators`, `Robotics`, `Voxels`), search input, `Blank Desk`, `Import .GLB`, `Paste .GLB URL`, isometric grid with the 10 real components (`Arduino Uno`, `ESP32`, `Breadboard`, `HC-SR04 Ultrasonic`, `DHT11`, `Potentiometer`, `Push Button`, `SG90 Servo`, `DC Motor`, `Rocket Thruster`), and right-side 3D Preview Stage with port specs (`VCC`, `TRIG`, `ECHO`, `GND`, `Range`), `+ Spawn`, and `Pin to Hotbar`.
- **Screenshot Asset:** `projects/2491227895762957963/files/d0de8c4eb9c34c8688161e4a106d96d9`
- **HTML Code Asset:** `projects/2491227895762957963/files/7153ce8607364a03bb7d7b1fbe6259d4`

### Page 4: Arduino Code Lab & Serial Telemetry
- **Screen ID:** `8bb749cca49440b99fba8a428bd40e0f`
- **Resource:** `projects/2491227895762957963/screens/8bb749cca49440b99fba8a428bd40e0f`
- **Dimensions:** `2560 × 2048` (Desktop)
- **Notes:** Monospace Arduino C++ sketch editor (`Blink & PWM Breathe`), preset selector (`Blink & PWM Breathe`, `Dual Strobe`, `SOS Beacon`), `Compile & Run` electric violet button, live `D13` / `D9` / `D5` pin output cards, and `9600 baud` Serial Monitor panel.
- **Screenshot Asset:** `projects/2491227895762957963/files/6d267c1b13c54cca984645a55581fbb5`
- **HTML Code Asset:** `projects/2491227895762957963/files/3eafc7a9a2fe441392d25751399f9359`

### Page 5: Hand Gestures & Voice Command Guide
- **Screen ID:** `f65d3f99ca0241adb3bc9bb364e3bd86`
- **Resource:** `projects/2491227895762957963/screens/f65d3f99ca0241adb3bc9bb364e3bd86`
- **Dimensions:** `2560 × 2048` (Desktop)
- **Notes:** Reference matrix displaying strictly the **7 real hand gestures** (`SPLIT_BOMB`, `PINCH`, `PEACE_WIRE`, `THUMBS_UP`, `FIST_LOCK`, `ORBIT`, `POINT`) and the **9 exact voice commands** (`"open catalog"`, `"close catalog"`, `"wire mode"`, `"split bomb"`, `"assemble"`, `"hologram"`, `"physics"`, `"open code"`, `"blank desk"`).
- **Screenshot Asset:** `projects/2491227895762957963/files/f14fb8870eac407aaf72f0a2120c470b`
- **HTML Code Asset:** `projects/2491227895762957963/files/3b77931bcb9c44a9966d5af76712e63e`

---

## Anti-Hallucination Scope Guard
Only real ShaikLab OS components, modes, gestures, and voice commands are represented:
- **Workbenches:** `Electronics`, `Aerospace`, `Automotive`, `Voxels`
- **Hardware:** `Arduino Uno`, `ESP32`, `Breadboard`, `HC-SR04 Ultrasonic`, `DHT11`, `Potentiometer`, `Push Button`, `SG90 Servo`, `DC Motor`, `Rocket Thruster`
- **Tools:** `Split-Bomb 0–100%`, `Wire Mode`, `Physics`, `Voice`, `AR Cam`, `Holo X-Ray`, `Code Lab`, `Minecraft 1–9 Hotbar`
- **Gestures (7):** `SPLIT_BOMB`, `PINCH`, `PEACE_WIRE`, `THUMBS_UP`, `FIST_LOCK`, `ORBIT`, `POINT`
- **Voice Commands (9):** `"open catalog"`, `"close catalog"`, `"wire mode"`, `"split bomb"`, `"assemble"`, `"hologram"`, `"physics"`, `"open code"`, `"blank desk"`
- No fake metrics, prices, user avatars, cloud sync badges, or unrelated dashboards.

---

## Superseded Initial Drafts
The initial cyan/amber concept screens remain in the project archive for reference and are superseded by the 5 **Nebula Obsidian** screens above:
- `bc956b3e19f141bebee67eb6a43f06b3` (Design System `assets/5accacff709f46d39f2ff1b881e0f4ed` — initial Workbench HUD draft)
- `d66efb3cc4444ab1ac21d04b848f4dfd` (Design System `assets/5accacff709f46d39f2ff1b881e0f4ed` — initial Catalog Modal draft)

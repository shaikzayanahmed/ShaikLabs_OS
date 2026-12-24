# 3D Asset Sources — ShaikLab OS

This document tracks all verified binary `.glb` 3D assets bundled in `public/models/` and lists recommended free/open-source libraries for importing specific Arduino, ESP32, sensor, and CAD hardware models directly into **ShaikLab OS**.

## Bundled & Verified Local Models (`public/models/`)

Every `.glb` file below was downloaded directly from its official open-source GitHub repository and verified to have:
- Valid glTF 2.0 binary magic bytes (`glTF` / `0x67 0x6C 0x54 0x46`)
- Declared header byte length matching the exact file size on disk
- Size strictly between `1 KB` and `10 MB`

| ID | File | Size | Format | License | Source URL |
| --- | --- | ---: | --- | --- | --- |
| `robot_expressive` | `public/models/robot_expressive.glb` | 463,988 B (453 KB) | glTF v2 Binary | CC0 1.0 Universal (Tomás Laulhé, Don McCurdy) | https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/RobotExpressive/RobotExpressive.glb |
| `cesium_drone` | `public/models/cesium_drone.glb` | 1,169,536 B (1.12 MB) | glTF v2 Binary | Apache-2.0 (CesiumJS SampleData) | https://raw.githubusercontent.com/CesiumGS/cesium/main/Apps/SampleData/models/CesiumDrone/CesiumDrone.glb |
| `toy_car` | `public/models/toy_car.glb` | 5,422,412 B (5.17 MB) | glTF v2 Binary | CC0 1.0 Universal (Guido Odendahl, Eric Chadwick) | https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ToyCar/glTF-Binary/ToyCar.glb |
| `damaged_helmet` | `public/models/damaged_helmet.glb` | 3,773,916 B (3.60 MB) | glTF v2 Binary | CC BY 4.0 (glTF rebuild by `ctxwing`) / CC BY-NC 4.0 (original by `theblueturtle_`) | https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb |
| `box` | `public/models/box.glb` | 1,664 B (1.6 KB) | glTF v2 Binary | CC BY 4.0 (Cesium) | https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Box/glTF-Binary/Box.glb |

A machine-readable index is maintained at [`public/models/MANIFEST.json`](public/models/MANIFEST.json).

> **Licensing note:** `damaged_helmet.glb` carries dual upstream attribution including `CC BY-NC 4.0` from the original 2016 model. For strictly commercial redistributions, prefer the `CC0-1.0`, `CC-BY-4.0`, and `Apache-2.0` assets above or replace it with your own CC0/CAD-exported asset.

---

## Importing Custom Electronics, CAD & Sensor Models into ShaikLab OS

ShaikLab OS supports direct loading of external `.glb` files via:
- **Catalog → Import .GLB** (upload a local `.glb` file from disk)
- **Catalog → Paste .GLB URL** (load a direct CORS-enabled `.glb` URL)

### Curated Free 3D Hardware & CAD Libraries

1. **Khronos glTF-Sample-Assets**
   - URL: https://github.com/KhronosGroup/glTF-Sample-Assets
   - Browser: https://github.khronos.org/glTF-Assets/
   - Best for: Standards-compliant PBR test models, mechanical assemblies, and lightweight `.glb` binaries with clear per-model `README.md` licenses.

2. **GrabCAD Community Library**
   - URL: https://grabcad.com/library
   - Best for: High-accuracy mechanical and electronics CAD (Arduino Uno/Mega, ESP32 dev boards, servo motors, aluminum extrusions, drone frames, gears, enclosures).
   - Tip: Download `.STEP` / `.STP` files and convert to `.glb` using Blender or FreeCAD (see workflow below). Always check individual uploader terms.

3. **Sketchfab (Downloadable CC0 / CC-BY)**
   - URL: https://sketchfab.com/3d-models?features=downloadable
   - Best for: Textured microcontrollers, sensors, breadboards, lab instruments, and robotics assemblies available directly in glTF/GLB format.
   - Tip: Filter by **Downloadable** and choose **CC0** or **CC Attribution** licenses.

4. **Poly.pizza**
   - URL: https://poly.pizza/
   - Best for: Fast, low-poly CC0 / CC-BY `.glb` props and electronics icons ideal for lightweight WebGL/AR scenes.

5. **KiCad PCB → STEP → GLB Pipeline (via Blender)**
   For custom PCBs, Arduino shields, and ESP32 carrier boards:
   1. Open your board in **KiCad PCB Editor**.
   2. Export via **File → Export → STEP...** (or **VRML...** for quick mesh export with silkscreen/copper colors).
   3. In **Blender**:
      - Import the `.wrl` (VRML) directly, or convert `.step` to `.obj`/`.glb` via **FreeCAD** or **CAD Assistant**.
      - Normalize scale (`1 unit = 1 meter`), apply transforms (`Ctrl+A → All Transforms`), and center the origin at the bottom center of the board.
      - Export via **File → Export → glTF 2.0 (.glb)** with **Format: glTF Binary (.glb)** and **+Y Up** enabled.
   4. Drop the resulting `.glb` into **ShaikLab OS** via **Catalog → Import .GLB**.

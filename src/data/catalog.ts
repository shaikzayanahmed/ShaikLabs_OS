import type { PartNode, SnapPort } from '../types/universal';

export type CatalogCategory =
  | 'mcu'
  | 'sensors'
  | 'actuators'
  | 'robotics'
  | 'voxels';

export interface CatalogItem {
  id: string;
  name: string;
  category: CatalogCategory;
  description: string;
  color: string;
  shape: PartNode['shape'];
  dimensions: [number, number, number];
  metalness?: number;
  roughness?: number;
  emissive?: string;
  ports: SnapPort[];
  specs: Record<string, string>;
}

export const CATALOG_ITEMS: CatalogItem[] = [
  // =========================================================================
  // 1. MCU & Power / Prototyping
  // =========================================================================
  {
    id: 'arduino-uno',
    name: 'Arduino Uno R3',
    category: 'mcu',
    description:
      'ATmega328P microcontroller development board with digital PWM, analog inputs, and 5V/GND power rails.',
    color: '#007a87',
    shape: 'pcb',
    dimensions: [1.4, 0.12, 1.0],
    metalness: 0.25,
    roughness: 0.55,
    ports: [
      { id: 'D13', label: 'D13 (SCK)', localPos: [-0.45, 0.08, -0.42], kind: 'electrical' },
      { id: 'D9', label: 'D9 (PWM)', localPos: [-0.15, 0.08, -0.42], kind: 'electrical' },
      { id: 'D5', label: 'D5 (PWM)', localPos: [0.15, 0.08, -0.42], kind: 'electrical' },
      { id: 'A0', label: 'A0 (Analog)', localPos: [0.45, 0.08, 0.42], kind: 'electrical' },
      { id: '5V', label: '5V Out', localPos: [-0.15, 0.08, 0.42], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.05, 0.08, 0.42], kind: 'electrical' },
    ],
    specs: {
      MCU: 'ATmega328P',
      'Operating Voltage': '5V',
      'Clock Speed': '16 MHz',
      'Digital I/O': '14 (6 PWM)',
      'Analog In': '6',
    },
  },
  {
    id: 'esp32-devkit',
    name: 'ESP32 DevKit V1',
    category: 'mcu',
    description:
      'Dual-core Wi-Fi & Bluetooth Low Energy SoC module with 3.3V logic and high-speed GPIO.',
    color: '#1e293b',
    shape: 'pcb',
    dimensions: [1.1, 0.1, 0.58],
    metalness: 0.3,
    roughness: 0.5,
    ports: [
      { id: 'GPIO2', label: 'GPIO2 (LED)', localPos: [-0.35, 0.07, -0.22], kind: 'electrical' },
      { id: 'GPIO13', label: 'GPIO13', localPos: [0.35, 0.07, -0.22], kind: 'electrical' },
      { id: '3V3', label: '3V3 Out', localPos: [-0.35, 0.07, 0.22], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.35, 0.07, 0.22], kind: 'electrical' },
    ],
    specs: {
      SoC: 'ESP-WROOM-32',
      'Operating Voltage': '3.3V',
      Wireless: 'Wi-Fi 802.11 b/g/n + BLE 4.2',
      'Clock Speed': '240 MHz',
    },
  },
  {
    id: 'battery-9v',
    name: '9V Alkaline Battery',
    category: 'mcu',
    description:
      'Compact 9V DC power source with top snap terminals for portable circuits and actuators.',
    color: '#d97706',
    shape: 'box',
    dimensions: [0.52, 0.88, 0.34],
    metalness: 0.45,
    roughness: 0.4,
    ports: [
      { id: 'VCC', label: '+9V (VCC)', localPos: [-0.12, 0.46, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND (-)', localPos: [0.12, 0.46, 0], kind: 'electrical' },
    ],
    specs: {
      Voltage: '9V DC',
      Capacity: '550 mAh',
      Chemistry: 'Alkaline',
    },
  },
  {
    id: 'breadboard-400',
    name: '400-Point Breadboard',
    category: 'mcu',
    description:
      'Solderless prototyping board with dual power rails and 30-row terminal strips.',
    color: '#f1f5f9',
    shape: 'breadboard',
    dimensions: [1.7, 0.14, 1.1],
    metalness: 0.05,
    roughness: 0.75,
    ports: [
      { id: 'RAIL_VCC', label: '+ Power Rail', localPos: [-0.6, 0.09, -0.45], kind: 'electrical' },
      { id: 'RAIL_GND', label: '- Ground Rail', localPos: [-0.6, 0.09, 0.45], kind: 'electrical' },
      { id: 'ROW_A1', label: 'Row A1', localPos: [-0.25, 0.09, -0.15], kind: 'electrical' },
      { id: 'ROW_B1', label: 'Row B1', localPos: [0.0, 0.09, -0.15], kind: 'electrical' },
      { id: 'ROW_C1', label: 'Row C1', localPos: [0.25, 0.09, -0.15], kind: 'electrical' },
    ],
    specs: {
      'Tie Points': '400',
      'Power Rails': '2 (VCC / GND)',
      Pitch: '2.54 mm',
    },
  },

  // =========================================================================
  // 2. Sensors
  // =========================================================================
  {
    id: 'ultrasonic-hcsr04',
    name: 'HC-SR04 Ultrasonic Sensor',
    category: 'sensors',
    description:
      'Non-contact 40 kHz sonar distance sensor measuring 2 cm to 400 cm via trigger/echo pulses.',
    color: '#0284c7',
    shape: 'pcb',
    dimensions: [0.9, 0.42, 0.28],
    metalness: 0.35,
    roughness: 0.45,
    ports: [
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.24, -0.23, 0], kind: 'electrical' },
      { id: 'TRIG', label: 'TRIG', localPos: [-0.08, -0.23, 0], kind: 'electrical' },
      { id: 'ECHO', label: 'ECHO', localPos: [0.08, -0.23, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.24, -0.23, 0], kind: 'electrical' },
    ],
    specs: {
      Range: '2 cm - 400 cm',
      Frequency: '40 kHz',
      Voltage: '5V DC',
      Accuracy: '3 mm',
    },
  },
  {
    id: 'dht11-temp',
    name: 'DHT11 Temp & Humidity',
    category: 'sensors',
    description:
      'Digital temperature and relative humidity sensor with calibrated single-wire serial output.',
    color: '#38bdf8',
    shape: 'box',
    dimensions: [0.32, 0.4, 0.16],
    metalness: 0.1,
    roughness: 0.65,
    ports: [
      { id: 'VCC', label: 'VCC', localPos: [-0.09, -0.22, 0], kind: 'electrical' },
      { id: 'DATA', label: 'DATA', localPos: [0, -0.22, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.09, -0.22, 0], kind: 'electrical' },
    ],
    specs: {
      'Temp Range': '0°C to 50°C',
      Humidity: '20% - 90% RH',
      Interface: '1-Wire Digital',
      Voltage: '3.3V - 5V',
    },
  },
  {
    id: 'potentiometer',
    name: '10kΩ Rotary Potentiometer',
    category: 'sensors',
    description:
      'Analog rotary voltage divider for user input, dimming, and servo angle control.',
    color: '#475569',
    shape: 'cylinder',
    dimensions: [0.18, 0.2, 0.28],
    metalness: 0.6,
    roughness: 0.35,
    ports: [
      { id: 'VCC', label: 'VCC', localPos: [-0.1, -0.15, 0.1], kind: 'electrical' },
      { id: 'WIPER', label: 'WIPER (SIG)', localPos: [0, -0.15, 0.12], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.1, -0.15, 0.1], kind: 'electrical' },
    ],
    specs: {
      Resistance: '10 kΩ',
      Taper: 'Linear (B10K)',
      Rotation: '270°',
    },
  },
  {
    id: 'push-button',
    name: 'Tactile Push Button',
    category: 'sensors',
    description:
      'Momentary normally-open tactile switch for digital user triggers and interrupts.',
    color: '#334155',
    shape: 'box',
    dimensions: [0.22, 0.16, 0.22],
    metalness: 0.25,
    roughness: 0.5,
    ports: [
      { id: 'IN', label: 'Terminal IN', localPos: [-0.1, -0.08, 0], kind: 'electrical' },
      { id: 'OUT', label: 'Terminal OUT', localPos: [0.1, -0.08, 0], kind: 'electrical' },
    ],
    specs: {
      Action: 'Momentary SPST',
      Rating: '50 mA @ 12V DC',
      Actuation: '160 gf',
    },
  },
  {
    id: 'ldr-light',
    name: 'LDR Photoresistor',
    category: 'sensors',
    description:
      'Cadmium-sulfide light-dependent resistor whose resistance drops as ambient illumination rises.',
    color: '#c2410c',
    shape: 'cylinder',
    dimensions: [0.14, 0.14, 0.08],
    metalness: 0.2,
    roughness: 0.4,
    ports: [
      { id: 'VCC', label: 'VCC', localPos: [-0.06, -0.06, 0], kind: 'electrical' },
      { id: 'SIG', label: 'SIG', localPos: [0.06, -0.06, 0], kind: 'electrical' },
    ],
    specs: {
      'Dark Resistance': '1 MΩ',
      'Light Resistance': '10 kΩ @ 10 lux',
      Peak: '540 nm',
    },
  },
  {
    id: 'imu-mpu6050',
    name: 'MPU-6050 6-DOF IMU',
    category: 'sensors',
    description:
      '3-axis gyroscope and 3-axis accelerometer breakout module communicating over I2C.',
    color: '#1d4ed8',
    shape: 'pcb',
    dimensions: [0.42, 0.06, 0.32],
    metalness: 0.3,
    roughness: 0.5,
    ports: [
      { id: 'VCC', label: 'VCC', localPos: [-0.15, 0.04, 0.12], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.05, 0.04, 0.12], kind: 'electrical' },
      { id: 'SCL', label: 'SCL', localPos: [0.05, 0.04, 0.12], kind: 'electrical' },
      { id: 'SDA', label: 'SDA', localPos: [0.15, 0.04, 0.12], kind: 'electrical' },
    ],
    specs: {
      DOF: '6 (3-Axis Accel + 3-Axis Gyro)',
      Interface: 'I2C (0x68)',
      Voltage: '3.3V - 5V',
    },
  },

  // =========================================================================
  // 3. Actuators & Passives
  // =========================================================================
  {
    id: 'led-red',
    name: '5mm Red LED',
    category: 'actuators',
    description:
      'High-brightness 625 nm red light-emitting diode for status indication.',
    color: '#ef4444',
    shape: 'sphere',
    dimensions: [0.12, 0.12, 0.12],
    metalness: 0.1,
    roughness: 0.2,
    emissive: '#ef4444',
    ports: [
      { id: 'ANODE', label: 'Anode (+)', localPos: [-0.05, -0.14, 0], kind: 'electrical' },
      { id: 'CATHODE', label: 'Cathode (-)', localPos: [0.05, -0.14, 0], kind: 'electrical' },
    ],
    specs: {
      'Forward Voltage': '2.0V',
      'Max Current': '20 mA',
      Wavelength: '625 nm',
    },
  },
  {
    id: 'led-green',
    name: '5mm Green LED',
    category: 'actuators',
    description:
      'High-brightness 525 nm emerald green light-emitting diode.',
    color: '#22c55e',
    shape: 'sphere',
    dimensions: [0.12, 0.12, 0.12],
    metalness: 0.1,
    roughness: 0.2,
    emissive: '#22c55e',
    ports: [
      { id: 'ANODE', label: 'Anode (+)', localPos: [-0.05, -0.14, 0], kind: 'electrical' },
      { id: 'CATHODE', label: 'Cathode (-)', localPos: [0.05, -0.14, 0], kind: 'electrical' },
    ],
    specs: {
      'Forward Voltage': '2.2V',
      'Max Current': '20 mA',
      Wavelength: '525 nm',
    },
  },
  {
    id: 'led-blue',
    name: '5mm Blue LED',
    category: 'actuators',
    description:
      'High-brightness 470 nm blue light-emitting diode.',
    color: '#3b82f6',
    shape: 'sphere',
    dimensions: [0.12, 0.12, 0.12],
    metalness: 0.1,
    roughness: 0.2,
    emissive: '#3b82f6',
    ports: [
      { id: 'ANODE', label: 'Anode (+)', localPos: [-0.05, -0.14, 0], kind: 'electrical' },
      { id: 'CATHODE', label: 'Cathode (-)', localPos: [0.05, -0.14, 0], kind: 'electrical' },
    ],
    specs: {
      'Forward Voltage': '3.2V',
      'Max Current': '20 mA',
      Wavelength: '470 nm',
    },
  },
  {
    id: 'resistor-220',
    name: '220Ω Carbon Resistor',
    category: 'actuators',
    description:
      '1/4W axial current-limiting resistor (Red-Red-Brown-Gold) for LEDs and pull-ups.',
    color: '#d6b384',
    shape: 'cylinder',
    dimensions: [0.06, 0.06, 0.28],
    metalness: 0.15,
    roughness: 0.6,
    ports: [
      { id: 'A', label: 'Lead A', localPos: [0, 0.16, 0], kind: 'electrical' },
      { id: 'B', label: 'Lead B', localPos: [0, -0.16, 0], kind: 'electrical' },
    ],
    specs: {
      Resistance: '220 Ω',
      Tolerance: '±5%',
      Power: '0.25 W',
    },
  },
  {
    id: 'servo-sg90',
    name: 'SG90 Micro Servo',
    category: 'actuators',
    description:
      '9g PWM-controlled micro servo motor with 180° closed-loop position control.',
    color: '#2563eb',
    shape: 'box',
    dimensions: [0.46, 0.44, 0.24],
    metalness: 0.15,
    roughness: 0.45,
    ports: [
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.18, -0.22, 0.06], kind: 'electrical' },
      { id: 'SIG', label: 'PWM SIG', localPos: [-0.1, -0.22, 0.06], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.02, -0.22, 0.06], kind: 'electrical' },
      { id: 'SHAFT', label: 'Output Shaft', localPos: [0.12, 0.26, 0], kind: 'mechanical' },
    ],
    specs: {
      Torque: '1.8 kg·cm @ 4.8V',
      Range: '0° - 180°',
      Voltage: '4.8V - 6.0V',
      Weight: '9 g',
    },
  },
  {
    id: 'dc-motor',
    name: 'Brushed DC Motor',
    category: 'actuators',
    description:
      'High-RPM 6V brushed DC hobby motor for wheels, fans, and rotary mechanisms.',
    color: '#94a3b8',
    shape: 'cylinder',
    dimensions: [0.22, 0.22, 0.56],
    metalness: 0.75,
    roughness: 0.3,
    ports: [
      { id: 'POS', label: 'Terminal (+)', localPos: [-0.08, -0.3, 0], kind: 'electrical' },
      { id: 'NEG', label: 'Terminal (-)', localPos: [0.08, -0.3, 0], kind: 'electrical' },
      { id: 'AXLE', label: 'Drive Axle', localPos: [0, 0.32, 0], kind: 'mechanical' },
    ],
    specs: {
      Voltage: '3V - 6V DC',
      'No-Load RPM': '12,000 RPM',
      'Shaft Diameter': '2.0 mm',
    },
  },
  {
    id: 'piezo-buzzer',
    name: 'Piezo Active Buzzer',
    category: 'actuators',
    description:
      'Piezoelectric acoustic transducer for alarms, tones, and audible feedback.',
    color: '#0f172a',
    shape: 'cylinder',
    dimensions: [0.2, 0.2, 0.16],
    metalness: 0.2,
    roughness: 0.5,
    ports: [
      { id: 'POS', label: 'Positive (+)', localPos: [-0.07, -0.1, 0], kind: 'electrical' },
      { id: 'NEG', label: 'Negative (-)', localPos: [0.07, -0.1, 0], kind: 'electrical' },
    ],
    specs: {
      Frequency: '2.7 kHz',
      SPL: '85 dB @ 10 cm',
      Voltage: '3.3V - 5V',
    },
  },

  // =========================================================================
  // 4. Robotics & Aerospace
  // =========================================================================
  {
    id: 'robot-arm-link',
    name: '6-DOF Arm Link Segment',
    category: 'robotics',
    description:
      'Anodized aluminum structural manipulator arm link with dual rotational joint mounts.',
    color: '#64748b',
    shape: 'box',
    dimensions: [0.26, 1.1, 0.26],
    metalness: 0.7,
    roughness: 0.3,
    ports: [
      { id: 'BASE_JOINT', label: 'Base Joint', localPos: [0, -0.55, 0], kind: 'mechanical' },
      { id: 'TIP_JOINT', label: 'Tip Joint', localPos: [0, 0.55, 0], kind: 'mechanical' },
    ],
    specs: {
      Material: '6061-T6 Aluminum',
      Length: '220 mm',
      Payload: '2.5 kg',
    },
  },
  {
    id: 'chassis-plate',
    name: 'Rover Chassis Plate',
    category: 'robotics',
    description:
      'CNC-milled structural rover deck with four corner suspension/motor mounting points.',
    color: '#334155',
    shape: 'box',
    dimensions: [1.6, 0.12, 2.2],
    metalness: 0.65,
    roughness: 0.38,
    ports: [
      { id: 'MOUNT_FL', label: 'Front-Left Mount', localPos: [-0.75, -0.06, -0.95], kind: 'mechanical' },
      { id: 'MOUNT_FR', label: 'Front-Right Mount', localPos: [0.75, -0.06, -0.95], kind: 'mechanical' },
      { id: 'MOUNT_RL', label: 'Rear-Left Mount', localPos: [-0.75, -0.06, 0.95], kind: 'mechanical' },
      { id: 'MOUNT_RR', label: 'Rear-Right Mount', localPos: [0.75, -0.06, 0.95], kind: 'mechanical' },
    ],
    specs: {
      Material: 'Carbon-Reinforced Alloy',
      Footprint: '160 x 220 mm',
      Mounts: '4x M4 Pattern',
    },
  },
  {
    id: 'wheel-rubber',
    name: 'All-Terrain Rubber Wheel',
    category: 'robotics',
    description:
      'High-traction treaded rubber tire with keyed central hub for DC motor axles.',
    color: '#18181b',
    shape: 'cylinder',
    dimensions: [0.42, 0.42, 0.22],
    metalness: 0.1,
    roughness: 0.85,
    ports: [
      { id: 'HUB', label: 'Center Hub', localPos: [0, 0, 0], kind: 'mechanical' },
    ],
    specs: {
      Diameter: '84 mm',
      Width: '22 mm',
      Compound: 'High-Grip Elastomer',
    },
  },
  {
    id: 'rocket-thruster',
    name: 'De Laval Rocket Thruster',
    category: 'robotics',
    description:
      'Convergent-divergent bell nozzle for high-velocity bipropellant exhaust expansion.',
    color: '#475569',
    shape: 'cone',
    dimensions: [0.22, 0.52, 0.9],
    metalness: 0.85,
    roughness: 0.25,
    ports: [
      { id: 'FUEL_IN', label: 'Propellant Inlet', localPos: [0, 0.45, 0], kind: 'fluid' },
      { id: 'IGNITE', label: 'Igniter Signal', localPos: [0.22, 0.28, 0], kind: 'electrical' },
    ],
    specs: {
      'Expansion Ratio': '16:1',
      Material: 'Inconel 718',
      'Chamber Pressure': '6.8 MPa',
    },
  },
  {
    id: 'propellant-tank',
    name: 'Cryogenic Propellant Tank',
    category: 'robotics',
    description:
      'Pressurized cylindrical aerospace tank with bottom feed outlet for thruster assemblies.',
    color: '#e2e8f0',
    shape: 'cylinder',
    dimensions: [0.55, 0.55, 1.5],
    metalness: 0.6,
    roughness: 0.3,
    ports: [
      { id: 'OUTLET', label: 'Feed Outlet', localPos: [0, -0.75, 0], kind: 'fluid' },
    ],
    specs: {
      Volume: '120 L',
      Material: 'Al-Li 2195',
      'Max Pressure': '3.5 MPa',
    },
  },

  // =========================================================================
  // 5. Voxels
  // =========================================================================
  {
    id: 'voxel-block',
    name: 'Modular Voxel Block',
    category: 'voxels',
    description:
      'Unit 3D structural voxel block with four-way snap ports for rapid spatial prototyping.',
    color: '#6366f1',
    shape: 'box',
    dimensions: [0.6, 0.6, 0.6],
    metalness: 0.15,
    roughness: 0.45,
    ports: [
      { id: 'TOP', label: 'Top Face', localPos: [0, 0.3, 0], kind: 'voxel' },
      { id: 'BOTTOM', label: 'Bottom Face', localPos: [0, -0.3, 0], kind: 'voxel' },
      { id: 'LEFT', label: 'Left Face', localPos: [-0.3, 0, 0], kind: 'voxel' },
      { id: 'RIGHT', label: 'Right Face', localPos: [0.3, 0, 0], kind: 'voxel' },
    ],
    specs: {
      Grid: '0.6u Cubic',
      Material: 'ABS Polymer',
    },
  },
];

function computeExplodeVector(
  position: [number, number, number]
): [number, number, number] {
  const [x, y, z] = position;
  const radialDist = Math.hypot(x, z);
  const round3 = (n: number) => Math.round(n * 1000) / 1000;

  if (radialDist > 0.01) {
    const scale = 1.4;
    return [
      round3((x / radialDist) * scale),
      round3(Math.max(0.4, y * 0.6 + 0.5)),
      round3((z / radialDist) * scale),
    ];
  }

  return [0, round3(0.8 + Math.max(0, y * 0.4)), 0];
}

function generateUniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createPartFromCatalog(
  item: CatalogItem,
  position: [number, number, number],
  customColor?: string
): PartNode {
  return {
    id: generateUniqueId(item.id),
    name: item.name,
    category: item.category,
    catalogType: item.id,
    shape: item.shape,
    dimensions: [...item.dimensions],
    color: customColor ?? item.color,
    ...(item.metalness !== undefined ? { metalness: item.metalness } : {}),
    ...(item.roughness !== undefined ? { roughness: item.roughness } : {}),
    ...(item.emissive !== undefined ? { emissive: item.emissive } : {}),
    position: [...position],
    explodeVector: computeExplodeVector(position),
    ports: item.ports.map((port) => ({
      ...port,
      localPos: [...port.localPos],
    })),
    specs: { ...item.specs },
  };
}

export function createCustomGltfPart(
  name: string,
  gltfUrl: string,
  position: [number, number, number]
): PartNode {
  const ext = gltfUrl.split('?')[0].split('.').pop()?.toUpperCase() ?? 'GLTF';
  return {
    id: generateUniqueId('custom-gltf'),
    name,
    category: 'custom',
    gltfUrl,
    shape: 'box',
    dimensions: [1, 1, 1],
    color: '#94a3b8',
    metalness: 0.3,
    roughness: 0.5,
    position: [...position],
    explodeVector: computeExplodeVector(position),
    ports: [],
    specs: {
      Source: 'User Imported 3D Model',
      Format: ext,
    },
  };
}

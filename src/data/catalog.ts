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
  {
    id: 'arduino-nano',
    name: 'Arduino Nano V3',
    category: 'mcu',
    description:
      'Compact breadboard-friendly ATmega328P microcontroller board with Mini-USB and 22 digital/analog I/O pins.',
    color: '#0e7490',
    shape: 'pcb',
    dimensions: [0.9, 0.08, 0.36],
    metalness: 0.28,
    roughness: 0.52,
    ports: [
      { id: 'D13', label: 'D13 (SCK)', localPos: [-0.36, 0.06, -0.14], kind: 'electrical' },
      { id: 'D9', label: 'D9 (PWM)', localPos: [-0.12, 0.06, -0.14], kind: 'electrical' },
      { id: 'D5', label: 'D5 (PWM)', localPos: [0.12, 0.06, -0.14], kind: 'electrical' },
      { id: 'A0', label: 'A0 (Analog)', localPos: [0.36, 0.06, 0.14], kind: 'electrical' },
      { id: '5V', label: '5V Out', localPos: [-0.12, 0.06, 0.14], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.12, 0.06, 0.14], kind: 'electrical' },
    ],
    specs: {
      MCU: 'ATmega328P',
      'Operating Voltage': '5V',
      'Clock Speed': '16 MHz',
      'Digital I/O': '14 (6 PWM)',
      'Analog In': '8',
      'Form Factor': '45 × 18 mm',
    },
  },
  {
    id: 'arduino-mega',
    name: 'Arduino Mega 2560',
    category: 'mcu',
    description:
      'High-I/O ATmega2560 development board for robotics, CNC, and complex control systems with 4 hardware UARTs.',
    color: '#0369a1',
    shape: 'pcb',
    dimensions: [2.0, 0.12, 1.06],
    metalness: 0.25,
    roughness: 0.55,
    ports: [
      { id: 'D13', label: 'D13 (PWM)', localPos: [-0.72, 0.08, -0.45], kind: 'electrical' },
      { id: 'D22', label: 'D22 (GPIO)', localPos: [0.75, 0.08, -0.45], kind: 'electrical' },
      { id: 'TX1', label: 'TX1 (Serial1)', localPos: [0.35, 0.08, -0.45], kind: 'electrical' },
      { id: 'RX1', label: 'RX1 (Serial1)', localPos: [0.52, 0.08, -0.45], kind: 'electrical' },
      { id: 'SDA', label: 'SDA (D20)', localPos: [-0.25, 0.08, -0.45], kind: 'electrical' },
      { id: 'SCL', label: 'SCL (D21)', localPos: [-0.08, 0.08, -0.45], kind: 'electrical' },
      { id: 'A0', label: 'A0 (Analog)', localPos: [0.45, 0.08, 0.45], kind: 'electrical' },
      { id: '5V', label: '5V Out', localPos: [-0.45, 0.08, 0.45], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.2, 0.08, 0.45], kind: 'electrical' },
    ],
    specs: {
      MCU: 'ATmega2560',
      'Operating Voltage': '5V',
      'Clock Speed': '16 MHz',
      'Digital I/O': '54 (15 PWM)',
      'Analog In': '16',
      Flash: '256 KB',
    },
  },
  {
    id: 'raspberry-pi-pico',
    name: 'Raspberry Pi Pico',
    category: 'mcu',
    description:
      'Dual-core ARM Cortex-M0+ RP2040 microcontroller board with programmable I/O (PIO) state machines.',
    color: '#15803d',
    shape: 'pcb',
    dimensions: [1.02, 0.08, 0.42],
    metalness: 0.25,
    roughness: 0.5,
    ports: [
      { id: 'GP0', label: 'GP0 (UART TX)', localPos: [-0.42, 0.06, -0.17], kind: 'electrical' },
      { id: 'GP1', label: 'GP1 (UART RX)', localPos: [-0.26, 0.06, -0.17], kind: 'electrical' },
      { id: 'GP15', label: 'GP15 (PWM)', localPos: [0.36, 0.06, -0.17], kind: 'electrical' },
      { id: 'GP26', label: 'GP26 (ADC0)', localPos: [0.36, 0.06, 0.17], kind: 'electrical' },
      { id: '3V3', label: '3V3 Out', localPos: [-0.1, 0.06, 0.17], kind: 'electrical' },
      { id: 'VBUS', label: 'VBUS (5V)', localPos: [-0.36, 0.06, 0.17], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.12, 0.06, 0.17], kind: 'electrical' },
    ],
    specs: {
      SoC: 'RP2040 Dual Cortex-M0+',
      'Clock Speed': '133 MHz',
      'Operating Voltage': '3.3V',
      SRAM: '264 KB',
      Flash: '2 MB QSPI',
    },
  },
  {
    id: 'stm32-bluepill',
    name: 'STM32F103 Blue Pill',
    category: 'mcu',
    description:
      'High-performance 32-bit ARM Cortex-M3 development board with dual 12-bit ADCs, CAN bus, and hardware timers.',
    color: '#1d4ed8',
    shape: 'pcb',
    dimensions: [1.06, 0.08, 0.45],
    metalness: 0.3,
    roughness: 0.48,
    ports: [
      { id: 'PA9', label: 'PA9 (TX1)', localPos: [-0.38, 0.06, -0.18], kind: 'electrical' },
      { id: 'PA10', label: 'PA10 (RX1)', localPos: [-0.18, 0.06, -0.18], kind: 'electrical' },
      { id: 'PB6', label: 'PB6 (SCL1)', localPos: [0.15, 0.06, -0.18], kind: 'electrical' },
      { id: 'PB7', label: 'PB7 (SDA1)', localPos: [0.35, 0.06, -0.18], kind: 'electrical' },
      { id: '3V3', label: '3V3 Out', localPos: [-0.35, 0.06, 0.18], kind: 'electrical' },
      { id: '5V', label: '5V', localPos: [0.0, 0.06, 0.18], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.35, 0.06, 0.18], kind: 'electrical' },
    ],
    specs: {
      MCU: 'STM32F103C8T6 (Cortex-M3)',
      'Clock Speed': '72 MHz',
      'Operating Voltage': '3.3V',
      Flash: '64 KB',
      Interfaces: 'CAN, 2× I2C, 2× SPI, 3× UART',
    },
  },
  {
    id: 'lipo-3s-11v',
    name: '3S 11.1V LiPo Battery',
    category: 'mcu',
    description:
      'High-discharge 3-cell Lithium Polymer pack with XT60 power output and 4-pin JST-XH balance lead.',
    color: '#0f172a',
    shape: 'box',
    dimensions: [1.35, 0.36, 0.56],
    metalness: 0.25,
    roughness: 0.45,
    ports: [
      { id: 'VCC', label: '+11.1V (XT60+)', localPos: [-0.7, 0.05, -0.1], kind: 'electrical' },
      { id: 'GND', label: 'GND (XT60-)', localPos: [-0.7, 0.05, 0.1], kind: 'electrical' },
      { id: 'BAL', label: 'Balance Lead', localPos: [0.7, 0.05, 0], kind: 'electrical' },
    ],
    specs: {
      Voltage: '11.1V Nominal (12.6V Max)',
      Capacity: '2200 mAh',
      'Discharge Rate': '35C Continuous',
      Connector: 'XT60 + JST-XH',
    },
  },
  {
    id: 'buck-lm2596',
    name: 'LM2596 DC-DC Buck Converter',
    category: 'mcu',
    description:
      'Adjustable step-down switching voltage regulator with multi-turn trimmer potentiometer for high-efficiency rails.',
    color: '#0f766e',
    shape: 'pcb',
    dimensions: [0.86, 0.22, 0.42],
    metalness: 0.4,
    roughness: 0.45,
    ports: [
      { id: 'IN_POS', label: 'IN+ (4-40V)', localPos: [-0.38, 0.12, -0.14], kind: 'electrical' },
      { id: 'IN_NEG', label: 'IN- (GND)', localPos: [-0.38, 0.12, 0.14], kind: 'electrical' },
      { id: 'OUT_POS', label: 'OUT+ (1.25-35V)', localPos: [0.38, 0.12, -0.14], kind: 'electrical' },
      { id: 'OUT_NEG', label: 'OUT- (GND)', localPos: [0.38, 0.12, 0.14], kind: 'electrical' },
    ],
    specs: {
      'Input Voltage': '4.0V - 40V DC',
      'Output Voltage': '1.25V - 35V Adj.',
      'Max Current': '3 A (2 A Continuous)',
      Efficiency: 'Up to 92%',
    },
  },
  {
    id: 'nrf24l01-rf',
    name: 'nRF24L01+ 2.4GHz RF Module',
    category: 'mcu',
    description:
      'Ultra-low-power 2.4 GHz ISM-band wireless transceiver communicating over SPI for telemetry and remote control.',
    color: '#1e293b',
    shape: 'pcb',
    dimensions: [0.58, 0.08, 0.3],
    metalness: 0.35,
    roughness: 0.48,
    ports: [
      { id: 'VCC', label: 'VCC (3.3V)', localPos: [-0.24, 0.05, -0.1], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.24, 0.05, 0.1], kind: 'electrical' },
      { id: 'CE', label: 'CE', localPos: [-0.08, 0.05, -0.1], kind: 'electrical' },
      { id: 'CSN', label: 'CSN', localPos: [-0.08, 0.05, 0.1], kind: 'electrical' },
      { id: 'SCK', label: 'SCK', localPos: [0.08, 0.05, -0.1], kind: 'electrical' },
      { id: 'MOSI', label: 'MOSI', localPos: [0.08, 0.05, 0.1], kind: 'electrical' },
      { id: 'MISO', label: 'MISO', localPos: [0.24, 0.05, -0.1], kind: 'electrical' },
    ],
    specs: {
      Frequency: '2.4 GHz ISM Band',
      'Data Rate': '250 kbps / 1 / 2 Mbps',
      Interface: 'SPI',
      Voltage: '1.9V - 3.6V (3.3V Nom.)',
    },
  },
  {
    id: 'hc05-bluetooth',
    name: 'HC-05 Bluetooth Transceiver',
    category: 'mcu',
    description:
      'Classic Bluetooth 2.0+EDR serial port profile (SPP) wireless bridge for UART telemetry and mobile control.',
    color: '#1e40af',
    shape: 'pcb',
    dimensions: [0.74, 0.1, 0.32],
    metalness: 0.3,
    roughness: 0.5,
    ports: [
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.33, 0.06, -0.1], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.33, 0.06, -0.02], kind: 'electrical' },
      { id: 'TXD', label: 'TXD', localPos: [-0.33, 0.06, 0.06], kind: 'electrical' },
      { id: 'RXD', label: 'RXD', localPos: [-0.33, 0.06, 0.14], kind: 'electrical' },
    ],
    specs: {
      Standard: 'Bluetooth 2.0 + EDR (SPP)',
      Range: '10 m (Class 2)',
      Interface: 'UART (9600 default baud)',
      Voltage: '3.6V - 6V DC',
    },
  },
  {
    id: 'gps-neo6m',
    name: 'u-blox NEO-6M GPS Module',
    category: 'mcu',
    description:
      '50-channel satellite positioning receiver with ceramic patch antenna and backup EEPROM for autonomous navigation.',
    color: '#1d4ed8',
    shape: 'pcb',
    dimensions: [0.72, 0.16, 0.52],
    metalness: 0.35,
    roughness: 0.42,
    ports: [
      { id: 'VCC', label: 'VCC (3.3-5V)', localPos: [-0.24, 0.08, 0.22], kind: 'electrical' },
      { id: 'RX', label: 'RX', localPos: [-0.08, 0.08, 0.22], kind: 'electrical' },
      { id: 'TX', label: 'TX', localPos: [0.08, 0.08, 0.22], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.24, 0.08, 0.22], kind: 'electrical' },
    ],
    specs: {
      Chipset: 'u-blox NEO-6M',
      Channels: '50-Channel GPS L1',
      Accuracy: '2.5 m CEP',
      'Update Rate': '1 Hz (5 Hz max)',
    },
  },
  {
    id: 'sd-card-module',
    name: 'MicroSD Card Reader Module',
    category: 'mcu',
    description:
      'SPI mass-storage breakout board with onboard 3.3V regulator and level shifting for flight/sensor data logging.',
    color: '#1e3a8a',
    shape: 'pcb',
    dimensions: [0.64, 0.09, 0.44],
    metalness: 0.4,
    roughness: 0.45,
    ports: [
      { id: 'CS', label: 'CS', localPos: [-0.26, 0.06, -0.15], kind: 'electrical' },
      { id: 'SCK', label: 'SCK', localPos: [-0.26, 0.06, -0.05], kind: 'electrical' },
      { id: 'MOSI', label: 'MOSI', localPos: [-0.26, 0.06, 0.05], kind: 'electrical' },
      { id: 'MISO', label: 'MISO', localPos: [-0.26, 0.06, 0.15], kind: 'electrical' },
      { id: 'VCC', label: 'VCC (5V)', localPos: [0.26, 0.06, -0.08], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.26, 0.06, 0.08], kind: 'electrical' },
    ],
    specs: {
      Interface: 'SPI (5V Tolerant)',
      'Card Type': 'MicroSD / MicroSDHC (≤32 GB)',
      Voltage: '4.5V - 5.5V DC',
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
  {
    id: 'pir-hcsr501',
    name: 'HC-SR501 PIR Motion Sensor',
    category: 'sensors',
    description:
      'Passive infrared pyroelectric motion detector with Fresnel dome lens and adjustable delay/sensitivity pots.',
    color: '#16a34a',
    shape: 'box',
    dimensions: [0.64, 0.42, 0.48],
    metalness: 0.15,
    roughness: 0.55,
    ports: [
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.14, -0.22, 0], kind: 'electrical' },
      { id: 'OUT', label: 'OUT (Digital)', localPos: [0, -0.22, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.14, -0.22, 0], kind: 'electrical' },
    ],
    specs: {
      Range: '3 m - 7 m (Adjustable)',
      Angle: '110° Cone',
      Voltage: '4.5V - 20V DC',
      Output: '3.3V TTL High/Low',
    },
  },
  {
    id: 'mq2-gas',
    name: 'MQ-2 Gas & Smoke Sensor',
    category: 'sensors',
    description:
      'Tin-dioxide chemiresistive gas sensor detecting LPG, methane, hydrogen, alcohol, and combustible smoke.',
    color: '#64748b',
    shape: 'cylinder',
    dimensions: [0.22, 0.22, 0.42],
    metalness: 0.72,
    roughness: 0.35,
    ports: [
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.12, -0.22, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.04, -0.22, 0], kind: 'electrical' },
      { id: 'DO', label: 'DO (Digital)', localPos: [0.04, -0.22, 0], kind: 'electrical' },
      { id: 'AO', label: 'AO (Analog)', localPos: [0.12, -0.22, 0], kind: 'electrical' },
    ],
    specs: {
      Gases: 'LPG, Propane, CH4, H2, Smoke',
      Range: '300 - 10,000 ppm',
      'Heater Voltage': '5V DC',
    },
  },
  {
    id: 'ir-obstacle',
    name: 'IR Obstacle Avoidance Sensor',
    category: 'sensors',
    description:
      'Active infrared emitter/photodiode pair with LM393 comparator for line-following and short-range detection.',
    color: '#1e3a8a',
    shape: 'pcb',
    dimensions: [0.64, 0.14, 0.28],
    metalness: 0.25,
    roughness: 0.5,
    ports: [
      { id: 'OUT', label: 'OUT (Digital)', localPos: [-0.28, 0.06, -0.08], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.28, 0.06, 0.0], kind: 'electrical' },
      { id: 'VCC', label: 'VCC (3.3-5V)', localPos: [-0.28, 0.06, 0.08], kind: 'electrical' },
    ],
    specs: {
      Range: '2 cm - 30 cm',
      Angle: '35° Effective',
      Comparator: 'LM393',
      Voltage: '3.3V - 5V DC',
    },
  },
  {
    id: 'soil-moisture',
    name: 'Capacitive Soil Moisture Sensor',
    category: 'sensors',
    description:
      'Corrosion-resistant capacitive probe outputting analog voltage proportional to volumetric soil water content.',
    color: '#1f2937',
    shape: 'pcb',
    dimensions: [0.38, 0.06, 1.3],
    metalness: 0.2,
    roughness: 0.58,
    ports: [
      { id: 'AOUT', label: 'AOUT (Analog)', localPos: [-0.1, 0.04, -0.58], kind: 'electrical' },
      { id: 'VCC', label: 'VCC (3.3-5V)', localPos: [0, 0.04, -0.58], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.1, 0.04, -0.58], kind: 'electrical' },
    ],
    specs: {
      Principle: 'Capacitive Sensing',
      Output: 'Analog (1.2V wet - 3.0V dry)',
      Voltage: '3.3V - 5.5V DC',
    },
  },
  {
    id: 'hx711-loadcell',
    name: 'HX711 Load Cell Amplifier',
    category: 'sensors',
    description:
      '24-bit precision ADC designed for Wheatstone bridge weight scales and aerospace thrust-stand strain gauges.',
    color: '#15803d',
    shape: 'pcb',
    dimensions: [0.68, 0.08, 0.42],
    metalness: 0.3,
    roughness: 0.5,
    ports: [
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.28, 0.05, -0.14], kind: 'electrical' },
      { id: 'SCK', label: 'SCK (PD_SCK)', localPos: [-0.28, 0.05, -0.05], kind: 'electrical' },
      { id: 'DT', label: 'DT (DOUT)', localPos: [-0.28, 0.05, 0.05], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.28, 0.05, 0.14], kind: 'electrical' },
      { id: 'BRIDGE', label: 'Load Cell E+/A+', localPos: [0.28, 0.05, 0], kind: 'electrical' },
    ],
    specs: {
      Resolution: '24-Bit ADC',
      Gain: 'Selectable 32 / 64 / 128',
      'Sample Rate': '10 SPS / 80 SPS',
      Voltage: '2.7V - 5.5V DC',
    },
  },
  {
    id: 'bmp280-baro',
    name: 'BMP280 Barometric Pressure',
    category: 'sensors',
    description:
      'High-accuracy digital barometer and temperature sensor for drone altimetry, variometers, and weather stations.',
    color: '#6b21a8',
    shape: 'pcb',
    dimensions: [0.3, 0.06, 0.24],
    metalness: 0.35,
    roughness: 0.45,
    ports: [
      { id: 'VCC', label: 'VCC (3.3V)', localPos: [-0.1, 0.04, 0.09], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.03, 0.04, 0.09], kind: 'electrical' },
      { id: 'SCL', label: 'SCL', localPos: [0.03, 0.04, 0.09], kind: 'electrical' },
      { id: 'SDA', label: 'SDA', localPos: [0.1, 0.04, 0.09], kind: 'electrical' },
    ],
    specs: {
      Pressure: '300 - 1100 hPa (±1 hPa)',
      Altitude: '±1 m Relative Accuracy',
      Interface: 'I2C / SPI',
      Voltage: '1.8V - 3.6V DC',
    },
  },
  {
    id: 'bme680-env',
    name: 'BME680 4-in-1 Env & VOC',
    category: 'sensors',
    description:
      'Integrated gas (VOC/IAQ), barometric pressure, humidity, and temperature environmental sensor module.',
    color: '#0e7490',
    shape: 'pcb',
    dimensions: [0.38, 0.06, 0.3],
    metalness: 0.35,
    roughness: 0.45,
    ports: [
      { id: 'VCC', label: 'VCC (3.3-5V)', localPos: [-0.13, 0.04, 0.11], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.04, 0.04, 0.11], kind: 'electrical' },
      { id: 'SCL', label: 'SCL', localPos: [0.04, 0.04, 0.11], kind: 'electrical' },
      { id: 'SDA', label: 'SDA', localPos: [0.13, 0.04, 0.11], kind: 'electrical' },
    ],
    specs: {
      Metrics: 'Temp, Humidity, Pressure, Gas (VOC)',
      Interface: 'I2C / SPI',
      Humidity: '±3% RH',
      Voltage: '3.3V - 5V DC',
    },
  },
  {
    id: 'rotary-encoder',
    name: 'KY-040 Rotary Encoder',
    category: 'sensors',
    description:
      'Incremental quadrature rotary encoder with push-button detent for PID tuning, menus, and precision angular input.',
    color: '#0f172a',
    shape: 'cylinder',
    dimensions: [0.22, 0.22, 0.34],
    metalness: 0.65,
    roughness: 0.32,
    ports: [
      { id: 'CLK', label: 'CLK (A)', localPos: [-0.12, -0.18, 0], kind: 'electrical' },
      { id: 'DT', label: 'DT (B)', localPos: [-0.06, -0.18, 0], kind: 'electrical' },
      { id: 'SW', label: 'SW (Button)', localPos: [0, -0.18, 0], kind: 'electrical' },
      { id: 'VCC', label: 'VCC (+)', localPos: [0.06, -0.18, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.12, -0.18, 0], kind: 'electrical' },
    ],
    specs: {
      'Pulses/Rev': '20 Detents',
      Output: 'Quadrature A/B + Push SW',
      Voltage: '5V DC',
    },
  },
  {
    id: 'analog-joystick',
    name: 'Dual-Axis Analog Joystick',
    category: 'sensors',
    description:
      'Two-axis self-centering thumbstick potentiometer module with integrated select push-button for robotics teleoperation.',
    color: '#1e293b',
    shape: 'box',
    dimensions: [0.52, 0.44, 0.56],
    metalness: 0.2,
    roughness: 0.55,
    ports: [
      { id: 'GND', label: 'GND', localPos: [-0.22, -0.18, 0.22], kind: 'electrical' },
      { id: 'VCC', label: '+5V', localPos: [-0.11, -0.18, 0.22], kind: 'electrical' },
      { id: 'VRX', label: 'VRx (X-Axis)', localPos: [0, -0.18, 0.22], kind: 'electrical' },
      { id: 'VRY', label: 'VRy (Y-Axis)', localPos: [0.11, -0.18, 0.22], kind: 'electrical' },
      { id: 'SW', label: 'SW (Click)', localPos: [0.22, -0.18, 0.22], kind: 'electrical' },
    ],
    specs: {
      Axes: '2 Analog (10kΩ Pots) + 1 Digital',
      Voltage: '5V DC',
      Travel: '±60° Auto-Centering',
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
  {
    id: 'l298n-hbridge',
    name: 'L298N Dual H-Bridge Driver',
    category: 'actuators',
    description:
      'High-power dual full-bridge motor driver module with finned heatsink for bidirectional DC and stepper control.',
    color: '#b91c1c',
    shape: 'pcb',
    dimensions: [0.86, 0.42, 0.86],
    metalness: 0.45,
    roughness: 0.4,
    ports: [
      { id: 'IN1', label: 'IN1', localPos: [-0.22, 0.14, 0.38], kind: 'electrical' },
      { id: 'IN2', label: 'IN2', localPos: [-0.08, 0.14, 0.38], kind: 'electrical' },
      { id: 'IN3', label: 'IN3', localPos: [0.08, 0.14, 0.38], kind: 'electrical' },
      { id: 'IN4', label: 'IN4', localPos: [0.22, 0.14, 0.38], kind: 'electrical' },
      { id: 'VCC', label: '12V Motor In', localPos: [-0.36, 0.14, -0.32], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.18, 0.14, -0.32], kind: 'electrical' },
      { id: 'OUT_A', label: 'Motor A Out', localPos: [-0.38, 0.14, 0.08], kind: 'electrical' },
      { id: 'OUT_B', label: 'Motor B Out', localPos: [0.38, 0.14, 0.08], kind: 'electrical' },
    ],
    specs: {
      'Drive Voltage': '5V - 35V DC',
      'Peak Current': '2 A per Channel',
      Channels: '2× DC or 1× Bipolar Stepper',
    },
  },
  {
    id: 'a4988-stepper-driver',
    name: 'A4988 Stepper Motor Driver',
    category: 'actuators',
    description:
      'Microstepping bipolar stepper driver carrier board supporting up to 1/16 step resolution for 3D printers and CNC.',
    color: '#991b1b',
    shape: 'pcb',
    dimensions: [0.42, 0.14, 0.32],
    metalness: 0.35,
    roughness: 0.45,
    ports: [
      { id: 'STEP', label: 'STEP', localPos: [-0.16, 0.08, -0.12], kind: 'electrical' },
      { id: 'DIR', label: 'DIR', localPos: [-0.04, 0.08, -0.12], kind: 'electrical' },
      { id: 'VDD', label: 'VDD (Logic)', localPos: [0.1, 0.08, -0.12], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.16, 0.08, 0.12], kind: 'electrical' },
      { id: 'VMOT', label: 'VMOT (8-35V)', localPos: [-0.16, 0.08, 0.12], kind: 'electrical' },
      { id: 'COIL', label: '2B/2A/1A/1B', localPos: [0, 0.08, 0.12], kind: 'electrical' },
    ],
    specs: {
      'Motor Supply': '8V - 35V DC',
      'Max Current': '2 A / Coil (with heatsink)',
      Microstepping: 'Full, 1/2, 1/4, 1/8, 1/16',
    },
  },
  {
    id: 'relay-5v-1ch',
    name: '5V 1-Channel Relay Module',
    category: 'actuators',
    description:
      'Opto-isolated electromechanical relay switch allowing microcontrollers to control high-voltage AC/DC loads.',
    color: '#2563eb',
    shape: 'box',
    dimensions: [0.76, 0.34, 0.48],
    metalness: 0.25,
    roughness: 0.45,
    ports: [
      { id: 'IN', label: 'IN (Trigger)', localPos: [-0.34, -0.1, -0.12], kind: 'electrical' },
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.34, -0.1, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [-0.34, -0.1, 0.12], kind: 'electrical' },
      { id: 'COM', label: 'COM', localPos: [0.34, -0.1, -0.12], kind: 'electrical' },
      { id: 'NO', label: 'NO (Normally Open)', localPos: [0.34, -0.1, 0.12], kind: 'electrical' },
    ],
    specs: {
      'Coil Voltage': '5V DC',
      'Contact Rating': '10 A @ 250V AC / 30V DC',
      Isolation: 'Optocoupler',
    },
  },
  {
    id: 'mosfet-irfz44n',
    name: 'IRFZ44N N-Channel MOSFET',
    category: 'actuators',
    description:
      'High-current TO-220 power MOSFET for fast PWM switching of motors, solenoids, LED strips, and heaters.',
    color: '#1e293b',
    shape: 'box',
    dimensions: [0.24, 0.36, 0.1],
    metalness: 0.55,
    roughness: 0.35,
    ports: [
      { id: 'GATE', label: 'Gate (G)', localPos: [-0.08, -0.2, 0], kind: 'electrical' },
      { id: 'DRAIN', label: 'Drain (D)', localPos: [0, -0.2, 0], kind: 'electrical' },
      { id: 'SOURCE', label: 'Source (S)', localPos: [0.08, -0.2, 0], kind: 'electrical' },
    ],
    specs: {
      Vds: '55 V',
      Id: '49 A Continuous',
      'Rds(on)': '17.5 mΩ',
      Package: 'TO-220AB',
    },
  },
  {
    id: 'stepper-nema17',
    name: 'NEMA 17 Stepper Motor',
    category: 'actuators',
    description:
      'Precision 1.8°/step bipolar hybrid stepper motor with high holding torque for robotic joints and linear stages.',
    color: '#1e293b',
    shape: 'box',
    dimensions: [0.68, 0.68, 0.72],
    metalness: 0.65,
    roughness: 0.35,
    ports: [
      { id: 'COIL_A', label: 'Coil A (+/-)', localPos: [-0.14, -0.35, 0.2], kind: 'electrical' },
      { id: 'COIL_B', label: 'Coil B (+/-)', localPos: [0.14, -0.35, 0.2], kind: 'electrical' },
      { id: 'SHAFT', label: '5mm D-Shaft', localPos: [0, 0.42, 0], kind: 'mechanical' },
    ],
    specs: {
      'Step Angle': '1.8° (200 steps/rev)',
      'Holding Torque': '4.2 kg·cm (0.42 N·m)',
      Current: '1.5 A / Phase',
      Frame: '42 × 42 mm',
    },
  },
  {
    id: 'bldc-motor-esc',
    name: 'BLDC Motor + 30A ESC',
    category: 'actuators',
    description:
      'High-KV brushless outrunner motor assembly for quadcopters and high-thrust aerospace propulsion rigs.',
    color: '#b45309',
    shape: 'cylinder',
    dimensions: [0.32, 0.32, 0.38],
    metalness: 0.78,
    roughness: 0.28,
    ports: [
      { id: 'PWM', label: 'ESC PWM Signal', localPos: [-0.18, -0.2, 0], kind: 'electrical' },
      { id: 'VCC', label: 'LiPo +11.1V', localPos: [0.08, -0.2, 0.08], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.18, -0.2, -0.04], kind: 'electrical' },
      { id: 'SHAFT', label: 'Prop Shaft', localPos: [0, 0.24, 0], kind: 'mechanical' },
    ],
    specs: {
      'KV Rating': '2300 KV',
      ESC: '30 A BLHeli_S',
      Voltage: '2S - 4S LiPo',
      Thrust: 'Up to 1.0 kgf',
    },
  },
  {
    id: 'oled-ssd1306',
    name: '0.96" OLED Display (SSD1306)',
    category: 'actuators',
    description:
      'Crisp 128×64 pixel self-emissive monochrome I2C OLED screen for telemetry readouts and embedded GUIs.',
    color: '#0f172a',
    shape: 'pcb',
    dimensions: [0.58, 0.06, 0.56],
    metalness: 0.25,
    roughness: 0.3,
    emissive: '#38bdf8',
    ports: [
      { id: 'GND', label: 'GND', localPos: [-0.18, 0.04, -0.24], kind: 'electrical' },
      { id: 'VCC', label: 'VCC (3.3-5V)', localPos: [-0.06, 0.04, -0.24], kind: 'electrical' },
      { id: 'SCL', label: 'SCL', localPos: [0.06, 0.04, -0.24], kind: 'electrical' },
      { id: 'SDA', label: 'SDA', localPos: [0.18, 0.04, -0.24], kind: 'electrical' },
    ],
    specs: {
      Resolution: '128 × 64 px',
      Driver: 'SSD1306',
      Interface: 'I2C (0x3C)',
      Voltage: '3.3V - 5V DC',
    },
  },
  {
    id: 'lcd-16x2-i2c',
    name: '16×2 Character LCD (I2C)',
    category: 'actuators',
    description:
      'Classic backlit alphanumeric liquid crystal display with PCF8574 I2C backpack requiring only two signal wires.',
    color: '#166534',
    shape: 'box',
    dimensions: [1.52, 0.22, 0.68],
    metalness: 0.2,
    roughness: 0.42,
    emissive: '#4ade80',
    ports: [
      { id: 'GND', label: 'GND', localPos: [-0.7, 0.04, -0.18], kind: 'electrical' },
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.7, 0.04, -0.06], kind: 'electrical' },
      { id: 'SDA', label: 'SDA', localPos: [-0.7, 0.04, 0.06], kind: 'electrical' },
      { id: 'SCL', label: 'SCL', localPos: [-0.7, 0.04, 0.18], kind: 'electrical' },
    ],
    specs: {
      Format: '16 Chars × 2 Lines',
      Interface: 'I2C (0x27)',
      Backlight: 'LED Green/Blue',
      Voltage: '5V DC',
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
  {
    id: 'lidar-rplidar',
    name: 'RPLiDAR A1 360° Scanner',
    category: 'robotics',
    description:
      'Belt-driven 2D 360-degree laser range scanner for SLAM mapping, autonomous rovers, and obstacle avoidance.',
    color: '#0f172a',
    shape: 'cylinder',
    dimensions: [0.56, 0.56, 0.42],
    metalness: 0.45,
    roughness: 0.35,
    ports: [
      { id: 'VCC', label: 'VCC (5V)', localPos: [-0.22, -0.22, 0], kind: 'electrical' },
      { id: 'TX', label: 'TX (UART)', localPos: [-0.07, -0.22, 0], kind: 'electrical' },
      { id: 'RX', label: 'RX (UART)', localPos: [0.07, -0.22, 0], kind: 'electrical' },
      { id: 'GND', label: 'GND', localPos: [0.22, -0.22, 0], kind: 'electrical' },
      { id: 'MOUNT', label: 'Base Mount', localPos: [0, -0.22, 0], kind: 'mechanical' },
    ],
    specs: {
      Range: '0.15 m - 12 m',
      'Sample Rate': '8,000 samples/sec',
      'Scan Freq': '5.5 Hz - 10 Hz',
      Interface: 'UART (115200 baud)',
    },
  },
  {
    id: 'drone-frame-x4',
    name: 'X4 Carbon Quadcopter Frame',
    category: 'robotics',
    description:
      'Lightweight 250 mm wheelbase carbon-fiber X-configuration airframe with four motor mounting pods.',
    color: '#18181b',
    shape: 'box',
    dimensions: [2.2, 0.14, 2.2],
    metalness: 0.55,
    roughness: 0.38,
    ports: [
      { id: 'M1', label: 'Front-Left Motor', localPos: [-0.95, 0.08, -0.95], kind: 'mechanical' },
      { id: 'M2', label: 'Front-Right Motor', localPos: [0.95, 0.08, -0.95], kind: 'mechanical' },
      { id: 'M3', label: 'Rear-Left Motor', localPos: [-0.95, 0.08, 0.95], kind: 'mechanical' },
      { id: 'M4', label: 'Rear-Right Motor', localPos: [0.95, 0.08, 0.95], kind: 'mechanical' },
      { id: 'FC', label: 'Flight Controller Bay', localPos: [0, 0.08, 0], kind: 'mechanical' },
    ],
    specs: {
      Material: '3K Twill Carbon Fiber',
      Wheelbase: '250 mm Diagonal',
      Weight: '115 g',
    },
  },
  {
    id: 'propeller-carbon',
    name: '10×4.5 Carbon Propeller',
    category: 'robotics',
    description:
      'Stiff, balanced composite multirotor propeller delivering low-vibration aerodynamic lift at high RPM.',
    color: '#27272a',
    shape: 'box',
    dimensions: [1.5, 0.04, 0.18],
    metalness: 0.45,
    roughness: 0.32,
    ports: [
      { id: 'HUB', label: 'Shaft Hub', localPos: [0, -0.02, 0], kind: 'mechanical' },
    ],
    specs: {
      Size: '10 × 4.5 in',
      Material: 'Carbon Composite',
      Pitch: '4.5 in',
      Rotation: 'CW / CCW Balanced',
    },
  },
  {
    id: 'solenoid-valve',
    name: 'High-Pressure Solenoid Valve',
    category: 'robotics',
    description:
      '12V normally-closed brass/steel electromechanical fluid valve for propellant, pneumatic, and irrigation control.',
    color: '#b45309',
    shape: 'cylinder',
    dimensions: [0.28, 0.28, 0.48],
    metalness: 0.8,
    roughness: 0.28,
    ports: [
      { id: 'INLET', label: 'Fluid Inlet', localPos: [0, 0.26, 0], kind: 'fluid' },
      { id: 'OUTLET', label: 'Fluid Outlet', localPos: [0, -0.26, 0], kind: 'fluid' },
      { id: 'COIL_POS', label: 'Coil +12V', localPos: [0.22, 0.06, 0], kind: 'electrical' },
      { id: 'COIL_NEG', label: 'Coil GND', localPos: [0.22, -0.06, 0], kind: 'electrical' },
    ],
    specs: {
      Voltage: '12V DC (2.0 A)',
      Type: 'Normally Closed (2-Way)',
      'Max Pressure': '1.2 MPa',
      Port: '1/4" NPT',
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
  {
    id: 'voxel-glass',
    name: 'Optical Glass Voxel Block',
    category: 'voxels',
    description:
      'Smooth high-gloss translucent architectural voxel block for enclosures, windows, and spatial framing.',
    color: '#38bdf8',
    shape: 'box',
    dimensions: [0.6, 0.6, 0.6],
    metalness: 0.1,
    roughness: 0.08,
    ports: [
      { id: 'TOP', label: 'Top Face', localPos: [0, 0.3, 0], kind: 'voxel' },
      { id: 'BOTTOM', label: 'Bottom Face', localPos: [0, -0.3, 0], kind: 'voxel' },
      { id: 'LEFT', label: 'Left Face', localPos: [-0.3, 0, 0], kind: 'voxel' },
      { id: 'RIGHT', label: 'Right Face', localPos: [0.3, 0, 0], kind: 'voxel' },
    ],
    specs: {
      Grid: '0.6u Cubic',
      Material: 'Tempered Borosilicate Glass',
    },
  },
  {
    id: 'voxel-metal',
    name: 'Brushed Metal Voxel Block',
    category: 'voxels',
    description:
      'Structural CNC-machined titanium-alloy voxel block for heavy-duty gantries, chassis frames, and test stands.',
    color: '#94a3b8',
    shape: 'box',
    dimensions: [0.6, 0.6, 0.6],
    metalness: 0.9,
    roughness: 0.22,
    ports: [
      { id: 'TOP', label: 'Top Face', localPos: [0, 0.3, 0], kind: 'voxel' },
      { id: 'BOTTOM', label: 'Bottom Face', localPos: [0, -0.3, 0], kind: 'voxel' },
      { id: 'LEFT', label: 'Left Face', localPos: [-0.3, 0, 0], kind: 'voxel' },
      { id: 'RIGHT', label: 'Right Face', localPos: [0.3, 0, 0], kind: 'voxel' },
    ],
    specs: {
      Grid: '0.6u Cubic',
      Material: 'Brushed 6061 Aluminum',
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

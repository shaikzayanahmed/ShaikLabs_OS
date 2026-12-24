import {
  avrInstruction,
  AVRIOPort,
  AVRTimer,
  CPU,
  PinState,
  portBConfig,
  portCConfig,
  portDConfig,
  timer0Config,
} from 'avr8js';

/**
 * Deterministic 16 MHz ATmega328P hardware emulator wrapping `avr8js`.
 * Maps Port D (D0–D7), Port B (D8–D13), and Port C (A0–A5 as pins 14–19).
 */
export class AVR8HardwareBoard {
  public static readonly CLOCK_HZ = 16_000_000;
  private static readonly FLASH_WORDS = 0x4000; // 32 KB flash (16K x 16-bit words)
  private static readonly SRAM_BYTES = 2048;

  public readonly cpu: CPU;
  public readonly portB: AVRIOPort;
  public readonly portC: AVRIOPort;
  public readonly portD: AVRIOPort;
  public readonly timer0: AVRTimer;

  constructor() {
    const progMem = new Uint16Array(AVR8HardwareBoard.FLASH_WORDS);
    this.cpu = new CPU(progMem, AVR8HardwareBoard.SRAM_BYTES);
    this.portB = new AVRIOPort(this.cpu, portBConfig);
    this.portC = new AVRIOPort(this.cpu, portCConfig);
    this.portD = new AVRIOPort(this.cpu, portDConfig);
    this.timer0 = new AVRTimer(this.cpu, timer0Config);
  }

  /**
   * Parses an Intel HEX program image into ATmega328P flash memory and resets the CPU.
   */
  public loadHex(hexString: string): void {
    this.cpu.progMem.fill(0);
    const progBytes = this.cpu.progBytes;
    let extendedAddress = 0;

    const lines = hexString.split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith(':')) continue;
      if (line.length < 11) continue;

      const byteCount = Number.parseInt(line.slice(1, 3), 16);
      const address = Number.parseInt(line.slice(3, 7), 16);
      const recordType = Number.parseInt(line.slice(7, 9), 16);

      if (
        Number.isNaN(byteCount) ||
        Number.isNaN(address) ||
        Number.isNaN(recordType)
      ) {
        continue;
      }

      if (recordType === 0x00) {
        // Data record
        const dataStart = 9;
        for (let i = 0; i < byteCount; i++) {
          const offset = dataStart + i * 2;
          if (offset + 2 > line.length) break;
          const byteVal = Number.parseInt(line.slice(offset, offset + 2), 16);
          const targetAddr = extendedAddress + address + i;
          if (!Number.isNaN(byteVal) && targetAddr >= 0 && targetAddr < progBytes.length) {
            progBytes[targetAddr] = byteVal;
          }
        }
      } else if (recordType === 0x01) {
        // End of File
        break;
      } else if (recordType === 0x02 && byteCount === 2 && line.length >= 15) {
        // Extended Segment Address
        const seg = Number.parseInt(line.slice(9, 13), 16);
        if (!Number.isNaN(seg)) {
          extendedAddress = seg << 4;
        }
      } else if (recordType === 0x04 && byteCount === 2 && line.length >= 15) {
        // Extended Linear Address
        const high = Number.parseInt(line.slice(9, 13), 16);
        if (!Number.isNaN(high)) {
          extendedAddress = high << 16;
        }
      }
    }

    this.cpu.reset();
  }

  /**
   * Advances the ATmega328P CPU by `cycles` clock cycles and returns digital pin states (0..255).
   */
  public stepCycles(cycles: number): Record<number, number> {
    const stepCount = Number.isFinite(cycles) ? Math.max(0, Math.floor(cycles)) : 0;
    const targetCycles = this.cpu.cycles + stepCount;

    while (this.cpu.cycles < targetCycles) {
      avrInstruction(this.cpu);
      this.cpu.tick();
    }

    return this.readPinStates();
  }

  /**
   * Reads the current digital state (0 or 255) for Arduino Uno pins D0–D13 and A0–A5 (14–19).
   */
  public readPinStates(): Record<number, number> {
    const states: Record<number, number> = {};

    // Port D: D0..D7 (bits 0..7)
    for (let bit = 0; bit < 8; bit++) {
      states[bit] = this.portD.pinState(bit) === PinState.High ? 255 : 0;
    }

    // Port B: D8..D13 (bits 0..5)
    for (let bit = 0; bit < 6; bit++) {
      states[8 + bit] = this.portB.pinState(bit) === PinState.High ? 255 : 0;
    }

    // Port C: A0..A5 -> pins 14..19 (bits 0..5)
    for (let bit = 0; bit < 6; bit++) {
      states[14 + bit] = this.portC.pinState(bit) === PinState.High ? 255 : 0;
    }

    return states;
  }

  /**
   * Resets the CPU state and cycle counter while preserving loaded flash memory.
   */
  public reset(): void {
    this.cpu.reset();
  }
}

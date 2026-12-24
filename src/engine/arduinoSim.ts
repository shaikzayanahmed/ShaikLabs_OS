export interface ArduinoPreset {
  id: string;
  name: string;
  code: string;
}

export interface ArduinoStepResult {
  pins: Record<number, number>;
  serialLogs: string[];
}

export interface ArduinoRunner {
  compileError: string | null;
  step: (dtMs: number) => ArduinoStepResult;
}

export const ARDUINO_PRESETS: ArduinoPreset[] = [
  {
    id: 'blink-pwm-breathe',
    name: 'Blink & PWM Breathe',
    code: `const int LED_PIN = 13;
const int PWM_PIN = 9;

int ledState = LOW;
int brightness = 0;
int fadeStep = 15;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(PWM_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Blink & PWM Breathe initialized");
}

void loop() {
  ledState = (ledState == LOW) ? HIGH : LOW;
  digitalWrite(LED_PIN, ledState);

  for (int i = 0; i < 10; i++) {
    analogWrite(PWM_PIN, brightness);
    brightness += fadeStep;
    if (brightness >= 255) {
      brightness = 255;
      fadeStep = -fadeStep;
    } else if (brightness <= 0) {
      brightness = 0;
      fadeStep = -fadeStep;
    }
    delay(50);
  }

  Serial.println("D13 toggled (500ms)");
}`,
  },
  {
    id: 'dual-strobe',
    name: 'Dual Strobe',
    code: `const int RED_LED = 13;
const int GREEN_LED = 9;

void setup() {
  pinMode(RED_LED, OUTPUT);
  pinMode(GREEN_LED, OUTPUT);
  Serial.begin(9600);
  Serial.println("Dual Strobe active");
}

void loop() {
  digitalWrite(RED_LED, HIGH);
  analogWrite(GREEN_LED, 0);
  delay(120);

  digitalWrite(RED_LED, LOW);
  analogWrite(GREEN_LED, 255);
  delay(120);
}`,
  },
  {
    id: 'sos-beacon',
    name: 'SOS Beacon',
    code: `const int BEACON_PIN = 13;
const int DIT_MS = 150;
const int DAH_MS = 450;

void pulse(int durationMs) {
  digitalWrite(BEACON_PIN, HIGH);
  delay(durationMs);
  digitalWrite(BEACON_PIN, LOW);
  delay(DIT_MS);
}

void setup() {
  pinMode(BEACON_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("SOS Beacon transmitting...");
}

void loop() {
  // S: ...
  for (int i = 0; i < 3; i++) {
    pulse(DIT_MS);
  }
  delay(DIT_MS * 2);

  // O: ---
  for (int i = 0; i < 3; i++) {
    pulse(DAH_MS);
  }
  delay(DIT_MS * 2);

  // S: ...
  for (int i = 0; i < 3; i++) {
    pulse(DIT_MS);
  }

  Serial.println("... --- ... (SOS)");
  delay(1000);
}`,
  },
];

/**
 * Strips C/C++ comments while preserving string and character literals.
 */
function stripCommentsPreservingStrings(source: string): string {
  let out = '';
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // String or char literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      out += ch;
      i++;
      while (i < len) {
        const c = source[i];
        out += c;
        if (c === '\\' && i + 1 < len) {
          i++;
          out += source[i];
        } else if (c === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    // Line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') {
        i++;
      }
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}

/**
 * Applies a regex/string transform only to segments outside string literals.
 */
function transformOutsideStrings(
  source: string,
  transform: (segment: string) => string
): string {
  let out = '';
  let segmentStart = 0;
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    if (ch === '"' || ch === "'") {
      if (i > segmentStart) {
        out += transform(source.slice(segmentStart, i));
      }
      const quote = ch;
      const litStart = i;
      i++;
      while (i < len) {
        if (source[i] === '\\' && i + 1 < len) {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      out += source.slice(litStart, i);
      segmentStart = i;
      continue;
    }
    i++;
  }

  if (segmentStart < len) {
    out += transform(source.slice(segmentStart));
  }

  return out;
}

/**
 * Transpiles a subset of Arduino C++ into JavaScript generator functions.
 */
function transpileArduinoToJs(rawCode: string): string {
  const noComments = stripCommentsPreservingStrings(rawCode);

  // Collect user-defined `void fnName(...)` names (excluding setup/loop)
  const userVoidFns = new Set<string>();
  const fnDeclRegex = /\bvoid\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*\{/g;
  let match: RegExpExecArray | null;
  while ((match = fnDeclRegex.exec(noComments)) !== null) {
    const name = match[1];
    if (name !== 'setup' && name !== 'loop') {
      userVoidFns.add(name);
    }
  }

  return transformOutsideStrings(noComments, (seg) => {
    let s = seg;

    // Strip typed parameter types inside function signatures: void foo(int a, float b) -> function* foo(a, b)
    s = s.replace(
      /\bvoid\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*\{/g,
      (_full, fnName: string, params: string) => {
        const cleanParams = params
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) =>
            p
              .replace(
                /^(?:const\s+)?(?:unsigned\s+)?(?:int|float|double|long|bool|boolean|byte|char|String)\s+/,
                ''
              )
              .trim()
          )
          .join(', ');
        return `function* ${fnName}(${cleanParams}) {`;
      }
    );

    // const <type> name = expr; -> const name = expr;
    s = s.replace(
      /\bconst\s+(?:unsigned\s+)?(?:int|float|double|long|bool|boolean|byte|char|String)\s+([A-Za-z_]\w*)/g,
      'const $1'
    );

    // <type> name = expr; or <type> name; -> let name = ...
    s = s.replace(
      /\b(?:unsigned\s+)?(?:int|float|double|long|bool|boolean|byte|char|String)\s+([A-Za-z_]\w*)\s*;/g,
      'let $1 = 0;'
    );
    s = s.replace(
      /\b(?:unsigned\s+)?(?:int|float|double|long|bool|boolean|byte|char|String)\s+([A-Za-z_]\w*)/g,
      'let $1'
    );

    // Arduino API mappings
    s = s.replace(/\bSerial\.begin\s*\([^)]*\)/g, 'void 0');
    s = s.replace(/\bSerial\.println\s*\(/g, '__serialPrintln(');
    s = s.replace(/\bSerial\.print\s*\(/g, '__serialPrint(');
    s = s.replace(/\bpinMode\s*\(/g, '__pinMode(');
    s = s.replace(/\bdigitalWrite\s*\(/g, '__digitalWrite(');
    s = s.replace(/\banalogWrite\s*\(/g, '__analogWrite(');
    s = s.replace(/\bdelay\s*\(/g, 'yield __delay(');

    // Delegate calls to user-defined void generator functions via yield*
    for (const fnName of userVoidFns) {
      const callRegex = new RegExp(
        `(?<!function\\*\\s+)\\b${fnName}\\s*\\(`,
        'g'
      );
      s = s.replace(callRegex, `yield* ${fnName}(`);
    }

    return s;
  });
}

type SketchFactory = (
  __pinMode: (pin: number, mode: number) => void,
  __digitalWrite: (pin: number, val: number) => void,
  __analogWrite: (pin: number, val: number) => void,
  __delay: (ms: number) => number,
  __serialPrintln: (msg: unknown) => void,
  __serialPrint: (msg: unknown) => void,
  HIGH: number,
  LOW: number,
  OUTPUT: number,
  INPUT: number,
  INPUT_PULLUP: number
) => {
  setup?: () => Generator<number, void, unknown>;
  loop?: () => Generator<number, void, unknown>;
};

const MAX_OPS_PER_STEP = 5000;

/**
 * Compiles an Arduino C++-like sketch into a deterministic, tick-based runner.
 * Advancing time with `step(dtMs)` never blocks the UI thread.
 */
export function createArduinoRunner(code: string): ArduinoRunner {
  const pins: Record<number, number> = {};
  const pinModes: Record<number, number> = {};
  const pendingLogs: string[] = [];
  let serialPartial = '';

  const __pinMode = (pin: number, mode: number): void => {
    const p = Math.trunc(Number(pin));
    if (!Number.isFinite(p)) return;
    pinModes[p] = Number(mode) || 0;
    if (!(p in pins)) {
      pins[p] = 0;
    }
  };

  const __digitalWrite = (pin: number, val: number): void => {
    const p = Math.trunc(Number(pin));
    if (!Number.isFinite(p)) return;
    pins[p] = val ? 1 : 0;
  };

  const __analogWrite = (pin: number, val: number): void => {
    const p = Math.trunc(Number(pin));
    if (!Number.isFinite(p)) return;
    const clamped = Math.max(0, Math.min(255, Math.round(Number(val) || 0)));
    pins[p] = clamped;
  };

  const __delay = (ms: number): number => {
    const n = Number(ms);
    return Number.isFinite(n) ? Math.max(0, n) : 0;
  };

  const __serialPrintln = (msg: unknown): void => {
    const line = serialPartial + String(msg ?? '');
    serialPartial = '';
    pendingLogs.push(line);
  };

  const __serialPrint = (msg: unknown): void => {
    serialPartial += String(msg ?? '');
  };

  let setupFn: (() => Generator<number, void, unknown>) | undefined;
  let loopFn: (() => Generator<number, void, unknown>) | undefined;

  try {
    const jsBody = transpileArduinoToJs(code);
    const wrapped = `
      "use strict";
      ${jsBody}
      return {
        setup: typeof setup === "function" ? setup : undefined,
        loop: typeof loop === "function" ? loop : undefined
      };
    `;

    const factory = new Function(
      '__pinMode',
      '__digitalWrite',
      '__analogWrite',
      '__delay',
      '__serialPrintln',
      '__serialPrint',
      'HIGH',
      'LOW',
      'OUTPUT',
      'INPUT',
      'INPUT_PULLUP',
      wrapped
    ) as SketchFactory;

    const compiled = factory(
      __pinMode,
      __digitalWrite,
      __analogWrite,
      __delay,
      __serialPrintln,
      __serialPrint,
      1, // HIGH
      0, // LOW
      1, // OUTPUT
      0, // INPUT
      2 // INPUT_PULLUP
    );

    setupFn = compiled.setup;
    loopFn = compiled.loop;

    if (!setupFn) {
      return {
        compileError: 'Missing required void setup() function.',
        step: () => ({ pins: {}, serialLogs: [] }),
      };
    }
    if (!loopFn) {
      return {
        compileError: 'Missing required void loop() function.',
        step: () => ({ pins: {}, serialLogs: [] }),
      };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      compileError: `Compile error: ${message}`,
      step: () => ({ pins: {}, serialLogs: [] }),
    };
  }

  let phase: 'setup' | 'loop' = 'setup';
  let activeGen: Generator<number, void, unknown> | null = null;
  let waitRemainingMs = 0;

  const step = (dtMs: number): ArduinoStepResult => {
    let budgetMs = Number.isFinite(dtMs) ? Math.max(0, dtMs) : 0;
    let ops = 0;

    while (ops < MAX_OPS_PER_STEP) {
      if (waitRemainingMs > 0) {
        if (budgetMs >= waitRemainingMs) {
          budgetMs -= waitRemainingMs;
          waitRemainingMs = 0;
        } else {
          waitRemainingMs -= budgetMs;
          budgetMs = 0;
          break;
        }
      }

      if (!activeGen) {
        activeGen = phase === 'setup' ? setupFn!() : loopFn!();
      }

      let result: IteratorResult<number, void>;
      try {
        result = activeGen.next();
      } catch (runtimeErr) {
        const msg =
          runtimeErr instanceof Error ? runtimeErr.message : String(runtimeErr);
        pendingLogs.push(`[Runtime Error] ${msg}`);
        activeGen = null;
        break;
      }

      ops++;

      if (result.done) {
        activeGen = null;
        if (phase === 'setup') {
          phase = 'loop';
        }
        continue;
      }

      const delayMs =
        typeof result.value === 'number' && Number.isFinite(result.value)
          ? Math.max(0, result.value)
          : 0;
      waitRemainingMs = delayMs;

      if (delayMs === 0 && budgetMs === 0) {
        break;
      }
    }

    const serialLogs = pendingLogs.splice(0, pendingLogs.length);
    return {
      pins: { ...pins },
      serialLogs,
    };
  };

  return {
    compileError: null,
    step,
  };
}

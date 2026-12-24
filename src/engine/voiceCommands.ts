export type VoiceIntent =
  | 'OPEN_CATALOG'
  | 'CLOSE_CATALOG'
  | 'TOGGLE_WIRE'
  | 'EXPLODE_VIEW'
  | 'ASSEMBLE_VIEW'
  | 'TOGGLE_HOLOGRAM'
  | 'TOGGLE_PHYSICS'
  | 'OPEN_CODE'
  | 'CLOSE_CODE'
  | 'BLANK_DESK'
  | 'RESET_VIEW'
  | 'UNKNOWN';

export interface VoiceCommandResult {
  intent: VoiceIntent;
  transcript: string;
  confidence: number;
}

export type VoiceStatus = 'listening' | 'stopped' | 'unsupported' | 'error';

export interface VoiceController {
  start: () => void;
  stop: () => void;
  isSupported: boolean;
}

// Local Web Speech API typings (avoids external @types dependencies)
interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

// Ordered so more specific / closing phrases take precedence over broader ones.
const INTENT_PHRASES: ReadonlyArray<{
  intent: Exclude<VoiceIntent, 'UNKNOWN'>;
  phrases: ReadonlyArray<string>;
}> = [
  {
    intent: 'CLOSE_CATALOG',
    phrases: [
      'close catalog',
      'close catalogue',
      'hide catalog',
      'hide catalogue',
      'hide parts',
      'hide components',
      'close parts',
      'close components',
      'close inventory',
      'hide inventory',
    ],
  },
  {
    intent: 'OPEN_CATALOG',
    phrases: [
      'open catalog',
      'open catalogue',
      'show catalog',
      'show catalogue',
      'show parts',
      'open parts',
      'show components',
      'open components',
      'inventory',
      'parts list',
      'component library',
    ],
  },
  {
    intent: 'CLOSE_CODE',
    phrases: [
      'close code',
      'hide code',
      'exit code',
      'close code lab',
      'hide code lab',
      'close arduino',
      'hide arduino',
      'close editor',
    ],
  },
  {
    intent: 'OPEN_CODE',
    phrases: [
      'open code',
      'show code',
      'code lab',
      'open code lab',
      'arduino',
      'open arduino',
      'code editor',
      'open editor',
      'programming',
    ],
  },
  {
    intent: 'EXPLODE_VIEW',
    phrases: [
      'split bomb',
      'exploded view',
      'explode view',
      'explode',
      'split view',
      'split apart',
      'break apart',
      'disassemble',
      'tear down',
      'teardown',
    ],
  },
  {
    intent: 'ASSEMBLE_VIEW',
    phrases: [
      'assemble view',
      'assemble',
      'put together',
      'reassemble',
      'combine',
      'collapse view',
      'unexplode',
      'join parts',
    ],
  },
  {
    intent: 'TOGGLE_WIRE',
    phrases: [
      'wire mode',
      'connect wires',
      'toggle wire',
      'toggle wires',
      'wiring mode',
      'wireframe',
      'show wires',
      'hide wires',
      'wiring',
    ],
  },
  {
    intent: 'TOGGLE_HOLOGRAM',
    phrases: [
      'hologram mode',
      'toggle hologram',
      'hologram',
      'holographic',
      'x-ray mode',
      'x-ray',
      'xray mode',
      'xray',
      'x ray',
    ],
  },
  {
    intent: 'TOGGLE_PHYSICS',
    phrases: [
      'toggle physics',
      'physics mode',
      'physics',
      'toggle gravity',
      'gravity',
    ],
  },
  {
    intent: 'BLANK_DESK',
    phrases: [
      'blank desk',
      'clear desk',
      'clean desk',
      'empty desk',
      'new project',
      'start from scratch',
      'from scratch',
      'scratch',
      'clear workspace',
    ],
  },
  {
    intent: 'RESET_VIEW',
    phrases: [
      'reset view',
      'center camera',
      'centre camera',
      'reset camera',
      'recenter',
      're-center',
      'default view',
      'home view',
    ],
  },
];

function normalizeTranscript(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchVoiceIntent(transcript: string): VoiceIntent {
  const normalized = normalizeTranscript(transcript);
  if (!normalized) return 'UNKNOWN';

  for (const entry of INTENT_PHRASES) {
    for (const phrase of entry.phrases) {
      if (normalized.includes(phrase)) {
        return entry.intent;
      }
    }
  }

  return 'UNKNOWN';
}

const RESTART_BACKOFF_MS = 300;

const FATAL_SPEECH_ERRORS = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'bad-grammar',
  'language-not-supported',
]);

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function createVoiceController(
  onCommand: (res: VoiceCommandResult) => void,
  onStatus: (status: VoiceStatus, errorMsg?: string) => void
): VoiceController {
  const SpeechRecognitionCtor = getSpeechRecognitionCtor();
  const isSupported = SpeechRecognitionCtor !== null;

  if (!isSupported) {
    return {
      isSupported: false,
      start: () => {
        onStatus('unsupported', 'Web Speech API is not supported in this browser.');
      },
      stop: () => {
        onStatus('stopped');
      },
    };
  }

  let recognition: SpeechRecognitionLike | null = null;
  let shouldListen = false;
  let isRecognizing = false;
  let restartTimer: ReturnType<typeof setTimeout> | null = null;

  const clearRestartTimer = (): void => {
    if (restartTimer !== null) {
      clearTimeout(restartTimer);
      restartTimer = null;
    }
  };

  const ensureRecognition = (): SpeechRecognitionLike => {
    if (recognition) return recognition;

    const instance = new SpeechRecognitionCtor();
    instance.continuous = true;
    instance.interimResults = false;
    instance.lang = 'en-US';

    instance.onstart = () => {
      isRecognizing = true;
      onStatus('listening');
    };

    instance.onresult = (event: SpeechRecognitionEventLike) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result || !result.isFinal) continue;
        const alternative = result[0];
        if (!alternative) continue;

        const transcript = alternative.transcript.trim();
        const confidence = Number.isFinite(alternative.confidence)
          ? alternative.confidence
          : 0;
        const intent = matchVoiceIntent(transcript);

        onCommand({ intent, transcript, confidence });
      }
    };

    instance.onerror = (event: SpeechRecognitionErrorEventLike) => {
      const code = event.error || 'unknown';

      // Ignore aborted events triggered by our own stop() call.
      if (code === 'aborted' && !shouldListen) {
        return;
      }

      // Silence timeouts are normal in continuous listening; allow onend restart.
      if (code === 'no-speech') {
        return;
      }

      if (FATAL_SPEECH_ERRORS.has(code)) {
        shouldListen = false;
        clearRestartTimer();
        onStatus(
          'error',
          event.message ||
            (code === 'not-allowed' || code === 'service-not-allowed'
              ? 'Microphone permission denied.'
              : `Speech recognition error: ${code}`)
        );
        return;
      }

      onStatus('error', event.message || `Speech recognition error: ${code}`);
    };

    instance.onend = () => {
      isRecognizing = false;

      if (!shouldListen) {
        onStatus('stopped');
        return;
      }

      clearRestartTimer();
      restartTimer = setTimeout(() => {
        restartTimer = null;
        if (!shouldListen || isRecognizing) return;
        try {
          instance.start();
        } catch (err) {
          shouldListen = false;
          onStatus(
            'error',
            err instanceof Error ? err.message : 'Failed to restart voice recognition.'
          );
        }
      }, RESTART_BACKOFF_MS);
    };

    recognition = instance;
    return instance;
  };

  const start = (): void => {
    shouldListen = true;
    clearRestartTimer();

    const instance = ensureRecognition();
    if (isRecognizing) return;

    try {
      instance.start();
    } catch (err) {
      shouldListen = false;
      onStatus(
        'error',
        err instanceof Error ? err.message : 'Failed to start voice recognition.'
      );
    }
  };

  const stop = (): void => {
    shouldListen = false;
    clearRestartTimer();

    if (!recognition) {
      onStatus('stopped');
      return;
    }

    try {
      recognition.stop();
    } catch {
      isRecognizing = false;
      onStatus('stopped');
    }
  };

  return {
    isSupported: true,
    start,
    stop,
  };
}

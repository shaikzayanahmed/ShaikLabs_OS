import { useEffect, useRef } from 'react';

export interface DeskControlActions {
  onToggleCatalog: () => void;
  onToggleWire: () => void;
  onTogglePhysics: () => void;
  onToggleHologram: () => void;
  onToggleCode: () => void;
  onToggleVoice: () => void;
  onToggleGuide: () => void;
  onToggleSplitBomb: () => void;
  onDeleteSelected: () => void;
  onEscape: () => void;
}

export interface KeyboardShortcut {
  key: string;
  label: string;
  description: string;
}

export const KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
  { key: 'C', label: 'Catalog', description: 'Toggle the component catalog drawer' },
  { key: 'W', label: 'Wire Tool', description: 'Toggle wire routing mode' },
  { key: 'P', label: 'Physics', description: 'Toggle live physics simulation' },
  { key: 'H', label: 'Hologram', description: 'Toggle holographic inspection overlay' },
  { key: 'K', label: 'Code', description: 'Toggle the code editor panel' },
  { key: 'V', label: 'Voice', description: 'Toggle voice command assistant' },
  { key: 'G', label: 'Guide', description: 'Toggle the desk ergonomics & shortcut guide' },
  { key: 'Space', label: 'Split Bomb', description: 'Toggle exploded assembly view' },
  { key: 'Delete / Backspace', label: 'Delete', description: 'Delete the currently selected component or wire' },
  { key: 'Escape', label: 'Escape', description: 'Cancel active tool, deselect item, or close modal' },
];

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }

  return target.isContentEditable;
}

/**
 * Keyboard & spatial control ergonomics hook for ShaikLab OS.
 * Attaches a single window keydown listener and reads the latest callbacks via ref.
 */
export function useDeskControls(actions: DeskControlActions, enabled = true): void {
  const actionsRef = useRef<DeskControlActions>(actions);
  const enabledRef = useRef<boolean>(enabled);

  actionsRef.current = actions;
  enabledRef.current = enabled;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (!enabledRef.current) {
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (isEditableTarget(event.target)) {
        return;
      }

      const currentActions = actionsRef.current;

      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        currentActions.onToggleSplitBomb();
        return;
      }

      switch (event.key) {
        case 'c':
        case 'C':
          currentActions.onToggleCatalog();
          break;
        case 'w':
        case 'W':
          currentActions.onToggleWire();
          break;
        case 'p':
        case 'P':
          currentActions.onTogglePhysics();
          break;
        case 'h':
        case 'H':
          currentActions.onToggleHologram();
          break;
        case 'k':
        case 'K':
          currentActions.onToggleCode();
          break;
        case 'v':
        case 'V':
          currentActions.onToggleVoice();
          break;
        case 'g':
        case 'G':
          currentActions.onToggleGuide();
          break;
        case 'Delete':
        case 'Backspace':
          currentActions.onDeleteSelected();
          break;
        case 'Escape':
          currentActions.onEscape();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}

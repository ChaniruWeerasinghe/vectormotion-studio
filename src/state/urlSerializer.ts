import type { StudioState } from '../types/studio';

const STORAGE_KEY = 'vectormotion_studio_state_v1';
const HASH_PREFIX = '#s=';

/**
 * Encodes a StudioState object into a URL-safe base64 string.
 */
export function encodeStateToHash(state: StudioState): string {
  try {
    const json = JSON.stringify(state);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    return `${HASH_PREFIX}${base64}`;
  } catch {
    return '';
  }
}

/**
 * Decodes a StudioState object from the current window.location.hash.
 */
export function decodeStateFromHash(hash: string): Partial<StudioState> | null {
  try {
    if (!hash || !hash.startsWith(HASH_PREFIX)) {
      return null;
    }
    const raw = hash.slice(HASH_PREFIX.length);
    const padded = raw.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (padded.length % 4)) % 4;
    const base64 = padded + '='.repeat(padLength);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<StudioState>;
    if (parsed && typeof parsed === 'object' && parsed.shapeType) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Saves the current StudioState to localStorage safely.
 */
export function saveStateToStorage(state: StudioState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Loads StudioState from localStorage safely.
 */
export function loadStateFromStorage(): Partial<StudioState> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    if (parsed && typeof parsed === 'object' && parsed.shapeType) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Clears saved state from localStorage.
 */
export function clearStoredState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

import type { AppState } from '../types/domain';
import { INITIAL_STATE } from '../data/seedData';

const STORAGE_KEY = 'binalibooks_spa_state_v2';

/**
 * Local persistence layer mirroring the future REST API contract
 * (Phase 2 replaces these helpers with calls to Node.js + Express + PostgreSQL).
 */
export function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      settings: {
        ...INITIAL_STATE.settings,
        ...(parsed.settings ?? {}),
        rates: {
          ...INITIAL_STATE.settings.rates,
          ...(parsed.settings?.rates ?? {}),
        },
        paymentGateways: {
          ...INITIAL_STATE.settings.paymentGateways,
          ...(parsed.settings?.paymentGateways ?? {}),
        },
      },
      session: {
        ...INITIAL_STATE.session,
        ...(parsed.session ?? {}),
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function savePersistedState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/storage errors in restricted browsing modes
  }
}

export function clearPersistedState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

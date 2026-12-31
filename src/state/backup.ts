import {
  UserLocalStateSchema,
  type CatalogV1,
  type UserLocalState,
} from '../contracts/index.ts';
import { CATALOG_V1 } from '../data/index.ts';
import { safeJsonParse, sanitizeLocalState } from './storage.ts';

export const MAX_BACKUP_BYTES = 64 * 1024;

export function exportBackupJson(state: UserLocalState): string {
  const parsed = UserLocalStateSchema.parse(state);
  return JSON.stringify(parsed, null, 2);
}

export type ImportBackupResult =
  | { ok: true; state: UserLocalState }
  | { ok: false; error: string };

export function importBackupJson(
  json: string,
  catalog: CatalogV1 = CATALOG_V1,
): ImportBackupResult {
  if (typeof json !== 'string' || json.trim().length === 0) {
    return { ok: false, error: 'Backup file is empty.' };
  }

  const byteLength = new TextEncoder().encode(json).length;
  if (byteLength > MAX_BACKUP_BYTES) {
    return {
      ok: false,
      error: 'Backup file exceeds the 64 KB safety limit.',
    };
  }

  const parsedJson = safeJsonParse(json);
  if (!parsedJson.ok) {
    return {
      ok: false,
      error: 'Backup file contains invalid JSON or unsafe object keys.',
    };
  }

  const validated = UserLocalStateSchema.safeParse(parsedJson.value);
  if (!validated.success) {
    return {
      ok: false,
      error: 'Backup file does not match the Aubbie’s Appetite v1 format.',
    };
  }

  return {
    ok: true,
    state: sanitizeLocalState(validated.data, catalog),
  };
}

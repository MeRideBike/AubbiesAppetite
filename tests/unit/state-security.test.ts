import { describe, expect, it } from 'vitest';
import { UserLocalStateSchema } from '../../src/contracts';
import { CATALOG_V1 } from '../../src/data';
import {
  STORAGE_KEY,
  buildShareUrl,
  exportBackupJson,
  importBackupJson,
  loadLocalState,
  parseShareUrl,
  saveLocalState,
} from '../../src/state';

describe('Layer 1: Storage Recovery, URL Share Sanitization & Backup Security', () => {
  describe('localStorage schema validation & corruption recovery (SEC-03, ADV-03)', () => {
    it('recovers safely with a warning when localStorage contains malformed JSON', () => {
      window.localStorage.setItem(STORAGE_KEY, '{corrupted_json');

      const loaded = loadLocalState(CATALOG_V1);
      expect(UserLocalStateSchema.safeParse(loaded.state).success).toBe(true);
      expect(loaded.warning).toBeTruthy();
    });

    it('recovers safely when localStorage has wrong schemaVersion or invalid types', () => {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          schemaVersion: 999,
          pantryStapleIds: 'not-an-array',
          savedIdeaIds: [123],
        }),
      );

      const loaded = loadLocalState(CATALOG_V1);
      expect(loaded.state.schemaVersion).toBe(1);
      expect(loaded.warning).toBeTruthy();
    });

    it('filters unknown catalog IDs and persists valid state cleanly', () => {
      const validIdea = CATALOG_V1.ideas[0];
      expect(validIdea).toBeDefined();
      if (!validIdea) return;

      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          schemaVersion: 1,
          pantryStapleIds: ['salt', 'fake_nonexistent_staple'],
          excludedAllergens: ['sesame'],
          requiredDiets: [],
          savedIdeaIds: [validIdea.id, 'nonexistent-idea-999'],
          rescuedIdeaIds: [],
          dismissedIdeaIds: [],
          checkedStepsByIdea: {
            [validIdea.id]: ['ing:0', 'step:0'],
          },
          updatedAt: new Date().toISOString(),
        }),
      );

      const loaded = loadLocalState(CATALOG_V1);
      expect(loaded.state.pantryStapleIds).toContain('salt');
      expect(loaded.state.pantryStapleIds).not.toContain('fake_nonexistent_staple');
      expect(loaded.state.savedIdeaIds).toEqual([validIdea.id]);

      saveLocalState(loaded.state);
      const reloaded = loadLocalState(CATALOG_V1);
      expect(reloaded.state.savedIdeaIds).toEqual([validIdea.id]);
    });
  });

  describe('?i= URL share-state bounds & XSS payload stripping (ADV-01)', () => {
    it('strips XSS payloads, prototype keys, and unknown IDs while preserving valid catalog IDs', () => {
      const parsed = parseShareUrl(
        '?i=%3Cscript%3Ealert(1)%3C%2Fscript%3E,__proto__,constructor,miso,tahini,unknown_xyz&lane=quick&pantry=only_what_i_have',
        CATALOG_V1,
      );

      expect(parsed.ingredientIds).toEqual(['miso', 'tahini']);
      expect(parsed.laneFilter).toBe('quick');
      expect(parsed.pantryMode).toBe('only_what_i_have');
    });

    it('enforces max 10 ingredient IDs and ignores invalid lane/pantry enums', () => {
      const manyIds = CATALOG_V1.ingredients.slice(0, 14).map((i) => i.id);
      const parsed = parseShareUrl(
        `?i=${manyIds.join(',')}&lane=javascript:alert(1)&pantry=hacked`,
        CATALOG_V1,
      );

      expect(parsed.ingredientIds.length).toBeLessThanOrEqual(10);
      expect(parsed.laneFilter).toBeUndefined();
      expect(parsed.pantryMode).toBeUndefined();
    });

    it('rejects or bounds query strings exceeding 512 characters', () => {
      const oversized = `?i=${'miso,'.repeat(150)}`;
      expect(oversized.length).toBeGreaterThan(512);

      const parsed = parseShareUrl(oversized, CATALOG_V1);
      expect(parsed.ingredientIds).toHaveLength(0);
    });

    it('builds safe URLSearchParams share links without raw HTML characters', () => {
      const url = buildShareUrl({
        ingredientIds: ['miso', 'tahini'],
        laneFilter: 'quick',
        pantryMode: 'only_what_i_have',
      });
      expect(url).toContain('i=miso%2Ctahini');
      expect(url).not.toContain('<');
      expect(url).not.toContain('>');
    });
  });

  describe('JSON backup export & hardened import (<=64KB & prototype pollution)', () => {
    it('round-trips valid backup JSON cleanly', () => {
      const initial = loadLocalState(CATALOG_V1).state;
      const json = exportBackupJson(initial);
      const imported = importBackupJson(json, CATALOG_V1);

      expect(imported.ok).toBe(true);
      if (imported.ok) {
        expect(imported.state.schemaVersion).toBe(1);
        expect(imported.state.pantryStapleIds).toEqual(initial.pantryStapleIds);
      }
    });

    it('rejects JSON backups larger than 64 KB', () => {
      const oversizedPayload = JSON.stringify({
        schemaVersion: 1,
        pantryStapleIds: ['salt'],
        excludedAllergens: [],
        requiredDiets: [],
        savedIdeaIds: Array.from({ length: 4000 }, () => 'valid-padding-item'),
        rescuedIdeaIds: [],
        dismissedIdeaIds: [],
        checkedStepsByIdea: {},
        updatedAt: new Date().toISOString(),
      });
      expect(oversizedPayload.length).toBeGreaterThan(64 * 1024);

      const result = importBackupJson(oversizedPayload, CATALOG_V1);
      expect(result.ok).toBe(false);
    });

    it.each(['__proto__', 'constructor', 'prototype'])(
      'rejects JSON backup containing dangerous key "%s"',
      (dangerousKey) => {
        const maliciousJson = `{"schemaVersion":1,"${dangerousKey}":{"polluted":true},"pantryStapleIds":["salt"],"excludedAllergens":[],"requiredDiets":[],"savedIdeaIds":[],"rescuedIdeaIds":[],"dismissedIdeaIds":[],"checkedStepsByIdea":{},"updatedAt":"2026-12-30T00:00:00.000Z"}`;

        const result = importBackupJson(maliciousJson, CATALOG_V1);
        expect(result.ok).toBe(false);
      },
    );
  });
});

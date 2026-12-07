import { SECTIONS } from './data.js';
export const STORAGE_KEY = 'oot-hall-checklist:v1';
export const ENEMIES = SECTIONS.flatMap(s => s.enemies);
export const TRIAL_IDS = ['spiritual-stones', 'five-sages', 'hero-of-time'];
const validEnemies = new Set(ENEMIES.map(e => e.id));
const validTrials = new Set(TRIAL_IDS);
export function blankProgress() { return { version: 1, found: [], trials: [], updatedAt: null }; }
export function validateProgress(input) {
  if (!input || input.version !== 1 || !Array.isArray(input.found) || !Array.isArray(input.trials)) throw new Error('This is not a Foe Journal backup.');
  if (input.found.length > 500 || input.trials.length > 50) throw new Error('Backup is too large.');
  if (input.found.some(id => typeof id !== 'string' || !validEnemies.has(id)) || input.trials.some(id => typeof id !== 'string' || !validTrials.has(id))) throw new Error('The backup contains unknown statues or trials.');
  return { version: 1, found: [...new Set(input.found)], trials: [...new Set(input.trials)], updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : null };
}
export function readProgress(storage) {
  try { const raw = storage.getItem(STORAGE_KEY); return { progress: raw ? validateProgress(JSON.parse(raw)) : blankProgress(), error: null }; }
  catch { return { progress: blankProgress(), error: 'Saved progress could not be read. Your existing saved data has been left untouched. Import a backup or reset this journal to start again.' }; }
}
export function writeProgress(storage, progress) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(validateProgress(progress))); return true; } catch { return false; }
}
export function mergeBackup(current, backup) {
  const incoming = validateProgress(backup);
  return { version: 1, found: [...new Set([...current.found, ...incoming.found])], trials: [...new Set([...current.trials, ...incoming.trials])], updatedAt: new Date().toISOString() };
}
export function getStats(progress) {
  const found = new Set(progress.found);
  return { found: found.size, remaining: ENEMIES.length - found.size, percent: Math.round(found.size / ENEMIES.length * 100), sections: SECTIONS.map(s => ({ id: s.id, found: s.enemies.filter(e => found.has(e.id)).length, total: s.enemies.length })) };
}

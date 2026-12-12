import { validateProfile } from '../core/profiles-model.js';

export const birthBackupLimit = 10;
export const birthBackupPolicy = 1;

/** The cloud copy deliberately omits display-only place labels.
 * @param {import('../core/contracts.js').Profile} profile */
export function cloudCard(profile) {
  const { schemaVersion, id, nickname, tags, birth, createdAt, updatedAt } = profile;
  const { date, time, traditionalParameter, place } = birth;
  const { timeZone, latitude, longitude } = place;
  return { schemaVersion, id, nickname, tags, birth: { date, time, traditionalParameter,
    place: { country: '', city: '', timeZone, latitude, longitude } }, createdAt, updatedAt };
}

/** @param {unknown} input */
export function validateCloudCards(input) {
  if (!Array.isArray(input) || input.length > birthBackupLimit) throw new Error('invalid cards');
  const cards = input.map((card) => cloudCard(validateProfile(card)));
  if (new Set(cards.map(({ id }) => id)).size !== cards.length) throw new Error('duplicate cards');
  return cards;
}

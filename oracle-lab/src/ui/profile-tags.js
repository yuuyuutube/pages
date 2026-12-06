import { profileTags } from '../core/profile-tags.js';
import { el } from './dom.js';
import { icon } from './icons.js';

/** @param {readonly string[]} tags */
export function profileTagBadges(tags) {
  const selected = profileTags.filter(({ value }) => tags.includes(value));
  if (!selected.length) return null;
  return el('span', {
    class: 'profile-tag-badges', role: 'group', 'aria-label': selected.map(({ label }) => label).join('、'),
  }, ...selected.map(({ value, label }) => el('span', { title: label, 'aria-label': label, role: 'img' }, icon(value))));
}

import { channels } from './data.js';
import { defineGraph } from './engine.js';

/** @typedef {import('./engine.js').Chart} Chart */

/** @param {Chart} chart */
export function chartGates(chart) {
  return new Set([...chart.personality, ...chart.design].map(({ gate }) => gate));
}

/** @param {ReadonlySet<number>} first @param {ReadonlySet<number>} second */
export function connectionChannels(first, second) {
  return channels.flatMap((channel) => {
    const left = channel.gates.filter((gate) => first.has(gate));
    const right = channel.gates.filter((gate) => second.has(gate));
    if (!channel.gates.every((gate) => first.has(gate) || second.has(gate))) return [];
    /** @type {'companionship'|'electromagnetic'|'compromise'|'dominance'} */
    const kind = left.length === 2 && right.length === 2 ? 'companionship'
      : left.length === 1 && right.length === 1 ? 'electromagnetic' : left.length && right.length ? 'compromise' : 'dominance';
    return [{ channel, left, right, kind }];
  });
}

/** @param {Chart} natal @param {import('./engine.js').Activation[]} moving */
export function transitOverlay(natal, moving) {
  const first = chartGates(natal);
  const second = new Set(moving.map(({ gate }) => gate));
  const graph = defineGraph(new Set([...first, ...second]));
  const newChannels = connectionChannels(first, second).filter(({ left }) => left.length < 2);
  const newCenters = graph.definedCenters.filter((center) => !natal.definedCenters.includes(center));
  return { newChannels, newCenters, graph, moving };
}

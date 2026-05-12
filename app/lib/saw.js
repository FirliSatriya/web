/**
 * SAW (Simple Additive Weighting) calculation engine
 * for SPK Draft Pick MLBB
 */

const CRITERIA_ORDER = [
  "Difficulty", "Crowd Control", "Mobility", "Utility", "Durability", "Offense"
];

const ATTRIBUTE_TYPES = {
  "Difficulty": "cost",
  "Crowd Control": "benefit",
  "Mobility": "benefit",
  "Utility": "benefit",
  "Durability": "benefit",
  "Offense": "benefit",
};

/**
 * Calculate SAW ranking for heroes
 * @param {Array} heroes - array of hero objects with scores
 * @param {Array} weights - array of 6 weights (same order as CRITERIA_ORDER)
 * @param {Array} bannedIds - hero IDs to exclude
 * @param {Array} pickedIds - hero IDs to exclude (enemy picks)
 * @param {string} role - role/lane filter
 * @param {string} scenario - 'default' | 'safe' | 'aggressive'
 * @returns {Array} ranked heroes with Vi scores
 */
export function calculateSAW(heroes, weights, bannedIds = [], pickedIds = [], role = '', scenario = 'default') {
  // Filter heroes
  const excludeIds = new Set([...bannedIds, ...pickedIds]);
  let candidates = heroes.filter(h => {
    if (excludeIds.has(h.id)) return false;
    if (role && !h.roles.includes(role.toUpperCase())) return false;
    return true;
  });

  if (candidates.length === 0) return [];

  // Adjust weights based on scenario
  let adjustedWeights = [...weights];
  if (scenario === 'safe') {
    // Boost Durability & Utility by 1.5x, reduce Offense & Mobility
    const durIdx = CRITERIA_ORDER.indexOf("Durability");
    const utilIdx = CRITERIA_ORDER.indexOf("Utility");
    const offIdx = CRITERIA_ORDER.indexOf("Offense");
    const mobIdx = CRITERIA_ORDER.indexOf("Mobility");
    adjustedWeights[durIdx] *= 1.5;
    adjustedWeights[utilIdx] *= 1.5;
    adjustedWeights[offIdx] *= 0.7;
    adjustedWeights[mobIdx] *= 0.8;
  } else if (scenario === 'aggressive') {
    // Boost Offense & Mobility by 1.5x, reduce Durability & Utility
    const offIdx = CRITERIA_ORDER.indexOf("Offense");
    const mobIdx = CRITERIA_ORDER.indexOf("Mobility");
    const durIdx = CRITERIA_ORDER.indexOf("Durability");
    const utilIdx = CRITERIA_ORDER.indexOf("Utility");
    adjustedWeights[offIdx] *= 1.5;
    adjustedWeights[mobIdx] *= 1.5;
    adjustedWeights[durIdx] *= 0.7;
    adjustedWeights[utilIdx] *= 0.8;
  }

  // Normalize weights to sum = 1
  const wSum = adjustedWeights.reduce((a, b) => a + b, 0);
  adjustedWeights = adjustedWeights.map(w => w / wSum);

  // Build decision matrix
  const matrix = candidates.map(h => ({
    hero: h,
    values: CRITERIA_ORDER.map(c => h.scores[c] || 0)
  }));

  // Find max and min per criteria
  const maxVals = CRITERIA_ORDER.map((_, j) => Math.max(...matrix.map(m => m.values[j])));
  const minVals = CRITERIA_ORDER.map((_, j) => Math.min(...matrix.map(m => m.values[j])));

  // Normalize & calculate Vi
  const results = matrix.map(({ hero, values }) => {
    const normalized = values.map((x, j) => {
      const crit = CRITERIA_ORDER[j];
      if (ATTRIBUTE_TYPES[crit] === 'benefit') {
        return maxVals[j] > 0 ? x / maxVals[j] : 0;
      } else {
        return x > 0 ? minVals[j] / x : 0;
      }
    });
    const vi = normalized.reduce((sum, r, j) => sum + adjustedWeights[j] * r, 0);
    return {
      ...hero,
      vi: Math.round(vi * 1000000) / 1000000,
      normalizedScores: normalized,
      rawScores: values,
    };
  });

  // Sort descending
  results.sort((a, b) => b.vi - a.vi);

  // Add rank & percentage
  const maxVi = results[0]?.vi || 1;
  return results.map((r, i) => ({
    ...r,
    rank: i + 1,
    viPercent: Math.round((r.vi / maxVi) * 10000) / 100,
  }));
}

export { CRITERIA_ORDER, ATTRIBUTE_TYPES };

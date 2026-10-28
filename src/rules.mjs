export function recommend({ hairstyles, faceShape, hairType, length } = {}) {
  const list = Array.isArray(hairstyles) ? hairstyles : [];
  const matches = [];
  const ruleSet = new Set();

  for (const hairstyle of list) {
    let score = 0;
    const matchedRules = [];

    const faceShapes = Array.isArray(hairstyle.faceShapes) ? hairstyle.faceShapes : [];
    const hairTypes = Array.isArray(hairstyle.hairTypes) ? hairstyle.hairTypes : [];

    if (faceShapes.includes(faceShape)) {
      score += 3;
      const rule = 'faceShape match: ' + hairstyle.name;
      matchedRules.push(rule);
      ruleSet.add(rule);
    }

    if (hairTypes.includes(hairType)) {
      score += 2;
      const rule = 'hairType match: ' + hairstyle.name;
      matchedRules.push(rule);
      ruleSet.add(rule);
    }

    const wantsLength = length !== undefined && length !== null && length !== '';
    if (wantsLength && hairstyle.length === length) {
      score += 1;
      const rule = 'length match: ' + hairstyle.name;
      matchedRules.push(rule);
      ruleSet.add(rule);
    }

    if (hairstyle.maintenance === 'low' && (hairType === 'fine' || hairType === 'straight')) {
      score += 1;
      const rule = 'low maintenance suits ' + hairType;
      matchedRules.push(rule);
      ruleSet.add(rule);
    }

    if (score > 0) {
      matches.push({ ...hairstyle, score, matchedRules });
    }
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });

  return {
    matches,
    rulesApplied: [...ruleSet].sort(),
  };
}

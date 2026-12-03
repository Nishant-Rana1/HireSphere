/**
 * Normalize skill string for accurate matching
 * @param {String} skill 
 * @returns {String}
 */
const normalizeSkill = (skill) => {
  if (!skill) return '';
  return skill
    .toLowerCase()
    .replace(/[.\s-_]+/g, '')
    .trim();
};

/**
 * Calculate transparent skill match between candidate skills and required job skills
 * @param {Array<String>} candidateSkills 
 * @param {Array<String>} requiredSkills 
 * @returns {Object} { score, matchedSkills, missingSkills }
 */
const calculateMatchScore = (candidateSkills = [], requiredSkills = []) => {
  if (!requiredSkills || requiredSkills.length === 0) {
    return {
      score: 100,
      matchedSkills: candidateSkills || [],
      missingSkills: [],
    };
  }

  const normalizedCandidate = (candidateSkills || []).map((s) => ({
    original: s,
    normalized: normalizeSkill(s),
  }));

  const matchedSkills = [];
  const missingSkills = [];

  requiredSkills.forEach((reqSkill) => {
    const reqNorm = normalizeSkill(reqSkill);
    const found = normalizedCandidate.find(
      (c) => c.normalized === reqNorm || c.normalized.includes(reqNorm) || reqNorm.includes(c.normalized)
    );

    if (found) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const score = Math.round((matchedSkills.length / requiredSkills.length) * 100);

  return {
    score,
    matchedSkills,
    missingSkills,
  };
};

module.exports = {
  calculateMatchScore,
  normalizeSkill,
};

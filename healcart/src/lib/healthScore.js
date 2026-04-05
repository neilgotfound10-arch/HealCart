export function computeHealthScore(healthData) {
  const mental = healthData?.mentalHealth || {};
  const diseases = healthData?.diseases || [];

  const stress = Number(mental.stress ?? 5);
  const sleep = Number(mental.sleep ?? 5);
  const mood = Number(mental.mood ?? 5);

  const mentalScore = 100 - (stress * 7) + (sleep * 3) + (mood * 2);
  const diseasePenalty = diseases.length * 6;

  let score = Math.round(mentalScore - diseasePenalty);
  score = Math.max(0, Math.min(100, score));

  const suggestions = [];
  if (stress >= 7) suggestions.push("Try a short breathing routine (5 minutes daily) to reduce stress.");
  if (sleep <= 3) suggestions.push("Improve sleep hygiene: reduce screen time 1 hour before bed.");
  if (diseases.length >= 3) suggestions.push("Consider discussing your ongoing treatments with your doctor for optimization.");
  if (suggestions.length === 0) suggestions.push("Keep tracking your medicines and review your progress weekly.");

  return { score, suggestions };
}


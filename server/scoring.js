const TITLE_WEIGHTS = {
  ceo: 15,
  cto: 15,
  cfo: 15,
  coo: 15,
  cmo: 15,
  chief: 15,
  vp: 10,
  "vice president": 10,
  director: 10,
  head: 7,
  lead: 5,
  manager: 5,
  senior: 3,
  "sr.": 3,
  "jr.": 1,
  intern: 0,
  assistant: 0,
};

const COMPANY_SIZE_WEIGHTS = {
  enterprise: 20,
  midmarket: 15,
  smb: 10,
  startup: 5,
};

const INDUSTRIES = [
  "technology",
  "software",
  "saas",
  "finance",
  "healthcare",
  "retail",
  "manufacturing",
  "education",
  "marketing",
  "consulting",
  "legal",
];

export function calculateLeadScore(lead) {
  const breakdown = { demographic: 0, firmographic: 0, behavioral: 0 };

  const titleLower = (lead.title || "").toLowerCase();
  for (const [keyword, weight] of Object.entries(TITLE_WEIGHTS)) {
    if (titleLower.includes(keyword)) {
      breakdown.demographic = Math.max(breakdown.demographic, weight);
    }
  }

  const industryLower = (lead.industry || "").toLowerCase();
  if (INDUSTRIES.some((ind) => industryLower.includes(ind))) {
    breakdown.demographic += 15;
  }
  breakdown.demographic = Math.min(30, breakdown.demographic);

  breakdown.firmographic = COMPANY_SIZE_WEIGHTS[lead.companySize] || 0;
  if (lead.website && /^https?:\/\/.+/.test(lead.website))
    breakdown.firmographic += 10;
  if (lead.linkedin || lead.twitter) breakdown.firmographic += 10;
  breakdown.firmographic = Math.min(40, breakdown.firmographic);

  const statusScores = {
    new: 0,
    contacted: 5,
    qualified: 15,
    unqualified: 2,
    converted: 25,
  };
  breakdown.behavioral = statusScores[lead.status] || 0;
  breakdown.behavioral = Math.min(30, breakdown.behavioral);

  const totalScore =
    breakdown.demographic + breakdown.firmographic + breakdown.behavioral;
  return { score: Math.min(100, Math.round(totalScore)), breakdown };
}

export function getScoreTier(score) {
  if (score >= 90)
    return {
      tier: "hot",
      label: "Hot Lead",
      color: "#10b981",
      bg: "bg-emerald-500",
    };
  if (score >= 70)
    return {
      tier: "warm",
      label: "Warm Lead",
      color: "#f59e0b",
      bg: "bg-amber-500",
    };
  if (score >= 50)
    return {
      tier: "cool",
      label: "Cool Lead",
      color: "#3b82f6",
      bg: "bg-blue-500",
    };
  return {
    tier: "cold",
    label: "Cold Lead",
    color: "#64748b",
    bg: "bg-slate-500",
  };
}

export function suggestQualification(lead) {
  const suggestions = [];
  if (!lead.companySize)
    suggestions.push({
      field: "companySize",
      message: "Add company size to improve scoring",
    });
  if (!lead.website)
    suggestions.push({ field: "website", message: "Add company website" });
  if (!lead.linkedin)
    suggestions.push({
      field: "linkedin",
      message: "Add LinkedIn for authority verification",
    });
  return suggestions;
}

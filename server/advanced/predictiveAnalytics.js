import { getLeads } from '../store.js';
import { getDealAnalytics } from './dealPipeline.js';

export function predictConversionProbability(lead) {
  const factors = {
    score: lead.score / 100 * 30,
    hasEmail: (lead.email ? 10 : 0),
    hasPhone: (lead.phone ? 10 : 0),
    hasLinkedin: (lead.linkedin ? 10 : 0),
    hasCompanyData: (lead.company && lead.companySize ? 15 : 0),
    industryMatch: (lead.industry ? 10 : 0),
    engagementLevel: getEngagementScore(lead)
  };

  const baseProbability = Object.values(factors).reduce((sum, val) => sum + val, 0);
  
  return {
    probability: Math.min(95, Math.round(baseProbability)),
    factors,
    recommendation: getRecommendation(baseProbability),
    nextBestAction: getNextBestAction(lead, baseProbability)
  };
}

function getEngagementScore(lead) {
  const statusScores = {
    new: 5,
    contacted: 10,
    qualified: 15,
    converted: 25,
    unqualified: 0
  };
  return statusScores[lead.status] || 0;
}

function getRecommendation(probability) {
  if (probability >= 80) {
    return 'High priority lead. Immediate outreach recommended.';
  }
  if (probability >= 60) {
    return 'Good prospect. Schedule follow-up within 48 hours.';
  }
  if (probability >= 40) {
    return 'Medium priority. Include in nurture sequence.';
  }
  return 'Low priority. Add to long-term follow-up campaign.';
}

function getNextBestAction(lead, probability) {
  const actions = [];
  
  if (!lead.email) actions.push('Collect email address');
  if (!lead.phone) actions.push('Add phone number');
  if (!lead.linkedin) actions.push('Find LinkedIn profile');
  if (!lead.website) actions.push('Research company website');
  
  if (probability < 60) {
    actions.push('Enroll in educational email sequence');
  }
  
  if (lead.status === 'new' && probability >= 50) {
    actions.push('Schedule discovery call');
  }
  
  if (probability >= 70) {
    actions.push('Send personalized outreach email');
  }
  
  return actions.length > 0 ? actions : ['Continue nurturing'];
}

export function analyzeChurnRisk(lead) {
  const riskFactors = [];
  let riskScore = 0;

  if (lead.lastContactedAt) {
    const daysSinceContact = Math.floor(
      (Date.now() - new Date(lead.lastContactedAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysSinceContact > 30) {
      riskFactors.push('No contact in 30+ days');
      riskScore += 30;
    } else if (daysSinceContact > 14) {
      riskFactors.push('No contact in 14+ days');
      riskScore += 15;
    }
  } else {
    riskFactors.push('Never contacted');
    riskScore += 25;
  }

  if (lead.status === 'unqualified') {
    riskFactors.push('Previously unqualified');
    riskScore += 20;
  }

  if (!lead.linkedin && !lead.twitter) {
    riskFactors.push('No social presence');
    riskScore += 10;
  }

  if (lead.score < 30) {
    riskFactors.push('Low lead score');
    riskScore += 15;
  }

  return {
    riskLevel: riskScore >= 50 ? 'high' : riskScore >= 25 ? 'medium' : 'low',
    riskScore: Math.min(100, riskScore),
    riskFactors,
    recommendations: getChurnRecommendations(riskScore)
  };
}

function getChurnRecommendations(riskScore) {
  if (riskScore >= 50) {
    return [
      'Send re-engagement campaign',
      'Try alternative contact method',
      'Consider removing from active pipeline'
    ];
  }
  if (riskScore >= 25) {
    return [
      'Schedule check-in call',
      'Share valuable content',
      'Offer exclusive promotion'
    ];
  }
  return [
    'Continue regular engagement',
    'Monitor for changes'
  ];
}

export function predictDealOutcome(deal) {
  const factors = [];
  let score = 50;

  const stageWeights = {
    prospecting: 10,
    qualification: 25,
    proposal: 50,
    negotiation: 75,
    closed_won: 100,
    closed_lost: 0
  };
  score = stageWeights[deal.stage] || 50;

  if (deal.expectedCloseDate) {
    const daysUntilClose = Math.floor(
      (new Date(deal.expectedCloseDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysUntilClose < 0) {
      factors.push({ name: 'Overdue', impact: -15 });
      score -= 15;
    } else if (daysUntilClose <= 7) {
      factors.push({ name: 'Closing soon', impact: 10 });
      score += 10;
    }
  }

  if (deal.value > 10000) {
    factors.push({ name: 'High value deal', impact: 10 });
    score += 10;
  }

  if (deal.activities && deal.activities.length > 3) {
    factors.push({ name: 'Active engagement', impact: 10 });
    score += 10;
  }

  return {
    predictedOutcome: score >= 60 ? 'win' : score >= 40 ? 'maybe' : 'loss',
    confidenceScore: Math.min(95, Math.max(5, score)),
    factors,
    recommendations: getDealRecommendations(score, deal)
  };
}

function getDealRecommendations(score, deal) {
  const recs = [];
  
  if (score < 50) {
    recs.push('Increase touchpoints with decision maker');
    recs.push('Address any objections identified');
  }
  
  if (!deal.activities || deal.activities.length < 3) {
    recs.push('Log more activity to track progress');
  }
  
  if (deal.stage === 'proposal') {
    recs.push('Follow up on proposal');
    recs.push('Offer early bird incentive');
  }
  
  if (deal.stage === 'negotiation') {
    recs.push('Prepare final terms');
    recs.push('Have escalation plan ready');
  }
  
  return recs;
}

export function generateInsights() {
  const leads = getLeads();
  const { deals } = await import('./data/deals.json') || { deals: [] };
  
  const insights = [];

  const hotLeads = leads.filter(l => l.score >= 80);
  if (hotLeads.length > 0) {
    insights.push({
      type: 'opportunity',
      title: `${hotLeads.length} High-Value Leads Need Attention`,
      description: 'These leads have excellent scores but may need immediate outreach.',
      action: 'Review hot leads'
    });
  }

  const inactiveLeads = leads.filter(l => {
    if (l.status === 'converted' || l.status === 'unqualified') return false;
    if (!l.lastContactedAt) return false;
    const daysSince = Math.floor((Date.now() - new Date(l.lastContactedAt)) / (1000 * 60 * 60 * 24));
    return daysSince > 14;
  });

  if (inactiveLeads.length > 5) {
    insights.push({
      type: 'warning',
      title: `${inactiveLeads.length} Leads Going Cold`,
      description: 'These leads haven\'t been contacted in 14+ days.',
      action: 'Send re-engagement sequence'
    });
  }

  const avgScore = leads.length > 0 
    ? Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length)
    : 0;

  insights.push({
    type: 'info',
    title: `Average Lead Score: ${avgScore}`,
    description: avgScore >= 50 ? 'Healthy pipeline quality' : 'Consider improving lead qualification',
    action: null
  });

  return insights;
}

export function calculateLifetimeValue(lead, historicalData = {}) {
  const baseValue = historicalData.averageDealValue || 10000;
  const retentionRate = historicalData.retentionRate || 0.8;
  const margin = historicalData.margin || 0.3;
  
  const years = 3;
  const annualValue = baseValue * retentionRate * margin;
  
  const ltv = annualValue * ((1 + 0.1) ** years - 1) / 0.1;

  return {
    ltv: Math.round(ltv),
    annualValue: Math.round(annualValue),
    years,
    assumptions: {
      baseValue,
      retentionRate,
      margin,
      discountRate: 0.1
    }
  };
}

import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/deals.json";

function loadDealData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { deals: [], stages: [], activities: [] };
}

function saveDealData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export const DEFAULT_STAGES = [
  { id: "prospecting", name: "Prospecting", order: 1, color: "#6366f1" },
  { id: "qualification", name: "Qualification", order: 2, color: "#8b5cf6" },
  { id: "proposal", name: "Proposal", order: 3, color: "#f59e0b" },
  { id: "negotiation", name: "Negotiation", order: 4, color: "#ef4444" },
  { id: "closed_won", name: "Closed Won", order: 5, color: "#10b981" },
  { id: "closed_lost", name: "Closed Lost", order: 6, color: "#64748b" },
];

export function createDeal(dealData) {
  const data = loadDealData();

  const deal = {
    id: uuidv4(),
    title: dealData.title,
    value: dealData.value || 0,
    currency: dealData.currency || "USD",
    stage: dealData.stage || "prospecting",
    probability: dealData.probability || 10,
    leadId: dealData.leadId || null,
    contactName: dealData.contactName,
    contactEmail: dealData.contactEmail,
    company: dealData.company,
    expectedCloseDate: dealData.expectedCloseDate,
    actualCloseDate: null,
    owner: dealData.owner || "You",
    tags: dealData.tags || [],
    notes: dealData.notes || "",
    activities: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.deals.push(deal);
  saveDealData(data);
  return deal;
}

export function updateDeal(id, updates) {
  const data = loadDealData();
  const index = data.deals.findIndex((d) => d.id === id);
  if (index === -1) return null;

  data.deals[index] = {
    ...data.deals[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (updates.stage === "closed_won" || updates.stage === "closed_lost") {
    data.deals[index].actualCloseDate = new Date().toISOString();
  }

  saveDealData(data);
  return data.deals[index];
}

export function getDeads(filters = {}) {
  let deals = loadDealData().deals;

  if (filters.stage) {
    deals = deals.filter((d) => d.stage === filters.stage);
  }
  if (filters.minValue) {
    deals = deals.filter((d) => d.value >= filters.minValue);
  }
  if (filters.maxValue) {
    deals = deals.filter((d) => d.value <= filters.maxValue);
  }
  if (filters.owner) {
    deals = deals.filter((d) => d.owner === filters.owner);
  }

  return deals.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function getDeal(id) {
  return loadDealData().deals.find((d) => d.id === id);
}

export function deleteDeal(id) {
  const data = loadDealData();
  data.deals = data.deals.filter((d) => d.id !== id);
  saveDealData(data);
  return true;
}

export function moveDeal(id, newStage) {
  const stageProbabilities = {
    prospecting: 10,
    qualification: 25,
    proposal: 50,
    negotiation: 75,
    closed_won: 100,
    closed_lost: 0,
  };

  return updateDeal(id, {
    stage: newStage,
    probability: stageProbabilities[newStage] || 10,
  });
}

export function addDealActivity(dealId, activity) {
  const data = loadDealData();
  const deal = data.deals.find((d) => d.id === dealId);
  if (!deal) return null;

  const newActivity = {
    id: uuidv4(),
    type: activity.type || "note",
    description: activity.description,
    createdAt: new Date().toISOString(),
    createdBy: activity.createdBy || "You",
  };

  deal.activities.push(newActivity);
  deal.updatedAt = new Date().toISOString();
  saveDealData(data);
  return newActivity;
}

export function getDealAnalytics() {
  const deals = loadDealData().deals;
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const totalPipeline = deals
    .filter((d) => !["closed_won", "closed_lost"].includes(d.stage))
    .reduce((sum, d) => sum + d.value, 0);

  const wonThisMonth = deals
    .filter(
      (d) =>
        d.stage === "closed_won" && new Date(d.actualCloseDate) >= thisMonth,
    )
    .reduce((sum, d) => sum + d.value, 0);

  const wonLastMonth = deals
    .filter(
      (d) =>
        d.stage === "closed_won" &&
        new Date(d.actualCloseDate) >= lastMonth &&
        new Date(d.actualCloseDate) < thisMonth,
    )
    .reduce((sum, d) => sum + d.value, 0);

  const stageBreakdown = {};
  for (const stage of DEFAULT_STAGES) {
    stageBreakdown[stage.id] = {
      name: stage.name,
      count: deals.filter((d) => d.stage === stage.id).length,
      value: deals
        .filter((d) => d.stage === stage.id)
        .reduce((sum, d) => sum + d.value, 0),
      color: stage.color,
    };
  }

  const avgDealSize =
    deals
      .filter((d) => d.stage === "closed_won")
      .reduce((sum, d, _, arr) => sum / arr.length, 0) || 0;

  const winRate =
    deals.filter((d) => ["closed_won", "closed_lost"].includes(d.stage))
      .length > 0
      ? (
          (deals.filter((d) => d.stage === "closed_won").length /
            deals.filter((d) => ["closed_won", "closed_lost"].includes(d.stage))
              .length) *
          100
        ).toFixed(1)
      : 0;

  return {
    totalPipeline,
    wonThisMonth,
    wonLastMonth,
    growthRate:
      wonLastMonth > 0
        ? (((wonThisMonth - wonLastMonth) / wonLastMonth) * 100).toFixed(1)
        : 0,
    avgDealSize: Math.round(avgDealSize),
    winRate,
    stageBreakdown,
    dealsAtRisk: deals.filter((d) => {
      if (["closed_won", "closed_lost"].includes(d.stage)) return false;
      if (!d.expectedCloseDate) return false;
      return new Date(d.expectedCloseDate) < now;
    }).length,
  };
}

export function getPipelineByStage() {
  const deals = loadDealData().deals;
  const pipeline = {};

  for (const stage of DEFAULT_STAGES) {
    const stageDeals = deals.filter((d) => d.stage === stage.id);
    pipeline[stage.id] = {
      name: stage.name,
      color: stage.color,
      deals: stageDeals.length,
      value: stageDeals.reduce((sum, d) => sum + d.value, 0),
      avgTime: calculateAvgTimeInStage(deals, stage.id),
    };
  }

  return pipeline;
}

function calculateAvgTimeInStage(deals, stageId) {
  const stageDeals = deals.filter((d) => d.stage === stageId);
  if (stageDeals.length === 0) return 0;

  const now = new Date();
  let totalDays = 0;

  for (const deal of stageDeals) {
    const created = new Date(deal.updatedAt);
    const daysInStage = Math.floor((now - created) / (1000 * 60 * 60 * 24));
    totalDays += daysInStage;
  }

  return Math.round(totalDays / stageDeals.length);
}

import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/campaigns.json";

function loadCampaignData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { campaigns: [], variants: [], results: [] };
}

function saveCampaignData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function createCampaign(campaignData) {
  const data = loadCampaignData();

  const campaign = {
    id: uuidv4(),
    name: campaignData.name,
    description: campaignData.description || "",
    type: campaignData.type || "email",
    status: "draft",
    budget: campaignData.budget || 0,
    startDate: campaignData.startDate,
    endDate: campaignData.endDate,
    targetAudience: campaignData.targetAudience || [],
    goals: campaignData.goals || {},
    metrics: {
      sent: 0,
      delivered: 0,
      opened: 0,
      clicked: 0,
      converted: 0,
      revenue: 0,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.campaigns.push(campaign);
  saveCampaignData(data);
  return campaign;
}

export function updateCampaign(id, updates) {
  const data = loadCampaignData();
  const index = data.campaigns.findIndex((c) => c.id === id);
  if (index === -1) return null;

  data.campaigns[index] = {
    ...data.campaigns[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveCampaignData(data);
  return data.campaigns[index];
}

export function getCampaigns(filters = {}) {
  let campaigns = loadCampaignData().campaigns;

  if (filters.status) {
    campaigns = campaigns.filter((c) => c.status === filters.status);
  }
  if (filters.type) {
    campaigns = campaigns.filter((c) => c.type === filters.type);
  }

  return campaigns.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );
}

export function getCampaign(id) {
  return loadCampaignData().campaigns.find((c) => c.id === id);
}

export function deleteCampaign(id) {
  const data = loadCampaignData();
  data.campaigns = data.campaigns.filter((c) => c.id !== id);
  saveCampaignData(data);
  return true;
}

export function launchCampaign(id) {
  return updateCampaign(id, {
    status: "active",
    startDate: new Date().toISOString(),
  });
}

export function pauseCampaign(id) {
  return updateCampaign(id, { status: "paused" });
}

export function completeCampaign(id) {
  return updateCampaign(id, {
    status: "completed",
    endDate: new Date().toISOString(),
  });
}

export function updateCampaignMetrics(id, metrics) {
  const data = loadCampaignData();
  const campaign = data.campaigns.find((c) => c.id === id);
  if (!campaign) return null;

  campaign.metrics = { ...campaign.metrics, ...metrics };
  saveCampaignData(data);
  return campaign;
}

export function createVariant(campaignId, variantData) {
  const data = loadCampaignData();

  const variant = {
    id: uuidv4(),
    campaignId,
    name: variantData.name,
    subject: variantData.subject,
    content: variantData.content,
    percentage: variantData.percentage || 50,
    status: "active",
    metrics: {
      sent: 0,
      opened: 0,
      clicked: 0,
      converted: 0,
    },
    createdAt: new Date().toISOString(),
  };

  data.variants.push(variant);
  saveCampaignData(data);
  return variant;
}

export function getVariants(campaignId) {
  return loadCampaignData().variants.filter((v) => v.campaignId === campaignId);
}

export function getVariant(id) {
  return loadCampaignData().variants.find((v) => v.id === id);
}

export function updateVariantMetrics(variantId, metrics) {
  const data = loadCampaignData();
  const variant = data.variants.find((v) => v.id === variantId);
  if (!variant) return null;

  variant.metrics = { ...variant.metrics, ...metrics };
  saveCampaignData(data);
  return variant;
}

export function selectWinningVariant(campaignId) {
  const data = loadCampaignData();
  const variants = data.variants.filter((v) => v.campaignId === campaignId);

  let winner = null;
  let bestRate = 0;

  for (const variant of variants) {
    const clickRate =
      variant.metrics.sent > 0
        ? (variant.metrics.clicked / variant.metrics.sent) * 100
        : 0;

    if (clickRate > bestRate) {
      bestRate = clickRate;
      winner = variant;
    }
  }

  return winner;
}

export function getCampaignAnalytics(campaignId) {
  const campaign = getCampaign(campaignId);
  const variants = getVariants(campaignId);

  const totalSent = variants.reduce((sum, v) => sum + v.metrics.sent, 0);
  const totalOpened = variants.reduce((sum, v) => sum + v.metrics.opened, 0);
  const totalClicked = variants.reduce((sum, v) => sum + v.metrics.clicked, 0);
  const totalConverted = variants.reduce(
    (sum, v) => sum + v.metrics.converted,
    0,
  );

  const variantAnalytics = variants.map((v) => ({
    id: v.id,
    name: v.name,
    percentage: v.percentage,
    sent: v.metrics.sent,
    openRate:
      v.metrics.sent > 0
        ? ((v.metrics.opened / v.metrics.sent) * 100).toFixed(2)
        : 0,
    clickRate:
      v.metrics.sent > 0
        ? ((v.metrics.clicked / v.metrics.sent) * 100).toFixed(2)
        : 0,
    conversionRate:
      v.metrics.sent > 0
        ? ((v.metrics.converted / v.metrics.sent) * 100).toFixed(2)
        : 0,
  }));

  return {
    campaign: {
      id: campaign?.id,
      name: campaign?.name,
      status: campaign?.status,
      type: campaign?.type,
    },
    totals: {
      sent: totalSent,
      delivered: totalSent,
      opened: totalOpened,
      clicked: totalClicked,
      converted: totalConverted,
      openRate:
        totalSent > 0 ? ((totalOpened / totalSent) * 100).toFixed(2) : 0,
      clickRate:
        totalSent > 0 ? ((totalClicked / totalSent) * 100).toFixed(2) : 0,
      conversionRate:
        totalSent > 0 ? ((totalConverted / totalSent) * 100).toFixed(2) : 0,
    },
    variants: variantAnalytics,
    winningVariant: selectWinningVariant(campaignId)?.id || null,
    roi:
      campaign?.budget > 0
        ? (
            ((totalConverted * (campaign.goals?.averageDealValue || 100) -
              campaign.budget) /
              campaign.budget) *
            100
          ).toFixed(2)
        : 0,
  };
}

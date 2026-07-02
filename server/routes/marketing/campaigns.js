import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const {
      createCampaign,
      getCampaigns,
      getCampaign,
      updateCampaign,
      deleteCampaign,
      launchCampaign,
      pauseCampaign,
      completeCampaign,
      getCampaignAnalytics,
    } = require("../marketing/campaignManager");

    const { status, type } = req.query;
    const campaigns = getCampaigns({ status, type });
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const { getCampaign } = require("../marketing/campaignManager");
    const campaign = getCampaign(req.params.id);
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createCampaign } = require("../marketing/campaignManager");
    const campaign = createCampaign(req.body);
    res.status(201).json(campaign);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updateCampaign } = require("../marketing/campaignManager");
    const campaign = updateCampaign(req.params.id, req.body);
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteCampaign } = require("../marketing/campaignManager");
    deleteCampaign(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/launch", (req, res) => {
  try {
    const { launchCampaign } = require("../marketing/campaignManager");
    const campaign = launchCampaign(req.params.id);
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/pause", (req, res) => {
  try {
    const { pauseCampaign } = require("../marketing/campaignManager");
    const campaign = pauseCampaign(req.params.id);
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/complete", (req, res) => {
  try {
    const { completeCampaign } = require("../marketing/campaignManager");
    const campaign = completeCampaign(req.params.id);
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/analytics", (req, res) => {
  try {
    const { getCampaignAnalytics } = require("../marketing/campaignManager");
    const analytics = getCampaignAnalytics(req.params.id);
    if (!analytics)
      return res.status(404).json({ error: "Campaign not found" });
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/variants", (req, res) => {
  try {
    const { createVariant } = require("../marketing/campaignManager");
    const variant = createVariant(req.params.id, req.body);
    res.status(201).json(variant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/variants", (req, res) => {
  try {
    const { getVariants } = require("../marketing/campaignManager");
    const variants = getVariants(req.params.id);
    res.json(variants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

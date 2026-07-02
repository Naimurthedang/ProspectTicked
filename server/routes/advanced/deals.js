import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const {
      getDeads,
      getDealAnalytics,
      getPipelineByStage,
    } = require("../advanced/dealPipeline");
    const { stage, minValue, maxValue } = req.query;
    const deals = getDeads({ stage, minValue, maxValue });
    const analytics = getDealAnalytics();
    const pipeline = getPipelineByStage();
    res.json({ deals, analytics, pipeline });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const { getDeal } = require("../advanced/dealPipeline");
    const deal = getDeal(req.params.id);
    if (!deal) return res.status(404).json({ error: "Deal not found" });
    res.json(deal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createDeal } = require("../advanced/dealPipeline");
    const deal = createDeal(req.body);
    res.status(201).json(deal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updateDeal } = require("../advanced/dealPipeline");
    const deal = updateDeal(req.params.id, req.body);
    if (!deal) return res.status(404).json({ error: "Deal not found" });
    res.json(deal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id/move", (req, res) => {
  try {
    const { moveDeal } = require("../advanced/dealPipeline");
    const { newStage } = req.body;
    if (!newStage)
      return res.status(400).json({ error: "newStage is required" });
    const deal = moveDeal(req.params.id, newStage);
    if (!deal) return res.status(404).json({ error: "Deal not found" });
    res.json(deal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteDeal } = require("../advanced/dealPipeline");
    deleteDeal(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/activity", (req, res) => {
  try {
    const { addDealActivity } = require("../advanced/dealPipeline");
    const activity = addDealActivity(req.params.id, req.body);
    if (!activity) return res.status(404).json({ error: "Deal not found" });
    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/analytics/summary", (req, res) => {
  try {
    const { getDealAnalytics } = require("../advanced/dealPipeline");
    const analytics = getDealAnalytics();
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

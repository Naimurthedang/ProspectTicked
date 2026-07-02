import express from "express";

const router = express.Router();

router.post("/generate", (req, res) => {
  try {
    const {
      generateGeoReport,
      generateSeoReport,
      generatePerformanceReport,
    } = require("../advanced/reports");
    const { type, ...config } = req.body;

    let report;
    switch (type) {
      case "geo":
        report = generateGeoReport(config);
        break;
      case "seo":
        report = generateSeoReport(config);
        break;
      case "performance":
        report = generatePerformanceReport(config);
        break;
      default:
        return res.status(400).json({ error: "Invalid report type" });
    }

    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/geo", (req, res) => {
  try {
    const {
      getGeoReports,
      getAvailableLocations,
    } = require("../advanced/reports");
    const reports = getGeoReports();
    const locations = getAvailableLocations();
    res.json({ reports, locations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/seo", (req, res) => {
  try {
    const { getSeoReports } = require("../advanced/reports");
    const reports = getSeoReports();
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/performance", (req, res) => {
  try {
    const { getPerformanceReports } = require("../advanced/reports");
    const reports = getPerformanceReports();
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const { getReport } = require("../advanced/reports");
    const report = getReport(req.params.id);
    if (!report) return res.status(404).json({ error: "Report not found" });
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteReport } = require("../advanced/reports");
    deleteReport(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

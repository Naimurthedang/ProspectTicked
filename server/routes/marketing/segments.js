import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const { getSegments } = require("../marketing/segmentation");
    const { getLeads } = require("../store");
    const { getSegmentsWithCounts } = require("../marketing/segmentation");

    const allLeads = getLeads();
    const segments = getSegmentsWithCounts(allLeads);
    res.json(segments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/fields", (req, res) => {
  try {
    const {
      SEGMENT_FIELDS,
      SEGMENT_OPERATORS,
    } = require("../marketing/segmentation");
    res.json({ fields: SEGMENT_FIELDS, operators: SEGMENT_OPERATORS });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const {
      getSegment,
      getSegmentLeads,
    } = require("../marketing/segmentation");
    const { getLeads } = require("../store");

    const segment = getSegment(req.params.id);
    if (!segment) return res.status(404).json({ error: "Segment not found" });

    const allLeads = getLeads();
    const leads = getSegmentLeads(req.params.id, allLeads);

    res.json({ ...segment, leads });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createSegment } = require("../marketing/segmentation");
    const segment = createSegment(req.body);
    res.status(201).json(segment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updateSegment } = require("../marketing/segmentation");
    const segment = updateSegment(req.params.id, req.body);
    if (!segment) return res.status(404).json({ error: "Segment not found" });
    res.json(segment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteSegment } = require("../marketing/segmentation");
    deleteSegment(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/leads", (req, res) => {
  try {
    const { getSegmentLeads } = require("../marketing/segmentation");
    const { getLeads } = require("../store");

    const allLeads = getLeads();
    const leads = getSegmentLeads(req.params.id, allLeads);
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

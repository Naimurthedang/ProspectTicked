import express from "express";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { getSequences, getEnrollmentStats } =
      await import("../services/sequenceService.js");
    const sequences = getSequences();

    const sequencesWithStats = sequences.map((seq) => ({
      ...seq,
      stats: getEnrollmentStats(seq.id),
    }));

    res.json(sequencesWithStats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { getSequence } = await import("../services/sequenceService.js");
    const sequence = getSequence(req.params.id);
    if (!sequence) return res.status(404).json({ error: "Sequence not found" });
    res.json(sequence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { createSequence } = await import("../services/sequenceService.js");
    const { name, description, steps } = req.body;

    if (!name || !steps || !Array.isArray(steps)) {
      return res
        .status(400)
        .json({ error: "name and steps array are required" });
    }

    const sequence = await createSequence({ name, description, steps });
    res.status(201).json(sequence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { updateSequence } = await import("../services/sequenceService.js");
    const sequence = await updateSequence(req.params.id, req.body);
    if (!sequence) return res.status(404).json({ error: "Sequence not found" });
    res.json(sequence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { updateSequence } = await import("../services/sequenceService.js");
    const sequence = await updateSequence(req.params.id, {
      status: "archived",
    });
    if (!sequence) return res.status(404).json({ error: "Sequence not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/enroll", async (req, res) => {
  try {
    const { enrollLead } = await import("../services/sequenceService.js");
    const { leadId } = req.body;
    if (!leadId) return res.status(400).json({ error: "leadId is required" });

    const result = await enrollLead(leadId, req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/enroll-bulk", async (req, res) => {
  try {
    const { enrollBulk } = await import("../services/sequenceService.js");
    const { leadIds } = req.body;
    if (!leadIds || !Array.isArray(leadIds)) {
      return res.status(400).json({ error: "leadIds array is required" });
    }

    const results = await enrollBulk(leadIds, req.params.id);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/stats", async (req, res) => {
  try {
    const { getEnrollmentStats } =
      await import("../services/sequenceService.js");
    const stats = getEnrollmentStats(req.params.id);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/process", async (req, res) => {
  try {
    const { processScheduledSteps } =
      await import("../services/sequenceService.js");
    const results = await processScheduledSteps();
    res.json({ processed: results.length, results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

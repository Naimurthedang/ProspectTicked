import express from "express";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { getAutomations } = await import("../automation/engine.js");
    const automations = getAutomations();
    res.json(automations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { getAutomation } = await import("../automation/engine.js");
    const automation = getAutomation(req.params.id);
    if (!automation)
      return res.status(404).json({ error: "Automation not found" });
    res.json(automation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { createAutomation } = await import("../automation/engine.js");
    const { name, trigger, actions, conditions, schedule } = req.body;

    if (!name || !actions || !Array.isArray(actions)) {
      return res.status(400).json({ error: "name and actions are required" });
    }

    const automation = await createAutomation({
      name,
      trigger,
      actions,
      conditions,
      schedule,
    });
    res.status(201).json(automation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { updateAutomation } = await import("../automation/engine.js");
    const automation = await updateAutomation(req.params.id, req.body);
    if (!automation)
      return res.status(404).json({ error: "Automation not found" });
    res.json(automation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { deleteAutomation } = await import("../automation/engine.js");
    await deleteAutomation(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/run", async (req, res) => {
  try {
    const { runAutomation } = await import("../automation/engine.js");
    const result = await runAutomation(req.params.id, req.body.context || {});
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/runs", async (req, res) => {
  try {
    const { getAutomationRuns } = await import("../automation/engine.js");
    const runs = getAutomationRuns(req.params.id);
    res.json(runs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/simulations", async (req, res) => {
  try {
    const { createSimulation } = await import("../automation/engine.js");
    const simulation = await createSimulation(req.body);
    res.status(201).json(simulation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/simulations/:id/run", async (req, res) => {
  try {
    const { runSimulation } = await import("../automation/engine.js");
    const result = await runSimulation(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

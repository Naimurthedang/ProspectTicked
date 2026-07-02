import express from "express";

const router = express.Router();

router.get("/agents", (req, res) => {
  try {
    const { getAgents, AGENT_TYPES } = require("../advanced/crewai");
    const agents = getAgents();
    res.json({ agents, agentTypes: AGENT_TYPES });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/agents/:id", (req, res) => {
  try {
    const { getAgent } = require("../advanced/crewai");
    const agent = getAgent(req.params.id);
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    res.json(agent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/agents", (req, res) => {
  try {
    const { createAgent } = require("../advanced/crewai");
    const agent = createAgent(req.body);
    res.status(201).json(agent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/agents/:id", (req, res) => {
  try {
    const { updateAgent } = require("../advanced/crewai");
    const agent = updateAgent(req.params.id, req.body);
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    res.json(agent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/agents/:id", (req, res) => {
  try {
    const { deleteAgent } = require("../advanced/crewai");
    deleteAgent(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/tasks", (req, res) => {
  try {
    const { getTasks, TASK_TYPES } = require("../advanced/crewai");
    const { status, agentId, priority } = req.query;
    const tasks = getTasks({ status, agentId, priority });
    res.json({ tasks, taskTypes: TASK_TYPES });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/tasks/:id", (req, res) => {
  try {
    const { getTask } = require("../advanced/crewai");
    const task = getTask(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/tasks", (req, res) => {
  try {
    const { createTask } = require("../advanced/crewai");
    const task = createTask(req.body);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/tasks/:id/execute", (req, res) => {
  try {
    const { executeTask } = require("../advanced/crewai");
    const task = executeTask(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/tasks/:id", (req, res) => {
  try {
    const { deleteTask } = require("../advanced/crewai");
    deleteTask(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/workflows", (req, res) => {
  try {
    const { getWorkflows } = require("../advanced/crewai");
    const workflows = getWorkflows();
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/workflows", (req, res) => {
  try {
    const { createWorkflow } = require("../advanced/crewai");
    const workflow = createWorkflow(req.body);
    res.status(201).json(workflow);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/workflows/:id/run", (req, res) => {
  try {
    const { runWorkflow } = require("../advanced/crewai");
    const run = runWorkflow(req.params.id, req.body.context || {});
    if (!run) return res.status(404).json({ error: "Workflow not found" });
    res.json(run);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/workflows/:id", (req, res) => {
  try {
    const { deleteWorkflow } = require("../advanced/crewai");
    deleteWorkflow(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/stats", (req, res) => {
  try {
    const { getAgentStats } = require("../advanced/crewai");
    const stats = getAgentStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

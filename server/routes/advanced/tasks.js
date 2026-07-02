import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const { getTasks, getTaskStats } = require("../advanced/taskManager");
    const { status, priority, assignee, overdue, dueToday, leadId, dealId } =
      req.query;
    const tasks = getTasks({
      status,
      priority,
      assignee,
      overdue: overdue === "true",
      dueToday: dueToday === "true",
      leadId,
      dealId,
    });
    const stats = getTaskStats();
    res.json({ tasks, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const { loadTaskData } = require("../advanced/taskManager");
    const fs = require("fs");
    const data = JSON.parse(fs.readFileSync("./data/tasks.json", "utf-8"));
    const task = data.tasks.find((t) => t.id === req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createTask } = require("../advanced/taskManager");
    const task = createTask(req.body);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updateTask } = require("../advanced/taskManager");
    const task = updateTask(req.params.id, req.body);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/complete", (req, res) => {
  try {
    const { completeTask } = require("../advanced/taskManager");
    const task = completeTask(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/reopen", (req, res) => {
  try {
    const { reopenTask } = require("../advanced/taskManager");
    const task = reopenTask(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteTask } = require("../advanced/taskManager");
    deleteTask(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

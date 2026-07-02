import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const { getEvents } = require("../marketing/eventManager");
    const { status, type, upcoming } = req.query;
    const events = getEvents({ status, type, upcoming: upcoming === "true" });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const {
      getEvent,
      getEventAnalytics,
    } = require("../marketing/eventManager");
    const event = getEvent(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });

    const analytics = getEventAnalytics(req.params.id);
    res.json({ ...event, analytics });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createEvent } = require("../marketing/eventManager");
    const event = createEvent(req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updateEvent } = require("../marketing/eventManager");
    const event = updateEvent(req.params.id, req.body);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteEvent } = require("../marketing/eventManager");
    deleteEvent(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/publish", (req, res) => {
  try {
    const { publishEvent } = require("../marketing/eventManager");
    const event = publishEvent(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/cancel", (req, res) => {
  try {
    const { cancelEvent } = require("../marketing/eventManager");
    const event = cancelEvent(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/register", (req, res) => {
  try {
    const { registerForEvent } = require("../marketing/eventManager");
    const result = registerForEvent(req.params.id, req.body);
    if (result.error) return res.status(400).json(result);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/registrations", (req, res) => {
  try {
    const { getEventRegistrations } = require("../marketing/eventManager");
    const registrations = getEventRegistrations(req.params.id);
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/checkin", (req, res) => {
  try {
    const { checkInAttendee } = require("../marketing/eventManager");
    const { email } = req.body;
    const result = checkInAttendee(req.params.id, email);
    if (!result)
      return res.status(404).json({ error: "Registration not found" });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/analytics", (req, res) => {
  try {
    const { getEventAnalytics } = require("../marketing/eventManager");
    const analytics = getEventAnalytics(req.params.id);
    if (!analytics) return res.status(404).json({ error: "Event not found" });
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/feedback", (req, res) => {
  try {
    const { submitFeedback } = require("../marketing/eventManager");
    const { email, feedback } = req.body;
    const result = submitFeedback(req.params.id, email, feedback);
    if (!result)
      return res.status(404).json({ error: "Registration not found" });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

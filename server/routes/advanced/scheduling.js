import express from "express";

const router = express.Router();

router.get("/appointments", (req, res) => {
  try {
    const { getAppointments } = require("../advanced/scheduling");
    const { status, date, fromDate, toDate } = req.query;
    const appointments = getAppointments({ status, date, fromDate, toDate });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/appointments/:id", (req, res) => {
  try {
    const { getAppointment } = require("../advanced/scheduling");
    const appointment = getAppointment(req.params.id);
    if (!appointment)
      return res.status(404).json({ error: "Appointment not found" });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/appointments", (req, res) => {
  try {
    const { createAppointment } = require("../advanced/scheduling");
    const appointment = createAppointment(req.body);
    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/appointments/:id", (req, res) => {
  try {
    const { updateAppointment } = require("../advanced/scheduling");
    const appointment = updateAppointment(req.params.id, req.body);
    if (!appointment)
      return res.status(404).json({ error: "Appointment not found" });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/appointments/:id/cancel", (req, res) => {
  try {
    const { cancelAppointment } = require("../advanced/scheduling");
    const { reason } = req.body;
    const appointment = cancelAppointment(req.params.id, reason);
    if (!appointment)
      return res.status(404).json({ error: "Appointment not found" });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/appointments/:id/reschedule", (req, res) => {
  try {
    const { rescheduleAppointment } = require("../advanced/scheduling");
    const { newStartTime, newEndTime } = req.body;
    const appointment = rescheduleAppointment(
      req.params.id,
      newStartTime,
      newEndTime,
    );
    if (!appointment)
      return res.status(404).json({ error: "Appointment not found" });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/slots", (req, res) => {
  try {
    const { getAvailableSlots } = require("../advanced/scheduling");
    const { date, duration } = req.query;
    if (!date || !duration)
      return res.status(400).json({ error: "date and duration are required" });
    const slots = getAvailableSlots(date, parseInt(duration));
    res.json(slots);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/event-types", (req, res) => {
  try {
    const { getEventTypes } = require("../advanced/scheduling");
    const eventTypes = getEventTypes();
    res.json(eventTypes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

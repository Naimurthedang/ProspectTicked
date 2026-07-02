import express from "express";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

router.post("/emails", async (req, res) => {
  try {
    const { sendEmail, getEmailStats, validateEmailDeliverability } =
      await import("../services/emailService.js");

    const { to, subject, html, campaignId, leadId } = req.body;
    if (!to || !subject || !html) {
      return res
        .status(400)
        .json({ error: "to, subject, and html are required" });
    }

    const result = await sendEmail({ to, subject, html, campaignId, leadId });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/emails/stats", (req, res) => {
  try {
    const { getEmailStats } = require("../services/emailService.js");
    const { campaignId } = req.query;
    const stats = getEmailStats(campaignId);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/emails/:trackingId/retry", async (req, res) => {
  try {
    const { retryFailedEmail } = await import("../services/emailService.js");
    const result = await retryFailedEmail(req.params.trackingId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/validate", (req, res) => {
  try {
    const {
      validateEmailDeliverability,
    } = require("../services/emailService.js");
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "email is required" });

    const result = validateEmailDeliverability(email);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

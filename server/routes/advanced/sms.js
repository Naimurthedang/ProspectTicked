import express from "express";

const router = express.Router();

router.get("/campaigns", (req, res) => {
  try {
    const {
      createCampaign,
      getCampaignStats,
      getSMSTemplates,
    } = require("../advanced/smsService");
    const fs = require("fs");
    const data = JSON.parse(fs.readFileSync("./data/sms.json", "utf-8"));
    res.json(data.campaigns);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/send", (req, res) => {
  try {
    const { sendSMS } = require("../advanced/smsService");
    const { to, message, campaignId, leadId } = req.body;
    if (!to || !message)
      return res.status(400).json({ error: "to and message are required" });
    const result = sendSMS({ to, message, campaignId, leadId });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/send-bulk", (req, res) => {
  try {
    const { sendBulkSMS } = require("../advanced/smsService");
    const { recipients, message, campaignId } = req.body;
    if (!recipients || !message)
      return res
        .status(400)
        .json({ error: "recipients and message are required" });
    const result = sendBulkSMS({ recipients, message, campaignId });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/templates", (req, res) => {
  try {
    const { getSMSTemplates } = require("../advanced/smsService");
    const templates = getSMSTemplates();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/render-template", (req, res) => {
  try {
    const { renderSMSTemplate } = require("../advanced/smsService");
    const { templateId, variables } = req.body;
    const result = renderSMSTemplate(templateId, variables);
    if (!result) return res.status(404).json({ error: "Template not found" });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/opt-out", (req, res) => {
  try {
    const { optOut } = require("../advanced/smsService");
    const { phone } = req.body;
    optOut(phone);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

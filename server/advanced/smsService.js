import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/sms.json";

function loadSMSData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { campaigns: [], messages: [], optOuts: [] };
}

function saveSMSData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function createCampaign(campaignData) {
  const data = loadSMSData();

  const campaign = {
    id: uuidv4(),
    name: campaignData.name,
    description: campaignData.description || "",
    status: "draft",
    scheduledAt: campaignData.scheduledAt,
    sentAt: null,
    recipientCount: 0,
    deliveredCount: 0,
    openedCount: 0,
    clickedCount: 0,
    optedOutCount: 0,
    createdAt: new Date().toISOString(),
  };

  data.campaigns.push(campaign);
  saveSMSData(data);
  return campaign;
}

export function sendSMS({ to, message, campaignId, leadId }) {
  const data = loadSMSData();

  if (data.optOuts.includes(to)) {
    return { success: false, error: "Phone number opted out" };
  }

  const sms = {
    id: uuidv4(),
    to,
    message,
    campaignId,
    leadId,
    status: "delivered",
    deliveredAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  data.messages.push(sms);
  saveSMSData(data);
  return { success: true, messageId: sms.id };
}

export function sendBulkSMS({ recipients, message, campaignId }) {
  const data = loadSMSData();
  const campaign = data.campaigns.find((c) => c.id === campaignId);

  const results = {
    sent: 0,
    failed: 0,
    optedOut: 0,
    messageIds: [],
  };

  for (const recipient of recipients) {
    if (data.optOuts.includes(recipient.phone)) {
      results.optedOut++;
      continue;
    }

    const sms = {
      id: uuidv4(),
      to: recipient.phone,
      message,
      campaignId,
      leadId: recipient.leadId,
      status: "delivered",
      deliveredAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    data.messages.push(sms);
    results.messageIds.push(sms.id);
    results.sent++;
  }

  if (campaign) {
    campaign.sentAt = new Date().toISOString();
    campaign.recipientCount = recipients.length;
    campaign.deliveredCount = results.sent;
  }

  saveSMSData(data);
  return results;
}

export function scheduleCampaign(id, scheduledAt) {
  const data = loadSMSData();
  const campaign = data.campaigns.find((c) => c.id === id);
  if (!campaign) return null;

  campaign.scheduledAt = scheduledAt;
  campaign.status = "scheduled";
  saveSMSData(data);
  return campaign;
}

export function optOut(phoneNumber) {
  const data = loadSMSData();
  if (!data.optOuts.includes(phoneNumber)) {
    data.optOuts.push(phoneNumber);
    saveSMSData(data);
  }
  return true;
}

export function optIn(phoneNumber) {
  const data = loadSMSData();
  data.optOuts = data.optOuts.filter((p) => p !== phoneNumber);
  saveSMSData(data);
  return true;
}

export function getCampaignStats(campaignId) {
  const data = loadSMSData();
  const messages = data.messages.filter((m) => m.campaignId === campaignId);

  return {
    total: messages.length,
    delivered: messages.filter((m) => m.status === "delivered").length,
    failed: messages.filter((m) => m.status === "failed").length,
    optedOut: messages.filter((m) => data.optOuts.includes(m.to)).length,
  };
}

const SMS_TEMPLATES = [
  {
    id: "appointment-reminder",
    name: "Appointment Reminder",
    template:
      "Hi {{firstName}}! Reminder: You have an appointment tomorrow at {{time}}. Reply CONFIRM to confirm or RESCHEDULE to change.",
    variables: ["firstName", "time"],
  },
  {
    id: "follow-up",
    name: "Follow-up",
    template:
      "Hi {{firstName}}, just following up on our conversation. Would you like to schedule a call this week? Reply YES to book time.",
    variables: ["firstName"],
  },
  {
    id: "webinar-invite",
    name: "Webinar Invite",
    template:
      '🎉 Join us for "{{webinarTitle}}" on {{date}}! Register here: {{link}} Reply STOP to unsubscribe.',
    variables: ["webinarTitle", "date", "link"],
  },
  {
    id: "exclusive-offer",
    name: "Exclusive Offer",
    template:
      "{{firstName}}, this offer ends {{endDate}}! Get {{discount}} off when you use code {{code}} at checkout. {{link}}",
    variables: ["firstName", "endDate", "discount", "code", "link"],
  },
  {
    id: "check-in",
    name: "Check-in",
    template:
      "Hi {{firstName}}! How are you enjoying {{product}}? Reply 1-5 to rate your experience. Questions? Reply here!",
    variables: ["firstName", "product"],
  },
];

export function getSMSTemplates() {
  return SMS_TEMPLATES;
}

export function renderSMSTemplate(templateId, variables) {
  const template = SMS_TEMPLATES.find((t) => t.id === templateId);
  if (!template) return null;

  let message = template.template;
  for (const [key, value] of Object.entries(variables)) {
    message = message.replace(new RegExp(`{{${key}}}`, "g"), value);
  }

  return {
    message,
    templateId,
    characterCount: message.length,
    segments: Math.ceil(message.length / 160),
  };
}

export function getConversations(phoneNumber) {
  const data = loadSMSData();
  return data.messages
    .filter((m) => m.to === phoneNumber)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

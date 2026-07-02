import { Resend } from "resend";
import { readFileSync, writeFileSync, existsSync } from "fs";

const resend = new Resend(process.env.RESEND_API_KEY || "re_placeholder");

const DATA_FILE = "./data/emails.json";
const BASE_URL = process.env.BASE_URL || "http://localhost:3001";

function loadEmailData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { campaigns: [], sequences: [], emails: [], tracking: {} };
}

function saveEmailData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function sendEmail({
  to,
  subject,
  html,
  campaignId,
  leadId,
  sequenceId,
}) {
  const trackingId = generateTrackingId();

  const sentEmail = {
    id: trackingId,
    to,
    subject,
    html,
    campaignId,
    leadId,
    sequenceId,
    status: "pending",
    openCount: 0,
    clickCount: 0,
    bounced: false,
    spam: false,
    createdAt: new Date().toISOString(),
    sentAt: null,
    openedAt: null,
    clickedAt: null,
  };

  const data = loadEmailData();
  data.emails.push(sentEmail);
  saveEmailData(data);

  try {
    const trackedHtml = addTrackingPixel(html, trackingId);
    const trackedSubject = subject;

    const result = await resend.emails.send({
      from: process.env.EMAIL_FROM || "onboarding@resend.dev",
      to,
      subject: trackedSubject,
      html: trackedHtml,
      headers: {
        "X-Campaign-ID": campaignId || "",
        "X-Tracking-ID": trackingId,
      },
    });

    sentEmail.status = "sent";
    sentEmail.sentAt = new Date().toISOString();
    sentEmail.resendId = result.data?.id;

    updateEmailRecord(trackingId, sentEmail);
    return { success: true, trackingId, emailId: result.data?.id };
  } catch (error) {
    sentEmail.status = "failed";
    sentEmail.error = error.message;
    updateEmailRecord(trackingId, sentEmail);
    return { success: false, error: error.message };
  }
}

function generateTrackingId() {
  return `em_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function addTrackingPixel(html, trackingId) {
  const trackingUrl = `${BASE_URL}/api/track/open/${trackingId}`;
  return (
    html +
    `<img src="${trackingUrl}" width="1" height="1" style="display:none" alt="">`
  );
}

export async function recordOpen(trackingId) {
  const data = loadEmailData();
  const email = data.emails.find((e) => e.id === trackingId);
  if (email) {
    email.openCount++;
    email.openedAt = new Date().toISOString();
    if (email.status === "sent") {
      email.status = "opened";
    }
    saveEmailData(data);
  }
  return email;
}

export async function recordClick(trackingId, url) {
  const data = loadEmailData();
  const email = data.emails.find((e) => e.id === trackingId);
  if (email) {
    email.clickCount++;
    email.clickedAt = new Date().toISOString();
    if (email.status === "opened") {
      email.status = "clicked";
    }
    email.clickedUrls = email.clickedUrls || [];
    email.clickedUrls.push({ url, timestamp: new Date().toISOString() });
    saveEmailData(data);
  }
  return email;
}

export async function recordBounce(trackingId, type) {
  const data = loadEmailData();
  const email = data.emails.find((e) => e.id === trackingId);
  if (email) {
    email.bounced = true;
    email.bounceType = type;
    email.status = "bounced";
    saveEmailData(data);
  }
  return email;
}

export function getEmailStats(campaignId) {
  const data = loadEmailData();
  const emails = campaignId
    ? data.emails.filter((e) => e.campaignId === campaignId)
    : data.emails;

  const sentEmails = emails.filter((e) => e.status === "sent");
  const openedEmails = emails.filter((e) => e.openCount > 0);
  const clickedEmails = emails.filter((e) => e.clickCount > 0);

  return {
    total: emails.length,
    sent: sentEmails.length,
    opened: openedEmails.length,
    clicked: clickedEmails.length,
    bounced: emails.filter((e) => e.bounced).length,
    failed: emails.filter((e) => e.status === "failed").length,
    openRate:
      sentEmails.length > 0
        ? ((openedEmails.length / sentEmails.length) * 100).toFixed(2)
        : 0,
    clickRate:
      sentEmails.length > 0
        ? ((clickedEmails.length / sentEmails.length) * 100).toFixed(2)
        : 0,
  };
}

export async function retryFailedEmail(trackingId) {
  const data = loadEmailData();
  const email = data.emails.find((e) => e.id === trackingId);
  if (email && email.status === "failed") {
    email.status = "pending";
    email.retryCount = (email.retryCount || 0) + 1;
    saveEmailData(data);

    return sendEmail({
      to: email.to,
      subject: email.subject,
      html: email.html,
      campaignId: email.campaignId,
      leadId: email.leadId,
      sequenceId: email.sequenceId,
    });
  }
  return { success: false, error: "Email not found or not failed" };
}

export function validateEmailDeliverability(email) {
  const issues = [];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    issues.push({
      type: "format",
      severity: "error",
      message: "Invalid email format",
    });
  }

  const freeDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"];
  const domain = email.split("@")[1]?.toLowerCase();
  if (freeDomains.includes(domain)) {
    issues.push({
      type: "domain",
      severity: "warning",
      message: "Free email domain - lower deliverability",
    });
  }

  const suspiciousPatterns = [
    { pattern: /test/i, message: 'Contains "test" - likely a test email' },
    { pattern: /^[\d]+@/, message: "Numeric email prefix - may be disposable" },
  ];

  for (const check of suspiciousPatterns) {
    if (check.pattern.test(email)) {
      issues.push({
        type: "pattern",
        severity: "warning",
        message: check.message,
      });
    }
  }

  return {
    valid: !issues.some((i) => i.severity === "error"),
    score: Math.max(
      0,
      100 - issues.filter((i) => i.severity === "warning").length * 15,
    ),
    issues,
  };
}

function updateEmailRecord(trackingId, updates) {
  const data = loadEmailData();
  const index = data.emails.findIndex((e) => e.id === trackingId);
  if (index !== -1) {
    data.emails[index] = { ...data.emails[index], ...updates };
    saveEmailData(data);
  }
}

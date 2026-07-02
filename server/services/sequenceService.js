import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";
import { getLeadById } from "../store.js";
import { sendEmail, validateEmailDeliverability } from "./emailService.js";
import { generatePersonalizedEmail } from "./aiService.js";

const DATA_FILE = "./data/sequences.json";

function loadSequenceData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { sequences: [], enrollments: [], steps: [] };
}

function saveSequenceData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function createSequence(sequenceData) {
  const data = loadSequenceData();

  const sequence = {
    id: uuidv4(),
    name: sequenceData.name,
    description: sequenceData.description || "",
    status: "draft",
    steps: sequenceData.steps.map((step, index) => ({
      id: uuidv4(),
      order: index + 1,
      type: step.type || "email",
      delayDays: step.delayDays || 0,
      delayHours: step.delayHours || 0,
      subject: step.subject,
      body: step.body,
      templateId: step.templateId,
      condition: step.condition,
    })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.sequences.push(sequence);
  saveSequenceData(data);
  return sequence;
}

export async function updateSequence(id, updates) {
  const data = loadSequenceData();
  const index = data.sequences.findIndex((s) => s.id === id);
  if (index === -1) return null;

  data.sequences[index] = {
    ...data.sequences[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveSequenceData(data);
  return data.sequences[index];
}

export function getSequences() {
  return loadSequenceData().sequences;
}

export function getSequence(id) {
  return loadSequenceData().sequences.find((s) => s.id === id);
}

export async function enrollLead(leadId, sequenceId, startStep = 1) {
  const data = loadSequenceData();
  const sequence = data.sequences.find((s) => s.id === sequenceId);
  if (!sequence) return { error: "Sequence not found" };

  const existingEnrollment = data.enrollments.find(
    (e) =>
      e.leadId === leadId &&
      e.sequenceId === sequenceId &&
      e.status === "active",
  );
  if (existingEnrollment) {
    return { error: "Lead already enrolled in this sequence" };
  }

  const enrollment = {
    id: uuidv4(),
    leadId,
    sequenceId,
    status: "active",
    currentStep: startStep,
    startedAt: new Date().toISOString(),
    completedAt: null,
    pausedAt: null,
  };

  data.enrollments.push(enrollment);
  saveSequenceData(data);

  await scheduleNextStep(enrollment, sequence, data);

  return enrollment;
}

export async function enrollBulk(leadIds, sequenceId) {
  const results = [];
  for (const leadId of leadIds) {
    const result = await enrollLead(leadId, sequenceId);
    results.push({ leadId, result });
  }
  return results;
}

async function scheduleNextStep(enrollment, sequence, data) {
  const currentStep = sequence.steps.find(
    (s) => s.order === enrollment.currentStep,
  );
  if (!currentStep) {
    completeEnrollment(enrollment.id, data);
    return;
  }

  let delayMs = (currentStep.delayDays || 0) * 24 * 60 * 60 * 1000;
  delayMs += (currentStep.delayHours || 0) * 60 * 60 * 1000;

  const scheduledTime = new Date(Date.now() + delayMs);

  const stepExecution = {
    id: uuidv4(),
    enrollmentId: enrollment.id,
    leadId: enrollment.leadId,
    sequenceId: sequence.id,
    stepId: currentStep.id,
    stepOrder: currentStep.order,
    scheduledFor: scheduledTime.toISOString(),
    status: "scheduled",
    type: currentStep.type,
  };

  data.steps.push(stepExecution);
  saveSequenceData(data);

  return stepExecution;
}

export async function processScheduledSteps() {
  const data = loadSequenceData();
  const now = new Date();

  const dueSteps = data.steps.filter(
    (s) => s.status === "scheduled" && new Date(s.scheduledFor) <= now,
  );

  const results = [];
  for (const step of dueSteps) {
    try {
      const result = await executeStep(step, data);
      results.push({ stepId: step.id, ...result });
    } catch (error) {
      results.push({ stepId: step.id, success: false, error: error.message });
    }
  }

  return results;
}

async function executeStep(step, data) {
  const lead = getLeadById(step.leadId);
  if (!lead) {
    updateStepStatus(step.id, "failed", "Lead not found", data);
    return { success: false, error: "Lead not found" };
  }

  if (step.type === "email") {
    const sequence = data.sequences.find((s) => s.id === step.sequenceId);
    const stepDef = sequence?.steps.find((s) => s.id === step.stepId);

    const personalizedContent = await generatePersonalizedEmail({
      lead,
      subject: stepDef?.subject || "Following up",
      template: stepDef?.body || "",
      sequenceName: sequence?.name,
    });

    const deliverability = validateEmailDeliverability(lead.email);
    if (!deliverability.valid) {
      updateStepStatus(
        step.id,
        "skipped",
        `Deliverability: ${deliverability.issues[0]?.message}`,
        data,
      );
      return { success: false, reason: "deliverability" };
    }

    const emailResult = await sendEmail({
      to: lead.email,
      subject: personalizedContent.subject,
      html: personalizedContent.body,
      campaignId: null,
      leadId: lead.id,
      sequenceId: sequence?.id,
    });

    updateStepStatus(step.id, "completed", null, data);

    const enrollment = data.enrollments.find((e) => e.id === step.enrollmentId);
    if (enrollment) {
      enrollment.currentStep++;
      saveSequenceData(data);
      await scheduleNextStep(enrollment, sequence, data);
    }

    return { success: true, emailId: emailResult.trackingId };
  }

  if (step.type === "task") {
    updateStepStatus(step.id, "completed", null, data);
    return { success: true, taskCreated: true };
  }

  return { success: true, noAction: true };
}

function updateStepStatus(stepId, status, error, data) {
  const step = data.steps.find((s) => s.id === stepId);
  if (step) {
    step.status = status;
    step.completedAt = new Date().toISOString();
    if (error) step.error = error;
    saveSequenceData(data);
  }
}

function completeEnrollment(enrollmentId, data) {
  const enrollment = data.enrollments.find((e) => e.id === enrollmentId);
  if (enrollment) {
    enrollment.status = "completed";
    enrollment.completedAt = new Date().toISOString();
    saveSequenceData(data);
  }
}

export async function pauseEnrollment(enrollmentId) {
  const data = loadSequenceData();
  const enrollment = data.enrollments.find((e) => e.id === enrollmentId);
  if (enrollment) {
    enrollment.status = "paused";
    enrollment.pausedAt = new Date().toISOString();
    saveSequenceData(data);
    return enrollment;
  }
  return null;
}

export async function unpauseEnrollment(enrollmentId) {
  const data = loadSequenceData();
  const enrollment = data.enrollments.find((e) => e.id === enrollmentId);
  if (enrollment) {
    enrollment.status = "active";
    enrollment.pausedAt = null;
    saveSequenceData(data);
    return enrollment;
  }
  return null;
}

export function getEnrollmentStats(sequenceId) {
  const data = loadSequenceData();
  const enrollments = sequenceId
    ? data.enrollments.filter((e) => e.sequenceId === sequenceId)
    : data.enrollments;

  return {
    total: enrollments.length,
    active: enrollments.filter((e) => e.status === "active").length,
    completed: enrollments.filter((e) => e.status === "completed").length,
    paused: enrollments.filter((e) => e.status === "paused").length,
  };
}

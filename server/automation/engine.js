import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/automations.json";
const CRON_INTERVAL = 60000;

function loadAutomationData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { automations: [], runs: [], simulations: [] };
}

function saveAutomationData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function createAutomation(automationData) {
  const data = loadAutomationData();

  const automation = {
    id: uuidv4(),
    name: automationData.name,
    description: automationData.description || "",
    trigger: automationData.trigger,
    actions: automationData.actions,
    conditions: automationData.conditions || [],
    status: "active",
    schedule: automationData.schedule,
    lastRun: null,
    runCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.automations.push(automation);
  saveAutomationData(data);
  return automation;
}

export async function updateAutomation(id, updates) {
  const data = loadAutomationData();
  const index = data.automations.findIndex((a) => a.id === id);
  if (index === -1) return null;

  data.automations[index] = {
    ...data.automations[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveAutomationData(data);
  return data.automations[index];
}

export function getAutomations() {
  return loadAutomationData().automations;
}

export function getAutomation(id) {
  return loadAutomationData().automations.find((a) => a.id === id);
}

export async function deleteAutomation(id) {
  const data = loadAutomationData();
  data.automations = data.automations.filter((a) => a.id !== id);
  saveAutomationData(data);
  return true;
}

export async function runAutomation(id, context = {}) {
  const data = loadAutomationData();
  const automation = data.automations.find((a) => a.id === id);
  if (!automation) return { error: "Automation not found" };
  if (automation.status !== "active")
    return { error: "Automation is not active" };

  const run = {
    id: uuidv4(),
    automationId: id,
    status: "running",
    startedAt: new Date().toISOString(),
    completedAt: null,
    results: [],
    context,
  };

  data.runs.push(run);
  saveAutomationData(data);

  try {
    for (const action of automation.actions) {
      const result = await executeAction(action, context, automation);
      run.results.push(result);
    }

    run.status = "completed";
    run.completedAt = new Date().toISOString();
    automation.lastRun = new Date().toISOString();
    automation.runCount++;

    saveAutomationData(data);
    return run;
  } catch (error) {
    run.status = "failed";
    run.error = error.message;
    run.completedAt = new Date().toISOString();
    saveAutomationData(data);
    return run;
  }
}

async function executeAction(action, context, automation) {
  const actionHandlers = {
    send_email: async () => {
      const { sendEmail } = await import("../services/emailService.js");
      return sendEmail({
        to: resolveVariables(action.to, context),
        subject: resolveVariables(action.subject, context),
        html: resolveVariables(action.body, context),
        campaignId: action.campaignId,
      });
    },
    update_lead: async () => {
      const { updateLead } = await import("../store.js");
      return updateLead(context.leadId, action.updates);
    },
    add_tag: async () => {
      const { updateLead, getLeadById } = await import("../store.js");
      const lead = getLeadById(context.leadId);
      if (lead) {
        const tags = [...new Set([...(lead.tags || []), action.tag])];
        return updateLead(context.leadId, { tags });
      }
      return { error: "Lead not found" };
    },
    remove_tag: async () => {
      const { updateLead, getLeadById } = await import("../store.js");
      const lead = getLeadById(context.leadId);
      if (lead) {
        const tags = (lead.tags || []).filter((t) => t !== action.tag);
        return updateLead(context.leadId, { tags });
      }
      return { error: "Lead not found" };
    },
    change_status: async () => {
      const { updateLead } = await import("../store.js");
      return updateLead(context.leadId, { status: action.status });
    },
    enroll_sequence: async () => {
      const { enrollLead } = await import("../services/sequenceService.js");
      return enrollLead(context.leadId, action.sequenceId);
    },
    webhook: async () => {
      const response = await fetch(action.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context, automation: automation.id }),
      });
      return { success: response.ok, status: response.status };
    },
    delay: async () => {
      await new Promise((resolve) =>
        setTimeout(resolve, action.duration || 5000),
      );
      return { delayed: true, duration: action.duration };
    },
  };

  const handler = actionHandlers[action.type];
  if (!handler) {
    return { error: `Unknown action type: ${action.type}` };
  }

  return handler();
}

function resolveVariables(text, context) {
  if (!text) return text;
  let result = text;

  for (const [key, value] of Object.entries(context)) {
    const regex = new RegExp(`{{${key}}}`, "gi");
    result = result.replace(regex, value || "");
  }

  return result;
}

export async function runScheduledAutomations() {
  const data = loadAutomationData();
  const now = new Date();
  const results = [];

  for (const automation of data.automations) {
    if (automation.status !== "active") continue;
    if (!automation.schedule?.enabled) continue;

    const shouldRun = checkSchedule(
      automation.schedule,
      automation.lastRun,
      now,
    );
    if (shouldRun) {
      const result = await runAutomation(automation.id, {});
      results.push({ automationId: automation.id, result });
    }
  }

  return results;
}

function checkSchedule(schedule, lastRun, now) {
  if (!schedule) return false;

  const lastRunTime = lastRun ? new Date(lastRun) : new Date(0);
  const minutesSinceLastRun = (now - lastRunTime) / (1000 * 60);

  switch (schedule.type) {
    case "hourly":
      return minutesSinceLastRun >= 60;
    case "daily":
      return minutesSinceLastRun >= 1440;
    case "weekly":
      return minutesSinceLastRun >= 10080;
    case "interval":
      return minutesSinceLastRun >= (schedule.interval || 60);
    default:
      return false;
  }
}

export async function createSimulation(simulationData) {
  const data = loadAutomationData();

  const simulation = {
    id: uuidv4(),
    name: simulationData.name,
    description: simulationData.description || "",
    scenarios: simulationData.scenarios || [],
    results: [],
    status: "pending",
    createdAt: new Date().toISOString(),
    completedAt: null,
  };

  data.simulations.push(simulation);
  saveAutomationData(data);
  return simulation;
}

export async function runSimulation(id) {
  const data = loadAutomationData();
  const simulation = data.simulations.find((s) => s.id === id);
  if (!simulation) return { error: "Simulation not found" };

  simulation.status = "running";

  const results = [];
  for (const scenario of simulation.scenarios) {
    const scenarioResult = {
      scenarioName: scenario.name,
      actions: [],
      outcome: "unknown",
    };

    for (const action of scenario.actions) {
      const result = await executeAction(action, scenario.context || {}, {});
      scenarioResult.actions.push(result);
    }

    scenarioResult.outcome = scenarioResult.actions.every((a) => !a.error)
      ? "success"
      : "partial";
    results.push(scenarioResult);
  }

  simulation.results = results;
  simulation.status = "completed";
  simulation.completedAt = new Date().toISOString();

  saveAutomationData(data);
  return simulation;
}

export function getSimulation(id) {
  return loadAutomationData().simulations.find((s) => s.id === id);
}

export function getAutomationRuns(automationId) {
  return loadAutomationData().runs.filter(
    (r) => r.automationId === automationId,
  );
}

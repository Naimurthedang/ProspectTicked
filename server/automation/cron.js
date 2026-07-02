import cron from "node-cron";
import { processScheduledSteps } from "../services/sequenceService.js";
import { runScheduledAutomations } from "./engine.js";
import { getEmailStats } from "../services/emailService.js";

let isRunning = false;

export function startCronJobs() {
  console.log("Starting cron jobs...");

  cron.schedule("* * * * *", async () => {
    if (isRunning) return;
    isRunning = true;

    try {
      await processScheduledSteps();
    } catch (error) {
      console.error("Sequence processing error:", error);
    }

    isRunning = false;
  });

  cron.schedule("*/5 * * * *", async () => {
    try {
      await runScheduledAutomations();
    } catch (error) {
      console.error("Automation processing error:", error);
    }
  });

  cron.schedule("0 * * * *", async () => {
    try {
      const stats = getEmailStats();
      console.log("Hourly email stats:", stats);
    } catch (error) {
      console.error("Stats collection error:", error);
    }
  });

  cron.schedule("0 9 * * *", async () => {
    console.log("Running daily morning tasks...");
  });

  cron.schedule("0 18 * * *", async () => {
    console.log("Running daily evening tasks...");
  });

  console.log("Cron jobs scheduled successfully");
}

export async function manualRunSequences() {
  return processScheduledSteps();
}

export async function manualRunAutomations() {
  return runScheduledAutomations();
}

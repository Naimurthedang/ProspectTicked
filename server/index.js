import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import leadsRouter from "./routes/leads.js";
import searchRouter from "./routes/search.js";
import emailRouter from "./routes/email.js";
import sequencesRouter from "./routes/sequences.js";
import automationsRouter from "./routes/automations.js";
import scraperRouter from "./routes/scraper.js";
import campaignsRouter from "./routes/marketing/campaigns.js";
import templatesRouter from "./routes/marketing/templates.js";
import segmentsRouter from "./routes/marketing/segments.js";
import eventsRouter from "./routes/marketing/events.js";
import dealsRouter from "./routes/advanced/deals.js";
import tasksRouter from "./routes/advanced/tasks.js";
import schedulingRouter from "./routes/advanced/scheduling.js";
import knowledgeRouter from "./routes/advanced/knowledge.js";
import smsRouter from "./routes/advanced/sms.js";
import contentRouter from "./routes/advanced/content.js";
import blogRouter from "./routes/advanced/blog.js";
import reportsRouter from "./routes/advanced/reports.js";
import crewaiRouter from "./routes/advanced/crewai.js";
import commsRouter from "./routes/advanced/unifiedComms.js";
import { recordOpen, recordClick } from "./services/emailService.js";
import { startCronJobs } from "./automation/cron.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api/leads", leadsRouter);
app.use("/api/search", searchRouter);
app.use("/api/email", emailRouter);
app.use("/api/sequences", sequencesRouter);
app.use("/api/automations", automationsRouter);
app.use("/api/scraper", scraperRouter);
app.use("/api/marketing/campaigns", campaignsRouter);
app.use("/api/marketing/templates", templatesRouter);
app.use("/api/marketing/segments", segmentsRouter);
app.use("/api/marketing/events", eventsRouter);
app.use("/api/deals", dealsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/scheduling", schedulingRouter);
app.use("/api/knowledge", knowledgeRouter);
app.use("/api/sms", smsRouter);
app.use("/api/content", contentRouter);
app.use("/api/blog", blogRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/crewai", crewaiRouter);
app.use("/api/comms", commsRouter);

app.get("/api/track/open/:trackingId", async (req, res) => {
  try {
    await recordOpen(req.params.trackingId);
  } catch (error) {}
  const pixel = Buffer.from(
    "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    "base64",
  );
  res.set("Content-Type", "image/gif");
  res.send(pixel);
});

app.get("/api/track/click/:trackingId", async (req, res) => {
  try {
    await recordClick(req.params.trackingId, req.query.url || "");
  } catch (error) {}
  res.redirect(req.query.url || "/");
});

app.post("/api/ai/generate-email", async (req, res) => {
  try {
    const { generatePersonalizedEmail, analyzeEmailPerformance } =
      await import("./services/aiService.js");
    const { action } = req.body;

    if (action === "analyze") {
      return res.json(await analyzeEmailPerformance(req.body));
    }

    res.json(await generatePersonalizedEmail(req.body));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/docs/export", async (req, res) => {
  try {
    const { exportToGoogleDoc, generateLeadReport, generateCampaignReport } =
      await import("./services/googleDocs.js");
    const { type, data, title, shareWith } = req.body;

    let content = "";
    if (type === "lead")
      content = generateLeadReport(data.lead, data.stats || {});
    else if (type === "campaign")
      content = generateCampaignReport(data.campaign, data.stats);
    else content = data.content || "";

    res.json(
      await exportToGoogleDoc(
        content,
        title || `Export ${new Date().toISOString()}`,
        shareWith || [],
      ),
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use(express.static(join(__dirname, "../dist")));

app.get("*", (req, res) => {
  res.sendFile(join(__dirname, "../dist/index.html"));
});

startCronJobs();

app.listen(PORT, () => {
  console.log(`LeadForge server running on http://localhost:${PORT}`);
});

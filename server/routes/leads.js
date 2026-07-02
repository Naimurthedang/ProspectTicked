import express from "express";
import { v4 as uuidv4 } from "uuid";
import Joi from "joi";
import { parse } from "csv-parse/sync";
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  deleteLeads,
  importLeads,
} from "../store.js";
import {
  calculateLeadScore,
  getScoreTier,
  suggestQualification,
} from "../scoring.js";

const router = express.Router();

const leadSchema = Joi.object({
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().allow(""),
  title: Joi.string().allow(""),
  company: Joi.string().required(),
  companySize: Joi.string()
    .valid("startup", "smb", "midmarket", "enterprise")
    .allow(""),
  industry: Joi.string().allow(""),
  linkedin: Joi.string().allow(""),
  twitter: Joi.string().allow(""),
  website: Joi.string().allow(""),
  source: Joi.string()
    .valid("cold-call", "referral", "linkedin", "website", "inbound")
    .allow(""),
  status: Joi.string()
    .valid("new", "contacted", "qualified", "unqualified", "converted")
    .default("new"),
  notes: Joi.string().allow(""),
  tags: Joi.array().items(Joi.string()).default([]),
});

function applyScoring(lead) {
  const { score, breakdown } = calculateLeadScore(lead);
  const tier = getScoreTier(score);
  const qualificationSuggestions = suggestQualification({ ...lead, score });
  return {
    ...lead,
    score,
    scoreBreakdown: breakdown,
    tier,
    qualificationSuggestions,
  };
}

router.get("/", (req, res) => {
  try {
    let leads = getLeads().map(applyScoring);
    const {
      search,
      status,
      tier,
      minScore,
      maxScore,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 50,
    } = req.query;

    if (search) {
      const s = search.toLowerCase();
      leads = leads.filter(
        (l) =>
          l.firstName.toLowerCase().includes(s) ||
          l.lastName.toLowerCase().includes(s) ||
          l.email.toLowerCase().includes(s) ||
          l.company.toLowerCase().includes(s) ||
          (l.title && l.title.toLowerCase().includes(s)),
      );
    }
    if (status) leads = leads.filter((l) => l.status === status);
    if (tier) leads = leads.filter((l) => l.tier.tier === tier);
    if (minScore) leads = leads.filter((l) => l.score >= parseInt(minScore));
    if (maxScore) leads = leads.filter((l) => l.score <= parseInt(maxScore));

    const sortFns = {
      score: (a, b) => b.score - a.score,
      name: (a, b) =>
        `${a.firstName} ${a.lastName}`.localeCompare(
          `${b.firstName} ${b.lastName}`,
        ),
      company: (a, b) => a.company.localeCompare(b.company),
      createdAt: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    };
    if (sortFns[sortBy]) {
      leads.sort(sortFns[sortBy]);
      if (order === "asc") leads.reverse();
    }

    const total = leads.length;
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = leads.slice(start, start + parseInt(limit));

    res.json({
      leads: paginated,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const lead = getLeadById(req.params.id);
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    res.json(applyScoring(lead));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { error, value } = leadSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const existing = getLeads().find(
      (l) => l.email.toLowerCase() === value.email.toLowerCase(),
    );
    if (existing)
      return res.status(409).json({ error: "Email already exists" });

    const now = new Date().toISOString();
    const newLead = {
      id: uuidv4(),
      ...value,
      status: value.status || "new",
      tags: value.tags || [],
      createdAt: now,
      updatedAt: now,
      lastContactedAt: null,
    };
    createLead(newLead);
    res.status(201).json(applyScoring(newLead));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    if (!getLeadById(req.params.id))
      return res.status(404).json({ error: "Lead not found" });
    const { error, value } = leadSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    const updated = updateLead(req.params.id, value);
    res.json(applyScoring(updated));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id", (req, res) => {
  try {
    const existing = getLeadById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Lead not found" });
    const allowed = [
      "firstName",
      "lastName",
      "email",
      "phone",
      "title",
      "company",
      "companySize",
      "industry",
      "linkedin",
      "twitter",
      "website",
      "source",
      "status",
      "notes",
      "tags",
    ];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (updates.status && updates.status !== existing.status) {
      updates.lastContactedAt = new Date().toISOString();
    }
    const updated = updateLead(req.params.id, updates);
    res.json(applyScoring(updated));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    if (!deleteLead(req.params.id))
      return res.status(404).json({ error: "Lead not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/bulk-delete", (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids))
      return res.status(400).json({ error: "ids array required" });
    const deleted = deleteLeads(ids);
    res.json({ success: true, deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/import", (req, res) => {
  try {
    const { csv } = req.body;
    if (!csv) return res.status(400).json({ error: "csv required" });
    const records = parse(csv, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
    const now = new Date().toISOString();
    const leads = records
      .map((r) => {
        const nameParts = `${r.firstName || ""} ${r.lastName || ""}`
          .trim()
          .split(" ");
        return {
          id: uuidv4(),
          firstName: r.firstName || nameParts[0] || "",
          lastName: r.lastName || nameParts.slice(1).join(" ") || "",
          email: r.email || r.Email || "",
          phone: r.phone || r.Phone || "",
          title: r.title || r.Title || r.JobTitle || "",
          company: r.company || r.Company || "",
          companySize: r.companySize || r["Company Size"] || "",
          industry: r.industry || r.Industry || "",
          linkedin: r.linkedin || r.LinkedIn || "",
          twitter: r.twitter || r.Twitter || "",
          website: r.website || r.Website || "",
          source: r.source || r.Source || "inbound",
          status: "new",
          notes: r.notes || "",
          tags: r.tags ? r.tags.split(";").map((t) => t.trim()) : [],
          createdAt: now,
          updatedAt: now,
          lastContactedAt: null,
        };
      })
      .filter((l) => l.email && l.firstName && l.company);
    const result = importLeads(leads);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/stats/summary", (req, res) => {
  try {
    const leads = getLeads().map(applyScoring);
    const stats = {
      total: leads.length,
      byStatus: {},
      byTier: { hot: 0, warm: 0, cool: 0, cold: 0 },
      bySource: {},
      averageScore: 0,
      topCompanies: [],
    };
    let totalScore = 0;
    const companyCounts = {};
    leads.forEach((l) => {
      stats.byStatus[l.status] = (stats.byStatus[l.status] || 0) + 1;
      stats.byTier[l.tier.tier]++;
      stats.bySource[l.source] = (stats.bySource[l.source] || 0) + 1;
      totalScore += l.score;
      companyCounts[l.company] = (companyCounts[l.company] || 0) + 1;
    });
    stats.averageScore = leads.length
      ? Math.round(totalScore / leads.length)
      : 0;
    stats.topCompanies = Object.entries(companyCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([company, count]) => ({ company, count }));
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

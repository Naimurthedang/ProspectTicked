import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/segments.json";

function loadSegmentData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { segments: [], conditions: [] };
}

function saveSegmentData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function createSegment(segmentData) {
  const data = loadSegmentData();

  const segment = {
    id: uuidv4(),
    name: segmentData.name,
    description: segmentData.description || "",
    rules: segmentData.rules || [],
    logic: segmentData.logic || "and",
    color: segmentData.color || "#6366f1",
    icon: segmentData.icon || "users",
    leadCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.segments.push(segment);
  saveSegmentData(data);
  return segment;
}

export function updateSegment(id, updates) {
  const data = loadSegmentData();
  const index = data.segments.findIndex((s) => s.id === id);
  if (index === -1) return null;

  data.segments[index] = {
    ...data.segments[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveSegmentData(data);
  return data.segments[index];
}

export function getSegments() {
  return loadSegmentData().segments;
}

export function getSegment(id) {
  return loadSegmentData().segments.find((s) => s.id === id);
}

export function deleteSegment(id) {
  const data = loadSegmentData();
  data.segments = data.segments.filter((s) => s.id !== id);
  saveSegmentData(data);
  return true;
}

export function evaluateSegmentRules(lead, segment) {
  if (!segment.rules || segment.rules.length === 0) return true;

  const results = segment.rules.map((rule) => evaluateRule(lead, rule));

  if (segment.logic === "and") {
    return results.every((r) => r);
  } else {
    return results.some((r) => r);
  }
}

function evaluateRule(lead, rule) {
  const value = getLeadValue(lead, rule.field);

  switch (rule.operator) {
    case "equals":
      return value === rule.value;
    case "not_equals":
      return value !== rule.value;
    case "contains":
      return String(value)
        .toLowerCase()
        .includes(String(rule.value).toLowerCase());
    case "not_contains":
      return !String(value)
        .toLowerCase()
        .includes(String(rule.value).toLowerCase());
    case "starts_with":
      return String(value)
        .toLowerCase()
        .startsWith(String(rule.value).toLowerCase());
    case "ends_with":
      return String(value)
        .toLowerCase()
        .endsWith(String(rule.value).toLowerCase());
    case "greater_than":
      return Number(value) > Number(rule.value);
    case "less_than":
      return Number(value) < Number(rule.value);
    case "between":
      const [min, max] = rule.value.split(",").map((v) => Number(v.trim()));
      return Number(value) >= min && Number(value) <= max;
    case "in":
      return rule.value.includes(value);
    case "not_in":
      return !rule.value.includes(value);
    case "is_empty":
      return !value || value === "";
    case "is_not_empty":
      return value && value !== "";
    default:
      return false;
  }
}

function getLeadValue(lead, field) {
  const fieldMap = {
    score: lead.score,
    status: lead.status,
    source: lead.source,
    tier: lead.tier?.tier,
    companySize: lead.companySize,
    industry: lead.industry,
    company: lead.company,
    title: lead.title,
    tags: lead.tags || [],
    hasEmail: !!lead.email,
    hasLinkedin: !!lead.linkedin,
    hasPhone: !!lead.phone,
    daysSinceCreated: Math.floor(
      (Date.now() - new Date(lead.createdAt).getTime()) / (1000 * 60 * 60 * 24),
    ),
    daysSinceContacted: lead.lastContactedAt
      ? Math.floor(
          (Date.now() - new Date(lead.lastContactedAt).getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : null,
  };

  return fieldMap[field];
}

export const SEGMENT_FIELDS = [
  { value: "score", label: "Lead Score", type: "number" },
  {
    value: "status",
    label: "Status",
    type: "select",
    options: ["new", "contacted", "qualified", "unqualified", "converted"],
  },
  {
    value: "source",
    label: "Source",
    type: "select",
    options: ["cold-call", "referral", "linkedin", "website", "inbound"],
  },
  {
    value: "tier",
    label: "Tier",
    type: "select",
    options: ["hot", "warm", "cool", "cold"],
  },
  {
    value: "companySize",
    label: "Company Size",
    type: "select",
    options: ["startup", "smb", "midmarket", "enterprise"],
  },
  { value: "industry", label: "Industry", type: "text" },
  { value: "company", label: "Company", type: "text" },
  { value: "title", label: "Title", type: "text" },
  { value: "hasEmail", label: "Has Email", type: "boolean" },
  { value: "hasLinkedin", label: "Has LinkedIn", type: "boolean" },
  { value: "hasPhone", label: "Has Phone", type: "boolean" },
  { value: "daysSinceCreated", label: "Days Since Created", type: "number" },
  {
    value: "daysSinceContacted",
    label: "Days Since Contacted",
    type: "number",
  },
];

export const SEGMENT_OPERATORS = [
  { value: "equals", label: "equals" },
  { value: "not_equals", label: "does not equal" },
  { value: "contains", label: "contains" },
  { value: "not_contains", label: "does not contain" },
  { value: "starts_with", label: "starts with" },
  { value: "ends_with", label: "ends with" },
  { value: "greater_than", label: "greater than" },
  { value: "less_than", label: "less than" },
  { value: "between", label: "between" },
  { value: "in", label: "is one of" },
  { value: "not_in", label: "is not one of" },
  { value: "is_empty", label: "is empty" },
  { value: "is_not_empty", label: "is not empty" },
];

export function getSegmentLeads(segmentId, allLeads) {
  const segment = getSegment(segmentId);
  if (!segment) return [];

  return allLeads.filter((lead) => evaluateSegmentRules(lead, segment));
}

export function getSegmentsWithCounts(allLeads) {
  const segments = getSegments();

  return segments.map((segment) => ({
    ...segment,
    leadCount: allLeads.filter((lead) => evaluateSegmentRules(lead, segment))
      .length,
  }));
}

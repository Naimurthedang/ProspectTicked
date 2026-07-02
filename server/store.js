import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_DIR = join(__dirname, "../data");
const DATA_FILE = join(DATA_DIR, "leads.json");

if (!existsSync(DATA_DIR)) {
  mkdirSync(DATA_DIR, { recursive: true });
}

const defaultData = { leads: [], settings: {} };

export function loadData() {
  try {
    if (existsSync(DATA_FILE)) {
      const raw = readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (error) {
    console.error("Error loading data:", error);
  }
  return { ...defaultData };
}

export function saveData(data) {
  try {
    writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error saving data:", error);
    return false;
  }
}

export function getLeads() {
  return loadData().leads;
}

export function getLeadById(id) {
  return getLeads().find((lead) => lead.id === id);
}

export function createLead(lead) {
  const data = loadData();
  data.leads.push(lead);
  saveData(data);
  return lead;
}

export function updateLead(id, updates) {
  const data = loadData();
  const index = data.leads.findIndex((l) => l.id === id);
  if (index === -1) return null;
  data.leads[index] = {
    ...data.leads[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveData(data);
  return data.leads[index];
}

export function deleteLead(id) {
  const data = loadData();
  const index = data.leads.findIndex((l) => l.id === id);
  if (index === -1) return false;
  data.leads.splice(index, 1);
  saveData(data);
  return true;
}

export function deleteLeads(ids) {
  const data = loadData();
  const before = data.leads.length;
  data.leads = data.leads.filter((l) => !ids.includes(l.id));
  saveData(data);
  return before - data.leads.length;
}

export function importLeads(leads) {
  const data = loadData();
  const existingEmails = new Set(data.leads.map((l) => l.email.toLowerCase()));
  const newLeads = leads.filter(
    (l) => !existingEmails.has(l.email.toLowerCase()),
  );
  data.leads.push(...newLeads);
  saveData(data);
  return {
    imported: newLeads.length,
    duplicates: leads.length - newLeads.length,
  };
}

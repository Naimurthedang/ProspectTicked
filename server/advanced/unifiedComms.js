import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/communications.json";

function loadCommData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return {
    threads: [],
    contacts: [],
    sequences: [],
    calls: [],
    notes: [],
    deals: [],
  };
}

function saveCommData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function createContact(contactData) {
  const data = loadCommData();

  const contact = {
    id: uuidv4(),
    name: contactData.name,
    email: contactData.email,
    phone: contactData.phone || "",
    company: contactData.company || "",
    jobTitle: contactData.jobTitle || "",
    linkedinUrl: contactData.linkedinUrl || "",
    location: contactData.location || "",
    source: contactData.source || "manual",
    tags: contactData.tags || [],
    score: contactData.score || 0,
    owner: contactData.owner || "You",
    status: "active",
    lastContacted: null,
    lastActivity: new Date().toISOString(),
    data: contactData.data || {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.contacts.push(contact);
  saveCommData(data);
  return contact;
}

export function updateContact(id, updates) {
  const data = loadCommData();
  const index = data.contacts.findIndex((c) => c.id === id);
  if (index === -1) return null;

  data.contacts[index] = {
    ...data.contacts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveCommData(data);
  return data.contacts[index];
}

export function getContacts(filters = {}) {
  let contacts = loadCommData().contacts;

  if (filters.search) {
    const search = filters.search.toLowerCase();
    contacts = contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(search) ||
        c.email.toLowerCase().includes(search) ||
        c.company?.toLowerCase().includes(search),
    );
  }
  if (filters.tag) {
    contacts = contacts.filter((c) => c.tags.includes(filters.tag));
  }
  if (filters.source) {
    contacts = contacts.filter((c) => c.source === filters.source);
  }

  return contacts.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function getContact(id) {
  return loadCommData().contacts.find((c) => c.id === id);
}

export function deleteContact(id) {
  const data = loadCommData();
  data.contacts = data.contacts.filter((c) => c.id !== id);
  saveCommData(data);
  return true;
}

export function createThread(threadData) {
  const data = loadCommData();

  const thread = {
    id: uuidv4(),
    type: threadData.type || "email",
    subject: threadData.subject || "",
    contactId: threadData.contactId,
    contactName: threadData.contactName || "",
    contactEmail: threadData.contactEmail || "",
    status: "active",
    starred: false,
    archived: false,
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.threads.push(thread);
  saveCommData(data);
  return thread;
}

export function addMessage(threadId, messageData) {
  const data = loadCommData();
  const thread = data.threads.find((t) => t.id === threadId);
  if (!thread) return null;

  const message = {
    id: uuidv4(),
    direction: messageData.direction || "sent",
    type: messageData.type || "email",
    content: messageData.content,
    status: messageData.status || "sent",
    timestamp: new Date().toISOString(),
    attachments: messageData.attachments || [],
    metadata: messageData.metadata || {},
  };

  thread.messages.push(message);
  thread.updatedAt = new Date().toISOString();

  if (thread.contactId) {
    const contact = data.contacts.find((c) => c.id === thread.contactId);
    if (contact) {
      contact.lastContacted = new Date().toISOString();
      contact.lastActivity = new Date().toISOString();
    }
  }

  saveCommData(data);
  return message;
}

export function getThreads(filters = {}) {
  let threads = loadCommData().threads;

  if (filters.contactId) {
    threads = threads.filter((t) => t.contactId === filters.contactId);
  }
  if (filters.type) {
    threads = threads.filter((t) => t.type === filters.type);
  }
  if (filters.status) {
    threads = threads.filter((t) => t.status === filters.status);
  }
  if (filters.starred) {
    threads = threads.filter((t) => t.starred);
  }
  if (filters.archived) {
    threads = threads.filter((t) => t.archived);
  }

  return threads.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function getThread(id) {
  return loadCommData().threads.find((t) => t.id === id);
}

export function updateThread(id, updates) {
  const data = loadCommData();
  const index = data.threads.findIndex((t) => t.id === id);
  if (index === -1) return null;

  data.threads[index] = {
    ...data.threads[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveCommData(data);
  return data.threads[index];
}

export function createSequence(sequenceData) {
  const data = loadCommData();

  const sequence = {
    id: uuidv4(),
    name: sequenceData.name,
    description: sequenceData.description || "",
    steps: sequenceData.steps || [],
    settings: {
      daysInterval: sequenceData.daysInterval || 2,
      maxEmailsPerDay: sequenceData.maxEmailsPerDay || 50,
      stopOnReply: true,
      stopOnClick: true,
      trackOpens: true,
      trackClicks: true,
    },
    status: "draft",
    stats: {
      enrolled: 0,
      active: 0,
      completed: 0,
      replied: 0,
      bounced: 0,
      optedOut: 0,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.sequences.push(sequence);
  saveCommData(data);
  return sequence;
}

export function updateSequence(id, updates) {
  const data = loadCommData();
  const index = data.sequences.findIndex((s) => s.id === id);
  if (index === -1) return null;

  data.sequences[index] = {
    ...data.sequences[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveCommData(data);
  return data.sequences[index];
}

export function getSequences() {
  return loadCommData().sequences.sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
  );
}

export function getSequence(id) {
  return loadCommData().sequences.find((s) => s.id === id);
}

export function deleteSequence(id) {
  const data = loadCommData();
  data.sequences = data.sequences.filter((s) => s.id !== id);
  saveCommData(data);
  return true;
}

export function logCall(callData) {
  const data = loadCommData();

  const call = {
    id: uuidv4(),
    contactId: callData.contactId,
    contactName: callData.contactName || "",
    direction: callData.direction || "outbound",
    duration: callData.duration || 0,
    status: callData.status || "completed",
    outcome: callData.outcome || "",
    notes: callData.notes || "",
    recording: callData.recording || null,
    timestamp: new Date().toISOString(),
  };

  data.calls.push(call);
  saveCommData(data);
  return call;
}

export function getCalls(filters = {}) {
  let calls = loadCommData().calls;

  if (filters.contactId) {
    calls = calls.filter((c) => c.contactId === filters.contactId);
  }
  if (filters.direction) {
    calls = calls.filter((c) => c.direction === filters.direction);
  }

  return calls.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export function addNote(noteData) {
  const data = loadCommData();

  const note = {
    id: uuidv4(),
    contactId: noteData.contactId,
    dealId: noteData.dealId || null,
    content: noteData.content,
    type: noteData.type || "general",
    author: noteData.author || "You",
    mentions: noteData.mentions || [],
    timestamp: new Date().toISOString(),
  };

  data.notes.push(note);
  saveCommData(data);
  return note;
}

export function getNotes(filters = {}) {
  let notes = loadCommData().notes;

  if (filters.contactId) {
    notes = notes.filter((n) => n.contactId === filters.contactId);
  }
  if (filters.dealId) {
    notes = notes.filter((n) => n.dealId === filters.dealId);
  }

  return notes.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export function createDeal(dealData) {
  const data = loadCommData();

  const deal = {
    id: uuidv4(),
    title: dealData.title,
    value: dealData.value || 0,
    contactId: dealData.contactId,
    contactName: dealData.contactName || "",
    company: dealData.company || "",
    stage: dealData.stage || "prospecting",
    probability: dealData.probability || 10,
    expectedClose: dealData.expectedClose || null,
    owner: dealData.owner || "You",
    notes: dealData.notes || "",
    activities: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    closedAt: null,
  };

  data.deals.push(deal);
  saveCommData(data);
  return deal;
}

export function getDeals(filters = {}) {
  let deals = loadCommData().deals;

  if (filters.contactId) {
    deals = deals.filter((d) => d.contactId === filters.contactId);
  }
  if (filters.stage) {
    deals = deals.filter((d) => d.stage === filters.stage);
  }

  return deals.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function getDeal(id) {
  return loadCommData().deals.find((d) => d.id === id);
}

export function updateDeal(id, updates) {
  const data = loadCommData();
  const index = data.deals.findIndex((d) => d.id === id);
  if (index === -1) return null;

  data.deals[index] = {
    ...data.deals[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (updates.stage === "closed_won" || updates.stage === "closed_lost") {
    data.deals[index].closedAt = new Date().toISOString();
  }

  saveCommData(data);
  return data.deals[index];
}

export function getCommunicationStats() {
  const data = loadCommData();

  const totalContacts = data.contacts.length;
  const activeContacts = data.contacts.filter(
    (c) => c.status === "active",
  ).length;
  const totalThreads = data.threads.length;
  const totalCalls = data.calls.length;
  const totalDeals = data.deals.length;

  const activeDeals = data.deals.filter(
    (d) => !["closed_won", "closed_lost"].includes(d.stage),
  );
  const totalPipeline = activeDeals.reduce((sum, d) => sum + d.value, 0);
  const wonDeals = data.deals.filter((d) => d.stage === "closed_won");
  const wonValue = wonDeals.reduce((sum, d) => sum + d.value, 0);

  return {
    contacts: {
      total: totalContacts,
      active: activeContacts,
    },
    threads: {
      total: totalThreads,
      email: data.threads.filter((t) => t.type === "email").length,
      sms: data.threads.filter((t) => t.type === "sms").length,
    },
    calls: {
      total: totalCalls,
      inbound: data.calls.filter((c) => c.direction === "inbound").length,
      outbound: data.calls.filter((c) => c.direction === "outbound").length,
    },
    deals: {
      total: totalDeals,
      active: activeDeals.length,
      pipeline: totalPipeline,
      won: wonDeals.length,
      wonValue,
    },
  };
}

export function searchAll(query) {
  const data = loadCommData();
  const results = {
    contacts: [],
    threads: [],
    deals: [],
  };

  const q = query.toLowerCase();

  results.contacts = data.contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.company?.toLowerCase().includes(q),
  );

  results.threads = data.threads.filter(
    (t) =>
      t.subject.toLowerCase().includes(q) ||
      t.contactName.toLowerCase().includes(q) ||
      t.messages.some((m) => m.content.toLowerCase().includes(q)),
  );

  results.deals = data.deals.filter(
    (d) =>
      d.title.toLowerCase().includes(q) || d.company?.toLowerCase().includes(q),
  );

  return results;
}

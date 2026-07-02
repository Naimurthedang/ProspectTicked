import express from "express";

const router = express.Router();

router.get("/contacts", (req, res) => {
  try {
    const { getContacts } = require("../advanced/unifiedComms");
    const { search, tag, source } = req.query;
    const contacts = getContacts({ search, tag, source });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/contacts/:id", (req, res) => {
  try {
    const { getContact } = require("../advanced/unifiedComms");
    const contact = getContact(req.params.id);
    if (!contact) return res.status(404).json({ error: "Contact not found" });
    res.json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/contacts", (req, res) => {
  try {
    const { createContact } = require("../advanced/unifiedComms");
    const contact = createContact(req.body);
    res.status(201).json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/contacts/:id", (req, res) => {
  try {
    const { updateContact } = require("../advanced/unifiedComms");
    const contact = updateContact(req.params.id, req.body);
    if (!contact) return res.status(404).json({ error: "Contact not found" });
    res.json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/contacts/:id", (req, res) => {
  try {
    const { deleteContact } = require("../advanced/unifiedComms");
    deleteContact(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/threads", (req, res) => {
  try {
    const { getThreads } = require("../advanced/unifiedComms");
    const { contactId, type, status, starred } = req.query;
    const threads = getThreads({ contactId, type, status, starred });
    res.json(threads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/threads/:id", (req, res) => {
  try {
    const { getThread } = require("../advanced/unifiedComms");
    const thread = getThread(req.params.id);
    if (!thread) return res.status(404).json({ error: "Thread not found" });
    res.json(thread);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/threads", (req, res) => {
  try {
    const { createThread } = require("../advanced/unifiedComms");
    const thread = createThread(req.body);
    res.status(201).json(thread);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/threads/:id/messages", (req, res) => {
  try {
    const { addMessage } = require("../advanced/unifiedComms");
    const message = addMessage(req.params.id, req.body);
    if (!message) return res.status(404).json({ error: "Thread not found" });
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/threads/:id", (req, res) => {
  try {
    const { updateThread } = require("../advanced/unifiedComms");
    const thread = updateThread(req.params.id, req.body);
    if (!thread) return res.status(404).json({ error: "Thread not found" });
    res.json(thread);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/sequences", (req, res) => {
  try {
    const { getSequences } = require("../advanced/unifiedComms");
    const sequences = getSequences();
    res.json(sequences);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/sequences", (req, res) => {
  try {
    const { createSequence } = require("../advanced/unifiedComms");
    const sequence = createSequence(req.body);
    res.status(201).json(sequence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/sequences/:id", (req, res) => {
  try {
    const { updateSequence } = require("../advanced/unifiedComms");
    const sequence = updateSequence(req.params.id, req.body);
    if (!sequence) return res.status(404).json({ error: "Sequence not found" });
    res.json(sequence);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/sequences/:id", (req, res) => {
  try {
    const { deleteSequence } = require("../advanced/unifiedComms");
    deleteSequence(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/calls", (req, res) => {
  try {
    const { getCalls } = require("../advanced/unifiedComms");
    const { contactId, direction } = req.query;
    const calls = getCalls({ contactId, direction });
    res.json(calls);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/calls", (req, res) => {
  try {
    const { logCall } = require("../advanced/unifiedComms");
    const call = logCall(req.body);
    res.status(201).json(call);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/notes", (req, res) => {
  try {
    const { getNotes } = require("../advanced/unifiedComms");
    const { contactId, dealId } = req.query;
    const notes = getNotes({ contactId, dealId });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/notes", (req, res) => {
  try {
    const { addNote } = require("../advanced/unifiedComms");
    const note = addNote(req.body);
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/deals", (req, res) => {
  try {
    const { getDeals } = require("../advanced/unifiedComms");
    const { contactId, stage } = req.query;
    const deals = getDeals({ contactId, stage });
    res.json(deals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/deals", (req, res) => {
  try {
    const { createDeal } = require("../advanced/unifiedComms");
    const deal = createDeal(req.body);
    res.status(201).json(deal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/deals/:id", (req, res) => {
  try {
    const { updateDeal } = require("../advanced/unifiedComms");
    const deal = updateDeal(req.params.id, req.body);
    if (!deal) return res.status(404).json({ error: "Deal not found" });
    res.json(deal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/stats", (req, res) => {
  try {
    const { getCommunicationStats } = require("../advanced/unifiedComms");
    const stats = getCommunicationStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/search", (req, res) => {
  try {
    const { searchAll } = require("../advanced/unifiedComms");
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "Query required" });
    const results = searchAll(q);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

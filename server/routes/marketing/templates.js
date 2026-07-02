import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const {
      getTemplates,
      getCategories,
      initializeTemplates,
    } = require("../marketing/templateLibrary");
    const { category, tag, search } = req.query;
    const templates = getTemplates({ category, tag, search });
    const categories = getCategories();
    res.json({ templates, categories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/categories", (req, res) => {
  try {
    const { getCategories } = require("../marketing/templateLibrary");
    const categories = getCategories();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const {
      getTemplate,
      renderTemplate,
    } = require("../marketing/templateLibrary");
    const template = getTemplate(req.params.id);
    if (!template) return res.status(404).json({ error: "Template not found" });
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createTemplate } = require("../marketing/templateLibrary");
    const template = createTemplate(req.body);
    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updateTemplate } = require("../marketing/templateLibrary");
    const template = updateTemplate(req.params.id, req.body);
    if (!template)
      return res.status(404).json({ error: "Template not found or built-in" });
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteTemplate } = require("../marketing/templateLibrary");
    const deleted = deleteTemplate(req.params.id);
    if (!deleted)
      return res.status(404).json({ error: "Template not found or built-in" });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/duplicate", (req, res) => {
  try {
    const { duplicateTemplate } = require("../marketing/templateLibrary");
    const template = duplicateTemplate(req.params.id);
    if (!template) return res.status(404).json({ error: "Template not found" });
    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/render", (req, res) => {
  try {
    const {
      getTemplate,
      renderTemplate,
    } = require("../marketing/templateLibrary");
    const template = getTemplate(req.params.id);
    if (!template) return res.status(404).json({ error: "Template not found" });

    const { variables } = req.body;
    const rendered = renderTemplate(template, variables);
    res.json(rendered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

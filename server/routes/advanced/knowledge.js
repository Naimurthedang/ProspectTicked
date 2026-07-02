import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const {
      getArticles,
      getCategories,
      getPopularArticles,
      getRecentlyUpdated,
    } = require("../advanced/knowledgeBase");
    const { category, tag, search, status } = req.query;
    const articles = getArticles({
      category,
      tag,
      search,
      status: status || "published",
    });
    const categories = getCategories();
    const popular = getPopularArticles();
    const recent = getRecentlyUpdated();
    res.json({ articles, categories, popular, recent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const { getArticle, incrementViews } = require("../advanced/knowledgeBase");
    const article = incrementViews(req.params.id);
    if (!article) return res.status(404).json({ error: "Article not found" });
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createArticle } = require("../advanced/knowledgeBase");
    const article = createArticle(req.body);
    res.status(201).json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updateArticle } = require("../advanced/knowledgeBase");
    const article = updateArticle(req.params.id, req.body);
    if (!article) return res.status(404).json({ error: "Article not found" });
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deleteArticle } = require("../advanced/knowledgeBase");
    deleteArticle(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/rate", (req, res) => {
  try {
    const { rateArticle } = require("../advanced/knowledgeBase");
    const { helpful } = req.body;
    const article = rateArticle(req.params.id, helpful);
    if (!article) return res.status(404).json({ error: "Article not found" });
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/search/query", (req, res) => {
  try {
    const { searchArticles } = require("../advanced/knowledgeBase");
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "Query is required" });
    const results = searchArticles(q);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

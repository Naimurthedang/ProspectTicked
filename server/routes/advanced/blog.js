import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const {
      getPosts,
      getCategories,
      getPopularPosts,
      getRecentPosts,
      getBlogStats,
    } = require("../advanced/blogManager");
    const { status, category, tag, search, featured } = req.query;
    const posts = getPosts({ status, category, tag, search, featured });
    const categories = getCategories();
    const popular = getPopularPosts();
    const recent = getRecentPosts();
    const stats = getBlogStats();
    res.json({ posts, categories, popular, recent, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", (req, res) => {
  try {
    const { getPost, incrementViews } = require("../advanced/blogManager");
    const post = incrementViews(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/slug/:slug", (req, res) => {
  try {
    const { getPostBySlug } = require("../advanced/blogManager");
    const post = getPostBySlug(req.params.slug);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { createPost } = require("../advanced/blogManager");
    const post = createPost(req.body);
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { updatePost } = require("../advanced/blogManager");
    const post = updatePost(req.params.id, req.body);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { deletePost } = require("../advanced/blogManager");
    deletePost(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/publish", (req, res) => {
  try {
    const { publishPost } = require("../advanced/blogManager");
    const post = publishPost(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/schedule", (req, res) => {
  try {
    const { schedulePost } = require("../advanced/blogManager");
    const { scheduledAt } = req.body;
    if (!scheduledAt)
      return res.status(400).json({ error: "scheduledAt is required" });
    const post = schedulePost(req.params.id, scheduledAt);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/like", (req, res) => {
  try {
    const { likePost } = require("../advanced/blogManager");
    const post = likePost(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:id/comments", (req, res) => {
  try {
    const { addComment } = require("../advanced/blogManager");
    const comment = addComment(req.params.id, req.body);
    if (!comment) return res.status(404).json({ error: "Post not found" });
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/stats/summary", (req, res) => {
  try {
    const { getBlogStats } = require("../advanced/blogManager");
    const stats = getBlogStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

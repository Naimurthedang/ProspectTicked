import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/knowledge.json";

function loadKnowledgeData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { articles: [], categories: [], tags: [] };
}

function saveKnowledgeData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export const DEFAULT_CATEGORIES = [
  { id: "product", name: "Product", color: "#6366f1", icon: "cube" },
  { id: "sales", name: "Sales", color: "#10b981", icon: "currency" },
  { id: "marketing", name: "Marketing", color: "#f59e0b", icon: "megaphone" },
  { id: "support", name: "Support", color: "#ef4444", icon: "support" },
  { id: "onboarding", name: "Onboarding", color: "#8b5cf6", icon: "rocket" },
  { id: "faq", name: "FAQ", color: "#64748b", icon: "question" },
];

export function createArticle(articleData) {
  const data = loadKnowledgeData();

  const article = {
    id: uuidv4(),
    title: articleData.title,
    content: articleData.content,
    summary: articleData.summary || "",
    category: articleData.category || "general",
    tags: articleData.tags || [],
    author: articleData.author || "You",
    status: articleData.status || "draft",
    visibility: articleData.visibility || "internal",
    views: 0,
    helpful: 0,
    notHelpful: 0,
    relatedArticles: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    publishedAt: null,
  };

  data.articles.push(article);
  saveKnowledgeData(data);
  return article;
}

export function updateArticle(id, updates) {
  const data = loadKnowledgeData();
  const index = data.articles.findIndex((a) => a.id === id);
  if (index === -1) return null;

  data.articles[index] = {
    ...data.articles[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (updates.status === "published" && !data.articles[index].publishedAt) {
    data.articles[index].publishedAt = new Date().toISOString();
  }

  saveKnowledgeData(data);
  return data.articles[index];
}

export function getArticles(filters = {}) {
  let articles = loadKnowledgeData().articles;

  if (filters.status === "published") {
    articles = articles.filter((a) => a.status === "published");
  }
  if (filters.category) {
    articles = articles.filter((a) => a.category === filters.category);
  }
  if (filters.tag) {
    articles = articles.filter((a) => a.tags.includes(filters.tag));
  }
  if (filters.search) {
    const search = filters.search.toLowerCase();
    articles = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(search) ||
        a.content.toLowerCase().includes(search) ||
        a.summary.toLowerCase().includes(search),
    );
  }
  if (filters.visibility) {
    articles = articles.filter((a) => a.visibility === filters.visibility);
  }

  return articles.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function getArticle(id) {
  return loadKnowledgeData().articles.find((a) => a.id === id);
}

export function deleteArticle(id) {
  const data = loadKnowledgeData();
  data.articles = data.articles.filter((a) => a.id !== id);
  saveKnowledgeData(data);
  return true;
}

export function incrementViews(id) {
  const data = loadKnowledgeData();
  const article = data.articles.find((a) => a.id === id);
  if (!article) return null;

  article.views++;
  saveKnowledgeData(data);
  return article;
}

export function rateArticle(id, helpful) {
  const data = loadKnowledgeData();
  const article = data.articles.find((a) => a.id === id);
  if (!article) return null;

  if (helpful) {
    article.helpful++;
  } else {
    article.notHelpful++;
  }
  saveKnowledgeData(data);
  return article;
}

export function searchArticles(query) {
  const articles = loadKnowledgeData().articles;
  const search = query.toLowerCase();

  const results = articles
    .filter((a) => a.status === "published")
    .map((a) => {
      let score = 0;
      if (a.title.toLowerCase().includes(search)) score += 10;
      if (a.content.toLowerCase().includes(search)) score += 5;
      if (a.tags.some((t) => t.toLowerCase().includes(search))) score += 3;
      if (a.summary.toLowerCase().includes(search)) score += 2;

      return { ...a, relevanceScore: score };
    })
    .filter((a) => a.relevanceScore > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore);

  return results;
}

export function getCategories() {
  const data = loadKnowledgeData();
  if (data.categories.length === 0) {
    data.categories = DEFAULT_CATEGORIES;
    saveKnowledgeData(data);
  }
  return data.categories;
}

export function getPopularArticles(limit = 5) {
  return loadKnowledgeData()
    .articles.filter((a) => a.status === "published")
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

export function getRecentlyUpdated(limit = 5) {
  return loadKnowledgeData()
    .articles.filter((a) => a.status === "published")
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, limit);
}

export function addComment(articleId, comment) {
  const data = loadKnowledgeData();
  const article = data.articles.find((a) => a.id === articleId);
  if (!article) return null;

  const newComment = {
    id: uuidv4(),
    author: comment.author || "Anonymous",
    content: comment.content,
    createdAt: new Date().toISOString(),
  };

  article.comments = article.comments || [];
  article.comments.push(newComment);
  saveKnowledgeData(data);
  return newComment;
}

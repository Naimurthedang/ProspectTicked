import { readFileSync, writeFileSync, existsSync } from "fs";
import { v4 as uuidv4 } from "uuid";

const DATA_FILE = "./data/blogs.json";

function loadBlogData() {
  try {
    if (existsSync(DATA_FILE)) {
      return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
    }
  } catch (e) {}
  return { posts: [], categories: [], tags: [] };
}

function saveBlogData(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export const DEFAULT_CATEGORIES = [
  { id: "news", name: "News", color: "#6366f1" },
  { id: "tutorials", name: "Tutorials", color: "#10b981" },
  { id: "case-studies", name: "Case Studies", color: "#f59e0b" },
  { id: "industry", name: "Industry Insights", color: "#ef4444" },
  { id: "product", name: "Product Updates", color: "#8b5cf6" },
];

export function createPost(postData) {
  const data = loadBlogData();

  const post = {
    id: uuidv4(),
    title: postData.title,
    slug: generateSlug(postData.title),
    content: postData.content,
    excerpt: postData.excerpt || "",
    coverImage: postData.coverImage || "",
    category: postData.category || "news",
    tags: postData.tags || [],
    author: postData.author || "Admin",
    status: postData.status || "draft",
    visibility: postData.visibility || "public",
    featured: postData.featured || false,
    seoTitle: postData.seoTitle || postData.title,
    seoDescription: postData.seoDescription || postData.excerpt || "",
    scheduledAt: postData.scheduledAt || null,
    publishedAt: null,
    views: 0,
    likes: 0,
    comments: [],
    shares: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (post.status === "published" && !post.publishedAt) {
    post.publishedAt = new Date().toISOString();
  }

  data.posts.push(post);
  saveBlogData(data);
  return post;
}

function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function updatePost(id, updates) {
  const data = loadBlogData();
  const index = data.posts.findIndex((p) => p.id === id);
  if (index === -1) return null;

  if (updates.title) {
    updates.slug = generateSlug(updates.title);
  }

  data.posts[index] = {
    ...data.posts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (updates.status === "published" && !data.posts[index].publishedAt) {
    data.posts[index].publishedAt = new Date().toISOString();
  }

  saveBlogData(data);
  return data.posts[index];
}

export function getPosts(filters = {}) {
  let posts = loadBlogData().posts;

  if (filters.status) {
    posts = posts.filter((p) => p.status === filters.status);
  }
  if (filters.category) {
    posts = posts.filter((p) => p.category === filters.category);
  }
  if (filters.tag) {
    posts = posts.filter((p) => p.tags.includes(filters.tag));
  }
  if (filters.featured) {
    posts = posts.filter((p) => p.featured);
  }
  if (filters.search) {
    const search = filters.search.toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.content.toLowerCase().includes(search),
    );
  }

  return posts.sort((a, b) => {
    if (a.featured !== b.featured) return b.featured ? 1 : -1;
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });
}

export function getPost(id) {
  return loadBlogData().posts.find((p) => p.id === id);
}

export function getPostBySlug(slug) {
  return loadBlogData().posts.find((p) => p.slug === slug);
}

export function deletePost(id) {
  const data = loadBlogData();
  data.posts = data.posts.filter((p) => p.id !== id);
  saveBlogData(data);
  return true;
}

export function incrementViews(id) {
  const data = loadBlogData();
  const post = data.posts.find((p) => p.id === id);
  if (!post) return null;

  post.views++;
  saveBlogData(data);
  return post;
}

export function likePost(id) {
  const data = loadBlogData();
  const post = data.posts.find((p) => p.id === id);
  if (!post) return null;

  post.likes++;
  saveBlogData(data);
  return post;
}

export function addComment(postId, comment) {
  const data = loadBlogData();
  const post = data.posts.find((p) => p.id === postId);
  if (!post) return null;

  const newComment = {
    id: uuidv4(),
    author: comment.author,
    email: comment.email || "",
    content: comment.content,
    approved: true,
    createdAt: new Date().toISOString(),
  };

  post.comments.push(newComment);
  saveBlogData(data);
  return newComment;
}

export function getCategories() {
  const data = loadBlogData();
  if (data.categories.length === 0) {
    data.categories = DEFAULT_CATEGORIES;
    saveBlogData(data);
  }
  return data.categories;
}

export function getPopularPosts(limit = 5) {
  return loadBlogData()
    .posts.filter((p) => p.status === "published")
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

export function getRecentPosts(limit = 5) {
  return loadBlogData()
    .posts.filter((p) => p.status === "published")
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, limit);
}

export function getBlogStats() {
  const posts = loadBlogData().posts;
  const published = posts.filter((p) => p.status === "published");
  const drafts = posts.filter((p) => p.status === "draft");
  const scheduled = posts.filter((p) => p.status === "scheduled");

  const totalViews = published.reduce((sum, p) => sum + p.views, 0);
  const totalLikes = published.reduce((sum, p) => sum + p.likes, 0);
  const totalComments = published.reduce(
    (sum, p) => sum + p.comments.length,
    0,
  );

  return {
    total: posts.length,
    published: published.length,
    drafts: drafts.length,
    scheduled: scheduled.length,
    totalViews,
    totalLikes,
    totalComments,
    avgViewsPerPost:
      published.length > 0 ? Math.round(totalViews / published.length) : 0,
  };
}

export function schedulePost(id, scheduledAt) {
  return updatePost(id, {
    status: "scheduled",
    scheduledAt: new Date(scheduledAt).toISOString(),
  });
}

export function publishPost(id) {
  return updatePost(id, {
    status: "published",
    publishedAt: new Date().toISOString(),
  });
}

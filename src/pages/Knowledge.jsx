import React, { useState, useEffect } from "react";

const CATEGORY_COLORS = {
  product: "#6366f1",
  sales: "#10b981",
  marketing: "#f59e0b",
  support: "#ef4444",
  onboarding: "#8b5cf6",
  faq: "#64748b",
};

export default function Knowledge() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState([]);
  const [recent, setRecent] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    summary: "",
    category: "product",
    tags: "",
    status: "draft",
    visibility: "internal",
  });

  useEffect(() => {
    fetchKnowledge();
  }, [activeCategory]);

  const fetchKnowledge = async () => {
    try {
      let url = "/api/knowledge";
      if (activeCategory) url += `?category=${activeCategory}`;

      const res = await fetch(url);
      const data = await res.json();
      setArticles(data.articles || []);
      setCategories(data.categories || []);
      setPopular(data.popular || []);
      setRecent(data.recent || []);
    } catch (error) {
      console.error("Failed to fetch knowledge:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchKnowledge();
      return;
    }
    try {
      const res = await fetch(
        `/api/knowledge/search/query?q=${encodeURIComponent(searchQuery)}`,
      );
      const data = await res.json();
      setArticles(data || []);
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          tags: formData.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        fetchKnowledge();
        setShowForm(false);
        setFormData({
          title: "",
          content: "",
          summary: "",
          category: "product",
          tags: "",
          status: "draft",
          visibility: "internal",
        });
      }
    } catch (error) {
      console.error("Failed to create article:", error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this article?")) {
      try {
        await fetch(`/api/knowledge/${id}`, { method: "DELETE" });
        fetchKnowledge();
        setSelectedArticle(null);
      } catch (error) {
        console.error("Failed to delete article:", error);
      }
    }
  };

  const handlePublish = async (id) => {
    try {
      await fetch(`/api/knowledge/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "published" }),
      });
      fetchKnowledge();
    } catch (error) {
      console.error("Failed to publish article:", error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Knowledge Base</h1>
          <p className="text-slate-500">Articles, guides, and documentation</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          New Article
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="input pl-10 w-full"
              />
              <svg
                className="absolute left-3 top-3 w-5 h-5 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </form>

          <div className="flex gap-2 mb-6 flex-wrap">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                !activeCategory
                  ? "bg-primary text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat.id
                    ? "text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                style={
                  activeCategory === cat.id
                    ? { backgroundColor: cat.color }
                    : undefined
                }
              >
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-12">Loading...</div>
          ) : articles.length === 0 ? (
            <div className="card text-center py-12">
              <svg
                className="w-16 h-16 mx-auto text-slate-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              <p className="text-slate-500 mb-4">No articles found</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
              >
                Create Your First Article
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map((article) => (
                <div
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className="card cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="px-2 py-0.5 rounded text-xs font-medium text-white"
                          style={{
                            backgroundColor:
                              CATEGORY_COLORS[article.category] || "#64748b",
                          }}
                        >
                          {article.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            article.status === "published"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {article.status}
                        </span>
                      </div>
                      <h3 className="font-semibold text-lg text-slate-900 mb-1">
                        {article.title}
                      </h3>
                      {article.summary && (
                        <p className="text-slate-500 text-sm mb-2">
                          {article.summary}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <span>{article.views} views</span>
                        <span>{article.helpful || 0} helpful</span>
                        <span>
                          {new Date(article.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="card mb-4">
            <h3 className="font-semibold mb-4">Popular Articles</h3>
            {popular.length === 0 ? (
              <p className="text-slate-500 text-sm">No popular articles yet</p>
            ) : (
              <div className="space-y-3">
                {popular.map((article) => (
                  <div
                    key={article.id}
                    onClick={() => setSelectedArticle(article)}
                    className="cursor-pointer hover:bg-slate-50 p-2 rounded"
                  >
                    <div className="font-medium text-sm text-slate-900 line-clamp-2">
                      {article.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {article.views} views
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Recently Updated</h3>
            {recent.length === 0 ? (
              <p className="text-slate-500 text-sm">No recent articles</p>
            ) : (
              <div className="space-y-3">
                {recent.map((article) => (
                  <div
                    key={article.id}
                    onClick={() => setSelectedArticle(article)}
                    className="cursor-pointer hover:bg-slate-50 p-2 rounded"
                  >
                    <div className="font-medium text-sm text-slate-900 line-clamp-2">
                      {article.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {new Date(article.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create Article</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="input"
                  placeholder="Article title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Summary
                </label>
                <textarea
                  value={formData.summary}
                  onChange={(e) =>
                    setFormData({ ...formData, summary: e.target.value })
                  }
                  className="input"
                  rows={2}
                  placeholder="Brief summary..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Content
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  className="input"
                  rows={10}
                  placeholder="Article content..."
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="input"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="input"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Visibility
                  </label>
                  <select
                    value={formData.visibility}
                    onChange={(e) =>
                      setFormData({ ...formData, visibility: e.target.value })
                    }
                    className="input"
                  >
                    <option value="internal">Internal</option>
                    <option value="public">Public</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                  className="input"
                  placeholder="guide, tutorial, tips"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  Create Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedArticle && (
        <div className="modal-overlay" onClick={() => setSelectedArticle(null)}>
          <div
            className="modal max-w-3xl max-h-screen overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="px-2 py-0.5 rounded text-xs font-medium text-white"
                    style={{
                      backgroundColor:
                        CATEGORY_COLORS[selectedArticle.category] || "#64748b",
                    }}
                  >
                    {selectedArticle.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      selectedArticle.status === "published"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {selectedArticle.status}
                  </span>
                </div>
                <h2 className="text-xl font-bold">{selectedArticle.title}</h2>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="text-sm text-slate-500 mb-4">
              By {selectedArticle.author} |{" "}
              {new Date(selectedArticle.updatedAt).toLocaleDateString()} |{" "}
              {selectedArticle.views} views
            </div>

            {selectedArticle.tags?.length > 0 && (
              <div className="flex gap-2 mb-6">
                {selectedArticle.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-slate-100 rounded text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="prose max-w-none mb-6">
              {selectedArticle.content.split("\n").map((paragraph, i) => (
                <p key={i} className="mb-4 text-slate-700">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="flex items-center justify-between border-t pt-4">
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <span>{selectedArticle.helpful || 0} found this helpful</span>
                <span>{selectedArticle.notHelpful || 0} not helpful</span>
              </div>
              <div className="flex gap-2">
                {selectedArticle.status !== "published" && (
                  <button
                    onClick={() => {
                      handlePublish(selectedArticle.id);
                      setSelectedArticle(null);
                    }}
                    className="btn btn-secondary"
                  >
                    Publish
                  </button>
                )}
                <button
                  onClick={() => handleDelete(selectedArticle.id)}
                  className="btn btn-secondary text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

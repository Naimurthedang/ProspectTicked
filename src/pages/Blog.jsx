import React, { useState, useEffect } from "react";

const CATEGORY_COLORS = {
  news: "#6366f1",
  tutorials: "#10b981",
  "case-studies": "#f59e0b",
  industry: "#ef4444",
  product: "#8b5cf6",
};

const STATUS_STYLES = {
  published: "bg-emerald-100 text-emerald-700",
  draft: "bg-amber-100 text-amber-700",
  scheduled: "bg-blue-100 text-blue-700",
};

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    category: "news",
    tags: "",
    status: "draft",
    visibility: "public",
    featured: false,
  });

  useEffect(() => {
    fetchPosts();
  }, [filter]);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/blog");
      const data = await res.json();
      setPosts(data.posts || []);
      setStats(data.stats || null);
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/blog", {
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
        fetchPosts();
        setShowForm(false);
        setFormData({
          title: "",
          content: "",
          excerpt: "",
          category: "news",
          tags: "",
          status: "draft",
          visibility: "public",
          featured: false,
        });
      }
    } catch (error) {
      console.error("Failed to create post:", error);
    }
  };

  const handlePublish = async (id) => {
    try {
      await fetch(`/api/blog/${id}/publish`, { method: "POST" });
      fetchPosts();
    } catch (error) {
      console.error("Failed to publish:", error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this post?")) {
      try {
        await fetch(`/api/blog/${id}`, { method: "DELETE" });
        fetchPosts();
        setSelectedPost(null);
      } catch (error) {
        console.error("Failed to delete:", error);
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Blog Manager</h1>
          <p className="text-slate-500">Create and manage blog posts</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          New Post
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-6 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-slate-900">
              {stats.total}
            </div>
            <div className="text-sm text-slate-500">Total</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-emerald-600">
              {stats.published}
            </div>
            <div className="text-sm text-slate-500">Published</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-amber-500">
              {stats.drafts}
            </div>
            <div className="text-sm text-slate-500">Drafts</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-500">
              {stats.totalViews}
            </div>
            <div className="text-sm text-slate-500">Views</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-purple-500">
              {stats.totalLikes}
            </div>
            <div className="text-sm text-slate-500">Likes</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-slate-900">
              {stats.avgViewsPerPost}
            </div>
            <div className="text-sm text-slate-500">Avg Views</div>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        {["all", "published", "draft", "scheduled"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === f
                ? "bg-primary text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : posts.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-500 mb-4">No blog posts yet</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Create Your First Post
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="card flex items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="px-2 py-0.5 rounded text-xs font-medium text-white"
                    style={{
                      backgroundColor:
                        CATEGORY_COLORS[post.category] || "#64748b",
                    }}
                  >
                    {post.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[post.status]}`}
                  >
                    {post.status}
                  </span>
                  {post.featured && (
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">
                      Featured
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-lg text-slate-900">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="text-sm text-slate-500 mt-1">{post.excerpt}</p>
                )}
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                  <span>{post.views} views</span>
                  <span>{post.likes} likes</span>
                  <span>{post.comments?.length || 0} comments</span>
                  <span>{new Date(post.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {post.status === "draft" && (
                  <button
                    onClick={() => handlePublish(post.id)}
                    className="btn btn-secondary text-sm"
                  >
                    Publish
                  </button>
                )}
                <button
                  onClick={() => setSelectedPost(post)}
                  className="btn btn-secondary text-sm"
                >
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create Blog Post</h2>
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
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Excerpt
                </label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData({ ...formData, excerpt: e.target.value })
                  }
                  className="input"
                  rows={2}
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
                  rows={8}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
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
                    <option value="news">News</option>
                    <option value="tutorials">Tutorials</option>
                    <option value="case-studies">Case Studies</option>
                    <option value="industry">Industry Insights</option>
                    <option value="product">Product Updates</option>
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
                    <option value="scheduled">Scheduled</option>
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
                  placeholder="ai, sales, automation"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) =>
                    setFormData({ ...formData, featured: e.target.checked })
                  }
                  id="featured"
                />
                <label htmlFor="featured" className="text-sm">
                  Featured post
                </label>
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
                  Create Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedPost && (
        <div className="modal-overlay" onClick={() => setSelectedPost(null)}>
          <div
            className="modal max-w-3xl max-h-screen overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[selectedPost.status]}`}
                  >
                    {selectedPost.status}
                  </span>
                  {selectedPost.featured && (
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">
                      Featured
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold">{selectedPost.title}</h2>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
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
            <div className="prose max-w-none mb-6">
              {selectedPost.content.split("\n").map((p, i) => (
                <p key={i} className="mb-3">
                  {p}
                </p>
              ))}
            </div>
            <div className="flex justify-between items-center border-t pt-4">
              <div className="flex gap-4 text-sm text-slate-500">
                <span>{selectedPost.views} views</span>
                <span>{selectedPost.likes} likes</span>
              </div>
              <button
                onClick={() => handleDelete(selectedPost.id)}
                className="btn btn-secondary text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

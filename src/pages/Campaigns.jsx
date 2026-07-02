import React, { useState, useEffect } from "react";

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "email",
    budget: 0,
    startDate: "",
    endDate: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch("/api/marketing/campaigns");
      const data = await res.json();
      setCampaigns(data);
    } catch (error) {
      console.error("Failed to fetch campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/marketing/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchCampaigns();
        setShowForm(false);
        setFormData({
          name: "",
          description: "",
          type: "email",
          budget: 0,
          startDate: "",
          endDate: "",
        });
      }
    } catch (error) {
      console.error("Failed to create campaign:", error);
    }
  };

  const launchCampaign = async (id) => {
    try {
      await fetch(`/api/marketing/campaigns/${id}/launch`, { method: "POST" });
      fetchCampaigns();
    } catch (error) {
      console.error("Failed to launch campaign:", error);
    }
  };

  const deleteCampaign = async (id) => {
    if (confirm("Delete this campaign?")) {
      try {
        await fetch(`/api/marketing/campaigns/${id}`, { method: "DELETE" });
        fetchCampaigns();
      } catch (error) {
        console.error("Failed to delete:", error);
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: "bg-slate-100 text-slate-700",
      active: "bg-emerald-100 text-emerald-700",
      paused: "bg-amber-100 text-amber-700",
      completed: "bg-blue-100 text-blue-700",
    };
    return colors[status] || colors.draft;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Campaigns</h1>
          <p className="text-slate-500">Manage your marketing campaigns</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary">
          Create Campaign
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : campaigns.length === 0 ? (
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
              d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
            />
          </svg>
          <p className="text-slate-500 mb-4">No campaigns yet</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Create Your First Campaign
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{campaign.name}</h3>
                  <p className="text-sm text-slate-500 capitalize">
                    {campaign.type}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(campaign.status)}`}
                >
                  {campaign.status}
                </span>
              </div>

              {campaign.description && (
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                  {campaign.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 mb-4 text-center">
                <div className="bg-slate-50 rounded p-2">
                  <div className="text-lg font-bold text-primary">
                    {campaign.metrics?.sent || 0}
                  </div>
                  <div className="text-xs text-slate-500">Sent</div>
                </div>
                <div className="bg-slate-50 rounded p-2">
                  <div className="text-lg font-bold text-emerald-500">
                    {campaign.metrics?.opened || 0}
                  </div>
                  <div className="text-xs text-slate-500">Opened</div>
                </div>
              </div>

              <div className="flex gap-2">
                {campaign.status === "draft" && (
                  <button
                    onClick={() => launchCampaign(campaign.id)}
                    className="btn btn-primary text-sm flex-1"
                  >
                    Launch
                  </button>
                )}
                <button
                  onClick={() => deleteCampaign(campaign.id)}
                  className="btn btn-danger text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create Campaign</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Campaign Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="input"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    className="input"
                  >
                    <option value="email">Email</option>
                    <option value="social">Social</option>
                    <option value="ads">Ads</option>
                    <option value="content">Content</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Budget ($)
                  </label>
                  <input
                    type="number"
                    value={formData.budget}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        budget: parseFloat(e.target.value),
                      })
                    }
                    className="input"
                  />
                </div>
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
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

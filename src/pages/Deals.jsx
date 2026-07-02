import React, { useState, useEffect } from "react";

const STAGES = [
  { id: "prospecting", name: "Prospecting", color: "#6366f1" },
  { id: "qualification", name: "Qualification", color: "#8b5cf6" },
  { id: "proposal", name: "Proposal", color: "#f59e0b" },
  { id: "negotiation", name: "Negotiation", color: "#ef4444" },
  { id: "closed_won", name: "Closed Won", color: "#10b981" },
  { id: "closed_lost", name: "Closed Lost", color: "#64748b" },
];

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("kanban");
  const [formData, setFormData] = useState({
    title: "",
    value: "",
    company: "",
    contactName: "",
    contactEmail: "",
    expectedCloseDate: "",
    notes: "",
    stage: "prospecting",
  });

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const res = await fetch("/api/deals");
      const data = await res.json();
      setDeals(data.deals || []);
      setAnalytics(data.analytics || null);
    } catch (error) {
      console.error("Failed to fetch deals:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          value: parseFloat(formData.value) || 0,
        }),
      });
      if (res.ok) {
        fetchDeals();
        setShowForm(false);
        setFormData({
          title: "",
          value: "",
          company: "",
          contactName: "",
          contactEmail: "",
          expectedCloseDate: "",
          notes: "",
          stage: "prospecting",
        });
      }
    } catch (error) {
      console.error("Failed to create deal:", error);
    }
  };

  const handleMoveDeal = async (dealId, newStage) => {
    try {
      await fetch(`/api/deals/${dealId}/move`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newStage }),
      });
      fetchDeals();
    } catch (error) {
      console.error("Failed to move deal:", error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this deal?")) {
      try {
        await fetch(`/api/deals/${id}`, { method: "DELETE" });
        fetchDeals();
      } catch (error) {
        console.error("Failed to delete deal:", error);
      }
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const dealsByStage = STAGES.reduce((acc, stage) => {
    acc[stage.id] = deals.filter((d) => d.stage === stage.id);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Deal Pipeline</h1>
          <p className="text-slate-500">Track and manage your sales deals</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-slate-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-3 py-1 rounded text-sm ${
                viewMode === "kanban"
                  ? "bg-white shadow text-slate-900"
                  : "text-slate-600"
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1 rounded text-sm ${
                viewMode === "list"
                  ? "bg-white shadow text-slate-900"
                  : "text-slate-600"
              }`}
            >
              List
            </button>
          </div>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            New Deal
          </button>
        </div>
      </div>

      {analytics && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="card">
            <div className="text-sm text-slate-500">Total Pipeline</div>
            <div className="text-2xl font-bold text-slate-900">
              {formatCurrency(analytics.totalPipeline)}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-slate-500">Won This Month</div>
            <div className="text-2xl font-bold text-emerald-600">
              {formatCurrency(analytics.wonThisMonth)}
            </div>
            {analytics.growthRate != 0 && (
              <div
                className={`text-xs ${
                  analytics.growthRate >= 0
                    ? "text-emerald-600"
                    : "text-red-600"
                }`}
              >
                {analytics.growthRate > 0 ? "+" : ""}
                {analytics.growthRate}% vs last month
              </div>
            )}
          </div>
          <div className="card">
            <div className="text-sm text-slate-500">Avg Deal Size</div>
            <div className="text-2xl font-bold text-slate-900">
              {formatCurrency(analytics.avgDealSize)}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-slate-500">Win Rate</div>
            <div className="text-2xl font-bold text-slate-900">
              {analytics.winRate}%
            </div>
          </div>
        </div>
      )}

      {viewMode === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => (
            <div
              key={stage.id}
              className="flex-shrink-0 w-72 bg-slate-100 rounded-lg p-3"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <h3 className="font-semibold text-slate-900">{stage.name}</h3>
                </div>
                <span className="text-sm text-slate-500">
                  {dealsByStage[stage.id].length}
                </span>
              </div>
              <div className="text-xs text-slate-500 mb-3">
                {formatCurrency(
                  dealsByStage[stage.id].reduce((sum, d) => sum + d.value, 0),
                )}
              </div>
              <div className="space-y-2">
                {dealsByStage[stage.id].map((deal) => (
                  <div
                    key={deal.id}
                    className="bg-white rounded-lg p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setSelectedDeal(deal)}
                  >
                    <h4 className="font-medium text-slate-900 text-sm mb-1">
                      {deal.title}
                    </h4>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(deal.value)}
                      </span>
                      <span className="text-xs text-slate-500">
                        {deal.probability}%
                      </span>
                    </div>
                    {deal.company && (
                      <div className="text-xs text-slate-500 mt-1">
                        {deal.company}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  Deal
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  Company
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  Value
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  Stage
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  Probability
                </th>
                <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {deals.map((deal) => (
                <tr key={deal.id} className="border-t">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {deal.title}
                    </div>
                    {deal.contactName && (
                      <div className="text-sm text-slate-500">
                        {deal.contactName}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {deal.company || "-"}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {formatCurrency(deal.value)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={deal.stage}
                      onChange={(e) => handleMoveDeal(deal.id, e.target.value)}
                      className="text-sm border rounded px-2 py-1"
                      style={{
                        borderColor: STAGES.find((s) => s.id === deal.stage)
                          ?.color,
                      }}
                    >
                      {STAGES.map((stage) => (
                        <option key={stage.id} value={stage.id}>
                          {stage.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {deal.probability}%
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setSelectedDeal(deal)}
                      className="text-primary hover:underline text-sm mr-2"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleDelete(deal.id)}
                      className="text-red-500 hover:underline text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {deals.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              No deals yet. Create your first deal to get started.
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal max-w-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Create New Deal</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Deal Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="input"
                  placeholder="e.g., Enterprise License Deal"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Value ($)
                  </label>
                  <input
                    type="number"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({ ...formData, value: e.target.value })
                    }
                    className="input"
                    placeholder="10000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Stage
                  </label>
                  <select
                    value={formData.stage}
                    onChange={(e) =>
                      setFormData({ ...formData, stage: e.target.value })
                    }
                    className="input"
                  >
                    {STAGES.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Company
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) =>
                    setFormData({ ...formData, company: e.target.value })
                  }
                  className="input"
                  placeholder="Company name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    value={formData.contactName}
                    onChange={(e) =>
                      setFormData({ ...formData, contactName: e.target.value })
                    }
                    className="input"
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactEmail: e.target.value,
                      })
                    }
                    className="input"
                    placeholder="john@company.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Expected Close Date
                </label>
                <input
                  type="date"
                  value={formData.expectedCloseDate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      expectedCloseDate: e.target.value,
                    })
                  }
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  className="input"
                  rows={3}
                  placeholder="Additional notes..."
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
                  Create Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedDeal && (
        <div className="modal-overlay" onClick={() => setSelectedDeal(null)}>
          <div className="modal max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold">{selectedDeal.title}</h2>
              <button
                onClick={() => setSelectedDeal(null)}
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
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Value</span>
                <span className="text-xl font-bold text-primary">
                  {formatCurrency(selectedDeal.value)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Stage</span>
                <select
                  value={selectedDeal.stage}
                  onChange={async (e) => {
                    await handleMoveDeal(selectedDeal.id, e.target.value);
                    setSelectedDeal(null);
                  }}
                  className="border rounded px-2 py-1"
                >
                  {STAGES.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Probability</span>
                <span>{selectedDeal.probability}%</span>
              </div>
              {selectedDeal.company && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Company</span>
                  <span>{selectedDeal.company}</span>
                </div>
              )}
              {selectedDeal.contactName && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Contact</span>
                  <span>{selectedDeal.contactName}</span>
                </div>
              )}
              {selectedDeal.expectedCloseDate && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Expected Close</span>
                  <span>
                    {new Date(
                      selectedDeal.expectedCloseDate,
                    ).toLocaleDateString()}
                  </span>
                </div>
              )}
              {selectedDeal.notes && (
                <div>
                  <span className="text-slate-500 block mb-1">Notes</span>
                  <p className="text-slate-700 bg-slate-50 p-3 rounded">
                    {selectedDeal.notes}
                  </p>
                </div>
              )}
              {selectedDeal.activities?.length > 0 && (
                <div>
                  <span className="text-slate-500 block mb-2">Activity</span>
                  <div className="space-y-2">
                    {selectedDeal.activities.map((activity) => (
                      <div
                        key={activity.id}
                        className="text-sm bg-slate-50 p-2 rounded"
                      >
                        <div className="text-slate-700">
                          {activity.description}
                        </div>
                        <div className="text-xs text-slate-400">
                          {new Date(activity.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => handleDelete(selectedDeal.id)}
                  className="btn btn-secondary flex-1 text-red-600"
                >
                  Delete Deal
                </button>
                <button
                  onClick={() => setSelectedDeal(null)}
                  className="btn btn-primary flex-1"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

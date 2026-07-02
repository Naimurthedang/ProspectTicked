import React, { useState, useEffect } from "react";

const REPORT_TYPES = [
  {
    id: "geo",
    name: "Geographic Report",
    icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064",
    color: "#6366f1",
  },
  {
    id: "seo",
    name: "SEO Report",
    icon: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
    color: "#10b981",
  },
  {
    id: "performance",
    name: "Performance Report",
    icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
    color: "#f59e0b",
  },
];

export default function Reports() {
  const [activeTab, setActiveTab] = useState("geo");
  const [reports, setReports] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    keywords: "",
    locations: [],
    domain: "",
    dateRange: "last_30_days",
  });

  useEffect(() => {
    fetchReports();
  }, [activeTab]);

  const fetchReports = async () => {
    try {
      const endpoint =
        activeTab === "geo"
          ? "/api/reports/geo"
          : activeTab === "seo"
            ? "/api/reports/seo"
            : "/api/reports/performance";
      const res = await fetch(endpoint);
      const data = await res.json();
      setReports(data.reports || []);
      if (data.locations) setLocations(data.locations);
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const keywords = formData.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      const res = await fetch("/api/reports/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeTab,
          name: formData.name,
          keywords,
          locations: formData.locations,
          domain: formData.domain,
          dateRange: formData.dateRange,
        }),
      });
      if (res.ok) {
        fetchReports();
        setFormData({
          name: "",
          keywords: "",
          locations: [],
          domain: "",
          dateRange: "last_30_days",
        });
      }
    } catch (error) {
      console.error("Failed to generate report:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this report?")) {
      try {
        await fetch(`/api/reports/${id}`, { method: "DELETE" });
        fetchReports();
        setSelectedReport(null);
      } catch (error) {
        console.error("Failed to delete:", error);
      }
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-emerald-500";
    if (score >= 60) return "text-amber-500";
    return "text-red-500";
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-slate-500">
            Generate geo, SEO, and performance reports
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {REPORT_TYPES.map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveTab(type.id)}
            className={`p-6 rounded-lg border-2 transition-all text-left ${activeTab === type.id ? "border-current bg-opacity-10" : "border-slate-200 hover:border-slate-300"}`}
            style={{
              borderColor: activeTab === type.id ? type.color : undefined,
            }}
          >
            <svg
              className="w-10 h-10 mb-3"
              style={{ color: type.color }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={type.icon}
              />
            </svg>
            <h3
              className="font-semibold text-lg"
              style={{ color: activeTab === type.id ? type.color : undefined }}
            >
              {type.name}
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {type.id === "geo" && "Analyze regional performance"}
              {type.id === "seo" && "Monitor search rankings"}
              {type.id === "performance" && "Track site metrics"}
            </p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">
              Generate {REPORT_TYPES.find((t) => t.id === activeTab)?.name}
            </h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Report Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="input"
                  placeholder={`${activeTab} Report ${new Date().toLocaleDateString()}`}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date Range
                </label>
                <select
                  value={formData.dateRange}
                  onChange={(e) =>
                    setFormData({ ...formData, dateRange: e.target.value })
                  }
                  className="input"
                >
                  <option value="last_7_days">Last 7 days</option>
                  <option value="last_30_days">Last 30 days</option>
                  <option value="last_90_days">Last 90 days</option>
                </select>
              </div>
              {activeTab === "geo" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Keywords (comma separated)
                    </label>
                    <input
                      type="text"
                      value={formData.keywords}
                      onChange={(e) =>
                        setFormData({ ...formData, keywords: e.target.value })
                      }
                      className="input"
                      placeholder="lead generation, sales software"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Locations
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {locations.map((loc) => (
                        <label
                          key={loc.id}
                          className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded cursor-pointer hover:bg-slate-100"
                        >
                          <input
                            type="checkbox"
                            checked={formData.locations.includes(loc.id)}
                            onChange={(e) => {
                              if (e.target.checked)
                                setFormData({
                                  ...formData,
                                  locations: [...formData.locations, loc.id],
                                });
                              else
                                setFormData({
                                  ...formData,
                                  locations: formData.locations.filter(
                                    (l) => l !== loc.id,
                                  ),
                                });
                            }}
                          />
                          <span className="text-sm">{loc.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {activeTab === "seo" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Domain
                  </label>
                  <input
                    type="text"
                    value={formData.domain}
                    onChange={(e) =>
                      setFormData({ ...formData, domain: e.target.value })
                    }
                    className="input"
                    placeholder="example.com"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? "Generating..." : "Generate Report"}
              </button>
            </form>
          </div>

          <div className="card mt-6">
            <h2 className="text-lg font-semibold mb-4">Recent Reports</h2>
            {reports.length === 0 ? (
              <p className="text-slate-500">No reports generated yet</p>
            ) : (
              <div className="space-y-3">
                {reports.slice(0, 10).map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <h4 className="font-medium">{report.name}</h4>
                      <p className="text-sm text-slate-500">
                        {new Date(report.generatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedReport(report)}
                      className="btn btn-secondary text-sm"
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card">
            <h3 className="font-semibold mb-4">Report Types</h3>
            <div className="space-y-3">
              {REPORT_TYPES.map((type) => (
                <div key={type.id} className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: type.color }}
                  />
                  <span className="text-sm">{type.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div
            className="modal max-w-3xl max-h-screen overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{selectedReport.name}</h2>
              <button
                onClick={() => setSelectedReport(null)}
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

            {selectedReport.type === "geo" && selectedReport.metrics && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Location Metrics</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(selectedReport.metrics).map(
                      ([key, metrics]) => (
                        <div key={key} className="p-4 bg-slate-50 rounded-lg">
                          <div className="font-medium">{metrics.location}</div>
                          <div className="text-sm text-slate-500">
                            {metrics.region}
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                            <div>
                              Impressions:{" "}
                              <span className="font-medium">
                                {metrics.impressions?.toLocaleString()}
                              </span>
                            </div>
                            <div>
                              Clicks:{" "}
                              <span className="font-medium">
                                {metrics.clicks?.toLocaleString()}
                              </span>
                            </div>
                            <div>
                              CTR:{" "}
                              <span className="font-medium">
                                {metrics.ctr}%
                              </span>
                            </div>
                            <div>
                              Conversions:{" "}
                              <span className="font-medium">
                                {metrics.conversions}
                              </span>
                            </div>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
                {selectedReport.insights && (
                  <div>
                    <h3 className="font-semibold mb-3">Insights</h3>
                    <div className="space-y-2">
                      {selectedReport.insights.map((insight, i) => (
                        <div key={i} className="p-3 bg-slate-50 rounded">
                          <div className="font-medium text-sm">
                            {insight.title}
                          </div>
                          <p className="text-sm text-slate-600">
                            {insight.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedReport.type === "seo" && selectedReport.scores && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">SEO Scores</h3>
                  <div className="grid grid-cols-5 gap-3">
                    {Object.entries(selectedReport.scores).map(
                      ([key, score]) => (
                        <div
                          key={key}
                          className="text-center p-3 bg-slate-50 rounded-lg"
                        >
                          <div
                            className={`text-2xl font-bold ${getScoreColor(score)}`}
                          >
                            {score}
                          </div>
                          <div className="text-xs text-slate-500 capitalize">
                            {key.replace(/([A-Z])/g, " $1").trim()}
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
                {selectedReport.recommendations && (
                  <div>
                    <h3 className="font-semibold mb-3">Recommendations</h3>
                    <div className="space-y-2">
                      {selectedReport.recommendations.map((rec, i) => (
                        <div key={i} className="p-3 bg-slate-50 rounded">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium ${rec.priority === "high" ? "bg-red-100 text-red-700" : rec.priority === "medium" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-700"}`}
                            >
                              {rec.priority}
                            </span>
                            <span className="font-medium text-sm">
                              {rec.title}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 mt-1">
                            {rec.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between items-center border-t pt-4 mt-6">
              <p className="text-sm text-slate-500">
                Generated:{" "}
                {new Date(selectedReport.generatedAt).toLocaleString()}
              </p>
              <button
                onClick={() => handleDelete(selectedReport.id)}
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

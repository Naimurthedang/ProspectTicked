import React, { useEffect } from "react";
import { useStats } from "../hooks/useLeads";

export default function Dashboard({ setActivePage }) {
  const { stats, loadStats } = useStats();

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const statCards = [
    {
      label: "Total Leads",
      value: stats?.total || 0,
      color: "text-primary",
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    },
    {
      label: "Average Score",
      value: stats?.averageScore || 0,
      color: "text-accent",
      icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
    },
    {
      label: "Qualified",
      value: stats?.byStatus?.qualified || 0,
      color: "text-emerald-500",
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Converted",
      value: stats?.byStatus?.converted || 0,
      color: "text-purple-500",
      icon: "M5 13l4 4L19 7",
    },
  ];

  const tierData = [
    {
      tier: "Hot",
      count: stats?.byTier?.hot || 0,
      color: "bg-emerald-500",
      width: stats?.total ? ((stats.byTier?.hot || 0) / stats.total) * 100 : 0,
    },
    {
      tier: "Warm",
      count: stats?.byTier?.warm || 0,
      color: "bg-amber-500",
      width: stats?.total ? ((stats.byTier?.warm || 0) / stats.total) * 100 : 0,
    },
    {
      tier: "Cool",
      count: stats?.byTier?.cool || 0,
      color: "bg-blue-500",
      width: stats?.total ? ((stats.byTier?.cool || 0) / stats.total) * 100 : 0,
    },
    {
      tier: "Cold",
      count: stats?.byTier?.cold || 0,
      color: "bg-slate-400",
      width: stats?.total ? ((stats.byTier?.cold || 0) / stats.total) * 100 : 0,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Overview of your lead pipeline</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, i) => (
          <div key={i} className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">{card.label}</span>
              <svg
                className={`w-6 h-6 ${card.color}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={card.icon}
                />
              </svg>
            </div>
            <div className={`text-3xl font-bold ${card.color}`}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">
            Lead Distribution by Tier
          </h2>
          <div className="space-y-4">
            {tierData.map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{item.tier}</span>
                  <span className="text-slate-500">
                    {item.count} ({Math.round(item.width)}%)
                  </span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} transition-all duration-500`}
                    style={{ width: `${item.width}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Top Companies</h2>
          {stats?.topCompanies?.length > 0 ? (
            <div className="space-y-3">
              {stats.topCompanies.map((company, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium">{company.company}</div>
                    <div className="text-sm text-slate-500">
                      {company.count} leads
                    </div>
                  </div>
                  <button
                    onClick={() => setActivePage("leads")}
                    className="text-primary text-sm hover:underline"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-8">No data yet</p>
          )}
        </div>

        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Leads by Status</h2>
          <div className="grid grid-cols-5 gap-4">
            {["new", "contacted", "qualified", "unqualified", "converted"].map(
              (status) => {
                const statusLabels = {
                  new: "New",
                  contacted: "Contacted",
                  qualified: "Qualified",
                  unqualified: "Unqualified",
                  converted: "Converted",
                };
                const statusColors = {
                  new: "bg-slate-500",
                  contacted: "bg-blue-500",
                  qualified: "bg-emerald-500",
                  unqualified: "bg-red-500",
                  converted: "bg-purple-500",
                };
                return (
                  <div
                    key={status}
                    className="text-center p-4 bg-slate-50 rounded-lg"
                  >
                    <div
                      className={`text-2xl font-bold ${statusColors[status].replace("bg-", "text-")}`}
                    >
                      {stats?.byStatus?.[status] || 0}
                    </div>
                    <div className="text-sm text-slate-500 mt-1">
                      {statusLabels[status]}
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

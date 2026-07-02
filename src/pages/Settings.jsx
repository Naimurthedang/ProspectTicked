import React from "react";

export default function Settings() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500">Configure your LeadForge workspace</p>
      </div>

      <div className="space-y-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Scoring Weights</h2>
          <div className="grid grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Demographic Score
              </label>
              <input
                type="number"
                defaultValue={30}
                min="0"
                max="100"
                className="input"
              />
              <p className="text-xs text-slate-500 mt-1">
                Title, industry matching
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Firmographic Score
              </label>
              <input
                type="number"
                defaultValue={40}
                min="0"
                max="100"
                className="input"
              />
              <p className="text-xs text-slate-500 mt-1">
                Company size, website, social
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Behavioral Score
              </label>
              <input
                type="number"
                defaultValue={30}
                min="0"
                max="100"
                className="input"
              />
              <p className="text-xs text-slate-500 mt-1">
                Engagement, status changes
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Lead Tiers</h2>
          <div className="space-y-4">
            {[
              { name: "Hot Lead", range: "90-100", color: "bg-emerald-500" },
              { name: "Warm Lead", range: "70-89", color: "bg-amber-500" },
              { name: "Cool Lead", range: "50-69", color: "bg-blue-500" },
              { name: "Cold Lead", range: "0-49", color: "bg-slate-400" },
            ].map((tier) => (
              <div key={tier.name} className="flex items-center gap-4">
                <div className={`w-4 h-4 rounded ${tier.color}`}></div>
                <span className="font-medium w-32">{tier.name}</span>
                <span className="text-slate-500">{tier.range} points</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Data Export</h2>
          <p className="text-slate-600 mb-4">
            Export your leads in various formats for backup or analysis.
          </p>
          <div className="flex gap-3">
            <button className="btn btn-secondary">Export as CSV</button>
            <button className="btn btn-secondary">Export as JSON</button>
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4 text-red-600">
            Danger Zone
          </h2>
          <p className="text-slate-600 mb-4">
            These actions are irreversible. Please proceed with caution.
          </p>
          <button className="btn btn-danger">Clear All Data</button>
        </div>
      </div>
    </div>
  );
}

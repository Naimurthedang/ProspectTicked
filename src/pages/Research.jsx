import React, { useState, useEffect } from "react";
import { searchData } from "../utils/api";

export default function Research() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("company");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const data = await searchData(query, type);
      setResults(data.results || []);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Research</h1>
        <p className="text-slate-500">
          Enrich your leads with company and contact data
        </p>
      </div>

      <div className="card mb-6">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                type === "company" ? "Search companies..." : "Search people..."
              }
              className="input"
            />
          </div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="input w-auto"
          >
            <option value="company">Companies</option>
            <option value="person">People</option>
          </select>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {results.map((result, i) => (
          <div key={i} className="card">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-bold text-lg">
                  {result.name?.charAt(0)?.toUpperCase() || "?"}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{result.name}</h3>
                {result.title && (
                  <p className="text-slate-500">{result.title}</p>
                )}
                {result.description && (
                  <p className="text-sm text-slate-600 mt-2">
                    {result.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
                  {result.founded && <span>Founded: {result.founded}</span>}
                  {result.employees && (
                    <span>Employees: {result.employees}</span>
                  )}
                  {result.website && (
                    <a
                      href={result.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Website
                    </a>
                  )}
                  {result.linkedin && (
                    <a
                      href={result.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      LinkedIn
                    </a>
                  )}
                </div>

                <button className="btn btn-primary btn-sm mt-4 text-sm">
                  Add to Leads
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!loading && results.length === 0 && (
        <div className="text-center py-16">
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
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <p className="text-slate-500">
            Search for companies or people to enrich your leads
          </p>
        </div>
      )}
    </div>
  );
}

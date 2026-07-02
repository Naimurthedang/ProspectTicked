import React, { useEffect, useState, useCallback } from "react";
import { useLeads } from "../hooks/useLeads";
import {
  ScoreBadge,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
} from "../components/Badges";
import LeadForm from "../components/LeadForm";
import { exportToCSV, importLeads } from "../utils/api";

export default function Leads() {
  const {
    leads,
    pagination,
    loading,
    loadLeads,
    addLead,
    removeLead,
    removeMultiple,
    changeStatus,
  } = useLeads();
  const [showForm, setShowForm] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    tier: "",
    sortBy: "createdAt",
  });
  const [importModal, setImportModal] = useState(false);
  const [importData, setImportData] = useState("");

  const fetchLeads = useCallback(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.tier) params.tier = filters.tier;
    if (filters.sortBy) params.sortBy = filters.sortBy;
    loadLeads(params);
  }, [filters, loadLeads]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(leads.map((l) => l.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this lead?")) {
      await removeLead(id);
    }
  };

  const handleBulkDelete = async () => {
    if (confirm(`Delete ${selectedIds.length} leads?`)) {
      await removeMultiple(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleBulkExport = () => {
    exportToCSV(
      selectedIds.length
        ? leads.filter((l) => selectedIds.includes(l.id))
        : leads,
    );
  };

  const handleImport = async () => {
    if (!importData.trim()) return;
    try {
      const result = await importLeads(importData);
      alert(
        `Imported ${result.imported} leads. ${result.duplicates} duplicates skipped.`,
      );
      setImportModal(false);
      setImportData("");
      fetchLeads();
    } catch (err) {
      alert("Import failed: " + err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    await changeStatus(id, status);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-slate-500">{pagination.total} total leads</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setImportModal(true)}
            className="btn btn-secondary"
          >
            Import CSV
          </button>
          <button onClick={handleBulkExport} className="btn btn-secondary">
            Export
          </button>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Add Lead
          </button>
        </div>
      </div>

      <div className="card mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search leads..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              className="input"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
            className="input w-auto"
          >
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="unqualified">Unqualified</option>
            <option value="converted">Converted</option>
          </select>
          <select
            value={filters.tier}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, tier: e.target.value }))
            }
            className="input w-auto"
          >
            <option value="">All Tiers</option>
            <option value="hot">Hot</option>
            <option value="warm">Warm</option>
            <option value="cool">Cool</option>
            <option value="cold">Cold</option>
          </select>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, sortBy: e.target.value }))
            }
            className="input w-auto"
          >
            <option value="createdAt">Newest First</option>
            <option value="score">Highest Score</option>
            <option value="name">Name A-Z</option>
            <option value="company">Company A-Z</option>
          </select>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="card mb-4 bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between">
            <span>{selectedIds.length} leads selected</span>
            <button onClick={handleBulkDelete} className="btn btn-danger">
              Delete Selected
            </button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : leads.length === 0 ? (
          <EmptyState
            message="No leads found"
            action={
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
              >
                Add Your First Lead
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th className="w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === leads.length}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Source</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => handleSelect(lead.id)}
                      />
                    </td>
                    <td>
                      <div className="font-medium">
                        {lead.firstName} {lead.lastName}
                      </div>
                      <div className="text-sm text-slate-500">{lead.title}</div>
                    </td>
                    <td>{lead.company}</td>
                    <td>
                      <ScoreBadge score={lead.score} tier={lead.tier} />
                    </td>
                    <td>
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(lead.id, e.target.value)
                        }
                        className="text-sm border border-slate-200 rounded px-2 py-1"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="unqualified">Unqualified</option>
                        <option value="converted">Converted</option>
                      </select>
                    </td>
                    <td className="capitalize">{lead.source || "N/A"}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(lead.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-4 pt-4 border-t">
            {Array.from({ length: pagination.pages }, (_, i) => (
              <button
                key={i}
                onClick={() => loadLeads({ ...filters, page: i + 1 })}
                className={`px-3 py-1 rounded ${pagination.page === i + 1 ? "bg-primary text-white" : "bg-slate-100"}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <LeadForm
          onSubmit={addLead}
          onClose={() => setShowForm(false)}
          loading={loading}
        />
      )}

      {importModal && (
        <div className="modal-overlay" onClick={() => setImportModal(false)}>
          <div className="modal max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Import Leads from CSV</h2>
            <p className="text-sm text-slate-500 mb-4">
              Required columns: firstName, lastName, email, company
              <br />
              Optional: lastName, phone, title, companySize, industry, source
            </p>
            <textarea
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              className="input font-mono text-sm"
              rows={10}
              placeholder="firstName,lastName,email,company,companySize&#10;John,Doe,john@acme.com,Acme Inc,enterprise&#10;..."
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setImportModal(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
              <button onClick={handleImport} className="btn btn-primary flex-1">
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

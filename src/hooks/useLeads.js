import { useState, useCallback } from "react";
import {
  fetchLeads,
  fetchStats,
  createLead,
  updateLead,
  deleteLead,
  bulkDeleteLeads,
  importLeads,
  patchLead,
} from "../utils/api";

export function useLeads() {
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadLeads = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLeads(params);
      setLeads(data.leads);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const addLead = useCallback(async (data) => {
    setLoading(true);
    try {
      const newLead = await createLead(data);
      setLeads((prev) => [newLead, ...prev]);
      return newLead;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const editLead = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const updated = await updateLead(id, data);
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const removeLead = useCallback(async (id) => {
    try {
      await deleteLead(id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const removeMultiple = useCallback(async (ids) => {
    try {
      await bulkDeleteLeads(ids);
      setLeads((prev) => prev.filter((l) => !ids.includes(l.id)));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const importCSV = useCallback(
    async (csv) => {
      setLoading(true);
      try {
        const result = await importLeads(csv);
        await loadLeads();
        return result;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadLeads],
  );

  const changeStatus = useCallback(async (id, status) => {
    try {
      const updated = await patchLead(id, { status });
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  return {
    leads,
    pagination,
    loading,
    error,
    loadLeads,
    addLead,
    editLead,
    removeLead,
    removeMultiple,
    importCSV,
    changeStatus,
  };
}

export function useStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to load stats:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  return { stats, loading, loadStats };
}

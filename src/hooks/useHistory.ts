import { useState, useEffect, useCallback } from 'react';
import { saveResult, getAllResults, deleteResult, clearAllResults, exportToCSV } from '@/lib/db';
import type { TestResult } from '@/types';

export function useHistory() {
  const [history, setHistory] = useState<TestResult[]>([]);
  const [loaded, setLoaded] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const results = await getAllResults();
      setHistory(results.reverse());
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const addResult = useCallback(async (result: Omit<TestResult, 'id'>) => {
    try {
      await saveResult(result);
      await loadHistory();
    } catch (error) {
      console.error('Failed to save result:', error);
    }
  }, [loadHistory]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      await deleteResult(id);
      await loadHistory();
    } catch (error) {
      console.error('Failed to delete result:', error);
    }
  }, [loadHistory]);

  const clearHistory = useCallback(async () => {
    try {
      await clearAllResults();
      setHistory([]);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  }, []);

  const exportCSV = useCallback(async () => {
    try {
      const csv = await exportToCSV();
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `speedtest-results-${Date.now()}.csv`;
      link.click();
    } catch (error) {
      console.error('Failed to export CSV:', error);
    }
  }, []);

  return {
    history,
    addResult,
    deleteItem,
    clearHistory,
    exportCSV,
    loaded,
  };
}

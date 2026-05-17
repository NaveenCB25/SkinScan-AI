/**
 * Dashboard.jsx — Medical dashboard showing scan history with search/filter
 */

import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ScanCard from '../components/ScanCard';
import Spinner from '../components/Spinner';

const SEVERITY_OPTIONS = ['all', 'mild', 'moderate', 'severe'];

export default function Dashboard() {
  const { user } = useAuth();
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('all');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchScans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (severity !== 'all') params.severity = severity;
      const { data } = await api.get('/scan/history', { params });
      setScans(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load scan history.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, severity]);

  useEffect(() => { fetchScans(); }, [fetchScans]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/scan/${id}`);
      setScans((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete scan.');
    }
  };

  // Stats summary
  const stats = {
    total: scans.length,
    severe: scans.filter((s) => s.severity === 'severe').length,
    moderate: scans.filter((s) => s.severity === 'moderate').length,
    mild: scans.filter((s) => s.severity === 'mild').length,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Welcome header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-100">
          Welcome back, <span className="gradient-text">{user?.username}</span> 👋
        </h1>
        <p className="text-slate-400 mt-1">Here's your skin health overview.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Scans', value: stats.total, color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/20' },
          { label: 'Mild', value: stats.mild, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
          { label: 'Moderate', value: stats.moderate, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
          { label: 'Severe', value: stats.severe, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
        ].map((stat) => (
          <div key={stat.label} className={`glass-card p-4 border ${stat.border}`}>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search input */}
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            id="scan-search"
            type="text"
            placeholder="Search by condition…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>

        {/* Severity filter pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {SEVERITY_OPTIONS.map((opt) => (
            <button
              key={opt}
              id={`filter-${opt}`}
              onClick={() => setSeverity(opt)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize border transition-all duration-200 ${
                severity === opt
                  ? 'bg-teal-500 border-teal-500 text-white shadow-glow'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:border-teal-500/40 hover:text-teal-400'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Content area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Spinner size="lg" />
          <p className="text-slate-500 text-sm">Loading your scans…</p>
        </div>
      ) : error ? (
        <div className="glass-card p-8 text-center">
          <p className="text-red-400 mb-3">{error}</p>
          <button onClick={fetchScans} className="btn-ghost text-sm">Retry</button>
        </div>
      ) : scans.length === 0 ? (
        <div className="glass-card p-12 text-center animate-fade-in">
          <div className="w-20 h-20 rounded-2xl bg-teal-500/10 flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-teal-500/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-300 mb-2">
            {search || severity !== 'all' ? 'No scans match your filters' : 'No scans yet'}
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            {search || severity !== 'all'
              ? 'Try adjusting your search or filter.'
              : 'Upload your first skin image to get an AI-powered analysis.'}
          </p>
          {!search && severity === 'all' && (
            <Link to="/scan" className="btn-primary inline-flex">Start First Scan</Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 mb-4">{scans.length} scan{scans.length !== 1 ? 's' : ''} found</p>
          {scans.map((scan) => (
            <ScanCard key={scan._id} scan={scan} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * ScanCard.jsx — Individual scan history card with delete action
 */

import { useState } from 'react';
import SeverityBadge from './SeverityBadge';

export default function ScanCard({ scan, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this scan? This cannot be undone.')) return;
    setDeleting(true);
    await onDelete(scan._id);
    setDeleting(false);
  };

  const formattedDate = new Date(scan.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      onClick={() => setExpanded((p) => !p)}
      className="glass-card p-4 cursor-pointer hover:border-teal-500/30 hover:bg-white/[0.07] transition-all duration-300 animate-slide-up"
    >
      <div className="flex gap-4">
        {/* Thumbnail */}
        <div className="flex-shrink-0">
          <img
            src={scan.imageBase64}
            alt={`Scan: ${scan.condition}`}
            className="w-16 h-16 object-cover rounded-xl border border-white/10"
            loading="lazy"
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm leading-tight truncate">
                {scan.condition}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{formattedDate}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <SeverityBadge severity={scan.severity} />
              <button
                onClick={handleDelete}
                disabled={deleting}
                id={`delete-scan-${scan._id}`}
                className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 flex items-center justify-center text-red-400 transition-all duration-200 disabled:opacity-50"
                title="Delete scan"
              >
                {deleting ? (
                  <div className="w-3 h-3 rounded-full border border-red-400/30 border-t-red-400 animate-spin" />
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Doctor recommendation pill */}
          {scan.doctorRecommended && (
            <span className="inline-flex items-center gap-1 mt-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-full px-2 py-0.5">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              Doctor recommended
            </span>
          )}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-3 animate-fade-in">
          <div>
            <p className="text-xs font-semibold text-teal-400 uppercase tracking-wider mb-1">Biological Cause</p>
            <p className="text-sm text-slate-300 leading-relaxed">{scan.cause}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-teal-400 uppercase tracking-wider mb-1">Remedy</p>
            <p className="text-sm text-slate-300 leading-relaxed">{scan.remedy}</p>
          </div>
        </div>
      )}
    </div>
  );
}

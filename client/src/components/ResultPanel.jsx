/**
 * ResultPanel.jsx — Displays the AI skin analysis results with animations
 */

import SeverityBadge from './SeverityBadge';

export default function ResultPanel({ result, imagePreview }) {
  if (!result) return null;

  const { condition, severity, cause, remedy, doctorRecommended } = result;

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Header row */}
      <div className="glass-card p-5">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Scan image */}
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Analyzed skin scan"
              className="w-24 h-24 object-cover rounded-xl border border-white/10 flex-shrink-0 mx-auto sm:mx-0"
            />
          )}

          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-bold text-slate-100">{condition}</h2>
              <SeverityBadge severity={severity} />
            </div>
            <p className="text-sm text-slate-400 mt-1">AI-powered skin analysis result</p>

            {/* Doctor recommendation alert */}
            {doctorRecommended && (
              <div className="mt-3 flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                <svg className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-amber-300 font-medium">
                  Professional consultation recommended. Please see a dermatologist for proper diagnosis and treatment.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Biological Cause */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .028 2.664-1.408 2.42l-1.494-.304a15.773 15.773 0 01-8.6 0l-1.494.304c-1.436.244-2.408-1.42-1.408-2.42L5 14.5" />
            </svg>
          </div>
          <h3 className="font-semibold text-slate-200">Biological Cause</h3>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{cause}</p>
      </div>

      {/* Remedy Suggestions */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <h3 className="font-semibold text-slate-200">Remedy Suggestions</h3>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">{remedy}</p>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-slate-600 text-center px-4">
        ⚕️ This analysis is AI-generated for informational purposes only and does not constitute medical advice.
        Always consult a qualified healthcare professional for diagnosis and treatment.
      </p>
    </div>
  );
}

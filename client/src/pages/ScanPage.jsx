/**
 * ScanPage.jsx — Image upload (drag-drop, camera, gallery) + AI analysis + results
 */

import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ResultPanel from '../components/ResultPanel';
import Spinner from '../components/Spinner';

export default function ScanPage() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Validate & set the selected file
  const processFile = (file) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5MB.');
      return;
    }
    setError('');
    setResult(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Drag & Drop handlers
  const onDragOver = useCallback((e) => { e.preventDefault(); setDragging(true); }, []);
  const onDragLeave = useCallback(() => setDragging(false), []);
  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, []);

  // File input handlers
  const onFileChange = (e) => processFile(e.target.files[0]);

  // Analyze via backend → Grok Vision API
  const handleAnalyze = async () => {
    if (!imageFile) { setError('Please select an image first.'); return; }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const { data } = await api.post('/scan/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });

      if (data.success) {
        setResult(data.data);
      }
    } catch (err) {
      const msg = err.response?.data?.message;
      if (err.code === 'ECONNABORTED') {
        setError('Analysis timed out. Please try again.');
      } else {
        setError(msg || 'Analysis failed. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 page-enter">
      {/* Header */}
      <div className="mb-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-400 transition-colors mb-4">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-slate-100">
          New <span className="gradient-text">Skin Scan</span>
        </h1>
        <p className="text-slate-400 mt-1 text-sm">Upload a clear photo of your skin for AI-powered analysis.</p>
      </div>

      {/* Upload section — hide when results shown */}
      {!result && (
        <div className="space-y-4">
          {/* Drag & Drop Zone */}
          <div
            id="drop-zone"
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => !imagePreview && fileInputRef.current?.click()}
            className={`drop-zone glass-card rounded-2xl flex flex-col items-center justify-center text-center transition-all duration-300 ${
              imagePreview ? 'p-4 cursor-default' : 'p-12 cursor-pointer hover:border-teal-500/40 hover:bg-white/[0.07]'
            } ${dragging ? 'dragging' : ''}`}
          >
            {imagePreview ? (
              <div className="w-full">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-72 mx-auto rounded-xl object-contain border border-white/10"
                />
                <div className="flex items-center justify-center gap-3 mt-4">
                  <p className="text-sm text-slate-400 truncate max-w-[200px]">{imageFile?.name}</p>
                  <button onClick={(e) => { e.stopPropagation(); handleReset(); }}
                    className="text-xs text-slate-500 hover:text-red-400 transition-colors underline">
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className={`w-16 h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center mb-4 transition-transform duration-300 ${dragging ? 'scale-110' : ''}`}>
                  <svg className="w-8 h-8 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                </div>
                <p className="text-slate-300 font-medium">Drag & drop your skin image here</p>
                <p className="text-slate-500 text-sm mt-1">or use the buttons below</p>
                <p className="text-xs text-slate-600 mt-3">JPEG, PNG, WEBP • Max 5MB</p>
              </>
            )}
          </div>

          {/* Hidden file inputs */}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={onFileChange} className="hidden" id="gallery-input" />
          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={onFileChange} className="hidden" id="camera-input" />

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button id="camera-btn" onClick={() => cameraInputRef.current?.click()} className="btn-ghost flex items-center justify-center gap-2 py-3">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
              </svg>
              Use Camera
            </button>
            <button id="gallery-btn" onClick={() => fileInputRef.current?.click()} className="btn-ghost flex items-center justify-center gap-2 py-3">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
              Upload from Gallery
            </button>
          </div>

          {/* Error display */}
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2 animate-fade-in">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Analyze button */}
          {imagePreview && (
            <button id="analyze-btn" onClick={handleAnalyze} disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-base">
              {loading ? (
                <>
                  <Spinner size="sm" />
                  <span>Analyzing with Grok Vision AI…</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                  Analyze with AI
                </>
              )}
            </button>
          )}

          {/* Loading status messages */}
          {loading && (
            <div className="glass-card p-4 space-y-2 animate-fade-in">
              {['Uploading image…', 'Sending to Grok Vision AI…', 'Analyzing skin condition…', 'Generating recommendations…'].map((msg, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-slate-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse-slow" style={{ animationDelay: `${i * 0.3}s` }} />
                  {msg}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <ResultPanel result={result} imagePreview={imagePreview} />
          <div className="flex gap-3 pt-2">
            <button id="new-scan-btn" onClick={handleReset} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              New Scan
            </button>
            <Link to="/dashboard" id="view-history-btn" className="btn-ghost flex-1 flex items-center justify-center gap-2">
              View History
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

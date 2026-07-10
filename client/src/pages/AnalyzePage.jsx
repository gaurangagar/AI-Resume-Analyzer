import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.API_BASE_URL || 'http://localhost:5000/api';

function AnalyzePage() {
  const { resumeId } = useParams();
  const navigate = useNavigate();

  // Resume metadata
  const [resume, setResume] = useState(null);
  const [loadingResume, setLoadingResume] = useState(true);

  // Form state
  const [jobDescription, setJobDescription] = useState('');

  // Analysis state: 'input' | 'loading' | 'report'
  const [stage, setStage] = useState('input');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  // Fetch resume info on mount
  useEffect(() => {
    async function fetchResume() {
      try {
        const res = await fetch(`${API_BASE}/resume/user`, {
          credentials: 'include',
        });
        if (!res.ok) {
          navigate('/dashboard', { replace: true });
          return;
        }
        const data = await res.json();
        const found = data.find((r) => r._id === resumeId);
        if (!found) {
          navigate('/dashboard', { replace: true });
          return;
        }
        setResume(found);
      } catch {
        navigate('/dashboard', { replace: true });
      } finally {
        setLoadingResume(false);
      }
    }
    fetchResume();
  }, [resumeId, navigate]);

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!jobDescription.trim()) return;

    setError('');
    setStage('loading');

    try {
      const res = await fetch(`${API_BASE}/report/generate`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId, jobDescription }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Analysis failed.');
        setStage('input');
        return;
      }

      setReport(data.report);
      setStage('report');
    } catch {
      setError('Network error — could not reach the server.');
      setStage('input');
    }
  }

  // Score color helper
  function getScoreColor(score) {
    if (score >= 70) return '#10b981'; // Tailwind emerald-500
    if (score >= 40) return '#f59e0b'; // Tailwind amber-500
    return '#ef4444'; // Tailwind red-500
  }

  function getCategoryClass(cat) {
    const lower = cat.toLowerCase();
    if (lower.includes('technical')) {
      return 'bg-sky-50 dark:bg-sky-950/20 text-sky-750 dark:text-sky-400 border-sky-100 dark:border-sky-900/30';
    }
    if (lower.includes('behavioral')) {
      return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-750 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30';
    }
    return 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-750 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30';
  }

  // ── Loading spinner ──
  if (loadingResume) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center w-full min-h-[calc(100svh-4rem)] px-4 bg-slate-50/30 dark:bg-slate-900/10">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading resume...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full bg-slate-50/30 dark:bg-slate-900/10 min-h-[calc(100svh-4rem)] px-4 md:px-8 py-6 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-6 text-left">

        {/* ─── Top Bar ─── */}
        <header className="w-full flex items-center justify-between py-4 border-b border-slate-200/80 dark:border-slate-800/80 mb-2">
          <button 
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-all duration-200"
            onClick={() => navigate('/dashboard')}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Dashboard
          </button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center border border-violet-600/20 dark:border-violet-400/20">
              <svg className="h-4.5 w-4.5 text-violet-600 dark:text-violet-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">ResumeAI</h2>
          </div>
        </header>

        <main className="w-full space-y-6">
          {/* ─── Resume Info Bar ─── */}
          <div className="w-full flex items-center gap-3.5 p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5-3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{resume?.fileName}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-450 mt-0.5">Uploaded {resume?.createdAt ? new Date(resume.createdAt).toLocaleDateString() : ''}</p>
            </div>
          </div>

          {/* ═══════ STAGE: INPUT ═══════ */}
          {stage === 'input' && (
            <form className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6 md:p-8 space-y-6" onSubmit={handleAnalyze}>
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v5.03Z" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Paste the Job Description</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    Paste the full job posting — the AI will compare your resume against it and generate an ATS analysis report.
                  </p>
                </div>
              </div>

              {error && (
                <div className="p-4 rounded-xl text-sm flex items-start gap-3 border bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-100 dark:border-red-900/30">
                  <svg className="h-5 w-5 shrink-0 text-red-500 dark:text-red-400 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium leading-5">{error}</span>
                </div>
              )}

              <textarea
                id="jd-input"
                className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 transition-all duration-200 resize-y min-h-[240px]"
                placeholder="Paste the complete job description here…&#10;&#10;Example:&#10;We are looking for a Full Stack Developer with 3+ years of experience in React, Node.js, and MongoDB…"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
              />

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                  {jobDescription.length.toLocaleString()} characters
                </span>
                <button
                  type="submit"
                  id="btn-analyze"
                  className="py-2.5 px-5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-violet-600/15 active:scale-[0.98]"
                  disabled={!jobDescription.trim()}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                  Analyze with AI
                </button>
              </div>
            </form>
          )}

          {/* ═══════ STAGE: LOADING ═══════ */}
          {stage === 'loading' && (
            <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-8 flex flex-col items-center justify-center text-center space-y-6 min-h-[350px]">
              <div className="relative flex items-center justify-center h-20 w-20">
                <div className="absolute inset-0 rounded-full bg-violet-600/10 dark:bg-violet-400/10 animate-ping" />
                <div className="h-16 w-16 rounded-full border-4 border-slate-100 dark:border-slate-800 border-t-violet-600 dark:border-t-violet-400 animate-spin" />
                <svg className="absolute h-6 w-6 text-violet-600 dark:text-violet-400 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
              
              <div className="space-y-2 max-w-md">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Analyzing your resume…</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Our AI is comparing your resume against the job description. This usually takes 10–20 seconds.
                </p>
              </div>
              
              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-violet-600/60 dark:bg-violet-400/60 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2 w-2 rounded-full bg-violet-600/60 dark:bg-violet-400/60 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2 w-2 rounded-full bg-violet-600/60 dark:bg-violet-400/60 animate-bounce" />
              </div>
            </div>
          )}

          {/* ═══════ STAGE: REPORT ═══════ */}
          {stage === 'report' && report && (
            <div className="w-full space-y-6">
              {/* Score section */}
              <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
                <div className="relative h-32 w-32 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                    <circle 
                      className="text-slate-100 dark:text-slate-800" 
                      strokeWidth="8"
                      stroke="currentColor" 
                      fill="transparent" 
                      r="52" 
                      cx="60" 
                      cy="60" 
                    />
                    <circle
                      strokeWidth="8"
                      strokeDasharray="326.73"
                      strokeDashoffset={326.73 - (report.report.score / 100) * 326.73}
                      strokeLinecap="round"
                      stroke={getScoreColor(report.report.score)}
                      fill="transparent"
                      r="52"
                      cx="60"
                      cy="60"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-slate-900 dark:text-white">{report.report.score}</span>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500 mt-0.5">ATS Score</span>
                  </div>
                </div>

                <div className="text-center md:text-left space-y-2">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">ATS Match Score</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg">
                    {report.report.score >= 70
                      ? 'Great match! Your resume aligns well with the key requirements of this role.'
                      : report.report.score >= 40
                      ? 'Decent match, but there are some critical gaps to address to improve your chances.'
                      : 'Low match — consider tailoring your experience and skills specifically for this role.'}
                  </p>
                </div>
              </div>

              {/* Summary Card */}
              <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6 space-y-4">
                <h3 className="flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-white">
                  <svg className="h-5 w-5 text-violet-500 dark:text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  Summary Feedback
                </h3>
                <p className="text-sm text-slate-650 dark:text-slate-300 leading-relaxed">{report.report.feedback}</p>
              </div>

              {/* Skills Found Card */}
              <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6 space-y-4">
                <h3 className="flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-white">
                  <svg className="h-5 w-5 text-emerald-500 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Skills Found
                </h3>
                {report.report.matchedSkills.length === 0 ? (
                  <p className="text-sm text-slate-400 dark:text-slate-500 italic">No matching skills detected.</p>
                ) : (
                  <div className="flex flex-wrap gap-2.5">
                    {report.report.matchedSkills.map((skill, i) => (
                      <span key={i} className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.02]">
                        <svg className="h-3 w-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Skills Gap Card */}
              <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6 space-y-4">
                <h3 className="flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-white">
                  <svg className="h-5 w-5 text-amber-500 dark:text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  Skills Gap — Missing from your resume
                </h3>
                {report.report.missingSkills.length === 0 ? (
                  <p className="text-sm text-slate-400 dark:text-slate-500 italic">No missing critical skills detected.</p>
                ) : (
                  <div className="flex flex-wrap gap-2.5">
                    {report.report.missingSkills.map((skill, i) => (
                      <span key={i} className="bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-450 border border-amber-100 dark:border-amber-900/30 px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.02]">
                        <svg className="h-3 w-3 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                        </svg>
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Interview Questions Card */}
              <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6 space-y-4">
                <h3 className="flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-white">
                  <svg className="h-5 w-5 text-violet-500 dark:text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  Likely Interview Questions
                </h3>
                {report.report.interviewQuestions.length === 0 ? (
                  <p className="text-sm text-slate-400 dark:text-slate-500 italic">No interview questions generated.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5">
                    {report.report.interviewQuestions.map((iq, i) => (
                      <div key={i} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-slate-50/30 dark:bg-slate-950/20 flex flex-col gap-2.5 hover:bg-slate-55/60 dark:hover:bg-slate-955/40 transition-all duration-200">
                        <div className="flex items-center">
                          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border ${getCategoryClass(iq.type)}`}>
                            {iq.type}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                          {iq.question}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions bar */}
              <div className="w-full flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button 
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-slate-350 dark:hover:text-white border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-all duration-200"
                  onClick={() => { setStage('input'); setJobDescription(''); setReport(null); }}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="1 4 1 10 7 10" />
                    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                  </svg>
                  Analyze Again
                </button>
                <button 
                  className="w-full sm:w-auto sm:ml-auto flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-xl shadow-sm hover:shadow-lg hover:shadow-violet-600/10 transition-all duration-200 active:scale-[0.98]"
                  onClick={() => navigate('/dashboard')}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  Back to Dashboard
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AnalyzePage;
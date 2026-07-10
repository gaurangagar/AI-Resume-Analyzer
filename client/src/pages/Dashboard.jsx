import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.API_BASE_URL || 'http://localhost:5000/api';

function DashboardPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [resumes, setResumes] = useState([]);
    const [reports, setReports] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const fileInputRef = useRef(null);

    // Fetch logged-in user on mount
    useEffect(() => {
        async function fetchUser() {
            try {
                const res = await fetch(`${API_BASE}/auth/user`, {
                    credentials: "include",
                });
                if (!res.ok) {
                    navigate('/auth', { replace: true });
                    return;
                }
                const data = await res.json();
                setUser(data);
            } catch {
                navigate('/auth', { replace: true });
            }
        }
        fetchUser();
    }, [navigate]);

    // Load resumes and reports from API once user is available
    useEffect(() => {
        if (!user) return;

        async function fetchData() {
            try {
                const [resumeRes, reportRes] = await Promise.all([
                    fetch(`${API_BASE}/resume/user`, { credentials: 'include' }),
                    fetch(`${API_BASE}/report/user`, { credentials: 'include' }),
                ]);

                if (resumeRes.ok) {
                    const resumeData = await resumeRes.json();
                    console.log(resumeData)
                    setResumes(resumeData);
                }

                if (reportRes.ok) {
                    const reportData = await reportRes.json();
                    setReports(reportData.reports);
                }
            } catch {
                /* silently fail — user still sees dashboard */
            }
        }
        fetchData();
    }, [user]);

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await fetch(`${API_BASE}/auth/logout`, {
                credentials: 'include',
            });
        } catch {
            /* ignore */
        }
        navigate('/auth', { replace: true });
    }

    // Handle profile initials or default letter
    function getInitials(name) {
        const displayName = name || user?.username || user?.name || '?';
        return displayName.charAt(0).toUpperCase();
    }

    // Score colors mapping to tailwind palette
    function getScoreColor(score) {
        if (score >= 70) return '#10b981'; // Tailwind emerald-500
        if (score >= 40) return '#f59e0b'; // Tailwind amber-500
        return '#ef4444'; // Tailwind red-500
    }

    function truncate(text, max = 80) {
        if (!text) return '';
        return text.length > max ? text.slice(0, max) + '…' : text;
    }

    function triggerFileInput() {
        setUploadError('');
        fileInputRef.current?.click();
    }

    async function handleFileUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        e.target.value = '';

        if (file.type !== 'application/pdf') {
            setUploadError('Only PDF files are allowed.');
            return;
        }

        setUploading(true);
        setUploadError('');

        try {
            const formData = new FormData();
            formData.append('resume', file);

            const res = await fetch(`${API_BASE}/resume/upload`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                setUploadError(data.message || 'Upload failed.');
                return;
            }

            // Prepend the new resume and navigate to analyze
            setResumes((prev) => [data.resume, ...prev]);
            navigate(`/analyze/${data.resume._id}`);
        } catch {
            setUploadError('Network error — could not upload resume.');
        } finally {
            setUploading(false);
        }
    }

    if (!user) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center w-full min-h-screen px-4 bg-slate-50/30 dark:bg-slate-900/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
                <div className="flex flex-col items-center gap-3 relative z-10">
                    <svg className="animate-spin h-8 w-8 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading dashboard...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 w-full bg-slate-50/30 dark:bg-slate-900/10 min-h-screen px-4 md:px-8 py-6 flex flex-col items-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

            <div className="w-full max-w-4xl space-y-6 text-left relative z-10">
                {/* ─── Top Bar ─── */}
                <header className="w-full flex items-center justify-between py-4 border-b border-slate-200/80 dark:border-slate-800/80 mb-2">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center border border-violet-600/20 dark:border-violet-400/20">
                            <svg className="h-4.5 w-4.5 text-violet-600 dark:text-violet-400" xmlns="http://www.w3.org/2050/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                            </svg>
                        </div>
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">ResumeAI</h2>
                    </div>

                    <button
                        id="btn-profile"
                        className="h-9 w-9 rounded-full bg-violet-600 dark:bg-violet-500 hover:bg-violet-700 dark:hover:bg-violet-600 text-white font-semibold text-sm flex items-center justify-center border-2 border-white dark:border-slate-800 shadow-sm hover:scale-105 transition-all duration-200 cursor-pointer"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open profile"
                    >
                        {getInitials(user.username)}
                    </button>
                </header>

                {/* ─── Profile Sidebar ─── */}
                {sidebarOpen && (
                    <>
                        <div
                            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 transition-opacity duration-300"
                            onClick={() => setSidebarOpen(false)}
                        />
                        <aside className="fixed top-0 right-0 h-full w-full max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 flex flex-col transition-all duration-300" role="complementary" aria-label="Profile sidebar">
                            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Profile</h3>
                                <button
                                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                    onClick={() => setSidebarOpen(false)}
                                    aria-label="Close sidebar"
                                >
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="p-6 flex flex-col items-center border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20">
                                <div className="h-20 w-20 rounded-full bg-violet-600 dark:bg-violet-500 text-white font-bold text-2xl flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-md mb-3">
                                    {getInitials(user.username)}
                                </div>
                                <div className="text-center">
                                    <h4 className="text-base font-semibold text-slate-900 dark:text-white">{user.username}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 break-all">{user.email}</p>
                                </div>
                            </div>

                            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/50">
                                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">Username</span>
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.username}</span>
                                </div>

                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/50">
                                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">Email</span>
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 break-all max-w-[200px] text-right">{user.email}</span>
                                </div>

                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/50">
                                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">Resumes Uploaded</span>
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{resumes.length}</span>
                                </div>

                                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/50">
                                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">Reports Generated</span>
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{reports.length}</span>
                                </div>
                            </div>

                            <div className="p-6 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20">
                                <button
                                    id="btn-logout"
                                    className="w-full py-2.5 px-4 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/35 border border-red-200 dark:border-red-900/35 text-red-650 dark:text-red-400 font-medium rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                >
                                    {loggingOut ? 'Logging out…' : 'Log Out'}
                                </button>
                            </div>
                        </aside>
                    </>
                )}

                {/* ─── Main Content ─── */}
                <main className="w-full space-y-6">
                    {/* Hidden file input */}
                    <input
                        type="file"
                        accept="application/pdf"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                    />

                    <div className="space-y-1.5">
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white my-0">Welcome, {user.username} 👋</h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">Upload your resume to get AI-powered insights and analysis.</p>
                    </div>

                    {uploadError && (
                        <div className="p-4 rounded-xl text-sm flex items-start gap-3 border bg-red-50 dark:bg-red-950/20 text-red-750 dark:text-red-400 border-red-100 dark:border-red-900/30">
                            <svg className="h-5 w-5 shrink-0 text-red-500 dark:text-red-400 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                            </svg>
                            <span className="font-medium leading-5">{uploadError}</span>
                        </div>
                    )}

                    {/* ── Your Resumes ── */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between pt-4 border-b border-slate-200/50 dark:border-slate-800/50 pb-3">
                            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white m-0">Your Resumes</h2>
                            <button
                                id="btn-upload-resume"
                                className="py-2.5 px-4 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-violet-600/15 active:scale-[0.98] cursor-pointer"
                                onClick={triggerFileInput}
                                disabled={uploading}
                            >
                                {uploading ? (
                                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                ) : (
                                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                )}
                                {uploading ? 'Uploading…' : 'Upload Resume'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                            {resumes.length === 0 ? (
                                <div className="col-span-full py-12 px-6 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                                    <div className="h-16 w-16 rounded-2xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400">
                                        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5-3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                        </svg>
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No resumes yet</h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                                            Upload your first resume to get started with AI-powered analysis and feedback.
                                        </p>
                                    </div>
                                    <button
                                        id="btn-upload-resume-empty"
                                        className="py-2.5 px-5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-violet-600/15 active:scale-[0.98] cursor-pointer"
                                        onClick={triggerFileInput}
                                        disabled={uploading}
                                    >
                                        {uploading ? (
                                            <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                        ) : (
                                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <line x1="12" y1="5" x2="12" y2="19" />
                                                <line x1="5" y1="12" x2="19" y2="12" />
                                            </svg>
                                        )}
                                        {uploading ? 'Uploading…' : 'Upload Resume to Analyze'}
                                    </button>
                                </div>
                            ) : (
                                resumes.map((r) => (
                                    <div
                                        key={r._id}
                                        className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-4 hover:border-violet-500 dark:hover:border-violet-500/80 hover:shadow-md transition-all duration-200 cursor-pointer relative overflow-hidden"
                                        onClick={() => navigate(`/analyze/${r._id}`)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => e.key === 'Enter' && navigate(`/analyze/${r._id}`)}
                                    >
                                        <div className="h-10 w-10 shrink-0 rounded-xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-105 transition-transform duration-200">
                                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5-3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                            </svg>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-violet-600 dark:group-hover:text-violet-450 transition-colors">{r.fileName}</h4>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 group-hover:translate-x-0.5 transition-transform shrink-0 flex items-center gap-1 mt-0.5">
                                            Analyze
                                            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* ── Recent Reports ── */}
                    {reports.length > 0 && (
                        <div className="space-y-4 pt-4">
                            <div className="flex items-center justify-between pt-6 border-b border-slate-200/50 dark:border-slate-800/50 pb-3">
                                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white m-0">Recent Reports</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {reports.map((rpt) => (
                                    <div
                                        key={rpt._id}
                                        className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-center gap-4 hover:border-violet-500 dark:hover:border-violet-500/80 hover:shadow-md transition-all duration-200 cursor-pointer"
                                        onClick={() => navigate(`/analyze/${rpt.resumeId?._id || rpt.resumeId}`)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => e.key === 'Enter' && navigate(`/analyze/${rpt.resumeId?._id || rpt.resumeId}`)}
                                    >
                                        <div 
                                            className="h-12 w-12 shrink-0 rounded-xl flex flex-col items-center justify-center font-bold text-base transition-all duration-200 group-hover:scale-105"
                                            style={{ 
                                                backgroundColor: getScoreColor(rpt.report.score) + '15', 
                                                color: getScoreColor(rpt.report.score),
                                                border: `1px solid ${getScoreColor(rpt.report.score)}30`
                                            }}
                                        >
                                            {rpt.report.score}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{rpt.resumeId?.originalName || 'Resume'}</h4>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">{truncate(rpt.jobDescription)}</p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                                {new Date(rpt.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default DashboardPage;
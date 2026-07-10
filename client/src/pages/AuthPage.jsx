import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.API_BASE_URL || 'http://localhost:5000/api';

function AuthPage() {
    const [mode, setMode] = useState('login');
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const navigate = useNavigate();

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (message.text) setMessage({ text: '', type: '' });
    }

    function switchMode(newMode) {
        setMode(newMode);
        setFormData({ name: '', email: '', password: '' });
        setMessage({ text: '', type: '' });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: '', type: '' });

        const endpoint = mode === 'login' ? '/login' : '/register';
        const body = mode === 'login'
            ? { email: formData.email, password: formData.password }
            : { name: formData.name, email: formData.email, password: formData.password };

        try {
            const res = await fetch(`${API_BASE}/auth${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (!res.ok) {
                setMessage({ text: data.message || 'Something went wrong', type: 'error' });
            } else {
                setMessage({
                    text: mode === 'login' ? 'Welcome back! Redirecting...' : 'Account created! You can now login.',
                    type: 'success',
                });

                if (mode === 'login') {
                    setTimeout(() => navigate('/dashboard'), 1000);
                } else if (mode === 'register') {
                    setTimeout(() => switchMode('login'), 1500);
                }
            }
        } catch (err) {
            setMessage({ text: 'Network error. Is the backend running?', type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex-1 flex flex-col justify-center items-center w-full min-h-[calc(100svh-4rem)] px-4 py-12 bg-slate-50/30 dark:bg-slate-900/10">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-8 space-y-6 text-left">
                {/* Header */}
                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="h-11 w-11 rounded-xl bg-violet-600/10 dark:bg-violet-400/10 flex items-center justify-center border border-violet-600/20 dark:border-violet-400/20 transition-all hover:scale-105 duration-300">
                        <svg className="h-6 w-6 text-violet-600 dark:text-violet-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                            {mode === 'login' ? 'Welcome back' : 'Create account'}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
                            {mode === 'login' ? 'Sign in to continue to your dashboard' : 'Get started with your free account'}
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="relative flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                    <div 
                        className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-white dark:bg-slate-700 rounded-lg shadow-sm transition-transform duration-300 ease-out ${
                            mode === 'register' ? 'translate-x-full' : 'translate-x-0'
                        }`}
                    />
                    <button
                        id="tab-login"
                        type="button"
                        onClick={() => switchMode('login')}
                        className={`relative z-10 w-1/2 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                            mode === 'login' 
                                ? 'text-slate-900 dark:text-white' 
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                    >
                        Sign In
                    </button>
                    <button
                        id="tab-register"
                        type="button"
                        onClick={() => switchMode('register')}
                        className={`relative z-10 w-1/2 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                            mode === 'register' 
                                ? 'text-slate-900 dark:text-white' 
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                    >
                        Sign Up
                    </button>
                </div>

                {/* Message */}
                {message.text && (
                    <div className={`p-4 rounded-xl text-sm flex items-start gap-3 border ${
                        message.type === 'error'
                            ? 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-100 dark:border-red-900/30'
                            : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30'
                    }`}>
                        {message.type === 'error' ? (
                            <svg className="h-5 w-5 shrink-0 text-red-500 dark:text-red-400 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                            </svg>
                        ) : (
                            <svg className="h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                            </svg>
                        )}
                        <span className="font-medium leading-5">{message.text}</span>
                    </div>
                )}

                {/* Form */}
                <form className="space-y-4" onSubmit={handleSubmit}>
                    {/* name — only for register */}
                    {mode === 'register' && (
                        <div>
                            <label htmlFor="input-name" className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
                                Name
                            </label>
                            <input
                                id="input-name"
                                type="text"
                                name="name"
                                placeholder="Choose a name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                autoComplete="name"
                                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 transition-all duration-200"
                            />
                        </div>
                    )}

                    {/* Email */}
                    <div>
                        <label htmlFor="input-email" className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
                            Email address
                        </label>
                        <input
                            id="input-email"
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            autoComplete="email"
                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 transition-all duration-200"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="input-password" className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="input-password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                className="w-full pl-4 pr-11 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 transition-all duration-200"
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? (
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                                    </svg>
                                ) : (
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        id="btn-auth-submit"
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 py-2.5 px-4 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-violet-600/10 active:scale-[0.98]"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                            </>
                        ) : (
                            <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                        )}
                    </button>
                </form>

                {/* Footer */}
                <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                    {mode === 'login' ? (
                        <span>
                            Don't have an account?{' '}
                            <button 
                                type="button" 
                                onClick={() => switchMode('register')}
                                className="text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 font-medium hover:underline transition-colors"
                            >
                                Sign up
                            </button>
                        </span>
                    ) : (
                        <span>
                            Already have an account?{' '}
                            <button 
                                type="button" 
                                onClick={() => switchMode('login')}
                                className="text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 font-medium hover:underline transition-colors"
                            >
                                Sign in
                            </button>
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AuthPage;

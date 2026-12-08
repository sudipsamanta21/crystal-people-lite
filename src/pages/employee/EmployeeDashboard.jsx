
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {Activity, ArrowUpRight,CalendarDays,CheckCircle2,ChevronRight,Clock3,FileText,History,
    LayoutDashboard,
    LogOut,
    MessageSquare,
    ShieldCheck,
    Sparkles,
    Star,
    Target,
    TrendingUp,
    Users,
    Zap,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getReviews } from "../../services/reviewService.js";

const EmployeeDashboard = () => {
    const { user, logout } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadReviews = async () => {
            if (!user?.email) {
                setError("Employee email not found.");
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                setError("");
                const data = await getReviews(user.email);
                setReviews(data || []);
            } catch (err) {
                setError(err.message || "Unable to load reviews.");
            } finally {
                setLoading(false);
            }
        };
        loadReviews();
    }, [user?.email]);

    const latest = reviews[0];

    const average = latest
        ? (
            (Number(latest.quality) +
                Number(latest.attendance) +
                Number(latest.teamwork)) /
            3
        ).toFixed(1)
        : "0.0";

    const scores = [
        {
            label: "Output Quality",
            value: latest?.quality,
            icon: Target,
            description: "Work accuracy and delivery",
            color: "text-blue-600",
            bg: "bg-blue-50",
            bar: "bg-blue-500",
        },
        {
            label: "Attendance",
            value: latest?.attendance,
            icon: Clock3,
            description: "Punctuality and consistency",
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            bar: "bg-emerald-500",
        },
        {
            label: "Teamwork",
            value: latest?.teamwork,
            icon: Users,
            description: "Collaboration and communication",
            color: "text-violet-600",
            bg: "bg-violet-50",
            bar: "bg-violet-500",
        },
    ];

    const formattedMonth = (date) => {
        if (!date) return "Not available";
        return new Date(date).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
        });
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-800">
            <div className="flex min-h-screen">
                {/* Sidebar */}
                <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 lg:flex lg:flex-col">
                    <div className="mb-12 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                            <Activity size={23} />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                                Crystal People
                            </h1>
                            <p className="text-xs text-slate-400">
                                Employee Portal
                            </p>
                        </div>
                    </div>
                    <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Workspace
                    </p>
                    <nav className="space-y-2">
                        <Link
                            to="/employee"
                            className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-700"
                        >
                            <LayoutDashboard size={19} />
                            Dashboard
                        </Link>
                        <Link
                            to="/employee/history"
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600"
                        >
                            <History size={19} />
                            Review History
                        </Link>
                    </nav>
                    <div className="mt-auto">
                        <div className="mb-5 rounded-2xl bg-indigo-50 p-4">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600">
                                <ShieldCheck size={21} />
                            </div>
                            <h3 className="font-bold text-slate-800">
                                Your Growth Matters
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Track your monthly performance and keep improving.
                            </p>
                        </div>
                        <button
                            onClick={logout}
                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium text-red-500 transition hover:bg-red-50"
                        >
                            <LogOut size={19} />
                            Logout
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="min-w-0 flex-1">
                    {/* Header */}
                    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-md md:px-8">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Employee Dashboard
                            </h2>
                            <p className="hidden text-xs text-slate-400 sm:block">
                                Your personal performance workspace
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-bold text-slate-800">
                                    {user?.name}
                                </p>
                                <p className="text-xs text-slate-400">
                                    Employee
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                                {user?.name?.charAt(0)?.toUpperCase() || "E"}
                            </div>
                            <button
                                onClick={logout}
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-500 lg:hidden"
                                title="Logout"
                            >
                                <LogOut size={19} />
                            </button>
                        </div>
                    </header>
                    <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">

                        {/* Welcome Section */}
                        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-xl shadow-indigo-100 md:p-9">
                            <div className="relative z-10 max-w-xl">
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
                                    <Sparkles size={14} />
                                    Performance Overview
                                </div>
                                <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                                    Welcome back, {user?.name?.split(" ")[0]}!
                                </h1>
                                <p className="mt-3 max-w-md text-sm leading-6 text-indigo-100 md:text-base">
                                    Track your performance, review your progress, and discover opportunities to grow.
                                </p>
                                <Link
                                    to="/employee/history"
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                                >
                                    Explore Review History
                                    <ArrowUpRight size={17} />
                                </Link>
                            </div>
                            <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
                            <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
                            <Sparkles className="absolute bottom-8 right-12 hidden text-white/30 md:block" size={100} />
                        </section>
                        {/* Loading */}
                        {loading ? (
                            <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
                                <div className="text-center">
                                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                                    <p className="mt-4 text-sm font-medium text-slate-500">
                                        Loading your performance...
                                    </p>
                                </div>
                            </div>

                        ) : error ? (
                            <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
                                {error}
                            </div>
                        ) : (
                            <>
                                {/* Stats */}
                                <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                                    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                Overall Score
                                            </p>
                                            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                                                <Star size={20} />
                                            </div>
                                        </div>
                                        <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                            {latest ? `${average}/5` : "—"}
                                        </h3>
                                        <p className="mt-2 text-xs text-slate-400">
                                            Latest monthly performance
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                Total Reviews
                                            </p>
                                            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                                                <FileText size={20} />
                                            </div>
                                        </div>
                                        <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                            {reviews.length}
                                        </h3>
                                        <p className="mt-2 text-xs text-slate-400">
                                            Monthly reviews received
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                Latest Review
                                            </p>
                                            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                                                <CalendarDays size={20} />
                                            </div>
                                        </div>
                                        <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                                            {latest ? formattedMonth(latest.review_month) : "—"}
                                        </h3>
                                        <p className="mt-2 text-xs text-slate-400">
                                            Most recent review period
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                AI Insights
                                            </p>
                                            <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                                                <Zap size={20} />
                                            </div>
                                        </div>

                                        <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                            {reviews.filter((review) => review.ai_insight).length}
                                        </h3>

                                        <p className="mt-2 text-xs text-slate-400">
                                            Available AI reports
                                        </p>
                                    </div>

                                </section>

                                {/* Performance Scores */}
                                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-7">

                                    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h2 className="text-lg font-bold text-slate-900">
                                                Performance Breakdown
                                            </h2>
                                            <p className="mt-1 text-sm text-slate-400">
                                                Your latest evaluation across key areas
                                            </p>
                                        </div>

                                        <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
                      Scale: 1–5
                    </span>
                                    </div>

                                    {latest ? (

                                        <div className="grid gap-7 md:grid-cols-3">

                                            {scores.map((item) => {
                                                const Icon = item.icon;
                                                const value = Number(item.value || 0);

                                                return (
                                                    <div key={item.label}>

                                                        <div className="mb-4 flex items-center gap-3">
                                                            <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                                                                <Icon size={21} />
                                                            </div>

                                                            <div>
                                                                <h3 className="text-sm font-bold text-slate-800">
                                                                    {item.label}
                                                                </h3>
                                                                <p className="text-xs text-slate-400">
                                                                    {item.description}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-end justify-between">
                              <span className="text-3xl font-extrabold text-slate-900">
                                {value}
                                  <span className="text-sm font-medium text-slate-400">
                                  /5
                                </span>
                              </span>
                              <span className="text-sm font-semibold text-slate-500">
                                {value * 20}%
                              </span>
                                                        </div>

                                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                                                            <div
                                                                className={`h-full rounded-full transition-all ${item.bar}`}
                                                                style={{
                                                                    width: `${(value / 5) * 100}%`,
                                                                }}
                                                            />
                                                        </div>

                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="rounded-xl bg-slate-50 py-12 text-center">
                                            <Target className="mx-auto text-slate-300" size={40} />
                                            <h3 className="mt-3 font-bold text-slate-700">
                                                No performance data yet
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-400">
                                                Your scores will appear after your first monthly review.
                                            </p>
                                        </div>
                                    )}
                                </section>
                                {/* Feedback and AI */}
                                <section className="grid gap-6 xl:grid-cols-2">

                                    {/* Manager Feedback */}
                                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                                <MessageSquare size={21} />
                                            </div>

                                            <div>
                                                <h2 className="font-bold text-slate-900">
                                                    Manager Feedback
                                                </h2>
                                                <p className="text-xs text-slate-400">
                                                    Your latest manager comments
                                                </p>
                                            </div>
                                        </div>

                                        {latest ? (

                                            <>
                                                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                                    {latest.comment || "No feedback added."}
                                                </p>

                                                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                                                    <CalendarDays size={15} />
                                                    {formattedMonth(latest.review_month)}
                                                </div>
                                            </>
                                        ) : (
                                            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-400">
                                                Manager feedback will appear here after your first review.
                                            </p>
                                        )}
                                    </div>

                                    {/* AI Insights */}
                                    <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-6 shadow-sm">
                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="rounded-xl bg-white p-3 text-violet-600 shadow-sm">
                                                <Sparkles size={21} />
                                            </div>

                                            <div>
                                                <h2 className="font-bold text-slate-900">
                                                    AI Performance Insights
                                                </h2>
                                                <p className="text-xs text-slate-500">
                                                    AI-powered performance feedback
                                                </p>
                                            </div>
                                        </div>

                                        {latest?.ai_insight ? (

                                            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                                                {latest.ai_insight}
                                            </p>

                                        ) : (

                                            <div className="rounded-xl border border-white bg-white/70 p-5">
                                                <Sparkles className="mb-3 text-violet-400" size={26} />
                                                <p className="text-sm leading-6 text-slate-500">
                                                    AI insights will appear here when your manager generates an AI performance report.
                                                </p>
                                            </div>

                                        )}

                                    </div>

                                </section>

                                {/* Latest Review */}
                                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

                                    <div className="mb-5 flex items-center justify-between gap-3">
                                        <div>
                                            <h2 className="font-bold text-slate-900">
                                                Latest Review
                                            </h2>
                                            <p className="mt-1 text-sm text-slate-400">
                                                Your most recent performance evaluation
                                            </p>
                                        </div>

                                        <Link
                                            to="/employee/history"
                                            className="hidden items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800 sm:flex"
                                        >
                                            View All
                                            <ChevronRight size={17} />
                                        </Link>
                                    </div>

                                    {latest ? (

                                        <div className="flex flex-col justify-between gap-5 rounded-xl bg-slate-50 p-5 sm:flex-row sm:items-center">

                                            <div className="flex items-center gap-4">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                                    <FileText size={23} />
                                                </div>

                                                <div>
                                                    <h3 className="font-bold text-slate-800">
                                                        Monthly Performance Review
                                                    </h3>
                                                    <p className="mt-1 text-sm text-slate-400">
                                                        {formattedMonth(latest.review_month)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div>
                                                    <p className="text-xs text-slate-400">
                                                        Overall Score
                                                    </p>
                                                    <p className="text-xl font-extrabold text-indigo-600">
                                                        {average}/5
                                                    </p>
                                                </div>

                                                <Link
                                                    to="/employee/history"
                                                    className="rounded-xl bg-indigo-600 p-3 text-white transition hover:bg-indigo-700"
                                                    title="View review history"
                                                >
                                                    <ArrowUpRight size={19} />
                                                </Link>
                                            </div>

                                        </div>

                                    ) : (

                                        <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">
                                            No monthly review has been submitted yet.
                                        </p>

                                    )}

                                </section>

                                {/* Bottom Link */}
                                <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row">

                                    <div className="flex items-center gap-3">
                                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                                            <TrendingUp size={22} />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-slate-800">
                                                Keep Growing
                                            </h3>
                                            <p className="text-xs text-slate-400">
                                                Review your previous performance reports.
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        to="/employee/history"
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 sm:w-auto"
                                    >
                                        <History size={18} />
                                        View Full History
                                        <ChevronRight size={17} />
                                    </Link>

                                </div>

                            </>

                        )}

                        <footer className="pb-3 text-center text-xs text-slate-400">
                            © {new Date().getFullYear()} Crystal People. Employee Performance Portal.
                        </footer>

                    </div>
                </main>
            </div>
        </div>
    );
};

export default EmployeeDashboard;

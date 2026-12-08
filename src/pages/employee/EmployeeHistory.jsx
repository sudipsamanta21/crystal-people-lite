
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Activity,
    ArrowLeft,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileText,
    LayoutDashboard,
    LogOut,
    MessageSquare,
    Sparkles,
    Star,
    Target,
    TrendingUp,
    Users,
    Zap,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getReviews } from "../../services/reviewService.js";

const EmployeeHistory = () => {
    const { user, logout } = useAuth();

    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadHistory = async () => {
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
                setError(err.message || "Unable to load review history.");
            } finally {
                setLoading(false);
            }
        };

        loadHistory();
    }, [user?.email]);

    const formatMonth = (date) => {
        if (!date) return "Unknown month";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
        });
    };

    const getAverage = (review) => {
        return (
            (
                (Number(review.quality) +
                    Number(review.attendance) +
                    Number(review.teamwork)) /
                3
            ).toFixed(1)
        );
    };

    const overallAverage =
        reviews.length > 0
            ? (
                reviews.reduce(
                    (sum, review) => sum + Number(getAverage(review)),
                    0
                ) / reviews.length
            ).toFixed(1)
            : "0.0";

    const scoreItems = [
        {
            label: "Output Quality",
            key: "quality",
            icon: Target,
            color: "bg-blue-500",
            text: "text-blue-600",
            bg: "bg-blue-50",
        },
        {
            label: "Attendance",
            key: "attendance",
            icon: Clock3,
            color: "bg-emerald-500",
            text: "text-emerald-600",
            bg: "bg-emerald-50",
        },
        {
            label: "Teamwork",
            key: "teamwork",
            icon: Users,
            color: "bg-violet-500",
            text: "text-violet-600",
            bg: "bg-violet-50",
        },
    ];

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
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600"
                        >
                            <LayoutDashboard size={19} />
                            Dashboard
                        </Link>

                        <Link
                            to="/employee/history"
                            className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-700"
                        >
                            <FileText size={19} />
                            Review History
                        </Link>

                    </nav>

                    <div className="mt-auto">

                        <div className="mb-5 rounded-2xl bg-indigo-50 p-4">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600">
                                <TrendingUp size={21} />
                            </div>

                            <h3 className="font-bold text-slate-800">
                                Keep Improving
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Every review is another opportunity to grow.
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
                                Performance History
                            </h2>

                            <p className="hidden text-xs text-slate-400 sm:block">
                                Track your monthly performance journey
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

                        {/* Back Button */}
                        <Link
                            to="/employee"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
                        >
                            <ArrowLeft size={18} />
                            Back to Dashboard
                        </Link>

                        {/* Hero */}
                        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-xl shadow-indigo-100 md:p-9">

                            <div className="relative z-10 max-w-xl">

                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
                                    <Sparkles size={14} />
                                    Your Growth Journey
                                </div>

                                <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                                    Performance History
                                </h1>

                                <p className="mt-3 max-w-md text-sm leading-6 text-indigo-100 md:text-base">
                                    Review your previous evaluations, track your scores, and understand your professional growth.
                                </p>

                            </div>

                            <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

                            <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

                            <Sparkles
                                className="absolute bottom-8 right-12 hidden text-white/30 md:block"
                                size={100}
                            />

                        </section>

                        {/* Loading */}
                        {loading ? (

                            <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
                                <div className="text-center">
                                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                                    <p className="mt-4 text-sm font-medium text-slate-500">
                                        Loading your review history...
                                    </p>
                                </div>
                            </div>

                        ) : error ? (

                            <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
                                {error}
                            </div>

                        ) : (

                            <>

                                {/* Summary Cards */}
                                <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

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
                                            Monthly evaluations received
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                Average Performance
                                            </p>

                                            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                                                <Star size={20} />
                                            </div>
                                        </div>

                                        <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                            {reviews.length > 0 ? `${overallAverage}/5` : "—"}
                                        </h3>

                                        <p className="mt-2 text-xs text-slate-400">
                                            Average across all reviews
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">
                                                AI Reports
                                            </p>

                                            <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                                                <Zap size={20} />
                                            </div>
                                        </div>

                                        <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                            {reviews.filter((review) => review.ai_insight).length}
                                        </h3>

                                        <p className="mt-2 text-xs text-slate-400">
                                            AI insights generated
                                        </p>
                                    </div>

                                </section>

                                {/* History Timeline */}
                                <section>

                                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h2 className="text-xl font-extrabold text-slate-900">
                                                Monthly Review Timeline
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-400">
                                                Your performance records from latest to oldest
                                            </p>
                                        </div>

                                        <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-600">
                      {reviews.length} Records
                    </span>
                                    </div>

                                    {reviews.length === 0 ? (

                                        <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">

                                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                                                <FileText size={30} />
                                            </div>

                                            <h3 className="mt-5 text-lg font-bold text-slate-800">
                                                No reviews available yet
                                            </h3>

                                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                                                Your monthly performance reviews will appear here after your manager submits them.
                                            </p>

                                            <Link
                                                to="/employee"
                                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                            >
                                                <LayoutDashboard size={17} />
                                                Back to Dashboard
                                            </Link>

                                        </div>

                                    ) : (

                                        <div className="relative space-y-6">

                                            {reviews.map((review, index) => {

                                                const average = getAverage(review);

                                                return (

                                                    <article
                                                        key={review.id}
                                                        className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg md:p-7"
                                                    >

                                                        {/* Review Header */}
                                                        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">

                                                            <div className="flex items-center gap-4">

                                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                                                    <CalendarDays size={23} />
                                                                </div>

                                                                <div>
                                                                    <h3 className="text-lg font-bold text-slate-900">
                                                                        {formatMonth(review.review_month)}
                                                                    </h3>

                                                                    <p className="mt-1 text-xs text-slate-400">
                                                                        Monthly Performance Evaluation
                                                                    </p>
                                                                </div>

                                                            </div>

                                                            <div className="flex items-center justify-between gap-3 rounded-xl bg-indigo-50 px-4 py-3 sm:justify-start">

                                                                <div>
                                                                    <p className="text-xs font-medium text-indigo-500">
                                                                        Overall Score
                                                                    </p>

                                                                    <p className="text-2xl font-extrabold text-indigo-700">
                                                                        {average}
                                                                        <span className="text-sm font-medium text-indigo-400">
                                      /5
                                    </span>
                                                                    </p>
                                                                </div>

                                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-amber-500">
                                                                    <Star size={20} fill="currentColor" />
                                                                </div>

                                                            </div>

                                                        </div>

                                                        {/* Score Breakdown */}
                                                        <div className="mt-6">

                                                            <h4 className="mb-5 text-sm font-bold text-slate-800">
                                                                Performance Breakdown
                                                            </h4>

                                                            <div className="grid gap-6 md:grid-cols-3">

                                                                {scoreItems.map((item) => {

                                                                    const Icon = item.icon;
                                                                    const value = Number(review[item.key] || 0);

                                                                    return (

                                                                        <div key={item.key}>

                                                                            <div className="mb-3 flex items-center gap-3">

                                                                                <div className={`rounded-lg p-2 ${item.bg} ${item.text}`}>
                                                                                    <Icon size={18} />
                                                                                </div>

                                                                                <span className="text-sm font-semibold text-slate-600">
                                          {item.label}
                                        </span>

                                                                            </div>

                                                                            <div className="flex items-center justify-between">

                                        <span className="text-2xl font-extrabold text-slate-900">
                                          {value}
                                            <span className="text-sm font-medium text-slate-400">
                                            /5
                                          </span>
                                        </span>

                                         <span className="text-xs font-semibold text-slate-400">
                                          {value * 20}%
                                        </span>

                                                                            </div>

                                                                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">

                                                                                <div
                                                                                    className={`h-full rounded-full ${item.color}`}
                                                                                    style={{
                                                                                        width: `${(value / 5) * 100}%`,
                                                                                    }}
                                                                                />

                                                                            </div>

                                                                        </div>

                                                                    );

                                                                })}

                                                            </div>

                                                        </div>

                                                        {/* Manager Feedback */}
                                                        <div className="mt-7 rounded-xl border border-slate-100 bg-slate-50 p-5">

                                                            <div className="mb-3 flex items-center gap-2">

                                                                <MessageSquare
                                                                    size={18}
                                                                    className="text-blue-600"
                                                                />

                                                                <h4 className="text-sm font-bold text-slate-800">
                                                                    Manager Feedback
                                                                </h4>

                                                            </div>

                                                            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                                                {review.comment || "No feedback provided."}
                                                            </p>

                                                        </div>

                                                        {/* AI Insights */}
                                                        <div className="mt-5 rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-5">

                                                            <div className="mb-3 flex items-center gap-2">

                                                                <Sparkles
                                                                    size={19}
                                                                    className="text-violet-600"
                                                                />

                                                                <h4 className="text-sm font-bold text-violet-800">
                                                                    AI Performance Insights
                                                                </h4>

                                                            </div>

                                                            {review.ai_insight ? (

                                                                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                                                                    {review.ai_insight}
                                                                </p>

                                                            ) : (

                                                                <p className="text-sm leading-6 text-slate-500">
                                                                    AI insights are not available for this review yet.
                                                                </p>

                                                            )}

                                                        </div>

                                                        {/* Footer */}
                                                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                              <span className="flex items-center gap-2 text-xs text-slate-400">
                                <CheckCircle2 size={15} className="text-emerald-500" />
                                Review #{reviews.length - index}
                              </span>

                                <span className="flex items-center gap-1 text-xs font-medium text-slate-400">
                                <Clock3 size={14} />
                                {review.created_at
                                 ? new Date(review.created_at).toLocaleDateString("en-IN")
                                   : "Date unavailable"}
                              </span>

                                                        </div>

                                                    </article>

                                                );

                                            })}

                                        </div>

                                    )}

                                </section>

                                {/* Bottom Section */}
                                <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row">

                                    <div className="flex items-center gap-3">

                                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                                            <TrendingUp size={22} />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-slate-800">
                                                Keep Moving Forward
                                            </h3>

                                            <p className="text-xs text-slate-400">
                                                Consistent improvement leads to better performance.
                                            </p>
                                        </div>

                                    </div>

                                    <Link
                                        to="/employee"
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 sm:w-auto"
                                    >
                                        <LayoutDashboard size={17} />
                                        Dashboard
                                        <ArrowUpRight size={17} />
                                    </Link>

                                </section>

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

export default EmployeeHistory;

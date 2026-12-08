
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    ClipboardCheck,
    TrendingUp,
    Star,
    Plus,
    Search,
    ArrowUpRight,
    CalendarDays,
    Activity,
    RefreshCw,
    Eye,
    LogOut,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { getAllReviews } from "../../services/reviewService";

const ManagerDashboard = () => {
    const navigate = useNavigate();

    const [employees, setEmployees] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    const handleLogout = () => {
    localStorage.removeItem("crystal_user");
    navigate("/login", { replace: true });
    window.location.reload();
};
    // Current month
    const currentMonth = new Date().toISOString().slice(0, 7);

    // Fetch employees and reviews from Supabase
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [employeeResult, reviewData] = await Promise.all([
                supabase
                    .from("employees")
                    .select("id, name, email, role")
                    .order("name", { ascending: true }),

                getAllReviews(),
            ]);

            if (employeeResult.error) {
                throw employeeResult.error;
            }

            setEmployees(employeeResult.data || []);
            setReviews(reviewData || []);

        } catch (err) {
            console.error("Dashboard loading error:", err);
            setError(err.message || "Unable to load dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Reviews for current month
    const monthlyReviews = useMemo(() => {
        return reviews.filter(
            (review) =>
                review.review_month?.slice(0, 7) === currentMonth
        );
    }, [reviews, currentMonth]);

    // Calculate statistics
    const stats = useMemo(() => {
        const totalEmployees = employees.length;
        const completedReviews = monthlyReviews.length;

        const pendingReviews = Math.max(
            totalEmployees - completedReviews,
            0
        );

        const totalScore = reviews.reduce((sum, review) => {
            return (
                sum +
                Number(review.quality || 0) +
                Number(review.attendance || 0) +
                Number(review.teamwork || 0)
            );
        }, 0);

        const totalRatings = reviews.length * 3;

        const averageScore = totalRatings
            ? (totalScore / totalRatings).toFixed(1)
            : "0.0";

        const topPerformers = employees.filter((employee) => {
            const employeeReviews = reviews.filter(
                (review) => review.employee_email === employee.email
            );

            if (!employeeReviews.length) return false;

            const latestReview = [...employeeReviews].sort(
                (a, b) =>
                    new Date(b.review_month) -
                    new Date(a.review_month)
            )[0];

            const score =
                (
                    Number(latestReview.quality) +
                    Number(latestReview.attendance) +
                    Number(latestReview.teamwork)
                ) / 3;

            return score >= 4.5;
        }).length;

        return {
            totalEmployees,
            completedReviews,
            pendingReviews,
            averageScore,
            topPerformers,
        };
    }, [employees, reviews, monthlyReviews]);

    // Employee performance using latest review
    const employeePerformance = useMemo(() => {
        return employees.map((employee) => {
            const employeeReviews = reviews
                .filter(
                    (review) =>
                        review.employee_email === employee.email
                )
                .sort(
                    (a, b) =>
                        new Date(b.review_month) -
                        new Date(a.review_month)
                );

            const latestReview = employeeReviews[0];

            const score = latestReview
                ? (
                    (
                        Number(latestReview.quality) +
                        Number(latestReview.attendance) +
                        Number(latestReview.teamwork)
                    ) / 3
                ).toFixed(1)
                : null;

            let status = "Not Reviewed";

            if (score !== null) {
                if (Number(score) >= 4.5) {
                    status = "Excellent";
                } else if (Number(score) >= 3.5) {
                    status = "Good";
                } else if (Number(score) >= 2.5) {
                    status = "Average";
                } else {
                    status = "Needs Improvement";
                }
            }

            return {
                ...employee,
                score,
                status,
                latestReview,
            };
        });
    }, [employees, reviews]);

    // Search employees
    const filteredEmployees = employeePerformance.filter((employee) => {
        const query = search.toLowerCase();

        return (
            employee.name?.toLowerCase().includes(query) ||
            employee.email?.toLowerCase().includes(query) ||
            employee.role?.toLowerCase().includes(query)
        );
    });

    // Review completion percentage
    const completionPercentage = stats.totalEmployees
        ? Math.round(
            (stats.completedReviews / stats.totalEmployees) * 100
        )
        : 0;

    // Employee initials
    const getInitials = (name = "") => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase();
    };

    // Status styles
    const getStatusStyle = (status) => {
        switch (status) {
            case "Excellent":
                return "bg-emerald-50 text-emerald-700";

            case "Good":
                return "bg-blue-50 text-blue-700";

            case "Average":
                return "bg-amber-50 text-amber-700";

            case "Needs Improvement":
                return "bg-red-50 text-red-700";

            default:
                return "bg-slate-100 text-slate-600";
        }
    };

    // Dashboard statistics cards
    const statCards = [
        {
            title: "Total Employees",
            value: stats.totalEmployees,
            description: "Registered employees",
            icon: Users,
            style: "bg-blue-50 text-blue-600",
        },
        {
            title: "Reviews Completed",
            value: stats.completedReviews,
            description: "This month",
            icon: ClipboardCheck,
            style: "bg-purple-50 text-purple-600",
        },
        {
            title: "Average Performance",
            value: `${stats.averageScore}/5`,
            description: "Across all reviews",
            icon: TrendingUp,
            style: "bg-emerald-50 text-emerald-600",
        },
        {
            title: "Top Performers",
            value: stats.topPerformers,
            description: "Latest score 4.5 or above",
            icon: Star,
            style: "bg-amber-50 text-amber-600",
        },
    ];

    // Format month
    const formatMonth = (month) => {
        return new Date(`${month}-01`).toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
        });
    };

    // Open particular employee review history
    const handleViewReviews = (employee) => {
        navigate(
            `/manager/employees/${encodeURIComponent(employee.email)}/reviews`
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-7xl space-y-8">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            {new Date().toLocaleDateString(undefined, {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            })}
                        </p>

                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Manager Dashboard
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Monitor employee performance and manage monthly reviews.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            onClick={fetchDashboardData}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                        <button
                            onClick={() => navigate("/manager/review")}
                            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
                        >
                            <Plus size={18} />
                            Create New Review
                        </button>

                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
                            <RefreshCw size={20} className="animate-spin" />
                            Loading dashboard...
                        </div>
                    </div>
                ) : (
                    <>

                        {/* Statistics */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                            {statCards.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.title}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className={`rounded-xl p-3 ${stat.style}`}>
                                                <Icon size={21} />
                                            </div>
                                        </div>

                                        <p className="mt-5 text-sm font-medium text-slate-500">
                                            {stat.title}
                                        </p>

                                        <h2 className="mt-1 text-3xl font-bold text-slate-900">
                                            {stat.value}
                                        </h2>

                                        <p className="mt-2 text-xs text-slate-500">
                                            {stat.description}
                                        </p>
                                    </div>
                                );
                            })}

                        </div>

                        {/* Main content */}
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                            {/* Employee Performance Table */}
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">

                                {/* Table Header */}
                                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">

                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">
                                            Employee Performance
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Latest review performance of your team.
                                        </p>
                                    </div>

                                    {/* Search */}
                                    <div className="relative">
                                        <Search
                                            size={17}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder="Search employees..."
                                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400 sm:w-56"
                                        />
                                    </div>

                                </div>

                                {/* Employee Table */}
                                <div className="overflow-x-auto">

                                    <table className="w-full min-w-[700px] text-left">

                                        <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">

                                            <tr>
                                                <th className="px-5 py-4 font-semibold">
                                                    Employee
                                                </th>

                                                <th className="px-5 py-4 font-semibold">
                                                    Role
                                                </th>

                                                <th className="px-5 py-4 font-semibold">
                                                    Score
                                                </th>

                                                <th className="px-5 py-4 font-semibold">
                                                    Status
                                                </th>

                                                <th className="px-5 py-4 text-right font-semibold">
                                                    Action
                                                </th>
                                            </tr>

                                        </thead>

                                        <tbody className="divide-y divide-slate-100">

                                            {filteredEmployees.map((employee) => (

                                                <tr
                                                    key={employee.id}
                                                    className="transition hover:bg-slate-50"
                                                >

                                                    {/* Employee */}
                                                    <td className="px-5 py-4">

                                                        <div className="flex items-center gap-3">

                                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                                                                {getInitials(employee.name)}
                                                            </div>

                                                            <div>
                                                                <p className="text-sm font-semibold text-slate-800">
                                                                    {employee.name}
                                                                </p>

                                                                <p className="text-xs text-slate-500">
                                                                    {employee.email}
                                                                </p>
                                                            </div>

                                                        </div>

                                                    </td>

                                                    {/* Role */}
                                                    <td className="px-5 py-4 text-sm text-slate-600">
                                                        {employee.role || "—"}
                                                    </td>

                                                    {/* Score */}
                                                    <td className="px-5 py-4">

                                                        {employee.score !== null ? (

                                                            <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">

                                                                <Star
                                                                    size={15}
                                                                    className="fill-amber-400 text-amber-400"
                                                                />

                                                                {employee.score}

                                                            </div>

                                                        ) : (

                                                            <span className="text-xs text-slate-400">
                                                                Not rated
                                                            </span>

                                                        )}

                                                    </td>

                                                    {/* Status */}
                                                    <td className="px-5 py-4">

                                                        <span
                                                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(employee.status)}`}
                                                        >
                                                            {employee.status}
                                                        </span>

                                                    </td>

                                                    {/* Action - View Reviews */}
                                                    <td className="px-5 py-4 text-right">

                                                        <button
                                                            onClick={() => handleViewReviews(employee)}
                                                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                                                            title="View employee reviews"
                                                        >
                                                            <Eye size={16} />
                                                            View Reviews
                                                        </button>

                                                    </td>

                                                </tr>

                                            ))}

                                            {/* Empty State */}
                                            {filteredEmployees.length === 0 && (

                                                <tr>
                                                    <td
                                                        colSpan="5"
                                                        className="px-5 py-12 text-center text-sm text-slate-500"
                                                    >
                                                        {employees.length === 0
                                                            ? "No employees found. Add employees in Supabase."
                                                            : "No matching employees found."}
                                                    </td>
                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                                {/* Table Footer */}
                                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">

                                    <p className="text-xs text-slate-500">
                                        Showing {filteredEmployees.length} employees
                                    </p>

                                    <button
                                        onClick={() => navigate("/manager/review")}
                                        className="flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-slate-950"
                                    >
                                        Create review
                                        <ArrowUpRight size={16} />
                                    </button>

                                </div>

                            </div>

                            {/* Right Panel */}
                            <div className="space-y-6">

                                {/* Monthly Progress */}
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                                    <div className="flex items-center justify-between">

                                        <div>
                                            <h2 className="font-bold text-slate-900">
                                                Review Progress
                                            </h2>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {formatMonth(currentMonth)}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                            <CalendarDays size={20} />
                                        </div>

                                    </div>

                                    <div className="mt-6 flex items-end justify-between">

                                        <h3 className="text-4xl font-bold text-slate-900">
                                            {completionPercentage}%
                                        </h3>

                                        <p className="pb-1 text-sm text-slate-500">
                                            {stats.completedReviews} of {stats.totalEmployees}
                                        </p>

                                    </div>

                                    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">

                                        <div
                                            className="h-full rounded-full bg-blue-600 transition-all"
                                            style={{
                                                width: `${completionPercentage}%`,
                                            }}
                                        />

                                    </div>

                                    <div className="mt-5 flex justify-between text-xs">

                                        <span className="text-emerald-600">
                                            {stats.completedReviews} completed
                                        </span>

                                        <span className="text-amber-600">
                                            {stats.pendingReviews} pending
                                        </span>

                                    </div>

                                </div>

                                {/* Performance Overview */}
                                <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                        <Activity size={22} />
                                    </div>

                                    <h2 className="mt-5 text-lg font-bold">
                                        Performance Overview
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-slate-300">

                                        {reviews.length
                                            ? `Your team has ${reviews.length} recorded performance reviews. The current overall average is ${stats.averageScore} out of 5.`
                                            : "No performance reviews have been recorded yet. Start by creating a monthly employee review."}

                                    </p>

                                    <button
                                        onClick={() => navigate("/manager/review")}
                                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-200"
                                    >
                                        <ClipboardCheck size={17} />
                                        Review Employees
                                    </button>

                                </div>

                            </div>

                        </div>

                    </>
                )}

                {/* Footer */}
                <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">

                    <p>
                        Crystal People Lite · Employee Performance Management
                    </p>

                    <p>
                        Internal Management Dashboard
                    </p>

                </div>
                {/* Bottom Logout Section */}
                    <div className="flex justify-end border-t border-slate-200 pt-6">

                    <button
                        onClick={handleLogout}
                            className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-50 hover:shadow-md"
                    >
                        <LogOut size={18} />
                          Logout
                    </button>

                </div>

            </div>

        </div>
    );
};

export default ManagerDashboard;

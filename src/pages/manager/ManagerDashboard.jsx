import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Activity,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    ChevronRight,
    ClipboardCheck,
    Clock3,
    Eye,
    LayoutDashboard,
    LogOut,
    Plus,
    Pencil,
    UserPlus,
    X,
    RefreshCw,
    Search,
    ShieldCheck,
    Sparkles,
    Star,
    TrendingUp,
    Users,
    Target,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import { getAllReviews } from "../../services/reviewService";

const INITIAL_VISIBLE = 5;
const LOAD_MORE_COUNT = 5;

const ManagerDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [employees, setEmployees] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [search, setSearch] = useState("");
    const [visibleEmployees, setVisibleEmployees] = useState(INITIAL_VISIBLE);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Employee modal states
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [savingEmployee, setSavingEmployee] = useState(false);
    const [formError, setFormError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [employeeForm, setEmployeeForm] = useState({
        name: "",
        email: "",
        role: "Employee",
    });

    const currentMonth = new Date().toISOString().slice(0, 7);

    // Fetch employees and reviews
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            if (!supabase) {
                throw new Error("Supabase is not configured.");
            }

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

    // Logout
    const handleLogout = async () => {
        try {
            await logout();
            navigate("/login", { replace: true });
        } catch (err) {
            console.error("Logout error:", err);
        }
    };

    // Scroll to employee list
    const handleEmployeeList = () => {
        document.getElementById("employee-list")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    // Scroll to dashboard top
    const handleDashboard = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // Open Add Employee modal
    const handleAddEmployee = () => {
        setEditingEmployee(null);
        setEmployeeForm({
            name: "",
            email: "",
            role: "Employee",
        });
        setFormError("");
        setSuccessMessage("");
        setShowEmployeeModal(true);
    };

    // Open Update Employee modal
    const handleEditEmployee = (employee) => {
        setEditingEmployee(employee);
        setEmployeeForm({
            name: employee.name || "",
            email: employee.email || "",
            role: employee.role || "Employee",
        });

        setFormError("");
        setSuccessMessage("");
        setShowEmployeeModal(true);
    };

    // Close employee modal
    const handleCloseEmployeeModal = () => {
        if (savingEmployee) return;
        setShowEmployeeModal(false);
        setEditingEmployee(null);
        setFormError("");
    };

    // Save employee
    const handleEmployeeSubmit = async (event) => {
        event.preventDefault();

        if (!supabase) {
            setFormError("Supabase is not configured.");
            return;
        }
        const name = employeeForm.name.trim();
        const email = employeeForm.email.trim().toLowerCase();
        const role = employeeForm.role;
        if (!name || !email) {
            setFormError("Please enter employee name and email.");
            return;
        }
        setSavingEmployee(true);
        setFormError("");
        try {
            // Check duplicate email
            const { data: existingEmployees, error: checkError } =
                await supabase
                    .from("employees")
                    .select("id, email");

            if (checkError) {
                throw checkError;
            }
            const duplicate = (existingEmployees || []).find(
                (employee) =>
                    employee.email?.trim().toLowerCase() === email &&
                    employee.id !== editingEmployee?.id
            );
            if (duplicate) {
                throw new Error(
                    "An employee with this email already exists."
                );
            }
            const employeeData = {
                name,
                email,
                role,
            };
            let result;
            if (editingEmployee) {
                // Update employee
                result = await supabase
                    .from("employees")
                    .update(employeeData)
                    .eq("id", editingEmployee.id);
            } else {
                // Add employee
                result = await supabase
                    .from("employees")
                    .insert([employeeData]);
            }
            if (result.error) {
                throw result.error;
            }
            setShowEmployeeModal(false);
            setEditingEmployee(null);
            setEmployeeForm({
                name: "",
                email: "",
                role: "Employee",
            });
            setSuccessMessage(
                editingEmployee
                    ? "Employee updated successfully."
                    : "New employee added successfully."
            );
            await fetchDashboardData();
        } catch (err) {
            console.error("Employee save error:", err);
            setFormError(
                err.message || "Unable to save employee."
            );
        } finally {
            setSavingEmployee(false);
        }
    };
    // Exclude managers from employee list
    const employeeList = useMemo(() => {
        return employees.filter(
            (employee) => employee.role?.toLowerCase() !== "manager"
        );
    }, [employees]);

    // Current month reviews
    const monthlyReviews = useMemo(() => {
        return reviews.filter(
            (review) => review.review_month?.slice(0, 7) === currentMonth
        );
    }, [reviews, currentMonth]);

    // Calculate employee performance
    const employeePerformance = useMemo(() => {
        return employeeList.map((employee) => {
            const employeeReviews = reviews
                .filter(
                    (review) =>
                        review.employee_email?.trim().toLowerCase() ===
                        employee.email?.trim().toLowerCase()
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
    }, [employeeList, reviews]);

    // Dashboard statistics
    const stats = useMemo(() => {
        const totalEmployees = employeeList.length;

        const employeeEmails = new Set(
            employeeList.map((employee) =>
                employee.email?.trim().toLowerCase()
            )
        );

        const completedReviews = new Set(
            monthlyReviews
                .filter((review) =>
                    employeeEmails.has(
                        review.employee_email?.trim().toLowerCase()
                    )
                )
                .map((review) =>
                    review.employee_email?.trim().toLowerCase()
                )
        ).size;

        const pendingReviews = Math.max(
            totalEmployees - completedReviews,
            0
        );

        const employeeReviews = reviews.filter((review) =>
            employeeEmails.has(
                review.employee_email?.trim().toLowerCase()
            )
        );

        const totalScore = employeeReviews.reduce(
            (sum, review) =>
                sum +
                Number(review.quality || 0) +
                Number(review.attendance || 0) +
                Number(review.teamwork || 0),
            0
        );

        const totalRatings = employeeReviews.length * 3;
        const averageScore = totalRatings
            ? (totalScore / totalRatings).toFixed(1)
            : "0.0";

        const topPerformers = employeePerformance.filter(
            (employee) =>
                employee.score !== null &&
                Number(employee.score) >= 4.5
        ).length;

        return {
            totalEmployees,
            completedReviews,
            pendingReviews,
            averageScore,
            topPerformers,
        };
    }, [employeeList, monthlyReviews, reviews, employeePerformance]);

    // Search employees
    const filteredEmployees = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        return employeePerformance.filter((employee) =>
            employee.name?.toLowerCase().includes(searchText) ||
            employee.email?.toLowerCase().includes(searchText)
        );
    }, [employeePerformance, search]);

    // Visible employees
    const displayedEmployees = filteredEmployees.slice(
        0,
        visibleEmployees
    );

    const handleShowMore = () => {
        setVisibleEmployees((previous) => previous + LOAD_MORE_COUNT);
    };

    const handleShowLess = () => {
        setVisibleEmployees(INITIAL_VISIBLE);

        document.getElementById("employee-list")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    // Review completion percentage
    const completionPercentage = stats.totalEmployees
        ? Math.min(
            100,
            Math.round(
                (stats.completedReviews / stats.totalEmployees) * 100
            )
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

    // View employee reviews
    const handleViewReviews = (employee) => {
        navigate(
            `/manager/employees/${encodeURIComponent(employee.email)}/reviews`
        );
    };

    // Statistics cards
    const statCards = [
        {
            title: "Total Employees",
            value: stats.totalEmployees,
            description: "Registered employees",
            icon: Users,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
        },
        {
            title: "Reviews Completed",
            value: stats.completedReviews,
            description: "This month",
            icon: ClipboardCheck,
            color: "text-blue-600",
            bg: "bg-blue-50",
        },
        {
            title: "Average Performance",
            value: `${stats.averageScore}/5`,
            description: "Across all reviews",
            icon: TrendingUp,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
        },
        {
            title: "Top Performers",
            value: stats.topPerformers,
            description: "Score 4.5 or above",
            icon: Star,
            color: "text-amber-600",
            bg: "bg-amber-50",
        },
    ];

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-800">
            <div className="flex min-h-screen">
                {/* Sidebar */}
                <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 lg:flex lg:flex-col">
                    {/* Logo */}
                    <div className="mb-12 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                            <Activity size={23} />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                                Crystal People
                            </h1>
                            <p className="text-xs text-slate-400">
                                Manager Portal
                            </p>
                        </div>
                    </div>
                    <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Workspace
                    </p>
                    {/* Navigation */}
                    <nav className="space-y-2">
                        <button
                            onClick={handleDashboard}
                            className="flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-left font-semibold text-indigo-700"
                        >
                            <LayoutDashboard size={19} />
                            Dashboard
                        </button>
                        <button
                            onClick={handleEmployeeList}
                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600"
                        >
                            <Users size={19} />
                            Employee List
                        </button>
                        <Link
                            to="/manager/review"
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600"
                        >
                            <Plus size={19} />
                            Create Review
                        </Link>
                    </nav>

                    {/* Sidebar Bottom */}
                    <div className="mt-auto">

                        <div className="mb-5 rounded-2xl bg-indigo-50 p-4">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600">
                                <ShieldCheck size={21} />
                            </div>

                            <h3 className="font-bold text-slate-800">
                                Team Growth Matters
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Monitor team performance and support employee growth.
                            </p>
                        </div>

                        <button
                            onClick={handleLogout}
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
                                Manager Dashboard
                            </h2>

                            <p className="hidden text-xs text-slate-400 sm:block">
                                Employee performance management workspace
                            </p>
                        </div>

                        <div className="flex items-center gap-3">

                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-bold text-slate-800">
                                    {user?.name || "Manager"}
                                </p>

                                <p className="text-xs text-slate-400">
                                    Manager
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                                {user?.name?.charAt(0)?.toUpperCase() || "M"}
                            </div>

                            <button
                                onClick={handleLogout}
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-500 lg:hidden"
                                title="Logout"
                            >
                                <LogOut size={19} />
                            </button>

                        </div>
                    </header>

                    <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">

                        {/* Welcome Banner */}
                        <section
                            id="dashboard-top"
                            className="relative scroll-mt-24 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-xl shadow-indigo-100 md:p-9"
                        >
                            <div className="relative z-10 max-w-xl">

                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
                                    <Sparkles size={14} />
                                    Management Overview
                                </div>

                                <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                                    Welcome, {user?.name || "Manager"}!
                                </h1>

                                <p className="mt-3 max-w-md text-sm leading-6 text-indigo-100 md:text-base">
                                    Monitor employee performance, manage monthly reviews, and help your team achieve better results.
                                </p>

                                <button
                                    onClick={() => navigate("/manager/review")}
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                                >
                                    Create New Review
                                    <ArrowUpRight size={17} />
                                </button>

                            </div>

                            <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

                            <div className="pointer-events-none absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

                            <Sparkles
                                className="absolute bottom-8 right-12 hidden text-white/30 md:block"
                                size={100}
                            />
                        </section>

                        {/* Team Overview */}
                        <div className="flex items-center justify-between gap-3">

                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Team Overview
                                </h2>

                                <p className="text-xs text-slate-400">
                                    Your employee performance summary
                                </p>
                            </div>

                            <button
                                onClick={fetchDashboardData}
                                disabled={loading}
                                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={16}
                                    className={loading ? "animate-spin" : ""}
                                />
                                Refresh
                            </button>
                        </div>

                        {error && (
                            <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
                                {error}
                            </div>
                        )}
                        {successMessage && (
                            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
                                {successMessage}
                                <button
                                    onClick={() => setSuccessMessage("")}
                                    className="ml-3 font-bold underline"
                                >
                                    Dismiss
                                </button>
                            </div>
                        )}
                        {/* Loading */}
                        {loading ? (
                            <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
                                <div className="text-center">
                                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                                    <p className="mt-4 text-sm font-medium text-slate-500">
                                        Loading manager dashboard...
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <>

                                {/* Statistics */}
                                <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                                    {statCards.map((stat) => {
                                        const Icon = stat.icon;

                                        return (
                                            <div
                                                key={stat.title}
                                                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm font-medium text-slate-500">
                                                        {stat.title}
                                                    </p>

                                                    <div className={`rounded-xl p-2.5 ${stat.bg} ${stat.color}`}>
                                                        <Icon size={20} />
                                                    </div>
                                                </div>

                                                <h3 className="mt-5 text-3xl font-extrabold text-slate-900">
                                                    {stat.value}
                                                </h3>
                                                <p className="mt-2 text-xs text-slate-400">
                                                    {stat.description}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </section>

                                {/* Review Progress */}
                                <section className="grid gap-6 xl:grid-cols-3">

                                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">

                                        <div className="mb-6 flex items-center justify-between">
                                            <div>
                                                <h2 className="font-bold text-slate-900">
                                                    Monthly Review Progress
                                                </h2>
                                                <p className="mt-1 text-sm text-slate-400">
                                                    {new Date().toLocaleDateString("en-US", {
                                                        month: "long",
                                                        year: "numeric",
                                                    })}
                                                </p>
                                            </div>
                                            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                                <CalendarDays size={22} />
                                            </div>
                                        </div>
                                        <div className="flex items-end justify-between">
                                            <h3 className="text-4xl font-extrabold text-slate-900">
                                                {completionPercentage}%
                                            </h3>
                                            <p className="text-sm text-slate-500">
                                                {stats.completedReviews} of {stats.totalEmployees} employees
                                            </p>
                                        </div>
                                        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-500"
                                                style={{
                                                    width: `${completionPercentage}%`,
                                                }}
                                            />
                                        </div>
                                        <div className="mt-5 grid grid-cols-2 gap-4">
                                            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4">
                                                <CheckCircle2 className="text-emerald-600" size={22} />

                                                <div>
                                                    <p className="text-xl font-bold text-emerald-700">
                                                        {stats.completedReviews}
                                                    </p>

                                                    <p className="text-xs text-emerald-600">
                                                        Completed
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 rounded-xl bg-amber-50 p-4">
                                                <Clock3 className="text-amber-600" size={22} />

                                                <div>
                                                    <p className="text-xl font-bold text-amber-700">
                                                        {stats.pendingReviews}
                                                    </p>

                                                    <p className="text-xs text-amber-600">
                                                        Pending
                                                    </p>
                                                </div>
                                            </div>

                                        </div>
                                    </div>

                                    {/* Performance Overview */}
                                    <div className="rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-700 p-6 text-white shadow-lg">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                                            <Activity size={24} />
                                        </div>

                                        <h2 className="mt-5 text-lg font-bold">
                                            Performance Overview
                                        </h2>

                                        <p className="mt-2 text-sm leading-6 text-indigo-100">
                                            Your team has {employeePerformance.filter((employee) => employee.latestReview).length} employees with recorded reviews. The overall average performance score is {stats.averageScore}/5.
                                        </p>

                                        <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-5">
                                            <div>
                                                <p className="text-xs text-indigo-200">
                                                    Top Performers
                                                </p>

                                                <p className="mt-1 text-2xl font-extrabold">
                                                    {stats.topPerformers}
                                                </p>
                                            </div>

                                            <div className="rounded-xl bg-white/15 p-3">
                                                <Star size={23} />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Employee Performance Table */}
                                <section
                                    id="employee-list"
                                    className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
                                >

                                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6">

                                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                                            <div>
                                                <h2 className="text-lg font-bold text-slate-900">
                                                    Employee Performance
                                                </h2>

                                                <p className="mt-1 text-sm text-slate-400">
                                                    Latest review performance of your team
                                                </p>
                                            </div>

                                            <button
                                                onClick={handleAddEmployee}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                                            >
                                                <UserPlus size={17} />
                                                Add New Employee
                                            </button>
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
                                                onChange={(e) => {
                                                    setSearch(e.target.value);
                                                    setVisibleEmployees(INITIAL_VISIBLE);
                                                }}
                                                placeholder="Search employees..."
                                                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 sm:w-64"
                                            />
                                        </div>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[900px] text-left">
                                            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                                <tr>
                                                    <th className="px-6 py-4 font-semibold">
                                                        Employee
                                                    </th>
                                                    <th className="px-6 py-4 font-semibold">
                                                        Role
                                                    </th>
                                                    <th className="px-6 py-4 font-semibold">
                                                        Score
                                                    </th>
                                                    <th className="px-6 py-4 font-semibold">
                                                        Status
                                                    </th>
                                                    <th className="px-6 py-4 text-right font-semibold">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {displayedEmployees.map((employee) => (
                                                    <tr
                                                        key={employee.id}
                                                        className="transition hover:bg-slate-50"
                                                    >

                                                        {/* Employee */}
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">

                                                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
                                                                    {getInitials(employee.name)}
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-bold text-slate-800">
                                                                        {employee.name}
                                                                    </p>
                                                                    <p className="text-xs text-slate-400">
                                                                        {employee.email}
                                                                    </p>
                                                                </div>

                                                            </div>
                                                        </td>

                                                        {/* Role */}
                                                        <td className="px-6 py-4 text-sm text-slate-600">
                                                            {employee.role || "Employee"}
                                                        </td>

                                                        {/* Score */}
                                                        <td className="px-6 py-4">
                                                            {employee.score !== null ? (
                                                                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                                                                    <Star
                                                                        size={16}
                                                                        className="fill-amber-400 text-amber-400"
                                                                    />
                                                                    {employee.score}/5
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-slate-400">
                                                                    Not rated
                                                                </span>
                                                            )}
                                                        </td>

                                                        {/* Status */}
                                                        <td className="px-6 py-4">
                                                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(employee.status)}`}>
                                                                {employee.status}
                                                            </span>
                                                        </td>

                                                        {/* Actions */}
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center justify-end gap-2">

                                                                <button
                                                                    onClick={() => handleEditEmployee(employee)}
                                                                    className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
                                                                >
                                                                    <Pencil size={16} />
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    onClick={() => handleViewReviews(employee)}
                                                                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                                                                >
                                                                    <Eye size={16} />
                                                                    View Reviews
                                                                </button>

                                                            </div>
                                                        </td>

                                                    </tr>
                                                ))}

                                                {/* Empty State */}
                                                {filteredEmployees.length === 0 && (
                                                    <tr>
                                                        <td
                                                            colSpan="5"
                                                            className="px-6 py-12 text-center"
                                                        >
                                                            <Users
                                                                className="mx-auto text-slate-300"
                                                                size={38}
                                                            />

                                                            <h3 className="mt-3 font-bold text-slate-700">
                                                                No employees found
                                                            </h3>

                                                            <p className="mt-1 text-sm text-slate-400">
                                                                {employeeList.length === 0
                                                                    ? "Add employees to get started."
                                                                    : "Try searching with a different name or email."}
                                                            </p>
                                                        </td>
                                                    </tr>
                                                )}

                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Table Footer */}
                                    <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
                                        <p className="text-xs text-slate-400">
                                            Showing {displayedEmployees.length} of {filteredEmployees.length} employees
                                        </p>
                                        <div className="flex flex-wrap items-center gap-4">
                                            {visibleEmployees < filteredEmployees.length && (
                                                <button
                                                    onClick={handleShowMore}
                                                    className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
                                                >
                                                    Show More
                                                </button>
                                            )}
                                            {visibleEmployees > INITIAL_VISIBLE && (
                                                <button
                                                    onClick={handleShowLess}
                                                    className="text-sm font-semibold text-slate-500 transition hover:text-slate-800"
                                                >
                                                    Show Less
                                                </button>
                                            )}
                                            <button
                                                onClick={() => navigate("/manager/review")}
                                                className="flex items-center gap-1 text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
                                            >
                                                Create Review
                                                <ArrowUpRight size={16} />
                                            </button>

                                        </div>
                                    </div>

                                </section>

                                {/* Quick Action */}
                                <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row">

                                    <div className="flex items-center gap-3">
                                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                                            <Target size={22} />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-slate-800">
                                                Support Team Growth
                                            </h3>

                                            <p className="text-xs text-slate-400">
                                                Create monthly reviews and provide employee feedback.
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => navigate("/manager/review")}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 sm:w-auto"
                                    >
                                        <Plus size={18} />
                                        Create New Review
                                        <ChevronRight size={17} />
                                    </button>

                                </section>

                            </>
                        )}

                        {/* Footer */}
                        <footer className="pb-3 text-center text-xs text-slate-400">
                            © {new Date().getFullYear()} Crystal People. Manager Performance Portal.
                        </footer>

                    </div>
                </main>
            </div>

            {/* Add / Update Employee Modal */}
            {showEmployeeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

                        {/* Modal Header */}
                        <div className="mb-5 flex items-center justify-between">

                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingEmployee
                                        ? "Update Employee"
                                        : "Add New Employee"}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Enter employee details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleCloseEmployeeModal}
                                disabled={savingEmployee}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {/* Employee Form */}
                        <form
                            onSubmit={handleEmployeeSubmit}
                            className="space-y-4"
                        >

                            {/* Name */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={employeeForm.name}
                                    onChange={(event) =>
                                        setEmployeeForm({
                                            ...employeeForm,
                                            name: event.target.value,
                                        })
                                    }
                                    placeholder="Enter employee name"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    required
                                    value={employeeForm.email}
                                    onChange={(event) =>
                                        setEmployeeForm({
                                            ...employeeForm,
                                            email: event.target.value,
                                        })
                                    }
                                    placeholder="employee@example.com"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            {/* Role */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Role
                                </label>

                                <select
                                    value={employeeForm.role}
                                    onChange={(event) =>
                                        setEmployeeForm({
                                            ...employeeForm,
                                            role: event.target.value,
                                        })
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                >
                                    <option value="Employee">
                                        Employee
                                    </option>

                                    <option value="Manager">
                                        Manager
                                    </option>
                                </select>
                            </div>

                            {/* Error */}
                            {formError && (
                                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                                    {formError}
                                </div>
                            )}

                            {/* Buttons */}
                            <div className="flex justify-end gap-3 pt-3">

                                <button
                                    type="button"
                                    onClick={handleCloseEmployeeModal}
                                    disabled={savingEmployee}
                                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={savingEmployee}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {savingEmployee ? (
                                        <>
                                            <RefreshCw
                                                size={16}
                                                className="animate-spin"
                                            />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            {editingEmployee
                                                ? "Update Employee"
                                                : "Add Employee"}
                                        </>
                                    )}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default ManagerDashboard;
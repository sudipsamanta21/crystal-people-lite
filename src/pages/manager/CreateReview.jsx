
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    Star,
    UserRound,
    CalendarDays,
    MessageSquare,
    Sparkles,
    Save,
    CheckCircle2,
    Award,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

import {
    saveReview,
    saveAIInsight,
} from "../../services/reviewService";

// Score Selector Component
const ScoreSelector = ({
                           title,
                           description,
                           value,
                           onChange,
                       }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

            <div>
                <h3 className="font-semibold text-slate-800">
                    {title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    {description}
                </p>
            </div>

            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((number) => (
                    <button
                        key={number}
                        type="button"
                        onClick={() => onChange(number)}
                        aria-label={`Rate ${number} out of 5`}
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                            value >= number
                                ? "bg-amber-100 text-amber-500"
                                : "bg-slate-100 text-slate-300 hover:bg-slate-200"
                        }`}
                    >
                        <Star
                            size={19}
                            className={
                                value >= number ? "fill-current" : ""
                            }
                        />
                    </button>
                ))}
            </div>
        </div>

        <div className="mt-4 flex justify-between border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-400">
                Rating: 1 to 5
            </span>

            <span className="text-sm font-bold text-slate-800">
                {value}/5
            </span>
        </div>
    </div>
);

// Main Create Review Component
const CreateReview = () => {
    const navigate = useNavigate();

    const [employees, setEmployees] = useState([]);
    const [employeesLoading, setEmployeesLoading] = useState(true);

    const [form, setForm] = useState({
        employee_name: "",
        employee_email: "",
        review_month: new Date().toISOString().slice(0, 7),
        quality: 0,
        attendance: 0,
        teamwork: 0,
        comment: "",
    });

    const [loading, setLoading] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [aiInsight, setAiInsight] = useState("");

    // Load employees from Supabase
    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                setEmployeesLoading(true);
                setError("");

                const { data, error } = await supabase
                    .from("employees")
                    .select("id, name, email, role")
                    .order("name", { ascending: true });

                if (error) throw error;

                setEmployees(data || []);

            } catch (err) {
                console.error("Employee loading error:", err);
                setError(err.message || "Unable to load employees.");

            } finally {
                setEmployeesLoading(false);
            }
        };

        fetchEmployees();
    }, []);

    // Update form fields
    const updateField = (field, value) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    // Select employee from database
    const handleEmployeeChange = (email) => {
        const employee = employees.find(
            (item) => item.email === email
        );

        setForm((prev) => ({
            ...prev,
            employee_name: employee?.name || "",
            employee_email: employee?.email || "",
        }));
    };

    // Calculate average score
    const averageScore =
        (form.quality + form.attendance + form.teamwork) / 3;

    // Generate AI Insight using Supabase Edge Function
   
const generateAIInsight = async (review) => {
  const { data, error } = await supabase.functions.invoke(
    "performance-insights",
    {
      body: {
        employee_name: review.employee_name,
        quality: review.quality,
        attendance: review.attendance,
        teamwork: review.teamwork,
        comment: review.comment,
      },
    }
  );

  console.log("AI RESPONSE DATA:", data);
  console.log("AI RESPONSE ERROR:", error);

  if (error) {
    // Supabase FunctionsHttpError-এর response body দেখার চেষ্টা
    if (error.context) {
      try {
        const errorBody = await error.context.json();
        console.error("EDGE FUNCTION ERROR BODY:", errorBody);
        throw new Error(
          errorBody.error || errorBody.message || "AI function failed"
        );
      } catch (bodyError) {
        if (bodyError.message !== "AI function failed") {
          console.error("Could not parse error response:", bodyError);
        }
        throw error;
      }
    }

    throw error;
  }

  if (!data?.success || !data?.insight) {
    throw new Error(data?.error || "AI insight was not generated");
  }

  return data.insight;
};

    // Submit Review
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setAiInsight("");

        // Validate form
        if (
            !form.employee_email ||
            !form.review_month ||
            !form.quality ||
            !form.attendance ||
            !form.teamwork ||
            !form.comment.trim()
        ) {
            setError("Please complete all fields and ratings.");
            return;
        }

        setLoading(true);

        try {
            // Save review in Supabase
            const savedReview = await saveReview({
                ...form,
                review_month: `${form.review_month}-01`,
            });

            setSuccess("Review saved successfully!");

            // Generate AI insight
            setAiLoading(true);

            try {
                // IMPORTANT: Pass savedReview as argument
                const insight = await generateAIInsight(savedReview);

                setAiInsight(insight);

                // Save AI insight in database
                if (savedReview?.id) {
                    await saveAIInsight(savedReview.id, insight);
                }

                setSuccess(
                    "Review saved and AI insight generated successfully!"
                );

            } catch (aiError) {
                console.error("AI insight error:", aiError);

                setError(
                    "Review saved successfully, but AI insight generation failed: " +
                    aiError.message
                );

            } finally {
                setAiLoading(false);
            }

        } catch (err) {
            console.error("Review save error:", err);

            setError(
                err.message || "Unable to save review."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-5xl space-y-6">

                {/* Header */}
                <div>
                    <button
                        onClick={() => navigate("/manager")}
                        className="mb-5 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
                    >
                        <ArrowLeft size={17} />
                        Back to Dashboard
                    </button>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
                                <Award size={17} />
                                PERFORMANCE MANAGEMENT
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                                Create Performance Review
                            </h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Evaluate employee performance and provide feedback.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
                            <CalendarDays
                                size={18}
                                className="text-blue-600"
                            />

                            <span className="text-sm font-semibold text-slate-700">
                                Monthly Review
                            </span>
                        </div>

                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        <CheckCircle2 size={18} />
                        {success}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >

                    {/* Employee Information */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                        <div className="border-b border-slate-100 px-6 py-5">

                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                    <UserRound size={21} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Employee Information
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Select an employee from the database.
                                    </p>
                                </div>
                            </div>

                        </div>

                        <div className="grid gap-5 p-6 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Select Employee *
                                </label>

                                <select
                                    value={form.employee_email}
                                    onChange={(e) =>
                                        handleEmployeeChange(e.target.value)
                                    }
                                    disabled={employeesLoading}
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                                >
                                    <option value="">
                                        {employeesLoading
                                            ? "Loading employees..."
                                            : employees.length === 0
                                                ? "No employees found"
                                                : "Choose an employee"}
                                    </option>

                                    {employees.map((employee) => (
                                        <option
                                            key={employee.id}
                                            value={employee.email}
                                        >
                                            {employee.name} ({employee.role})
                                        </option>
                                    ))}
                                </select>

                                {!employeesLoading && employees.length === 0 && (
                                    <p className="mt-2 text-xs text-amber-600">
                                        Add employee records to your Supabase employees table.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Review Month *
                                </label>

                                <input
                                    type="month"
                                    value={form.review_month}
                                    onChange={(e) =>
                                        updateField("review_month", e.target.value)
                                    }
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            {form.employee_email && (
                                <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">

                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        Selected Employee
                                    </p>

                                    <p className="mt-1 font-semibold text-slate-800">
                                        {form.employee_name}
                                    </p>

                                    <p className="text-sm text-slate-500">
                                        {form.employee_email}
                                    </p>

                                </div>
                            )}

                        </div>
                    </section>

                    {/* Performance Evaluation */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                        <div className="border-b border-slate-100 px-6 py-5">

                            <h2 className="font-bold text-slate-900">
                                Performance Evaluation
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Rate each category from 1 to 5.
                            </p>

                        </div>

                        <div className="space-y-4 p-6">

                            <ScoreSelector
                                title="Output Quality"
                                description="Quality, accuracy and consistency of work."
                                value={form.quality}
                                onChange={(v) => updateField("quality", v)}
                            />

                            <ScoreSelector
                                title="Attendance"
                                description="Punctuality, attendance and reliability."
                                value={form.attendance}
                                onChange={(v) => updateField("attendance", v)}
                            />

                            <ScoreSelector
                                title="Teamwork"
                                description="Communication and collaboration."
                                value={form.teamwork}
                                onChange={(v) => updateField("teamwork", v)}
                            />

                        </div>

                        {/* Average Score */}
                        <div className="mx-6 mb-6 rounded-2xl bg-slate-900 p-5 text-white">

                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm text-slate-300">
                                        Overall Average Score
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Based on three categories
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">

                                    <Star className="fill-amber-400 text-amber-400" />

                                    <span className="text-3xl font-bold">
                                        {averageScore.toFixed(1)}
                                    </span>

                                    <span className="text-slate-400">
                                        / 5
                                    </span>

                                </div>

                            </div>

                        </div>
                    </section>

                    {/* Manager Feedback */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                        <div className="border-b border-slate-100 px-6 py-5">

                            <div className="flex items-center gap-3">

                                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                                    <MessageSquare size={21} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Manager Feedback
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Provide constructive feedback.
                                    </p>
                                </div>

                            </div>

                        </div>

                        <div className="p-6">

                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Written Comments *
                            </label>

                            <textarea
                                rows={5}
                                value={form.comment}
                                onChange={(e) =>
                                    updateField("comment", e.target.value)
                                }
                                placeholder="Write achievements, strengths and areas for improvement..."
                                required
                                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <p className="mt-2 text-right text-xs text-slate-400">
                                {form.comment.length} characters
                            </p>

                        </div>
                    </section>

                    {/* AI Performance Insights */}
                    <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-6">

                        <div className="flex items-start gap-4">

                            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                                <Sparkles size={22} />
                            </div>

                            <div className="flex-1">

                                <h2 className="font-bold text-slate-900">
                                    AI Performance Insights
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                    Generate performance insights and improvement suggestions after saving the review.
                                </p>

                                {aiLoading && (
                                    <p className="mt-4 text-sm font-medium text-indigo-700">
                                        Generating AI insights...
                                    </p>
                                )}

                                {aiInsight && (
                                    <div className="mt-4 whitespace-pre-wrap rounded-xl border border-indigo-100 bg-white p-4 text-sm leading-6 text-slate-700">
                                        {aiInsight}
                                    </div>
                                )}

                            </div>
                        </div>
                    </section>

                    {/* Action Buttons */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                        <button
                            type="button"
                            onClick={() => navigate("/manager")}
                            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                aiLoading ||
                                employeesLoading ||
                                employees.length === 0
                            }
                            className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-7 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={18} />

                            {loading
                                ? "Saving Review..."
                                : aiLoading
                                    ? "Generating AI Insight..."
                                    : "Save Performance Review"}
                        </button>

                    </div>

                </form>

                <p className="pb-4 text-center text-xs text-slate-400">
                    Crystal People Lite · Employee Performance Management
                </p>

            </div>
        </div>
    );
};

export default CreateReview;

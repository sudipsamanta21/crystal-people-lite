
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Mail, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const result = await login(email, password);

            if (!result.success) {
                setError(result.message);
                return;
            }

            navigate(
                result.user.role === "manager"
                    ? "/manager"
                    : "/employee",
                { replace: true }
            );
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">

            <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

                <div className="mb-8 text-center">

                    <div className="mb-4 flex justify-center">
                        <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                            <Users size={30} />
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900">
                        Crystal People
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Employee Performance Management
                    </p>

                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Welcome Back
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Login using your registered employee email.
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Employee Email
                        </label>

                        <div className="flex items-center rounded-lg border border-gray-300 px-3 focus-within:border-indigo-500">
                            <Mail size={18} className="text-gray-400" />

                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your employee email"
                                className="w-full p-3 text-sm outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Password
                        </label>

                        <div className="flex items-center rounded-lg border border-gray-300 px-3 focus-within:border-indigo-500">
                            <Lock size={18} className="text-gray-400" />

                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                className="w-full p-3 text-sm outline-none"
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <div className="mt-6 rounded-lg bg-gray-50 p-4 text-center">
                    <p className="text-sm font-semibold text-gray-700">
                        Login Instructions
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        Enter your registered employee email.
                    </p>
                    <p className="mt-2 text-xs text-black">
                        Example: manager - manager@crystalpeople.com / password- 123456
                    </p>
                    <p className="mt-2 text-xs text-black">
                       employee - aarav.sharma@crystalpeople.com / password- 123456
                    </p>
                </div>

                <p className="mt-6 text-center text-xs text-gray-400">
                    © 2026 Crystal People Lite
                </p>

            </div>
        </div>
    );
};

export default Login;

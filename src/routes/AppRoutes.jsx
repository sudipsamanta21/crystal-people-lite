import EmployeeReviews from "../pages/manager/EmployeeReviews";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import CreateReview from "../pages/manager/CreateReview";
import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import EmployeeHistory from "../pages/employee/EmployeeHistory";
import ProtectedRoute from "../components/common/ProtectedRoute";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route
                path="/manager"
                element={
                    <ProtectedRoute role="manager">
                        <ManagerDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/manager/employees/:email/reviews"
                element={
                 <ProtectedRoute allowedRole="manager">
                   <EmployeeReviews />
                 </ProtectedRoute>
                   }
               />
            <Route
                path="/manager/review"
                element={
                    <ProtectedRoute role="manager">
                        <CreateReview />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/employee"
                element={
                    <ProtectedRoute role="employee">
                        <EmployeeDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/employee/history"
                element={
                    <ProtectedRoute role="employee">
                        <EmployeeHistory />
                    </ProtectedRoute>
                }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRoutes;

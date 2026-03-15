import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Loader2 } from "lucide-react";

// Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import Dashboard from "./pages/Dashboard";
import GenerateSlip from "./pages/GenerateSlip";
import MySlips from "./pages/MySlips";
import PendingApprovals from "./pages/PendingApprovals";
import Analytics from "./pages/Analytics";
import Bills from "./pages/Bills";
import Settings from "./pages/Settings";
import StudentSearch from "./pages/StudentSearch";
import VerifySlips from "./pages/VerifySlips";
import PatientCheckin from "./pages/PatientCheckin";
import GenerateIpdBill from "./pages/GenerateIpdBill";
import GenerateOpdBill from "./pages/GenerateOpdBill";
import ExpenseReports from "./pages/ExpenseReports";
import DepartmentExpenses from "./pages/DepartmentExpenses";
import MonthlySummary from "./pages/MonthlySummary";
import Reports from "./pages/Reports";
import CounselorAssignmentPage from "./pages/CounselorAssignmentPage";
import AdminUserManagement from "./pages/AdminUserManagement";
import AdminDataManagement from "./pages/AdminDataManagement";
import StudentVerification from "./pages/StudentVerification";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children, allowPasswordChange = false }: { children: React.ReactNode, allowPasswordChange?: boolean }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.mustChangePassword && !allowPasswordChange) {
    return <Navigate to="/change-password" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isAuthenticated && !user?.mustChangePassword) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/change-password" element={<ProtectedRoute allowPasswordChange><ChangePasswordPage /></ProtectedRoute>} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/generate-slip" element={<ProtectedRoute><GenerateSlip /></ProtectedRoute>} />
      <Route path="/my-slips" element={<ProtectedRoute><MySlips /></ProtectedRoute>} />
      <Route path="/pending-approvals" element={<ProtectedRoute><PendingApprovals /></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />

      {/* Placeholder routes for other features */}
      <Route path="/treatment-history" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/bills" element={<ProtectedRoute><Bills /></ProtectedRoute>} />
      <Route path="/all-slips" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/student-search" element={<ProtectedRoute><StudentSearch /></ProtectedRoute>} />
      <Route path="/verify-slips" element={<ProtectedRoute><VerifySlips /></ProtectedRoute>} />
      <Route path="/patient-checkin" element={<ProtectedRoute><PatientCheckin /></ProtectedRoute>} />
      <Route path="/generate-ipd-bill" element={<ProtectedRoute><GenerateIpdBill /></ProtectedRoute>} />
      <Route path="/verified-patients" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/prescriptions" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/upload-reports" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/generate-opd-bill" element={<ProtectedRoute><GenerateOpdBill /></ProtectedRoute>} />
      <Route path="/inventory" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/expense-reports" element={<ProtectedRoute><ExpenseReports /></ProtectedRoute>} />
      <Route path="/department-expenses" element={<ProtectedRoute><DepartmentExpenses /></ProtectedRoute>} />
      <Route path="/monthly-summary" element={<ProtectedRoute><MonthlySummary /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/counselor-assignment" element={<ProtectedRoute><CounselorAssignmentPage /></ProtectedRoute>} />
      <Route path="/student-verification" element={<ProtectedRoute><StudentVerification /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute><AdminUserManagement /></ProtectedRoute>} />
      <Route path="/admin/records" element={<ProtectedRoute><AdminDataManagement /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

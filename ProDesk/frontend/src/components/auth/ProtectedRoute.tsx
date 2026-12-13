
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

interface ProtectedRouteProps {
  allowedRoles?: ("artist" | "producer" | "admin")[];
}

const ProtectedRoute = ({
  allowedRoles,
}: ProtectedRouteProps) => {
  const { user, token, isLoading } = useAuth();

  // منتظر بررسی اعتبار Token می‌مانیم
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center text-white">
        در حال بررسی اطلاعات حساب...
      </div>
    );
  }

  // اگر کاربر وارد نشده باشد
  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  // بررسی نقش کاربر
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

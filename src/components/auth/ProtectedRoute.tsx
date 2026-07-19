import { Navigate, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import type { Role } from "@/lib/auth/auth-context";

interface Props {
  children: ReactNode;
  roles?: Role[];
  permissions?: string[];
}

export function ProtectedRoute({ children, roles, permissions }: Props) {
  const { user, loading, can } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" search={{ redirect: location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" />;
  }

  if (permissions && !can(permissions)) {
    return <Navigate to="/unauthorized" />;
  }

  return <>{children}</>;
}

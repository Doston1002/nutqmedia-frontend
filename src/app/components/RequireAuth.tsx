import { Navigate, useLocation } from "react-router";
import React, { useEffect, useState } from "react";
import {
  fetchSessionUser,
  getRoleDashboardPath,
  isRoleAllowed,
  isStrictRoleRoute,
} from "../../utils/auth";

interface Props {
  children: React.ReactElement;
  allowedRoles?: string[];
}

export function RequireAuth({ children, allowedRoles = [] }: Props) {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setChecking(true);
      setAuthorized(false);
      setRedirectTo(null);

      const user = await fetchSessionUser();
      if (cancelled) return;

      if (!user) {
        setChecking(false);
        return;
      }

      if (!isStrictRoleRoute(location.pathname, user.role)) {
        setRedirectTo(getRoleDashboardPath(user.role));
        setChecking(false);
        return;
      }

      if (allowedRoles.length > 0 && !isRoleAllowed(user.role, allowedRoles)) {
        setRedirectTo(getRoleDashboardPath(user.role));
        setChecking(false);
        return;
      }

      setAuthorized(true);
      setChecking(false);
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [location.pathname, allowedRoles.join(",")]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">
        Tekshirilmoqda...
      </div>
    );
  }
  if (redirectTo) return <Navigate to={redirectTo} replace />;
  if (!authorized) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

import { createBrowserRouter, redirect } from "react-router";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { TeacherDashboard } from "./pages/TeacherDashboard";
import { ParentDashboard } from "./pages/ParentDashboard";
import { ChildMode } from "./pages/ChildMode";
import { AdminDashboard } from "./pages/AdminDashboard";
import AdminRoleApprovals from "./pages/AdminRoleApprovals";
import { MultimediaLibrary } from "./pages/MultimediaLibrary";
import { Games } from "./pages/Games";
import { Analytics } from "./pages/Analytics";
import { NotFound } from "./pages/NotFound";
import { RequireAuth } from "./components/RequireAuth";
import {
  fetchSessionUser,
  getRoleDashboardPath,
  isRoleAllowed,
  isStrictRoleRoute,
  normalizeRole,
} from "../utils/auth";

/** Faqat aniq bitta rolga ruxsat (admin boshqa panellarga kira olmaydi) */
function createStrictRoleLoader(requiredRole: string) {
  return async ({ request }: { request: Request }) => {
    const user = await fetchSessionUser();
    if (!user) return redirect('/login');

    const pathname = new URL(request.url).pathname;
    if (normalizeRole(user.role) !== normalizeRole(requiredRole)) {
      return redirect(getRoleDashboardPath(user.role));
    }
    if (!isStrictRoleRoute(pathname, user.role)) {
      return redirect(getRoleDashboardPath(user.role));
    }

    return null;
  };
}

function createRoleLoader(allowedRoles: string[]) {
  return async ({ request }: { request: Request }) => {
    const user = await fetchSessionUser();
    if (!user) return redirect('/login');

    const pathname = new URL(request.url).pathname;

    // Dashboard route'lar uchun qattiq tekshiruv
    if (['/admin', '/teacher', '/parent', '/child'].some((p) => pathname === p || pathname.startsWith(p + '/'))) {
      if (!isStrictRoleRoute(pathname, user.role)) {
        return redirect(getRoleDashboardPath(user.role));
      }
    }

    if (allowedRoles.length > 0 && !isRoleAllowed(user.role, allowedRoles)) {
      return redirect(getRoleDashboardPath(user.role));
    }

    return null;
  };
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Landing,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/teacher",
    loader: createStrictRoleLoader('teacher'),
    element: <RequireAuth allowedRoles={['teacher']}><TeacherDashboard /></RequireAuth>,
  },
  {
    path: "/parent",
    loader: createStrictRoleLoader('parent'),
    element: <RequireAuth allowedRoles={['parent']}><ParentDashboard /></RequireAuth>,
  },
  {
    path: "/child",
    loader: createStrictRoleLoader('child'),
    element: <RequireAuth allowedRoles={['child']}><ChildMode /></RequireAuth>,
  },
  {
    path: "/admin",
    loader: createStrictRoleLoader('admin'),
    element: <RequireAuth allowedRoles={['admin']}><AdminDashboard /></RequireAuth>,
  },
  {
    path: "/admin/role-requests",
    loader: createStrictRoleLoader('admin'),
    element: <RequireAuth allowedRoles={['admin']}><AdminRoleApprovals /></RequireAuth>,
  },
  {
    path: "/library",
    loader: createRoleLoader(['child', 'parent', 'teacher', 'admin']),
    element: <RequireAuth allowedRoles={['child', 'parent', 'teacher', 'admin']}><MultimediaLibrary /></RequireAuth>,
  },
  {
    path: "/games",
    loader: createStrictRoleLoader('child'),
    element: <RequireAuth allowedRoles={['child']}><Games /></RequireAuth>,
  },
  {
    path: "/analytics",
    loader: createRoleLoader(['admin', 'teacher', 'parent']),
    element: <RequireAuth allowedRoles={['admin', 'teacher', 'parent']}><Analytics /></RequireAuth>,
  },
  {
    path: "*",
    Component: NotFound,
  },
]);

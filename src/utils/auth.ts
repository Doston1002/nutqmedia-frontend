const API_BASE = import.meta.env.VITE_API_SERVICE || 'http://localhost:8000';

export type SessionUser = {
  id?: string;
  name?: string;
  email?: string;
  role: string;
};

export function normalizeRole(role?: string | null): string {
  return String(role || '').toLowerCase().trim();
}

export function getRoleDashboardPath(role?: string | null): string {
  const r = normalizeRole(role);
  if (r === 'admin') return '/admin';
  if (r === 'teacher') return '/teacher';
  if (r === 'parent') return '/parent';
  if (r === 'child') return '/child';
  return '/';
}

export function getRoleLabel(role?: string | null): string {
  const r = normalizeRole(role);
  if (r === 'admin') return 'Administrator';
  if (r === 'teacher') return 'Ustoz';
  if (r === 'parent') return 'Ota-ona';
  if (r === 'child') return "O'quvchi";
  return role || 'Foydalanuvchi';
}

export function getUserInitials(name?: string | null): string {
  return (name || '')
    .split(' ')
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('tokenExpiry');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
}

export function syncSessionUser(user: { role?: string; name?: string }) {
  if (user?.role) localStorage.setItem('userRole', normalizeRole(user.role));
  if (user?.name) localStorage.setItem('userName', user.name);
}

export function getStoredSessionUser(): SessionUser | null {
  const token = localStorage.getItem('token');
  if (!token) return null;
  const expiry = localStorage.getItem('tokenExpiry');
  if (expiry) {
    const expNum = Number(expiry);
    if (isNaN(expNum) || Date.now() > expNum) {
      clearSession();
      return null;
    }
  }
  const role = normalizeRole(localStorage.getItem('userRole'));
  const name = localStorage.getItem('userName') || '';
  if (!role) return null;
  return { role, name };
}

export function isRoleAllowed(userRole: string, allowedRoles: string[]): boolean {
  if (!allowedRoles.length) return true;
  const role = normalizeRole(userRole);
  return allowedRoles.map(normalizeRole).includes(role);
}

/** Har bir rol faqat o'z dashboard route'iga kira oladi */
export function isStrictRoleRoute(pathname: string, role: string): boolean {
  const r = normalizeRole(role);
  if (pathname.startsWith('/admin')) return r === 'admin';
  if (pathname === '/teacher' || pathname.startsWith('/teacher/')) return r === 'teacher';
  if (pathname === '/parent' || pathname.startsWith('/parent/')) return r === 'parent';
  if (pathname === '/child' || pathname.startsWith('/child/')) return r === 'child';
  return true;
}

export async function fetchSessionUser(): Promise<SessionUser | null> {
  const token = localStorage.getItem('token');
  if (!token) return null;

  const expiry = localStorage.getItem('tokenExpiry');
  if (expiry) {
    const expNum = Number(expiry);
    if (isNaN(expNum) || Date.now() > expNum) {
      clearSession();
      return null;
    }
  }

  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      clearSession();
      return null;
    }
    const user = await res.json();
    const session: SessionUser = {
      id: user?.id,
      name: user?.name,
      email: user?.email,
      role: normalizeRole(user?.role),
    };
    syncSessionUser(session);
    return session;
  } catch {
    clearSession();
    return null;
  }
}

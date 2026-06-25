import axios from 'axios';
import { clearSession, syncSessionUser } from '../utils/auth';

const base = import.meta.env.VITE_API_SERVICE || 'http://localhost:8000';

const client = axios.create({ baseURL: base, headers: { 'Content-Type': 'application/json' } });

export function setToken(token?: string) {
  if (token) {
    localStorage.setItem('token', token);
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    localStorage.removeItem('token');
    delete client.defaults.headers.common['Authorization'];
  }
}

// initialize token from storage
setToken(localStorage.getItem('token') || undefined);

export async function login(email: string, password: string) {
  const res = await client.post('/auth/login', { email, password });
  const { token, user, expiresAt } = res.data;
  setToken(token);
  if (token && expiresAt) {
    localStorage.setItem('tokenExpiry', String(expiresAt));
    syncSessionUser(user);
  }
  return { token, user, expiresAt };
}

export async function register(name: string, email: string, password: string, role: string) {
  const res = await client.post('/auth/register', { name, email, password, role });
  const { token, user, message, expiresAt } = res.data;
  if (token) {
    setToken(token);
    if (expiresAt) {
      localStorage.setItem('tokenExpiry', String(expiresAt));
      syncSessionUser(user);
    }
  }
  return { token, user, message, expiresAt };
}

export async function getPendingRoleRequests() {
  const res = await client.get('/role-requests/pending');
  return res.data;
}

export async function approveRoleRequest(id: string) {
  const res = await client.post(`/role-requests/${id}/approve`);
  return res.data;
}

export async function rejectRoleRequest(id: string) {
  const res = await client.post(`/role-requests/${id}/reject`);
  return res.data;
}

export async function requestRole(role: string) {
  const res = await client.post('/role-requests', { role });
  return res.data;
}

export async function getRoles() {
  const res = await client.get('/roles');
  return res.data;
}

export async function createRole(name: string, description?: string, active = true) {
  const res = await client.post('/roles', { name, description, active });
  return res.data;
}

export async function updateRole(id: string, patch: { name?: string; description?: string; active?: boolean }) {
  const res = await client.patch(`/roles/${id}`, patch);
  return res.data;
}

export async function deleteRoleById(id: string) {
  const res = await client.delete(`/roles/${id}`);
  return res.data;
}

export async function toggleRole(id: string) {
  const res = await client.post(`/roles/${id}/toggle`);
  return res.data;
}

export default client;

export async function createUser(name: string, email: string, password: string, role: string, contact?: string, profile?: any) {
  const res = await client.post('/users', { name, email, password, role, contact, profile });
  return res.data;
}

export async function getUsers(options: { page?: number; limit?: number; search?: string; role?: string; status?: string } = {}) {
  const { page = 1, limit = 50, search, role, status } = options;
  const res = await client.get('/users', { params: { page, limit, search, role, status } });
  return res.data;
}

export async function getMyParents() {
  const res = await client.get('/users/my-parents');
  return res.data;
}

export async function updateUser(id: string, patch: { name?: string; role?: string; status?: string; email?: string; contact?: string; password?: string }) {
  const res = await client.patch(`/users/${id}`, patch);
  return res.data;
}

export async function deleteUser(id: string) {
  const res = await client.delete(`/users/${id}`);
  return res.data;
}

export async function createParentAsTeacher(name: string, email: string, password: string, contact?: string, studentIds: string[] = []) {
  const res = await client.post('/users/create-parent', { name, email, password, contact, studentIds });
  return res.data;
}

export async function createStudentAsParent(name: string, age?: number, group?: string) {
  const res = await client.post('/users/create-student', { name, age, group });
  return res.data;
}

export async function getMyStudents() {
  const res = await client.get('/students/my-students');
  return res.data;
}

export async function getStudentsByParent(parentId: string) {
  const res = await client.get(`/students/by-parent/${parentId}`);
  return res.data;
}

export type StudentPayload = {
  name: string;
  birthYear: number;
  gender: 'male' | 'female';
  regionId: number;
  regionName: string;
  district: string;
  schoolNumber: string;
  group: string;
  email: string;
  password?: string;
};

export async function createStudentForParent(parentId: string, payload: StudentPayload) {
  const res = await client.post(`/students/for-parent/${parentId}`, payload);
  return res.data;
}

export async function updateStudent(id: string, payload: Partial<StudentPayload>) {
  const res = await client.patch(`/students/${id}`, payload);
  return res.data;
}

export async function deleteStudent(id: string) {
  const res = await client.delete(`/students/${id}`);
  return res.data;
}

// Lessons
export async function getLessons(params: { page?: number; limit?: number; search?: string; status?: string; type?: string } = {}) {
  const res = await client.get('/lessons', { params });
  return res.data;
}

export async function getActiveLessons() {
  const res = await client.get('/lessons/active');
  return res.data;
}

export async function createLesson(payload: any) {
  const res = await client.post('/lessons', payload);
  return res.data;
}

export async function createLessonForm(formData: FormData) {
  const res = await client.post('/lessons', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function updateLessonForm(id: string, formData: FormData) {
  const res = await client.patch(`/lessons/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function getLibraryLessons(params?: { type?: string; q?: string }) {
  const res = await client.get('/lessons/library', { params });
  return res.data;
}

export async function registerLessonView(id: string) {
  const res = await client.post(`/lessons/${id}/view`);
  return res.data;
}

export function assetUrl(path?: string) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const base = import.meta.env.VITE_API_SERVICE || 'http://localhost:8000';
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function updateLesson(id: string, payload: any) {
  const res = await client.patch(`/lessons/${id}`, payload);
  return res.data;
}

export async function deleteLesson(id: string) {
  const res = await client.delete(`/lessons/${id}`);
  return res.data;
}

export async function completeLesson(id: string, payload: { score?: number; stars?: number; progress?: number }) {
  const res = await client.post(`/lessons/${id}/complete`, payload);
  return res.data;
}

// Games
export async function getGames(status?: string) {
  const res = await client.get('/games', { params: status ? { status } : {} });
  return res.data;
}

export async function getGameBySlug(slug: string) {
  const res = await client.get(`/games/play/${slug}`);
  return res.data;
}

export async function getGameById(id: string) {
  const res = await client.get(`/games/${id}`);
  return res.data;
}

export async function getGameQuestions(id: string) {
  const res = await client.get(`/games/${id}/questions`);
  return res.data;
}

export async function setGameQuestions(id: string, questions: any[]) {
  const res = await client.put(`/games/${id}/questions`, { questions });
  return res.data;
}

export async function addGameQuestion(id: string, question: any) {
  const res = await client.post(`/games/${id}/questions`, question);
  return res.data;
}

export async function updateGameQuestion(id: string, index: number, question: any) {
  const res = await client.patch(`/games/${id}/questions/${index}`, question);
  return res.data;
}

export async function deleteGameQuestion(id: string, index: number) {
  const res = await client.delete(`/games/${id}/questions/${index}`);
  return res.data;
}

export async function createGame(payload: any) {
  const res = await client.post('/games', payload);
  return res.data;
}

export async function updateGame(id: string, payload: any) {
  const res = await client.patch(`/games/${id}`, payload);
  return res.data;
}

export async function deleteGame(id: string) {
  const res = await client.delete(`/games/${id}`);
  return res.data;
}

export async function submitGameResult(id: string, payload: { score: number; stars: number; progress: number; completed?: boolean }) {
  const res = await client.post(`/games/${id}/submit`, payload);
  return res.data;
}

// Child & Parent dashboards
export async function getChildActivities() {
  const res = await client.get('/child/activities');
  return res.data;
}

export async function getParentChildProgress() {
  const res = await client.get('/parent/child-progress');
  return res.data;
}

export async function getTeacherDashboard() {
  const res = await client.get('/teacher/dashboard');
  return res.data;
}

export async function getMe() {
  const res = await client.get('/auth/me');
  const user = res.data;
  syncSessionUser(user);
  return user;
}

export async function logout() {
  try {
    await client.post('/auth/logout');
  } catch (e) {
    // ignore errors — logout is primarily client-side
  }
  setToken(undefined);
  clearSession();
}

// Messaging (Parent <-> Teacher)
export async function getMessageThreads() {
  const res = await client.get('/teaching/messages/threads');
  return res.data;
}

export async function getMessages(params: { teacherId?: string; parentId?: string; limit?: number }) {
  const res = await client.get('/teaching/messages', { params });
  return res.data;
}

export async function sendMessage(payload: { teacherId?: string; parentId?: string; text: string; replyToId?: string }) {
  const res = await client.post('/teaching/messages', payload);
  return res.data;
}

export async function editMessage(id: string, payload: { text: string }) {
  const res = await client.patch(`/teaching/messages/${id}`, payload);
  return res.data;
}

export async function deleteMessageById(id: string) {
  const res = await client.delete(`/teaching/messages/${id}`);
  return res.data;
}

// Teacher appointments (30 min slots)
export async function getMyAppointments(params?: { from?: string; to?: string }) {
  const res = await client.get('/teaching/appointments/mine', { params });
  return res.data;
}

export async function getTeacherAppointments(params: { teacherId: string; from?: string; to?: string }) {
  const res = await client.get('/teaching/appointments/teacher', { params });
  return res.data;
}

export async function createAppointment(payload: { teacherId: string; startAt: string; note?: string; studentId?: string }) {
  const res = await client.post('/teaching/appointments', payload);
  return res.data;
}

export async function cancelAppointment(id: string) {
  const res = await client.delete(`/teaching/appointments/${id}`);
  return res.data;
}

// Parent contacts
export async function getMyTeachers() {
  const res = await client.get('/teaching/contacts/teachers');
  return res.data;
}

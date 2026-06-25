import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Navbar } from "../components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from "../components/ui/dialog";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger, DropdownMenuSeparator 
} from "../components/ui/dropdown-menu";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "../components/ui/select";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "../components/ui/table";
import { Switch } from "../components/ui/switch";
import { Calendar } from "../components/ui/calendar";
import { 
  BookOpen, Users, Calendar as CalendarIcon, TrendingUp, Plus, 
  Gamepad2, BarChart3, FileText, Video, MessageSquare, 
  Edit, Trash2, MoreVertical, Search, Filter, Download,
  Send, Eye, CheckCircle, XCircle, Clock, Star, Upload,
  Settings, Bell, Award, Target, RefreshCw
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { ParentStudentForm, StudentFormValues } from "../components/ParentStudentForm";
import { GameQuestionsManager } from "../components/GameQuestionsManager";
import { ChatDialog } from "../components/ChatDialog";
import { format, startOfDay, addMinutes } from "date-fns";
import { fetchSessionUser } from "../../utils/auth";

interface Lesson {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'audio' | 'material' | 'image';
  duration: number;
  status: 'active' | 'draft' | 'archived';
  studentsAssigned: number;
  createdAt: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface Student {
  id: string;
  name: string;
  age: number;
  birthYear?: number;
  gender?: 'male' | 'female';
  regionId?: number;
  regionName?: string;
  district?: string;
  schoolNumber?: string;
  group: string;
  progress: number;
  lessonsCompleted: number;
  averageScore: number;
  status: 'active' | 'inactive';
  avatar: string;
  parentName: string;
  parentContact: string;
  parentId?: string;
  enrolledDate: string;
}

interface Assignment {
  id: string;
  title: string;
  lessonId: string;
  dueDate: string;
  status: 'pending' | 'graded' | 'overdue';
  submissionsCount: number;
  totalStudents: number;
}

export function TeacherDashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateLessonOpen, setIsCreateLessonOpen] = useState(false);
  const [isCreateStudentOpen, setIsCreateStudentOpen] = useState(false);
  const [isCreateParentOpen, setIsCreateParentOpen] = useState(false);
  const [isEditParentOpen, setIsEditParentOpen] = useState(false);
  const [selectedParent, setSelectedParent] = useState<any | null>(null);
  const [parents, setParents] = useState<any[]>([]);
  const [isEditLessonOpen, setIsEditLessonOpen] = useState(false);
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [chatOpen, setChatOpen] = useState(false);
  const [chatParent, setChatParent] = useState<any | null>(null);
  const [unreadByParentId, setUnreadByParentId] = useState<Record<string, boolean>>({});
  const [dayAppointments, setDayAppointments] = useState<any[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [isParentStudentFormOpen, setIsParentStudentFormOpen] = useState(false);
  const [parentForStudent, setParentForStudent] = useState<any | null>(null);
  const [editingParentStudent, setEditingParentStudent] = useState<any | null>(null);
  const [parentStudentsMap, setParentStudentsMap] = useState<Record<string, any[]>>({});

  const mapStudent = (s: any): Student => ({
    id: s._id || s.id,
    name: s.name,
    age: s.age,
    birthYear: s.birthYear,
    gender: s.gender,
    regionId: s.regionId,
    regionName: s.regionName,
    district: s.district,
    schoolNumber: s.schoolNumber,
    group: s.group,
    progress: s.progress || 0,
    lessonsCompleted: s.lessonsCompleted || 0,
    averageScore: s.averageScore || 0,
    status: s.status || 'active',
    avatar: s.avatar || (s.name || '').split(' ').map((n: string) => n[0]).join(''),
    parentName: s.parentName || '',
    parentContact: s.parentContact || '',
    parentId: s.parentId,
    enrolledDate: s.enrolledDate || s.createdAt || '',
  });

  const refreshStudents = async (api: any, parentsData?: any[]) => {
    try {
      const studentList = await api.getMyStudents();
      const items = studentList.data || studentList;
      if (!Array.isArray(items)) return;
      const mapped = items.map(mapStudent);
      setStudents(mapped);

      const pmap: Record<string, any[]> = {};
      const plist = parentsData || parents;
      for (const p of plist) {
        const pid = p.id || p._id;
        try {
          const res = await api.getStudentsByParent(pid);
          pmap[pid] = res.data || res || [];
        } catch {
          pmap[pid] = mapped.filter((s) => String(s.parentId) === String(pid));
        }
      }
      setParentStudentsMap(pmap);
    } catch (e) {
      console.error('Failed to load students for teacher', e);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const api = await import("../../services/api");
        const parentsList = await api.getMyParents();
        const parentsData = parentsList.data || parentsList;
        setParents(parentsData);
        await refreshStudents(api, parentsData);
      } catch (e) {
        console.error('Failed to load parents', e);
      }
    })();
  }, []);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const api = await import("../../services/api");
        const me = await fetchSessionUser();
        const threads = await api.getMessageThreads();
        const arr = Array.isArray(threads) ? threads : threads?.data || [];
        const next: Record<string, boolean> = {};
        for (const t of arr) {
          const pid = String(t?.parent?.id || "");
          if (!pid || !t?.latestMessageAt) continue;
          const lastSeenKey = `lastSeenMessageAt:teacher:${pid}`;
          const lastSeenAt = Number(localStorage.getItem(lastSeenKey) || 0);
          const latestAt = new Date(t.latestMessageAt).getTime();
          const isIncoming = String(t.latestSenderId || "") !== String(me?.id || "");
          next[pid] = isIncoming && latestAt > lastSeenAt;
        }
        if (active) setUnreadByParentId(next);
      } catch {}
    };
    poll();
    const id = window.setInterval(poll, 10000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, []);

  const loadAppointmentsForDay = async (d?: Date) => {
    if (!d) return;
    setLoadingAppointments(true);
    try {
      const api = await import("../../services/api");
      const from = startOfDay(d);
      const to = addMinutes(from, 24 * 60 - 1);
      const data = await api.getMyAppointments({ from: from.toISOString(), to: to.toISOString() });
      const arr = Array.isArray(data) ? data : data?.data || [];
      setDayAppointments(arr);
    } catch (e: any) {
      setDayAppointments([]);
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    loadAppointmentsForDay(selectedDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  // Sample Data
  const [lessons, setLessons] = useState<Lesson[]>([
    {
      id: "1",
      title: "Tovushlar va harflar",
      description: "Alifbo harflari va tovushlarini o'rganish",
      type: "video",
      duration: 25,
      status: "active",
      studentsAssigned: 18,
      createdAt: "2026-04-01",
      category: "Harflar",
      difficulty: "easy"
    },
    {
      id: "2",
      title: "So'z o'yinlari",
      description: "Interaktiv so'z yasash o'yini",
      type: "game",
      duration: 15,
      status: "active",
      studentsAssigned: 24,
      createdAt: "2026-04-05",
      category: "So'zlar",
      difficulty: "medium"
    },
    {
      id: "3",
      title: "Hikoya o'qish",
      description: "Qiziqarli hikoyalar to'plami",
      type: "audio",
      duration: 20,
      status: "draft",
      studentsAssigned: 0,
      createdAt: "2026-04-10",
      category: "Nutq",
      difficulty: "medium"
    },
  ]);

  const [students, setStudents] = useState<Student[]>([
    {
      id: "1",
      name: "Aziza Karimova",
      age: 5,
      group: "Gullar",
      progress: 85,
      lessonsCompleted: 12,
      averageScore: 4.5,
      status: "active",
      avatar: "AK",
      parentName: "Kamola Karimova",
      parentContact: "+998 90 123 45 67",
      enrolledDate: "2026-01-15"
    },
    {
      id: "2",
      name: "Bobur Rahimov",
      age: 6,
      group: "Gullar",
      progress: 72,
      lessonsCompleted: 10,
      averageScore: 4.2,
      status: "active",
      avatar: "BR",
      parentName: "Dilshod Rahimov",
      parentContact: "+998 90 234 56 78",
      enrolledDate: "2026-01-20"
    },
    {
      id: "3",
      name: "Dilnoza Toshmatova",
      age: 5,
      group: "Quyoshlar",
      progress: 90,
      lessonsCompleted: 15,
      averageScore: 4.8,
      status: "active",
      avatar: "DT",
      parentName: "Malika Toshmatova",
      parentContact: "+998 90 345 67 89",
      enrolledDate: "2026-02-01"
    },
  ]);

  const [assignments, setAssignments] = useState<Assignment[]>([
    {
      id: "1",
      title: "Tovushlar mashqi",
      lessonId: "1",
      dueDate: "2026-04-20",
      status: "pending",
      submissionsCount: 12,
      totalStudents: 18
    },
    {
      id: "2",
      title: "So'z yasash",
      lessonId: "2",
      dueDate: "2026-04-18",
      status: "graded",
      submissionsCount: 24,
      totalStudents: 24
    },
  ]);

  const [gamesList, setGamesList] = useState<any[]>([]);
  const [isCreateGameOpen, setIsCreateGameOpen] = useState(false);
  const [isEditGameOpen, setIsEditGameOpen] = useState(false);
  const [selectedGameItem, setSelectedGameItem] = useState<any | null>(null);
  const [isQuestionsOpen, setIsQuestionsOpen] = useState(false);
  const [questionsGame, setQuestionsGame] = useState<any | null>(null);
  const [lessonFormType, setLessonFormType] = useState<'video' | 'audio' | 'material' | 'image'>('video');

  const loadLessonsAndGames = async () => {
    try {
      const api = await import("../../services/api");
      const lessonsRes = await api.getLessons({ limit: 100 });
      const items = lessonsRes.data ?? lessonsRes;
      if (Array.isArray(items)) {
        setLessons(items.map((l: any) => ({
          id: l.id || l._id,
          title: l.title,
          description: l.description,
          type: l.type,
          duration: l.duration,
          status: l.status,
          studentsAssigned: l.studentsAssigned || 0,
          createdAt: l.createdAt,
          category: l.category,
          difficulty: l.difficulty,
        })));
      }
      const gamesRes = await api.getGames();
      setGamesList(Array.isArray(gamesRes) ? gamesRes : gamesRes.data || []);
    } catch (e) {
      console.error('Failed to load lessons/games', e);
    }
  };

  useEffect(() => { loadLessonsAndGames(); }, []);

  const handleCreateLesson = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const type = String(form.get('type') || 'video');
    if (type === 'video' && !String(form.get('youtubeUrl') || '').trim()) {
      toast.error('YouTube havolasini kiriting');
      return;
    }
    if (type !== 'video') {
      const file = form.get('file') as File;
      if (!file?.size) {
        toast.error('Fayl yuklang');
        return;
      }
    }
    try {
      const api = await import("../../services/api");
      await api.createLessonForm(form);
      setIsCreateLessonOpen(false);
      setLessonFormType('video');
      toast.success("Dars muvaffaqiyatli yaratildi!");
      await loadLessonsAndGames();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Xato');
    }
  };

  const handleUpdateLesson = async (formData: any) => {
    if (!selectedLesson) return;
    try {
      const api = await import("../../services/api");
      await api.updateLesson(selectedLesson.id, {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        duration: Number(formData.duration),
        status: formData.status,
        category: formData.category,
        difficulty: formData.difficulty,
      });
      setIsEditLessonOpen(false);
      setSelectedLesson(null);
      toast.success("Dars muvaffaqiyatli tahrirlandi!");
      await loadLessonsAndGames();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  const handleDeleteLesson = async (id: string) => {
    try {
      const api = await import("../../services/api");
      await api.deleteLesson(id);
      toast.success("Dars o'chirildi!");
      await loadLessonsAndGames();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  const handleCreateGame = async (formData: any) => {
    try {
      const api = await import("../../services/api");
      await api.createGame({
        slug: formData.slug,
        title: formData.title,
        emoji: formData.emoji || '🎮',
        description: formData.description,
        color: formData.color || 'from-blue-400 to-blue-600',
        difficulty: formData.difficulty || "Boshlang'ich",
        points: Number(formData.points || 10),
        status: formData.status || 'draft',
      });
      setIsCreateGameOpen(false);
      toast.success("O'yin yaratildi!");
      await loadLessonsAndGames();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  const handleUpdateGame = async (formData: any) => {
    if (!selectedGameItem) return;
    try {
      const api = await import("../../services/api");
      await api.updateGame(selectedGameItem.id, formData);
      setIsEditGameOpen(false);
      setSelectedGameItem(null);
      toast.success("O'yin yangilandi!");
      await loadLessonsAndGames();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  const handleDeleteGame = async (id: string) => {
    try {
      const api = await import("../../services/api");
      await api.deleteGame(id);
      toast.success("O'yin o'chirildi!");
      await loadLessonsAndGames();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Xato');
    }
  };

  // CRUD Operations for Students
  const handleCreateStudent = (formData: any) => {
    const newStudent: Student = {
      id: Date.now().toString(),
      name: formData.name,
      age: parseInt(formData.age),
      group: formData.group,
      progress: 0,
      lessonsCompleted: 0,
      averageScore: 0,
      status: "active",
      avatar: formData.name.split(' ').map((n: string) => n[0]).join(''),
      parentName: formData.parentName,
      parentContact: formData.parentContact,
      enrolledDate: new Date().toISOString().split('T')[0]
    };
    setStudents([...students, newStudent]);
    setIsCreateStudentOpen(false);
    toast.success("O'quvchi muvaffaqiyatli qo'shildi!");
  };

  const handleCreateParent = async (formData: any) => {
    // formData: name, email, password, selectedStudents (comma-separated ids)
    try {
      const studentIds = (formData.selectedStudents || '').split(',').filter(Boolean);
      // normalize contact to string (FormData may produce array for empty fields in some cases)
      let contactVal: string = '';
      if (Array.isArray(formData.contact)) contactVal = formData.contact[0] || '';
      else if (formData.contact === null || formData.contact === undefined) contactVal = '';
      else contactVal = String(formData.contact);
        // call API
        const api = await import("../../services/api");
        const res = await api.createParentAsTeacher(formData.name, formData.email, formData.password, contactVal, studentIds);
      toast.success("Ota-ona yaratildi va tanlangan o'quvchilarga biriktirildi");
      setIsCreateParentOpen(false);
        // refresh parents list after creation; fallback to pushing created item
        try {
          const list = await api.getMyParents();
          setParents(list.data || list);
        } catch (e) {
          console.error('Failed to refresh parents, appending created item', e);
          try {
            const created = res?.data || res;
            if (created) setParents((p) => [created, ...p]);
          } catch (e2) {}
        }
    } catch (e) {
      console.error(e);
      toast.error('Ota-ona yaratishda xato');
    }
  };

  const handleOpenEditParent = (p: any) => {
    setSelectedParent(p);
    setIsEditParentOpen(true);
  };

  const handleUpdateParent = async (formData: any) => {
    if (!selectedParent) return;
    try {
      const api = await import("../../services/api");
      const patch: {
        name: string;
        email: string;
        contact?: string;
        password?: string;
      } = {
        name: formData.name,
        email: formData.email,
        contact: formData.contact || undefined,
      };
      if (formData.password && String(formData.password).trim()) {
        patch.password = formData.password;
      }
      await api.updateUser(selectedParent.id || selectedParent._id, patch);
      toast.success('Ota-ona ma\'lumotlari yangilandi');
      setIsEditParentOpen(false);
      setSelectedParent(null);
      try {
        const list = await api.getMyParents();
        setParents(list.data || list);
      } catch (e) {}
    } catch (e) {
      console.error(e);
      toast.error('Yangilashda xatolik');
    }
  };

  const handleOpenAddStudentForParent = (parent: any) => {
    setParentForStudent(parent);
    setEditingParentStudent(null);
    setIsParentStudentFormOpen(true);
  };

  const handleOpenEditStudentForParent = (parent: any, student: any) => {
    setParentForStudent(parent);
    setEditingParentStudent(student);
    setIsParentStudentFormOpen(true);
  };

  const handleSaveParentStudent = async (values: StudentFormValues) => {
    if (!parentForStudent) return;
    if (!editingParentStudent && !values.password) {
      toast.error("O'quvchi uchun parol kiriting");
      return;
    }
    if (
      editingParentStudent &&
      values.email &&
      values.email !== editingParentStudent.email &&
      !values.password
    ) {
      toast.error("Email o'zgartirish uchun yangi parol kiriting");
      return;
    }
    try {
      const api = await import("../../services/api");
      const parentId = parentForStudent.id || parentForStudent._id;
      if (editingParentStudent) {
        const sid = editingParentStudent.id || editingParentStudent._id;
        await api.updateStudent(sid, values);
        toast.success("O'quvchi ma'lumotlari yangilandi");
      } else {
        await api.createStudentForParent(parentId, values);
        toast.success("O'quvchi qo'shildi");
      }
      setIsParentStudentFormOpen(false);
      setParentForStudent(null);
      setEditingParentStudent(null);
      const list = await api.getMyParents();
      const parentsData = list.data || list;
      setParents(parentsData);
      await refreshStudents(api, parentsData);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "Saqlashda xatolik");
    }
  };

  const handleDeleteParentStudent = async (student: any) => {
    if (!confirm(`"${student.name}" ni o'chirishni tasdiqlaysizmi?`)) return;
    try {
      const api = await import("../../services/api");
      await api.deleteStudent(student.id || student._id);
      toast.success("O'quvchi o'chirildi");
      const list = await api.getMyParents();
      const parentsData = list.data || list;
      setParents(parentsData);
      await refreshStudents(api, parentsData);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.response?.data?.message || "O'chirishda xatolik");
    }
  };

  const handleDeleteParent = async (p: any) => {
    try {
      if (!confirm(`"${p.name || p.email}" ni o'chirishni tasdiqlaysizmi?`)) return;
      const api = await import("../../services/api");
      await api.deleteUser(p.id || p._id);
      toast.success('Ota-ona o\'chirildi');
      try {
        const list = await api.getMyParents();
        setParents(list.data || list);
      } catch (e) {}
    } catch (e) {
      console.error(e);
      toast.error('O\'chirishda xato');
    }
  };

  const handleUpdateStudent = (formData: any) => {
    if (!selectedStudent) return;
    const updatedStudents = students.map(student =>
      student.id === selectedStudent.id
        ? { ...student, ...formData }
        : student
    );
    setStudents(updatedStudents);
    setIsEditStudentOpen(false);
    setSelectedStudent(null);
    toast.success("O'quvchi ma'lumotlari yangilandi!");
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(student => student.id !== id));
    toast.success("O'quvchi o'chirildi!");
  };

  const stats = [
    { title: "Jami o'quvchilar", value: students.length.toString(), change: "+3", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Faol darslar", value: lessons.filter(l => l.status === 'active').length.toString(), change: "+2", icon: BookOpen, color: "text-green-600", bg: "bg-green-50" },
    { title: "Topshiriqlar", value: assignments.length.toString(), change: "+1", icon: FileText, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "O'rtacha ball", value: "4.5", change: "+0.3", icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Ustoz boshqaruv paneli</h1>
            <p className="text-gray-600">To'liq darslar va o'quvchilar boshqaruvi</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => navigate("/analytics")} variant="outline">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analitika
            </Button>
            <Button onClick={() => navigate("/library")} variant="outline">
              <BookOpen className="w-4 h-4 mr-2" />
              Kutubxona
            </Button>
            <Button onClick={() => setIsCreateParentOpen(true)} className="bg-indigo-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Yangi ota-ona
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-700">
                      {stat.change}
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-bold mb-1">{stat.value}</h3>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="lessons" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 max-w-5xl">
              <TabsTrigger value="lessons">Darslar</TabsTrigger>
              <TabsTrigger value="games">O'yinlar</TabsTrigger>
              <TabsTrigger value="parents">Ota-onalar</TabsTrigger>
              <TabsTrigger value="students">O'quvchilar</TabsTrigger>
              <TabsTrigger value="assignments">Topshiriqlar</TabsTrigger>
              <TabsTrigger value="calendar">Kalendar</TabsTrigger>
              <TabsTrigger value="messages" className="relative">
                Xabarlar
                {Object.values(unreadByParentId).some(Boolean) ? (
                  <span className="ml-2 inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                ) : null}
              </TabsTrigger>
            </TabsList>

          {/* LESSONS TAB */}
          <TabsContent value="lessons" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>Darslarni boshqarish</CardTitle>
                    <CardDescription>To'liq CRUD operatsiyalari</CardDescription>
                  </div>
                  <Dialog open={isCreateLessonOpen} onOpenChange={setIsCreateLessonOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                        <Plus className="w-4 h-4 mr-2" />
                        Yangi dars
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Yangi dars yaratish</DialogTitle>
                        <DialogDescription>Dars ma'lumotlarini to'ldiring</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleCreateLesson}>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="title">Dars nomi *</Label>
                            <Input id="title" name="title" required placeholder="Masalan: Tovushlar va harflar" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="description">Tavsif *</Label>
                            <Textarea id="description" name="description" required placeholder="Dars haqida qisqacha ma'lumot" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="type">Turi *</Label>
                              <Select value={lessonFormType} onValueChange={(v: any) => setLessonFormType(v)} required>
                                <SelectTrigger>
                                  <SelectValue placeholder="Tanlang" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="video">Video (YouTube)</SelectItem>
                                  <SelectItem value="audio">Audio</SelectItem>
                                  <SelectItem value="material">Didaktik material</SelectItem>
                                  <SelectItem value="image">Rasm</SelectItem>
                                </SelectContent>
                              </Select>
                              <input type="hidden" name="type" value={lessonFormType} />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="duration">Davomiyligi (daqiqa) *</Label>
                              <Input id="duration" name="duration" type="number" required placeholder="25" />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="category">Kategoriya *</Label>
                              <Select name="category" required>
                                <SelectTrigger>
                                  <SelectValue placeholder="Tanlang" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Harflar">Harflar</SelectItem>
                                  <SelectItem value="Tovushlar">Tovushlar</SelectItem>
                                  <SelectItem value="So'zlar">So'zlar</SelectItem>
                                  <SelectItem value="Nutq">Nutq</SelectItem>
                                  <SelectItem value="Bo'g'inlar">Bo'g'inlar</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="difficulty">Qiyinlik darajasi *</Label>
                              <Select name="difficulty" required>
                                <SelectTrigger>
                                  <SelectValue placeholder="Tanlang" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="easy">Oson</SelectItem>
                                  <SelectItem value="medium">O'rtacha</SelectItem>
                                  <SelectItem value="hard">Qiyin</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="status">Holati *</Label>
                            <Select name="status" defaultValue="draft" required>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="draft">Qoralama</SelectItem>
                                <SelectItem value="active">Faol</SelectItem>
                                <SelectItem value="archived">Arxivlangan</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          {lessonFormType === 'video' ? (
                            <div className="space-y-2">
                              <Label htmlFor="youtubeUrl">YouTube havolasi *</Label>
                              <Input
                                id="youtubeUrl"
                                name="youtubeUrl"
                                required
                                placeholder="https://www.youtube.com/watch?v=..."
                              />
                              <p className="text-xs text-gray-500">Video faqat YouTube iframe orqali ko'rsatiladi</p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Label htmlFor="file">
                                {lessonFormType === 'audio' ? 'Audio fayl' : lessonFormType === 'image' ? 'Rasm fayli' : 'Material fayli'} *
                              </Label>
                              <Input
                                id="file"
                                name="file"
                                type="file"
                                required
                                accept={
                                  lessonFormType === 'audio' ? 'audio/*' :
                                  lessonFormType === 'image' ? 'image/*' :
                                  '.pdf,.doc,.docx,.ppt,.pptx,.zip'
                                }
                              />
                              <p className="text-xs text-gray-500">Fayl serverda saqlanadi (max 50MB)</p>
                            </div>
                          )}
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsCreateLessonOpen(false)}>
                            Bekor qilish
                          </Button>
                          <Button type="submit">Yaratish</Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {/* Search and Filter */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Darslarni qidirish..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Eksport
                  </Button>
                </div>

                {/* Lessons Table */}
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Dars</TableHead>
                        <TableHead>Turi</TableHead>
                        <TableHead>Kategoriya</TableHead>
                        <TableHead>Qiyinlik</TableHead>
                        <TableHead>O'quvchilar</TableHead>
                        <TableHead>Holati</TableHead>
                        <TableHead className="text-right">Amallar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lessons.map((lesson) => (
                        <TableRow key={lesson.id}>
                          <TableCell>
                            <div>
                              <div className="font-semibold">{lesson.title}</div>
                              <div className="text-sm text-gray-600">{lesson.duration} daqiqa</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {lesson.type === 'video' ? '📹 Video' :
                               lesson.type === 'audio' ? '🎵 Audio' :
                               lesson.type === 'material' ? '📄 Material' :
                               lesson.type === 'image' ? '🖼️ Rasm' : lesson.type}
                            </Badge>
                          </TableCell>
                          <TableCell>{lesson.category}</TableCell>
                          <TableCell>
                            <Badge variant={
                              lesson.difficulty === 'easy' ? 'secondary' :
                              lesson.difficulty === 'medium' ? 'default' : 'destructive'
                            }>
                              {lesson.difficulty === 'easy' ? 'Oson' :
                               lesson.difficulty === 'medium' ? 'O\'rtacha' : 'Qiyin'}
                            </Badge>
                          </TableCell>
                          <TableCell>{lesson.studentsAssigned}</TableCell>
                          <TableCell>
                            <Badge variant={
                              lesson.status === 'active' ? 'default' :
                              lesson.status === 'draft' ? 'secondary' : 'outline'
                            }>
                              {lesson.status === 'active' ? 'Faol' :
                               lesson.status === 'draft' ? 'Qoralama' : 'Arxiv'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigate(`/lessons/${lesson.id}`)}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Ko'rish
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  setSelectedLesson(lesson);
                                  setIsEditLessonOpen(true);
                                }}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Tahrirlash
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  const updated = lessons.map(l => 
                                    l.id === lesson.id ? { ...l, status: 'active' as const } : l
                                  );
                                  setLessons(updated);
                                  toast.success("Dars faollashtirildi!");
                                }}>
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Faollashtirish
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-red-600"
                                  onClick={() => handleDeleteLesson(lesson.id)}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  O'chirish
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* GAMES TAB */}
          <TabsContent value="games" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>O'yinlarni boshqarish</CardTitle>
                    <CardDescription>Har bir o'yin alohida — savollar va ball tizimi</CardDescription>
                  </div>
                  <Dialog open={isCreateGameOpen} onOpenChange={setIsCreateGameOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
                        <Plus className="w-4 h-4 mr-2" />
                        Yangi o'yin
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Yangi o'yin yaratish</DialogTitle>
                        <DialogDescription>O'yin ma'lumotlarini to'ldiring</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        handleCreateGame(Object.fromEntries(formData));
                      }}>
                        <div className="space-y-4 py-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="game-title">O'yin nomi *</Label>
                              <Input id="game-title" name="title" required placeholder="Tovushlarni toping" />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="game-slug">Slug (URL) *</Label>
                              <Input id="game-slug" name="slug" required placeholder="sounds" pattern="[a-z0-9-]+" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="game-description">Tavsif *</Label>
                            <Textarea id="game-description" name="description" required placeholder="O'yin haqida qisqacha" />
                          </div>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="game-emoji">Emoji</Label>
                              <Input id="game-emoji" name="emoji" defaultValue="🎮" />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="game-points">Ball</Label>
                              <Input id="game-points" name="points" type="number" defaultValue="10" />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="game-difficulty">Daraja</Label>
                              <Select name="difficulty" defaultValue="Boshlang'ich">
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Boshlang'ich">Boshlang'ich</SelectItem>
                                  <SelectItem value="O'rta">O'rta</SelectItem>
                                  <SelectItem value="Murakkab">Murakkab</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="game-color">Rang (gradient)</Label>
                              <Input id="game-color" name="color" defaultValue="from-blue-400 to-blue-600" />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="game-status">Holati</Label>
                              <Select name="status" defaultValue="draft">
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">Faol</SelectItem>
                                  <SelectItem value="draft">Qoralama</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsCreateGameOpen(false)}>Bekor</Button>
                          <Button type="submit">Yaratish</Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>O'yin</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead>Daraja</TableHead>
                        <TableHead>Ball</TableHead>
                        <TableHead>Savollar</TableHead>
                        <TableHead>Holati</TableHead>
                        <TableHead className="text-right">Amallar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {gamesList.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                            Hozircha o'yinlar yo'q. Yangi o'yin yarating.
                          </TableCell>
                        </TableRow>
                      ) : gamesList.map((game) => (
                        <TableRow key={game.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{game.emoji || '🎮'}</span>
                              <div>
                                <div className="font-semibold">{game.title}</div>
                                <div className="text-sm text-gray-600 line-clamp-1">{game.description}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell><code className="text-xs bg-gray-100 px-2 py-1 rounded">{game.slug}</code></TableCell>
                          <TableCell>{game.difficulty || "Boshlang'ich"}</TableCell>
                          <TableCell>+{game.points ?? 10}</TableCell>
                          <TableCell>
                            <Button
                              variant="link"
                              className="p-0 h-auto font-semibold"
                              onClick={() => { setQuestionsGame(game); setIsQuestionsOpen(true); }}
                            >
                              {game.questions?.length ?? game.questionsCount ?? 0} ta
                            </Button>
                          </TableCell>
                          <TableCell>
                            <Badge variant={game.status === 'active' ? 'default' : 'secondary'}>
                              {game.status === 'active' ? 'Faol' : 'Qoralama'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => { setSelectedGameItem(game); setIsEditGameOpen(true); }}>
                                  <Edit className="w-4 h-4 mr-2" />Tahrirlash
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { setQuestionsGame(game); setIsQuestionsOpen(true); }}>
                                  <Target className="w-4 h-4 mr-2" />Savollar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteGame(game.id)}>
                                  <Trash2 className="w-4 h-4 mr-2" />O'chirish
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Create Parent Dialog */}
          {isCreateParentOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
                <h3 className="text-lg font-semibold mb-4">Yangi ota-ona yaratish</h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget as HTMLFormElement);
                  handleCreateParent(Object.fromEntries(fd as any));
                }}>
                  <div className="space-y-3">
                      <div>
                        <Label htmlFor="name">To'liq ism</Label>
                        <Input id="name" name="name" required />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required />
                      </div>
                      <div>
                        <Label htmlFor="password">Parol</Label>
                        <Input id="password" name="password" type="password" required />
                      </div>
                      <div>
                        <Label htmlFor="contact">Aloqa raqami</Label>
                        <Input id="contact" name="contact" placeholder="+998 90 123 45 67" />
                      </div>
                      <div className="flex justify-end gap-2 mt-4">
                        <Button type="button" variant="outline" onClick={()=>setIsCreateParentOpen(false)}>Bekor</Button>
                        <Button type="submit">Yaratish</Button>
                      </div>
                    </div>
                </form>
              </div>
            </div>
          )}

          {/* STUDENTS TAB */}

          {/* PARENTS TAB */}
          <TabsContent value="parents" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>Ota-onalarni boshqarish</CardTitle>
                    <CardDescription>Ushbu bo'limda ustoz yaratgan barcha ota-onalar ko'rsatiladi</CardDescription>
                  </div>
                  <div>
                    <Button onClick={() => setIsCreateParentOpen(true)} className="bg-indigo-600 text-white">
                      <Plus className="w-4 h-4 mr-2" />
                      Yangi ota-ona
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input placeholder="Ota-onalarni qidirish..." className="pl-10" />
                  </div>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {parents.length === 0 && (
                    <div className="text-gray-500">Hozircha ota-onalar mavjud emas.</div>
                  )}
                  {parents.map((p: any) => (
                    <Card key={p._id || p.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white font-semibold">
                              {String(p.name || p.email).split(' ').map((n: string) => n[0]).slice(0,2).join('')}
                            </div>
                            <div>
                              <h4 className="font-semibold">{p.name || p.email}</h4>
                              <p className="text-sm text-gray-600">{p.email}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-600">{p.contact || '-'}</div>
                            <div className="text-xs text-gray-400">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ''}</div>
                          </div>
                        </div>
                        {(parentStudentsMap[p.id || p._id] || []).length > 0 && (
                          <div className="mb-4 space-y-2">
                            <div className="text-sm font-medium text-gray-700">O'quvchilar:</div>
                            {(parentStudentsMap[p.id || p._id] || []).map((s: any) => (
                              <div key={s.id || s._id} className="flex items-center justify-between rounded border p-2 text-sm">
                                <div>
                                  <div className="font-medium">{s.name}</div>
                                  <div className="text-xs text-gray-500">
                                    {s.birthYear ? `${s.birthYear} y.` : ''} · {s.gender === 'female' ? 'Ayol' : s.gender === 'male' ? 'Erkak' : ''} · {s.group}-sinf
                                  </div>
                                  {s.email && <div className="text-xs text-blue-600">{s.email}</div>}
                                </div>
                                <div className="flex gap-1">
                                  <Button variant="ghost" size="sm" onClick={() => handleOpenEditStudentForParent(p, s)}>
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDeleteParentStudent(s)}>
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button size="sm" className="bg-green-600 text-white" onClick={() => handleOpenAddStudentForParent(p)}>
                            <Plus className="w-4 h-4 mr-1" /> O'quvchi qo'shish
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => { navigator.clipboard?.writeText(p.email || ''); toast.success('Email nusxalandi'); }}>
                            <Send className="w-4 h-4 mr-2" /> Kopiya
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleOpenEditParent(p)}>
                            <Edit className="w-4 h-4 mr-2" /> Tahrirlash
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteParent(p)}>
                            <Trash2 className="w-4 h-4 mr-2" /> O'chirish
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Parent Student Form Modal */}
          {isParentStudentFormOpen && parentForStudent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-semibold mb-1">
                  {editingParentStudent ? "O'quvchini tahrirlash" : "O'quvchi qo'shish"}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Ota-ona: {parentForStudent.name || parentForStudent.email}
                </p>
                <ParentStudentForm
                  isEdit={!!editingParentStudent}
                  initial={editingParentStudent ? {
                    name: editingParentStudent.name,
                    birthYear: editingParentStudent.birthYear,
                    gender: editingParentStudent.gender,
                    regionId: editingParentStudent.regionId,
                    regionName: editingParentStudent.regionName,
                    district: editingParentStudent.district,
                    schoolNumber: editingParentStudent.schoolNumber,
                    group: editingParentStudent.group,
                    email: editingParentStudent.email,
                  } : undefined}
                  onSubmit={handleSaveParentStudent}
                  onCancel={() => {
                    setIsParentStudentFormOpen(false);
                    setParentForStudent(null);
                    setEditingParentStudent(null);
                  }}
                  submitLabel={editingParentStudent ? "Saqlash" : "Qo'shish"}
                />
              </div>
            </div>
          )}

          {/* Edit Parent Modal */}
          {isEditParentOpen && selectedParent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
                <h3 className="text-lg font-semibold mb-4">Ota-ona ma'lumotlarini tahrirlash</h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget as HTMLFormElement);
                  handleUpdateParent(Object.fromEntries(fd as any));
                }}>
                  <div className="space-y-3">
                      <div>
                        <Label htmlFor="edit-name">To'liq ism</Label>
                        <Input id="edit-name" name="name" defaultValue={selectedParent.name || ''} required />
                      </div>
                      <div>
                        <Label htmlFor="edit-email">Email</Label>
                        <Input id="edit-email" name="email" type="email" defaultValue={selectedParent.email || ''} required />
                      </div>
                      <div>
                        <Label htmlFor="edit-password">Yangi parol</Label>
                        <Input id="edit-password" name="password" type="password" placeholder="O'zgartirmasangiz bo'sh qoldiring" />
                      </div>
                      <div>
                        <Label htmlFor="edit-contact">Aloqa raqami</Label>
                        <Input id="edit-contact" name="contact" defaultValue={selectedParent.contact || ''} placeholder="+998 90 123 45 67" />
                      </div>
                      <div className="flex justify-end gap-2 mt-4">
                        <Button type="button" variant="outline" onClick={()=>{ setIsEditParentOpen(false); setSelectedParent(null); }}>Bekor</Button>
                        <Button type="submit">Saqlash</Button>
                      </div>
                    </div>
                </form>
              </div>
            </div>
          )}
          <TabsContent value="students" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>O'quvchilarni boshqarish</CardTitle>
                    <CardDescription>Barcha o'quvchilar ro'yxati va boshqaruvi</CardDescription>
                  </div>
                  <Dialog open={isCreateStudentOpen} onOpenChange={setIsCreateStudentOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-green-600 to-blue-600">
                        <Plus className="w-4 h-4 mr-2" />
                        O'quvchi qo'shish
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Yangi o'quvchi qo'shish</DialogTitle>
                        <DialogDescription>O'quvchi ma'lumotlarini kiriting</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        handleCreateStudent(Object.fromEntries(formData));
                      }}>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="student-name">To'liq ism *</Label>
                            <Input id="student-name" name="name" required placeholder="Aziza Karimova" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="age">Yoshi *</Label>
                              <Input id="age" name="age" type="number" required placeholder="5" min="3" max="7" />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="group">Guruh *</Label>
                              <Select name="group" required>
                                <SelectTrigger>
                                  <SelectValue placeholder="Tanlang" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Gullar">Gullar</SelectItem>
                                  <SelectItem value="Quyoshlar">Quyoshlar</SelectItem>
                                  <SelectItem value="Yulduzlar">Yulduzlar</SelectItem>
                                  <SelectItem value="Bulutlar">Bulutlar</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="parent-name">Ota-ona F.I.O. *</Label>
                            <Input id="parent-name" name="parentName" required placeholder="Kamola Karimova" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="parent-contact">Aloqa raqami *</Label>
                            <Input id="parent-contact" name="parentContact" required placeholder="+998 90 123 45 67" />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsCreateStudentOpen(false)}>
                            Bekor qilish
                          </Button>
                          <Button type="submit">Qo'shish</Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {/* Search */}
                <div className="flex gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="O'quvchilarni qidirish..."
                      className="pl-10"
                    />
                  </div>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </div>

                {/* Students Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {students.map((student) => (
                    <Card key={student.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                              {student.avatar}
                            </div>
                            <div>
                              <h4 className="font-semibold">{student.name}</h4>
                              <p className="text-sm text-gray-600">{student.age} yosh • {student.group}</p>
                            </div>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => {
                                setSelectedStudent(student);
                                setIsEditStudentOpen(true);
                              }}>
                                <Edit className="w-4 h-4 mr-2" />
                                Tahrirlash
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Xabar yuborish
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteStudent(student.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                O'chirish
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">Progress</span>
                              <span className="font-semibold">{student.progress}%</span>
                            </div>
                            <Progress value={student.progress} className="h-2" />
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-center">
                            <div className="bg-blue-50 rounded-lg p-2">
                              <div className="text-lg font-bold text-blue-600">{student.lessonsCompleted}</div>
                              <div className="text-xs text-gray-600">Darslar</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-2">
                              <div className="text-lg font-bold text-green-600">{student.averageScore}</div>
                              <div className="text-xs text-gray-600">O'rtacha</div>
                            </div>
                          </div>

                          <div className="pt-3 border-t text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              <span>{student.parentName}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ASSIGNMENTS TAB */}
          <TabsContent value="assignments" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Topshiriqlar</CardTitle>
                    <CardDescription>Vazifalar va baholash</CardDescription>
                  </div>
                  <Button className="bg-gradient-to-r from-orange-600 to-red-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Yangi topshiriq
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {assignments.map((assignment) => (
                    <Card key={assignment.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                              assignment.status === 'graded' ? 'bg-green-100' :
                              assignment.status === 'overdue' ? 'bg-red-100' : 'bg-yellow-100'
                            }`}>
                              {assignment.status === 'graded' ? <CheckCircle className="w-6 h-6 text-green-600" /> :
                               assignment.status === 'overdue' ? <XCircle className="w-6 h-6 text-red-600" /> :
                               <Clock className="w-6 h-6 text-yellow-600" />}
                            </div>
                            <div>
                              <h4 className="font-semibold">{assignment.title}</h4>
                              <p className="text-sm text-gray-600">
                                Muddat: {new Date(assignment.dueDate).toLocaleDateString('uz-UZ')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-semibold">{assignment.submissionsCount}/{assignment.totalStudents}</div>
                              <div className="text-sm text-gray-600">topshirildi</div>
                            </div>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4 mr-2" />
                              Ko'rish
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CALENDAR TAB */}
          <TabsContent value="calendar">
            <Card>
              <CardHeader>
                <CardTitle>Darslar kalendari</CardTitle>
                <CardDescription>Rejalashtirilgan darslar va tadbirlar</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      className="rounded-md border"
                    />
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-semibold">Qabul rejasi</h3>
                    {loadingAppointments ? (
                      <div className="text-sm text-gray-500">Yuklanmoqda...</div>
                    ) : dayAppointments.length === 0 ? (
                      <div className="text-sm text-gray-500">Ushbu kunda qabul yo‘q</div>
                    ) : (
                      dayAppointments.map((a: any) => (
                        <Card key={a.id}>
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-2 h-12 bg-indigo-600 rounded-full" />
                              <div className="flex-1">
                                <div className="font-semibold">
                                  Qabul: {new Date(a.startAt).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })} -{" "}
                                  {new Date(a.endAt).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })}
                                </div>
                                <div className="text-sm text-gray-600">Ota-ona ID: {a.parentId}</div>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={async () => {
                                  try {
                                    const api = await import("../../services/api");
                                    await api.cancelAppointment(a.id);
                                    toast.success("Qabul bekor qilindi");
                                    await loadAppointmentsForDay(selectedDate);
                                  } catch (e: any) {
                                    toast.error(e?.response?.data?.message || "Bekor qilishda xato");
                                  }
                                }}
                              >
                                Bekor
                              </Button>
                            </div>
                            {a.note ? <div className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{a.note}</div> : null}
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* MESSAGES TAB */}
          <TabsContent value="messages">
            <Card>
              <CardHeader>
                <CardTitle>Xabarlar</CardTitle>
                <CardDescription>Ota-onalar bilan muloqot</CardDescription>
              </CardHeader>
              <CardContent>
                {parents.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Hozircha ota-onalar yo‘q</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {parents.map((p: any) => (
                      <Card key={p.id || p._id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="font-semibold">{p.name || p.email}</div>
                              <div className="text-sm text-gray-600">{p.email}</div>
                            </div>
                            <Button
                              size="sm"
                              className="bg-indigo-600 text-white relative"
                              onClick={() => {
                                setChatParent(p);
                                setChatOpen(true);
                              }}
                            >
                              Yozish
                              {unreadByParentId[String(p.id || p._id)] ? (
                                <span className="absolute -top-1 -right-1 inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                              ) : null}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {chatParent ? (
        <ChatDialog
          open={chatOpen}
          onOpenChange={(v) => {
            setChatOpen(v);
            if (!v) setChatParent(null);
          }}
          title={`Ota-ona bilan chat: ${chatParent.name || chatParent.email}`}
          description="Xabar yozing, tahrir qiling yoki o‘chiring"
          mode="teacher"
          parentId={String(chatParent.id || chatParent._id)}
          onViewed={(latestAt) => {
            const pid = String(chatParent.id || chatParent._id);
            if (latestAt) {
              localStorage.setItem(`lastSeenMessageAt:teacher:${pid}`, String(new Date(latestAt).getTime()));
            }
            setUnreadByParentId((prev) => ({ ...prev, [pid]: false }));
          }}
        />
      ) : null}

      {/* Edit Lesson Dialog */}
      <Dialog open={isEditLessonOpen} onOpenChange={setIsEditLessonOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Darsni tahrirlash</DialogTitle>
            <DialogDescription>Dars ma'lumotlarini yangilang</DialogDescription>
          </DialogHeader>
          {selectedLesson && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleUpdateLesson(Object.fromEntries(formData));
            }}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Dars nomi</Label>
                  <Input id="edit-title" name="title" defaultValue={selectedLesson.title} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-description">Tavsif</Label>
                  <Textarea id="edit-description" name="description" defaultValue={selectedLesson.description} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-duration">Davomiyligi (daqiqa)</Label>
                    <Input id="edit-duration" name="duration" type="number" defaultValue={selectedLesson.duration} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-difficulty">Qiyinlik darajasi</Label>
                    <Select name="difficulty" defaultValue={selectedLesson.difficulty}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Oson</SelectItem>
                        <SelectItem value="medium">O'rtacha</SelectItem>
                        <SelectItem value="hard">Qiyin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditLessonOpen(false)}>
                  Bekor qilish
                </Button>
                <Button type="submit">Saqlash</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <GameQuestionsManager
        gameId={questionsGame?.id ?? null}
        gameTitle={questionsGame?.title}
        open={isQuestionsOpen}
        onOpenChange={setIsQuestionsOpen}
        onSaved={loadLessonsAndGames}
      />

      {/* Edit Game Dialog */}
      <Dialog open={isEditGameOpen} onOpenChange={setIsEditGameOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>O'yinni tahrirlash</DialogTitle>
            <DialogDescription>O'yin ma'lumotlarini yangilang</DialogDescription>
          </DialogHeader>
          {selectedGameItem && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const raw = Object.fromEntries(formData);
              handleUpdateGame({
                title: raw.title,
                slug: raw.slug,
                description: raw.description,
                emoji: raw.emoji,
                color: raw.color,
                difficulty: raw.difficulty,
                points: Number(raw.points),
                status: raw.status,
              });
            }}>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-game-title">O'yin nomi</Label>
                    <Input id="edit-game-title" name="title" defaultValue={selectedGameItem.title} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-game-slug">Slug</Label>
                    <Input id="edit-game-slug" name="slug" defaultValue={selectedGameItem.slug} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-game-description">Tavsif</Label>
                  <Textarea id="edit-game-description" name="description" defaultValue={selectedGameItem.description} required />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-game-emoji">Emoji</Label>
                    <Input id="edit-game-emoji" name="emoji" defaultValue={selectedGameItem.emoji} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-game-points">Ball</Label>
                    <Input id="edit-game-points" name="points" type="number" defaultValue={selectedGameItem.points} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-game-status">Holati</Label>
                    <Select name="status" defaultValue={selectedGameItem.status}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Faol</SelectItem>
                        <SelectItem value="draft">Qoralama</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-game-color">Rang</Label>
                  <Input id="edit-game-color" name="color" defaultValue={selectedGameItem.color} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-game-difficulty">Daraja</Label>
                  <Select name="difficulty" defaultValue={selectedGameItem.difficulty}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Boshlang'ich">Boshlang'ich</SelectItem>
                      <SelectItem value="O'rta">O'rta</SelectItem>
                      <SelectItem value="Murakkab">Murakkab</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditGameOpen(false)}>Bekor</Button>
                <Button type="submit">Saqlash</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Student Dialog */}
      <Dialog open={isEditStudentOpen} onOpenChange={setIsEditStudentOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>O'quvchini tahrirlash</DialogTitle>
            <DialogDescription>O'quvchi ma'lumotlarini yangilang</DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleUpdateStudent(Object.fromEntries(formData));
            }}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-student-name">To'liq ism</Label>
                  <Input id="edit-student-name" name="name" defaultValue={selectedStudent.name} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-age">Yoshi</Label>
                    <Input id="edit-age" name="age" type="number" defaultValue={selectedStudent.age} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-group">Guruh</Label>
                    <Select name="group" defaultValue={selectedStudent.group}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Gullar">Gullar</SelectItem>
                        <SelectItem value="Quyoshlar">Quyoshlar</SelectItem>
                        <SelectItem value="Yulduzlar">Yulduzlar</SelectItem>
                        <SelectItem value="Bulutlar">Bulutlar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-parent-name">Ota-ona F.I.O.</Label>
                  <Input id="edit-parent-name" name="parentName" defaultValue={selectedStudent.parentName} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-parent-contact">Aloqa raqami</Label>
                  <Input id="edit-parent-contact" name="parentContact" defaultValue={selectedStudent.parentContact} required />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditStudentOpen(false)}>
                  Bekor qilish
                </Button>
                <Button type="submit">Saqlash</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Navbar } from "../components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from "../components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "../components/ui/alert-dialog";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel
} from "../components/ui/dropdown-menu";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "../components/ui/select";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "../components/ui/table";
import { Switch } from "../components/ui/switch";
import { 
  Users, BookOpen, Gamepad2, BarChart3, 
  Settings, Shield, Database, Activity,
  UserPlus, FileText, TrendingUp, AlertCircle,
  Edit, Trash2, MoreVertical, Search, Filter,
  Download, Upload, Eye, CheckCircle, XCircle,
  Lock, Unlock, RefreshCw, Server, HardDrive,
  Cpu, Mail, Bell, Archive, Plus, Key
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { createUser, getUsers, updateUser, deleteUser, getPendingRoleRequests, approveRoleRequest, rejectRoleRequest, getRoles, createRole, updateRole, deleteRoleById, toggleRole } from "../../services/api";
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'parent' | 'child';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  lastLogin: string;
  avatar: string;
}

interface Content {
  id: string;
  title: string;
  type: 'video' | 'audio' | 'document' | 'game';
  category: string;
  author: string;
  status: 'published' | 'draft' | 'pending';
  views: number;
  createdAt: string;
}

interface SystemSetting {
  id: string;
  key: string;
  value: string;
  category: 'general' | 'security' | 'performance' | 'notification';
  description: string;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isCreateContentOpen, setIsCreateContentOpen] = useState(false);
  const [isEditContentOpen, setIsEditContentOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);

  // Sample Data
  const [users, setUsers] = useState<User[]>([
    {
      id: "1",
      name: "Dilnoza Yo'ldosheva",
      email: "dilnoza@nutqmedia.uz",
      role: "teacher",
      status: "active",
      createdAt: "2026-01-15",
      lastLogin: "2026-04-16",
      avatar: "DY"
    },
    {
      id: "2",
      name: "Kamola Karimova",
      email: "kamola@nutqmedia.uz",
      role: "parent",
      status: "active",
      createdAt: "2026-01-20",
      lastLogin: "2026-04-15",
      avatar: "KK"
    },
    {
      id: "3",
      name: "Jamshid Rahimov",
      email: "jamshid@nutqmedia.uz",
      role: "teacher",
      status: "active",
      createdAt: "2026-02-01",
      lastLogin: "2026-04-14",
      avatar: "JR"
    },
  ]);

  const [content, setContent] = useState<Content[]>([
    {
      id: "1",
      title: "Tovushlar va harflar",
      type: "video",
      category: "Harflar",
      author: "Dilnoza Yo'ldosheva",
      status: "published",
      views: 245,
      createdAt: "2026-04-01"
    },
    {
      id: "2",
      title: "So'z o'yinlari",
      type: "game",
      category: "So'zlar",
      author: "Jamshid Rahimov",
      status: "published",
      views: 189,
      createdAt: "2026-04-05"
    },
    {
      id: "3",
      title: "Qiziqarli ertaklar",
      type: "audio",
      category: "Nutq",
      author: "Dilnoza Yo'ldosheva",
      status: "pending",
      views: 0,
      createdAt: "2026-04-10"
    },
  ]);

  // (users will be loaded via fetchUsers below)

  // filters
  const [roleFilter, setRoleFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);

  // Roles management
  const [rolesList, setRolesList] = useState<any[]>([]);
  const [isRolesOpen, setIsRolesOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [editingRole, setEditingRole] = useState<any | null>(null);

  const fetchRoles = async () => {
    try {
      const r = await getRoles();
      setRolesList(r ?? []);
    } catch (err) {
      console.warn('Failed to fetch roles');
    }
  };

  const fetchUsers = async (opts: { search?: string; role?: string; status?: string } = {}) => {
    try {
      const res = await getUsers({ page: 1, limit: 200, search: opts.search ?? searchQuery, role: opts.role ?? roleFilter, status: opts.status ?? statusFilter });
      const list = (res && (res.data ?? res)) || [];
      if (Array.isArray(list)) setUsers(list);
    } catch (err) {
      console.warn('Failed to fetch users');
    }
  };

  // fetch on mount
  useEffect(() => { fetchUsers(); fetchRoles(); }, []);

  // debounce search/filter
  useEffect(() => {
    const t = setTimeout(() => fetchUsers(), 300);
    return () => clearTimeout(t);
  }, [searchQuery, roleFilter, statusFilter]);

  // Load pending role-requests on mount
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      try {
        const res = await getPendingRoleRequests();
        const list = (res && (res.data ?? res)) || [];
        if (Array.isArray(list)) setPendingRequests(list);
      } catch (err) {
        console.warn('Failed to load pending role requests');
      }
    })();
  }, []);

  const refreshPending = async () => {
    try {
      const res = await getPendingRoleRequests();
      const list = (res && (res.data ?? res)) || [];
      setPendingRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('Failed to refresh pending role requests');
    }
  };

  const findPendingFor = (user: any) => {
    return pendingRequests.find((p: any) => {
      const pu = p.user || {};
      if (pu.email && user.email && pu.email === user.email) return true;
      if (p.userId && user.id && String(p.userId) === String(user.id)) return true;
      if (pu._id && user.id && String(pu._id) === String(user.id)) return true;
      return false;
    });
  };

  const [settings, setSettings] = useState<SystemSetting[]>([
    {
      id: "1",
      key: "max_upload_size",
      value: "100",
      category: "general",
      description: "Maksimal fayl hajmi (MB)"
    },
    {
      id: "2",
      key: "session_timeout",
      value: "3600",
      category: "security",
      description: "Sessiya vaqti (soniyalar)"
    },
    {
      id: "3",
      key: "cache_enabled",
      value: "true",
      category: "performance",
      description: "Kesh yoqilgan"
    },
  ]);

  // Statistics
  const stats = [
    { 
      title: "Jami foydalanuvchilar", 
      value: users.length.toString(), 
      change: "+12%", 
      icon: Users, 
      color: "text-blue-600", 
      bg: "bg-blue-50" 
    },
    { 
      title: "Faol ustozlar", 
      value: users.filter(u => u.role === 'teacher' && u.status === 'active').length.toString(), 
      change: "+5%", 
      icon: Shield, 
      color: "text-green-600", 
      bg: "bg-green-50" 
    },
    { 
      title: "Kontent materiallari", 
      value: content.length.toString(), 
      change: "+8%", 
      icon: BookOpen, 
      color: "text-purple-600", 
      bg: "bg-purple-50" 
    },
    { 
      title: "Tizim yuklanishi", 
      value: "78%", 
      change: "+3%", 
      icon: Activity, 
      color: "text-orange-600", 
      bg: "bg-orange-50" 
    },
  ];

  const userGrowthData = [
    { month: "Yanvar", users: 800, teachers: 40, parents: 720, children: 340 },
    { month: "Fevral", users: 900, teachers: 42, parents: 810, children: 360 },
    { month: "Mart", users: 1050, teachers: 44, parents: 945, children: 380 },
    { month: "Aprel", users: 1247, teachers: 45, parents: 1116, children: 346 },
  ];

  const contentStats = [
    { name: "Video", value: 45 },
    { name: "Audio", value: 30 },
    { name: "O'yinlar", value: 15 },
    { name: "Hujjatlar", value: 10 },
  ];

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];

  const systemHealth = [
    { metric: "CPU", value: 45, status: "healthy", max: 100 },
    { metric: "RAM", value: 68, status: "warning", max: 100 },
    { metric: "Disk", value: 78, status: "healthy", max: 100 },
    { metric: "Network", value: 92, status: "healthy", max: 100 },
  ];

  // CRUD Operations for Users
  const handleCreateUser = async (formData: any) => {
    console.log('handleCreateUser called', formData);
    try {
      let profileObj: any = undefined;
      if (formData.profile) {
        try {
          profileObj = JSON.parse(formData.profile);
        } catch (e) {
          // leave as string if not valid JSON
          profileObj = formData.profile;
        }
      }
      const res = await createUser(formData.name, formData.email, formData.password, formData.role, formData.contact, profileObj);
      // refresh list
      const list = await getUsers({ page: 1, limit: 100 });
      setUsers(list.data ?? list);
      setIsCreateUserOpen(false);
      toast.success("Foydalanuvchi muvaffaqiyatli yaratildi!");
    } catch (err) {
      console.error('Create user failed', err);
      toast.error('Foydalanuvchi yaratishda xato yuz berdi');
    }
  };

  const handleUpdateUser = async (formData: any) => {
    console.log('handleUpdateUser called', formData, 'selectedUser', selectedUser);
    if (!selectedUser) return;
    try {
      const patch: any = { name: formData.name, role: formData.role, email: formData.email, contact: formData.contact };
      if (formData.password) patch.password = formData.password;
      if (formData.profile) {
        try {
          patch.profile = JSON.parse(formData.profile);
        } catch (e) {
          patch.profile = formData.profile;
        }
      }
      await updateUser(selectedUser.id, patch);
      const list = await getUsers({ page: 1, limit: 100 });
      setUsers(list.data ?? list);
      setIsEditUserOpen(false);
      setSelectedUser(null);
      toast.success("Foydalanuvchi ma'lumotlari yangilandi!");
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Yangilashda xato';
      toast.error(msg);
    }
  };

  const handleDeleteUser = async (id: string) => {
    console.log('handleDeleteUser called', id);
    try {
      await deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success("Foydalanuvchi o'chirildi!");
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Ochirishda xato';
      toast.error(msg);
    }
  };

  const handleToggleUserStatus = async (id: string) => {
    console.log('handleToggleUserStatus called', id);
    try {
      const u = users.find(x => x.id === id);
      if (!u) return;
      const newStatus = u.status === 'active' ? 'suspended' : 'active';
      await updateUser(id, { status: newStatus });
      setUsers(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
      toast.success("Foydalanuvchi holati o'zgartirildi!");
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Holatni o\'zgartirishda xato';
      toast.error(msg);
    }
  };

  // CRUD Operations for Content
  const handleCreateContent = (formData: any) => {
    const newContent: Content = {
      id: Date.now().toString(),
      title: formData.title,
      type: formData.type,
      category: formData.category,
      author: "Administrator",
      status: formData.status || "draft",
      views: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setContent([...content, newContent]);
    setIsCreateContentOpen(false);
    toast.success("Kontent muvaffaqiyatli yaratildi!");
  };

  const handleUpdateContent = (formData: any) => {
    if (!selectedContent) return;
    const updatedContent = content.map(item =>
      item.id === selectedContent.id ? { ...item, ...formData } : item
    );
    setContent(updatedContent);
    setIsEditContentOpen(false);
    setSelectedContent(null);
    toast.success("Kontent yangilandi!");
  };

  const handleDeleteContent = (id: string) => {
    setContent(content.filter(item => item.id !== id));
    toast.success("Kontent o'chirildi!");
  };

  // Role request handlers (inline approvals)
  const handleApproveRequest = async (req: any) => {
    console.log('handleApproveRequest called', req);
    try {
      await approveRoleRequest(req._id || req.id);
      toast.success(`${req.user?.name || req.userEmail || req.email || 'Foydalanuvchi'} roliga ruxsat berildi`);
      // update local user list if present
      setUsers(prev => prev.map(u => {
        if (req.user && (String(req.user._id || req.user.id) === String(u.id) || String(req.user._id) === String(u._id))) {
          return { ...u, role: req.requestedRole };
        }
        if (u.email && req.user && u.email === req.user.email) {
          return { ...u, role: req.requestedRole };
        }
        return u;
      }));
      // remove from pending
      setPendingRequests(prev => prev.filter(p => (p._id || p.id) !== (req._id || req.id)));
      // refresh users from API
      try { await fetchUsers(); } catch (_) {}
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Tasdiqlashda xato';
      toast.error(msg);
    }
  };

  const handleRejectRequest = async (req: any) => {
    console.log('handleRejectRequest called', req);
    try {
      await rejectRoleRequest(req._id || req.id);
      toast.success(`${req.user?.name || req.userEmail || req.email || 'Foydalanuvchi'} radd etildi`);
      setPendingRequests(prev => prev.filter(p => (p._id || p.id) !== (req._id || req.id)));
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Rad etishda xato';
      toast.error(msg);
    }
  };

  const handleApproveContent = (id: string) => {
    const updatedContent = content.map(item =>
      item.id === id ? { ...item, status: 'published' as const } : item
    );
    setContent(updatedContent);
    toast.success("Kontent tasdiqlandi!");
  };

  // System Operations
  const handleBackup = () => {
    toast.success("Backup yaratilmoqda...");
    setTimeout(() => toast.success("Backup muvaffaqiyatli yaratildi!"), 2000);
  };

  const handleClearCache = () => {
    toast.success("Kesh tozalanmoqda...");
    setTimeout(() => toast.success("Kesh tozalandi!"), 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Administrator boshqaruv paneli</h1>
            <p className="text-gray-600">To'liq platforma boshqaruvi va monitoring</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleBackup}>
              <Download className="w-4 h-4 mr-2" />
              Backup
            </Button>
            <Button variant="outline" onClick={handleClearCache}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Kesh tozalash
            </Button>
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                  <Settings className="w-4 h-4 mr-2" />
                  Sozlamalar
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Tizim sozlamalari</DialogTitle>
                  <DialogDescription>Global platforma sozlamalari</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {settings.map((setting) => (
                    <div key={setting.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{setting.key}</h4>
                        <p className="text-sm text-gray-600">{setting.description}</p>
                        <Badge variant="outline" className="mt-2">{setting.category}</Badge>
                      </div>
                      <Input 
                        defaultValue={setting.value} 
                        className="w-32"
                        onChange={(e) => {
                          const updated = settings.map(s =>
                            s.id === setting.id ? { ...s, value: e.target.value } : s
                          );
                          setSettings(updated);
                        }}
                      />
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
                    Bekor qilish
                  </Button>
                  <Button onClick={() => {
                    setIsSettingsOpen(false);
                    toast.success("Sozlamalar saqlandi!");
                  }}>
                    Saqlash
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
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
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 max-w-4xl">
            <TabsTrigger value="users">Foydalanuvchilar</TabsTrigger>
            <TabsTrigger value="content">Kontent</TabsTrigger>
            <TabsTrigger value="analytics">Analitika</TabsTrigger>
            <TabsTrigger value="system">Tizim</TabsTrigger>
            <TabsTrigger value="security">Xavfsizlik</TabsTrigger>
            <TabsTrigger value="logs">Loglar</TabsTrigger>
          </TabsList>

          {/* USERS TAB */}
          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>Foydalanuvchilarni boshqarish</CardTitle>
                    <CardDescription>To'liq CRUD operatsiyalari</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button onClick={() => navigate('/admin/role-requests')} variant="outline">Role requests</Button>
                    <Dialog open={isRolesOpen} onOpenChange={(v) => { setIsRolesOpen(v); if (v) fetchRoles(); }}>
                      <DialogTrigger asChild>
                        <Button variant="outline">Roles</Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Rolni boshqarish</DialogTitle>
                          <DialogDescription>Yangi rol qo'shing yoki mavjudlarni tahrirlang</DialogDescription>
                        </DialogHeader>
                        <div className="p-4 space-y-4">
                          <form onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                              if (editingRole) {
                                await updateRole(editingRole.id, { name: newRoleName, description: newRoleDesc });
                                toast.success('Rol yangilandi');
                                setEditingRole(null);
                              } else {
                                await createRole(newRoleName, newRoleDesc, true);
                                toast.success('Rol yaratildi');
                              }
                              setNewRoleName(''); setNewRoleDesc('');
                              await fetchRoles();
                            } catch (err: any) {
                              toast.error(err?.response?.data?.message || 'Xato');
                            }
                          }}>
                            <div className="grid grid-cols-2 gap-3">
                              <Input placeholder="Rol nomi" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} required />
                              <Input placeholder="Tavsif (ixtiyoriy)" value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} />
                            </div>
                            <div className="flex justify-end mt-3">
                              <Button type="submit">{editingRole ? 'Saqlash' : 'Yaratish'}</Button>
                            </div>
                          </form>

                          <div className="border rounded-lg overflow-hidden">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Rol</TableHead>
                                  <TableHead>Tavsif</TableHead>
                                  <TableHead>Faol</TableHead>
                                  <TableHead className="text-right">Amallar</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {rolesList.map((r) => (
                                  <TableRow key={r.id}>
                                    <TableCell>{r.name}</TableCell>
                                    <TableCell>{r.description ?? '-'}</TableCell>
                                    <TableCell>
                                      <Badge variant={r.active ? 'default' : 'secondary'}>{r.active ? 'Faol' : 'Nofaol'}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <div className="flex items-center justify-end gap-2">
                                        <Button size="sm" onClick={async () => { try { await toggleRole(r.id); toast.success('Rol holati yangilandi'); await fetchRoles(); } catch (err:any){ toast.error(err?.response?.data?.message||'Xato'); } }}>{r.active ? 'Deactivate' : 'Activate'}</Button>
                                        <Button size="sm" onClick={() => { setEditingRole(r); setNewRoleName(r.name); setNewRoleDesc(r.description ?? ''); }}>Edit</Button>
                                        <AlertDialog>
                                          <AlertDialogTrigger asChild>
                                            <Button size="sm" variant="destructive">Delete</Button>
                                          </AlertDialogTrigger>
                                          <AlertDialogContent>
                                            <AlertDialogHeader>
                                              <AlertDialogTitle>Ishonchingiz komilmi?</AlertDialogTitle>
                                              <AlertDialogDescription>Rolni o'chirishni tasdiqlaysizmi?</AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                              <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
                                              <AlertDialogAction onClick={async () => { try { await deleteRoleById(r.id); toast.success('Rol o\'chirildi'); await fetchRoles(); } catch (err:any) { toast.error(err?.response?.data?.message||'Xato'); } }}>O'chirish</AlertDialogAction>
                                            </AlertDialogFooter>
                                          </AlertDialogContent>
                                        </AlertDialog>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsRolesOpen(false)}>Yopish</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Dialog open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Yangi foydalanuvchi
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Yangi foydalanuvchi yaratish</DialogTitle>
                        <DialogDescription>Foydalanuvchi ma'lumotlarini kiriting</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        handleCreateUser(Object.fromEntries(formData));
                      }}>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">To'liq ism *</Label>
                            <Input id="name" name="name" required placeholder="Ism Familiya" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input id="email" name="email" type="email" required placeholder="email@nutqmedia.uz" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="contact">Aloqa (telefon)</Label>
                            <Input id="contact" name="contact" type="text" placeholder="+998 90 123 45 67" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="role">Rol *</Label>
                            <Select name="role" required>
                              <SelectTrigger>
                                <SelectValue placeholder="Tanlang" />
                              </SelectTrigger>
                              <SelectContent>
                                {rolesList && rolesList.length > 0 ? (
                                  rolesList.map((r) => (
                                    <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                                  ))
                                ) : (
                                  <>
                                    <SelectItem value="admin">Administrator</SelectItem>
                                    <SelectItem value="teacher">Ustoz</SelectItem>
                                    <SelectItem value="parent">Ota-ona</SelectItem>
                                    <SelectItem value="child">O'quvchi</SelectItem>
                                  </>
                                )}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="password">Parol *</Label>
                            <Input id="password" name="password" type="password" required placeholder="••••••••" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="profile">Rolga oid ma'lumot (JSON)</Label>
                            <Textarea id="profile" name="profile" placeholder='{"department":"Math","qualification":"PhD"}' />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsCreateUserOpen(false)}>
                            Bekor qilish
                          </Button>
                          <Button type="submit">Yaratish</Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Search */}
                <div className="flex gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Foydalanuvchilarni qidirish..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={roleFilter ?? 'all'} onValueChange={(v) => setRoleFilter(v === 'all' ? undefined : v)}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Rol filtri" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Hammasi</SelectItem>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="teacher">Ustoz</SelectItem>
                        <SelectItem value="parent">Ota-ona</SelectItem>
                        <SelectItem value="child">O'quvchi</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={statusFilter ?? 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? undefined : v)}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Holat" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Hammasi</SelectItem>
                        <SelectItem value="active">Faol</SelectItem>
                        <SelectItem value="inactive">Nofaol</SelectItem>
                        <SelectItem value="suspended">To'xtatilgan</SelectItem>
                      </SelectContent>
                    </Select>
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

                {/* Users Table */}
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Foydalanuvchi</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Rol</TableHead>
                        <TableHead>Holat</TableHead>
                        <TableHead>Ro'yxatdan o'tgan</TableHead>
                        <TableHead>Oxirgi kirish</TableHead>
                        <TableHead className="text-right">Amallar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                                {user.avatar}
                              </div>
                              <div>
                                <div className="font-semibold">{user.name}</div>
                                  {user.profile ? (
                                    <div className="text-sm text-gray-600 mt-1">
                                      {Object.keys(user.profile).slice(0,2).map((k)=> (
                                        <span key={k} className="mr-3">{k}: <strong>{String(user.profile[k])}</strong></span>
                                      ))}
                                    </div>
                                  ) : null}
                                  {(() => {
                                  const pend = findPendingFor(user);
                                  if (pend) {
                                    return (
                                      <div className="mt-1 flex items-center gap-2">
                                        <div className="text-sm text-gray-600">Requested role: <span className="font-medium">{pend.requestedRole}</span></div>
                                        <Button size="sm" onClick={() => handleApproveRequest(pend)} className="ml-2 bg-black text-white">Approve</Button>
                                        <Button size="sm" variant="destructive" onClick={() => handleRejectRequest(pend)}>Reject</Button>
                                      </div>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {user.role === 'admin' ? '👑 Admin' :
                               user.role === 'teacher' ? '👩‍🏫 Ustoz' :
                               user.role === 'parent' ? '👨‍👩‍👧 Ota-ona' : "👶 O'quvchi"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={
                              user.status === 'active' ? 'default' :
                              user.status === 'inactive' ? 'secondary' : 'destructive'
                            }>
                              {user.status === 'active' ? 'Faol' :
                               user.status === 'inactive' ? 'Nofaol' : 'To\'xtatilgan'}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(user.createdAt).toLocaleDateString('uz-UZ')}</TableCell>
                          <TableCell>{user.lastLogin !== '-' ? new Date(user.lastLogin).toLocaleDateString('uz-UZ') : '-'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button size="sm" variant="ghost" onClick={() => { console.log('edit-button click', user); setSelectedUser(user); setIsEditUserOpen(true); }}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => { console.log('delete-button click', user); if (confirm('Foydalanuvchini o\'chirishni tasdiqlaysizmi?')) handleDeleteUser(user.id); }}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => { console.log('toggle-button click', user); handleToggleUserStatus(user.id); }}>
                                {user.status === 'active' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Amallar</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => { setSelectedUser(user); setIsEditUserOpen(true); }}>
                                    <Edit className="w-4 h-4 mr-2" />
                                    Tahrirlash
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleToggleUserStatus(user.id)}>
                                    {user.status === 'active' ? (
                                      <>
                                        <Lock className="w-4 h-4 mr-2" />
                                        Bloklash
                                      </>
                                    ) : (
                                      <>
                                        <Unlock className="w-4 h-4 mr-2" />
                                        Aktivlashtirish
                                      </>
                                    )}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Key className="w-4 h-4 mr-2" />
                                    Parolni tiklash
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Mail className="w-4 h-4 mr-2" />
                                    Email yuborish
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-600">
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        O'chirish
                                      </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Ishonchingiz komilmi?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Bu amalni qaytarib bo'lmaydi. Foydalanuvchi butunlay o'chiriladi.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteUser(user.id)}>
                                          O'chirish
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CONTENT TAB */}
          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <CardTitle>Kontent boshqaruvi</CardTitle>
                    <CardDescription>Platformadagi barcha kontent</CardDescription>
                  </div>
                  <Dialog open={isCreateContentOpen} onOpenChange={setIsCreateContentOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-green-600 to-blue-600">
                        <Plus className="w-4 h-4 mr-2" />
                        Yangi kontent
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Yangi kontent yaratish</DialogTitle>
                        <DialogDescription>Kontent ma'lumotlarini kiriting</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        handleCreateContent(Object.fromEntries(formData));
                      }}>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="content-title">Sarlavha *</Label>
                            <Input id="content-title" name="title" required placeholder="Kontent nomi" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="content-type">Turi *</Label>
                              <Select name="type" required>
                                <SelectTrigger>
                                  <SelectValue placeholder="Tanlang" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="video">Video</SelectItem>
                                  <SelectItem value="audio">Audio</SelectItem>
                                  <SelectItem value="document">Hujjat</SelectItem>
                                  <SelectItem value="game">O'yin</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="content-category">Kategoriya *</Label>
                              <Select name="category" required>
                                <SelectTrigger>
                                  <SelectValue placeholder="Tanlang" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Harflar">Harflar</SelectItem>
                                  <SelectItem value="Tovushlar">Tovushlar</SelectItem>
                                  <SelectItem value="So'zlar">So'zlar</SelectItem>
                                  <SelectItem value="Nutq">Nutq</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="content-file">Fayl yuklash *</Label>
                            <Input id="content-file" name="file" type="file" required />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="content-status">Holat</Label>
                            <Select name="status" defaultValue="draft">
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="draft">Qoralama</SelectItem>
                                <SelectItem value="published">Nashr qilingan</SelectItem>
                                <SelectItem value="pending">Kutilmoqda</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsCreateContentOpen(false)}>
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
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Kontent</TableHead>
                        <TableHead>Turi</TableHead>
                        <TableHead>Kategoriya</TableHead>
                        <TableHead>Muallif</TableHead>
                        <TableHead>Ko'rishlar</TableHead>
                        <TableHead>Holat</TableHead>
                        <TableHead className="text-right">Amallar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {content.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="font-semibold">{item.title}</div>
                            <div className="text-sm text-gray-600">
                              {new Date(item.createdAt).toLocaleDateString('uz-UZ')}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {item.type === 'video' ? '📹' :
                               item.type === 'audio' ? '🎵' :
                               item.type === 'game' ? '🎮' : '📄'} {item.type}
                            </Badge>
                          </TableCell>
                          <TableCell>{item.category}</TableCell>
                          <TableCell>{item.author}</TableCell>
                          <TableCell>{item.views}</TableCell>
                          <TableCell>
                            <Badge variant={
                              item.status === 'published' ? 'default' :
                              item.status === 'pending' ? 'secondary' : 'outline'
                            }>
                              {item.status === 'published' ? 'Nashr qilingan' :
                               item.status === 'pending' ? 'Kutilmoqda' : 'Qoralama'}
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
                                <DropdownMenuItem>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Ko'rish
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  setSelectedContent(item);
                                  setIsEditContentOpen(true);
                                }}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Tahrirlash
                                </DropdownMenuItem>
                                {item.status === 'pending' && (
                                  <DropdownMenuItem onClick={() => handleApproveContent(item.id)}>
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Tasdiqlash
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem>
                                  <Archive className="w-4 h-4 mr-2" />
                                  Arxivlash
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-red-600"
                                  onClick={() => handleDeleteContent(item.id)}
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

          {/* ANALYTICS TAB */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Foydalanuvchilar o'sishi</CardTitle>
                  <CardDescription>Oylik statistika</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={userGrowthData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="users" stroke="#8b5cf6" name="Jami" />
                      <Line type="monotone" dataKey="teachers" stroke="#3b82f6" name="Ustozlar" />
                      <Line type="monotone" dataKey="parents" stroke="#10b981" name="Ota-onalar" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Kontent taqsimoti</CardTitle>
                  <CardDescription>Tur bo'yicha</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={contentStats}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {contentStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* SYSTEM TAB */}
          <TabsContent value="system" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tizim holati</CardTitle>
                  <CardDescription>Server resurslari</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {systemHealth.map((item, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {item.metric === 'CPU' ? <Cpu className="w-4 h-4" /> :
                           item.metric === 'RAM' ? <Database className="w-4 h-4" /> :
                           item.metric === 'Disk' ? <HardDrive className="w-4 h-4" /> :
                           <Server className="w-4 h-4" />}
                          <span className="font-medium">{item.metric}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{item.value}%</span>
                          <div className={`w-3 h-3 rounded-full ${
                            item.status === 'healthy' ? 'bg-green-500' :
                            item.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                          }`} />
                        </div>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${
                            item.status === 'healthy' ? 'bg-green-500' :
                            item.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tizim operatsiyalari</CardTitle>
                  <CardDescription>Xizmat amallar</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" variant="outline" onClick={handleBackup}>
                    <Download className="w-4 h-4 mr-2" />
                    Backup yaratish
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Backup yuklash
                  </Button>
                  <Button className="w-full justify-start" variant="outline" onClick={handleClearCache}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Kesh tozalash
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Database className="w-4 h-4 mr-2" />
                    Ma'lumotlar bazasini optimallashtirish
                  </Button>
                  <Button className="w-full justify-start" variant="outline" onClick={() => navigate("/analytics")}>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    To'liq hisobot
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* SECURITY TAB */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Xavfsizlik sozlamalari</CardTitle>
                <CardDescription>Platforma himoyasi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">Ikki faktorli autentifikatsiya</h4>
                    <p className="text-sm text-gray-600">Qo'shimcha xavfsizlik qatlami</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">Parol murakkabligi</h4>
                    <p className="text-sm text-gray-600">Majburiy murakkab parollar</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">Sessiya vaqti</h4>
                    <p className="text-sm text-gray-600">Avtomatik chiqish vaqti</p>
                  </div>
                  <Select defaultValue="3600">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1800">30 daqiqa</SelectItem>
                      <SelectItem value="3600">1 soat</SelectItem>
                      <SelectItem value="7200">2 soat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">IP bloklash</h4>
                    <p className="text-sm text-gray-600">Shubhali IP manzillarni bloklash</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* LOGS TAB */}
          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle>Tizim loglari</CardTitle>
                <CardDescription>Faoliyat tarixi</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { time: "2026-04-16 10:30", user: "admin@nutqmedia.uz", action: "Yangi foydalanuvchi yaratdi", type: "success" },
                    { time: "2026-04-16 09:15", user: "dilnoza@nutqmedia.uz", action: "Dars tahrirlandi", type: "info" },
                    { time: "2026-04-16 08:45", user: "system", action: "Backup yaratildi", type: "success" },
                    { time: "2026-04-15 18:20", user: "admin@nutqmedia.uz", action: "Sozlamalar o'zgartirildi", type: "warning" },
                  ].map((log, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className={`w-2 h-2 rounded-full ${
                        log.type === 'success' ? 'bg-green-500' :
                        log.type === 'warning' ? 'bg-yellow-500' :
                        log.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                      }`} />
                      <div className="flex-1">
                        <div className="font-medium">{log.action}</div>
                        <div className="text-sm text-gray-600">{log.user}</div>
                      </div>
                      <div className="text-sm text-gray-600">{log.time}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Foydalanuvchini tahrirlash</DialogTitle>
            <DialogDescription>Ma'lumotlarni yangilang</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleUpdateUser(Object.fromEntries(formData));
            }}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">To'liq ism</Label>
                  <Input id="edit-name" name="name" defaultValue={selectedUser.name} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email</Label>
                  <Input id="edit-email" name="email" type="email" defaultValue={selectedUser.email} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contact">Aloqa (telefon)</Label>
                  <Input id="edit-contact" name="contact" defaultValue={(selectedUser as any).contact || ''} placeholder="+998 90 123 45 67" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-password">Yangi parol (ixtiyoriy)</Label>
                  <Input id="edit-password" name="password" type="password" placeholder="Agar o'zgartirmoqchi bo'lsangiz kiriting" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-role">Rol</Label>
                  <Select name="role" defaultValue={selectedUser.role}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {rolesList && rolesList.length > 0 ? (
                        rolesList.map((r) => (
                          <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                        ))
                      ) : (
                        <>
                          <SelectItem value="admin">Administrator</SelectItem>
                          <SelectItem value="teacher">Ustoz</SelectItem>
                          <SelectItem value="parent">Ota-ona</SelectItem>
                          <SelectItem value="child">O'quvchi</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-profile">Rolga oid ma'lumot (JSON)</Label>
                    <Textarea id="edit-profile" name="profile" defaultValue={selectedUser && (selectedUser as any).profile ? JSON.stringify((selectedUser as any).profile) : ''} placeholder='{"department":"Math"}' />
                  </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditUserOpen(false)}>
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

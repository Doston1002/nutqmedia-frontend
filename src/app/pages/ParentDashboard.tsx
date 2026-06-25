import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { getMyTeachers, getParentChildProgress } from "../../services/api";
import { Navbar } from "../components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { 
  User, TrendingUp, Award, Calendar, 
  BookOpen, Gamepad2, MessageSquare, Bell,
  CheckCircle2, Clock, AlertCircle 
} from "lucide-react";
import { motion } from "motion/react";
import { ChatDialog } from "../components/ChatDialog";
import { AppointmentDialog } from "../components/AppointmentDialog";
import { fetchSessionUser } from "../../utils/auth";

const STAT_META: Record<string, { icon: typeof BookOpen; color: string; bg: string }> = {
  lessons: { icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
  games: { icon: Gamepad2, color: "text-purple-600", bg: "bg-purple-50" },
  score: { icon: Award, color: "text-green-600", bg: "bg-green-50" },
  activity: { icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
};

export function ParentDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [apptOpen, setApptOpen] = useState(false);
  const [teacherInfo, setTeacherInfo] = useState<{ id: string; name: string; email?: string; contact?: string } | null>(null);
  const [hasUnreadMessage, setHasUnreadMessage] = useState(false);
  const [childData, setChildData] = useState({
    name: "O'quvchi",
    age: 0,
    group: "",
    teacher: "",
    overallProgress: 0,
    avatar: "??"
  });
  const [stats, setStats] = useState<Array<{ title: string; value: string; percentage: number; icon: typeof BookOpen; color: string; bg: string }>>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getParentChildProgress();
        if (data.childData) {
          setChildData({
            name: data.childData.name || "O'quvchi",
            age: data.childData.age ?? 0,
            group: data.childData.group || "",
            teacher: data.childData.teacher || "",
            overallProgress: data.childData.overallProgress ?? 0,
            avatar: data.childData.avatar || data.childData.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || "??",
          });
        }
        if (Array.isArray(data.stats)) {
          setStats(data.stats.map((s: any) => {
            const meta = STAT_META[s.key] || STAT_META.activity;
            return {
              title: s.title,
              value: s.value,
              percentage: s.percentage ?? 0,
              icon: meta.icon,
              color: meta.color,
              bg: meta.bg,
            };
          }));
        }
        setRecentActivities(data.recentActivities ?? []);
        try {
          const teachers = await getMyTeachers();
          const list = Array.isArray(teachers) ? teachers : teachers?.data || [];
          const tid = data?.childData?.teacher;
          const found = list.find((t: any) => String(t.id) === String(tid)) || list[0] || null;
          setTeacherInfo(found ? { id: found.id, name: found.name, email: found.email, contact: found.contact } : null);
        } catch {}
      } catch (e) {
        console.error('Failed to load parent progress', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!teacherInfo?.id) return;
    let active = true;
    const key = `lastSeenMessageAt:parent:${teacherInfo.id}`;
    const poll = async () => {
      try {
        const api = await import("../../services/api");
        const me = await fetchSessionUser();
        const threads = await api.getMessageThreads();
        const arr = Array.isArray(threads) ? threads : threads?.data || [];
        const thread = arr.find((t: any) => String(t?.teacher?.id) === String(teacherInfo.id));
        if (!thread?.latestMessageAt || !active) return;
        const latestAt = new Date(thread.latestMessageAt).getTime();
        const lastSeenAt = Number(localStorage.getItem(key) || 0);
        const isIncoming = String(thread.latestSenderId || "") !== String(me?.id || "");
        setHasUnreadMessage(isIncoming && latestAt > lastSeenAt);
      } catch {}
    };
    poll();
    const id = window.setInterval(poll, 10000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [teacherInfo?.id]);

  const upcomingTasks = [
    { title: "Uy vazifasi: Hikoya o'qish", dueDate: "2026-04-18", priority: "high" },
    { title: "Video dars: Harflar", dueDate: "2026-04-19", priority: "medium" },
    { title: "Mashq: So'z yasash", dueDate: "2026-04-20", priority: "low" },
  ];

  const weeklyProgress = [
    { day: "Dush", value: 80 },
    { day: "Sesh", value: 90 },
    { day: "Chor", value: 75 },
    { day: "Pay", value: 85 },
    { day: "Jum", value: 95 },
    { day: "Shan", value: 70 },
    { day: "Yak", value: 85 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Ota-ona paneli</h1>
          <p className="text-gray-600">Farzandingiz rivojlanishini kuzating</p>
        </div>

        {/* Child Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <span className="text-3xl font-bold">{childData.avatar}</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-1">{childData.name}</h2>
                    <p className="text-white/90 mb-1">{childData.age} yosh • {childData.group}</p>
                    <p className="text-white/80 text-sm">Ustoz: {childData.teacher}</p>
                  </div>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 min-w-[200px]">
                  <div className="text-sm text-white/90 mb-2">Umumiy progress</div>
                  <div className="text-3xl font-bold mb-2">{childData.overallProgress}%</div>
                  <Progress value={childData.overallProgress} className="h-2 bg-white/30" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {loading && stats.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-8">Ma'lumotlar yuklanmoqda...</div>
          ) : null}
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <span className="text-2xl font-bold">{stat.value}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{stat.title}</p>
                  <Progress value={stat.percentage} className="h-2" />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-end mb-4">
              <Button onClick={() => {
                const name = prompt("O'quvchi ismi");
                if (!name) return;
                const age = parseInt(prompt("Yoshi (son)") || '0');
                const group = prompt("Guruh") || '';
                (async ()=>{
                  try {
                    const api = await import('../../services/api');
                    await api.createStudentAsParent(name, age, group);
                    alert('O' + "quvchi yaratildi");
                  } catch (e) { console.error(e); alert('Xato'); }
                })();
              }} className="bg-indigo-600 text-white">
                Yangi o'quvchi
              </Button>
            </div>
            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle>So'nggi faoliyat</CardTitle>
                <CardDescription>Oxirgi bajarilgan topshiriqlar va natijalar</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="all">
                  <TabsList className="mb-4">
                    <TabsTrigger value="all">Barchasi</TabsTrigger>
                    <TabsTrigger value="lessons">Darslar</TabsTrigger>
                    <TabsTrigger value="games">O'yinlar</TabsTrigger>
                    <TabsTrigger value="homework">Uy vazifasi</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="all" className="space-y-3">
                    {recentActivities.map((activity, index) => (
                      <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              activity.status === 'completed' ? 'bg-green-100' :
                              activity.status === 'pending' ? 'bg-yellow-100' : 'bg-gray-100'
                            }`}>
                              {activity.status === 'completed' ? 
                                <CheckCircle2 className="w-5 h-5 text-green-600" /> :
                                activity.status === 'pending' ? 
                                <Clock className="w-5 h-5 text-yellow-600" /> :
                                <AlertCircle className="w-5 h-5 text-gray-600" />
                              }
                            </div>
                            <div>
                              <h4 className="font-semibold mb-1">{activity.title}</h4>
                              <p className="text-sm text-gray-600">
                                {new Date(activity.date).toLocaleDateString('uz-UZ', { 
                                  day: 'numeric', 
                                  month: 'long' 
                                })}
                              </p>
                            </div>
                          </div>
                          {activity.status === 'completed' && (
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Award 
                                  key={i} 
                                  className={`w-4 h-4 ${
                                    i < activity.score ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                                  }`} 
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        {activity.feedback && (
                          <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
                            <p className="text-sm text-blue-900">{activity.feedback}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </TabsContent>
                  
                  <TabsContent value="lessons">
                    {recentActivities.filter(a => a.type === 'lesson').map((activity, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-semibold">{activity.title}</h4>
                        <p className="text-sm text-gray-600">{activity.date}</p>
                      </div>
                    ))}
                  </TabsContent>
                  
                  <TabsContent value="games">
                    {recentActivities.filter(a => a.type === 'game').map((activity, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-semibold">{activity.title}</h4>
                        <p className="text-sm text-gray-600">{activity.date}</p>
                      </div>
                    ))}
                  </TabsContent>
                  
                  <TabsContent value="homework">
                    {recentActivities.filter(a => a.type === 'homework').map((activity, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-semibold">{activity.title}</h4>
                        <p className="text-sm text-gray-600">{activity.date}</p>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Weekly Progress Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Haftalik faollik</CardTitle>
                <CardDescription>Oxirgi 7 kunlik natijalar</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weeklyProgress.map((day, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{day.day}</span>
                        <span className="text-gray-600">{day.value}%</span>
                      </div>
                      <Progress value={day.value} className="h-3" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Tasks */}
            <Card>
              <CardHeader>
                <CardTitle>Kelayotgan topshiriqlar</CardTitle>
                <CardDescription>{upcomingTasks.length} ta vazifa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingTasks.map((task, index) => (
                  <div key={index} className="border rounded-lg p-3 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm pr-2">{task.title}</h4>
                      <Badge variant={
                        task.priority === 'high' ? 'destructive' :
                        task.priority === 'medium' ? 'default' : 'secondary'
                      } className="text-xs">
                        {task.priority === 'high' ? 'Muhim' :
                         task.priority === 'medium' ? 'O\'rtacha' : 'Past'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(task.dueDate).toLocaleDateString('uz-UZ')}</span>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  Barchasini ko'rish
                </Button>
              </CardContent>
            </Card>

            {/* Teacher Communication */}
            <Card>
                <CardHeader>
                <CardTitle>Ustoz bilan aloqa</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                    DY
                  </div>
                  <div>
                    <h4 className="font-semibold">{teacherInfo?.name || childData.teacher}</h4>
                    <p className="text-sm text-gray-600">Ustoz</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Button className="w-full relative" variant="outline" onClick={() => setChatOpen(true)} disabled={!teacherInfo?.id}>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Xabar yuborish
                    {hasUnreadMessage ? (
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] px-1.5 py-0.5 rounded bg-red-500 text-white">
                        Yangi
                      </span>
                    ) : null}
                  </Button>
                  <Button className="w-full" variant="outline" onClick={() => setApptOpen(true)} disabled={!teacherInfo?.id}>
                    <Calendar className="w-4 h-4 mr-2" />
                    Uchrashuvga yozilish
                  </Button>
                </div>
              </CardContent>
            </Card>

            {teacherInfo?.id ? (
              <>
                <ChatDialog
                  open={chatOpen}
                  onOpenChange={setChatOpen}
                  title={`Ustoz bilan chat: ${teacherInfo.name}`}
                  description="Xabar yozing, tahrir qiling yoki o‘chiring"
                  mode="parent"
                  teacherId={teacherInfo.id}
                  onViewed={(latestAt) => {
                    if (latestAt) {
                      localStorage.setItem(`lastSeenMessageAt:parent:${teacherInfo.id}`, String(new Date(latestAt).getTime()));
                    }
                    setHasUnreadMessage(false);
                  }}
                />
                <AppointmentDialog
                  open={apptOpen}
                  onOpenChange={setApptOpen}
                  title={`Ustoz qabuliga yozilish: ${teacherInfo.name}`}
                  description="30 daqiqalik slot tanlang. Band vaqt band ko‘rinadi."
                  teacherId={teacherInfo.id}
                />
              </>
            ) : null}

            {/* Notifications */}
            <Card>
              <CardHeader>
                <CardTitle>Bildirishnomalar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { text: "Yangi uy vazifasi tayinlandi", time: "2 soat oldin", unread: true },
                  { text: "Haftalik hisobot tayyor", time: "1 kun oldin", unread: true },
                  { text: "Dars baholandi", time: "2 kun oldin", unread: false },
                ].map((notification, index) => (
                  <div 
                    key={index} 
                    className={`p-3 border rounded-lg ${
                      notification.unread ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <Bell className={`w-4 h-4 mt-0.5 ${
                        notification.unread ? 'text-blue-600' : 'text-gray-600'
                      }`} />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{notification.text}</p>
                        <p className="text-xs text-gray-600 mt-1">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
                <Button variant="link" className="w-full text-sm">
                  Barchasini ko'rish
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

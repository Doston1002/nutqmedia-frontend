import { useNavigate } from "react-router";
import { Navbar } from "../components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { 
  TrendingUp, TrendingDown, Users, BookOpen, 
  Gamepad2, Clock, Award, Target, Calendar 
} from "lucide-react";
import { motion } from "motion/react";
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";

export function Analytics() {
  const navigate = useNavigate();

  const monthlyProgress = [
    { month: "Yanvar", lessons: 12, games: 8, score: 85 },
    { month: "Fevral", lessons: 15, games: 12, score: 88 },
    { month: "Mart", lessons: 18, games: 15, score: 92 },
    { month: "Aprel", lessons: 14, games: 10, score: 90 },
  ];

  const weeklyActivity = [
    { day: "Dush", hours: 1.5, completed: 3 },
    { day: "Sesh", hours: 2, completed: 4 },
    { day: "Chor", hours: 1, completed: 2 },
    { day: "Pay", hours: 2.5, completed: 5 },
    { day: "Jum", hours: 3, completed: 6 },
    { day: "Shan", hours: 1.5, completed: 3 },
    { day: "Yak", hours: 2, completed: 4 },
  ];

  const skillsData = [
    { skill: "Tovushlar", score: 90 },
    { skill: "Harflar", score: 85 },
    { skill: "So'zlar", score: 80 },
    { skill: "Bo'g'inlar", score: 88 },
    { skill: "Gaplar", score: 75 },
  ];

  const performanceMetrics = [
    { 
      title: "O'rtacha ball", 
      value: "4.5/5", 
      change: "+12%", 
      trend: "up",
      icon: Award,
      color: "text-green-600",
      bg: "bg-green-50"
    },
    { 
      title: "Tugatilgan darslar", 
      value: "156", 
      change: "+24", 
      trend: "up",
      icon: BookOpen,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    { 
      title: "O'yin natijalari", 
      value: "89%", 
      change: "+5%", 
      trend: "up",
      icon: Gamepad2,
      color: "text-purple-600",
      bg: "bg-purple-50"
    },
    { 
      title: "O'rtacha vaqt", 
      value: "45 daq", 
      change: "-5 daq", 
      trend: "down",
      icon: Clock,
      color: "text-orange-600",
      bg: "bg-orange-50"
    },
  ];

  const categoryProgress = [
    { category: "Tovushlar", completed: 15, total: 20, percentage: 75 },
    { category: "Harflar", completed: 18, total: 20, percentage: 90 },
    { category: "So'zlar", completed: 12, total: 20, percentage: 60 },
    { category: "Bo'g'inlar", completed: 16, total: 20, percentage: 80 },
    { category: "Gaplar", completed: 10, total: 20, percentage: 50 },
  ];

  const achievements = [
    { title: "Birinchi qadam", description: "Birinchi darsni tugatish", earned: true, date: "2026-01-15" },
    { title: "O'quvchi", description: "10 ta darsni tugatish", earned: true, date: "2026-02-20" },
    { title: "Ishqiboz", description: "20 ta o'yin o'ynash", earned: true, date: "2026-03-10" },
    { title: "Professional", description: "50 ta darsni tugatish", earned: false, date: null },
    { title: "Ustoz", description: "100 ta darsni tugatish", earned: false, date: null },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userName="Foydalanuvchi" userRole="Analitika" userInitials="FK" />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Analitika va hisobotlar</h1>
            <p className="text-gray-600">Rivojlanish statistikasi va natijalar</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Calendar className="w-4 h-4 mr-2" />
              Oylik hisobot
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
              <Target className="w-4 h-4 mr-2" />
              Maqsadlar
            </Button>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {performanceMetrics.map((metric, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg ${metric.bg} flex items-center justify-center`}>
                      <metric.icon className={`w-6 h-6 ${metric.color}`} />
                    </div>
                    <div className={`flex items-center gap-1 text-sm font-medium ${
                      metric.trend === 'up' ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {metric.trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {metric.change}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-1">{metric.value}</h3>
                  <p className="text-sm text-gray-600">{metric.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="overview">Umumiy</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="skills">Ko'nikmalar</TabsTrigger>
            <TabsTrigger value="achievements">Yutuqlar</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Progress */}
              <Card>
                <CardHeader>
                  <CardTitle>Oylik rivojlanish</CardTitle>
                  <CardDescription>Darslar va o'yinlar statistikasi</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={monthlyProgress}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="lessons" 
                        stackId="1"
                        stroke="#3b82f6" 
                        fill="#3b82f6"
                        name="Darslar"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="games" 
                        stackId="1"
                        stroke="#8b5cf6" 
                        fill="#8b5cf6"
                        name="O'yinlar"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Weekly Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Haftalik faollik</CardTitle>
                  <CardDescription>Kunlik o'quv vaqti (soatlar)</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={weeklyActivity}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="hours" fill="#10b981" name="Soatlar" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Category Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Kategoriya bo'yicha progress</CardTitle>
                <CardDescription>Har bir yo'nalish bo'yicha rivojlanish</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {categoryProgress.map((item, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <h4 className="font-semibold">{item.category}</h4>
                          <Badge variant="secondary">
                            {item.completed}/{item.total}
                          </Badge>
                        </div>
                        <span className="text-sm font-semibold text-blue-600">
                          {item.percentage}%
                        </span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress">
            <Card>
              <CardHeader>
                <CardTitle>Batafsil progress</CardTitle>
                <CardDescription>Vaqt bo'yicha ball dinamikasi</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={monthlyProgress}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#f59e0b" 
                      strokeWidth={3}
                      name="Ball"
                      dot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ko'nikmalar tahlili</CardTitle>
                  <CardDescription>Har bir ko'nikma bo'yicha natijalar</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <RadarChart data={skillsData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="skill" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar 
                        name="Ball" 
                        dataKey="score" 
                        stroke="#8b5cf6" 
                        fill="#8b5cf6" 
                        fillOpacity={0.6} 
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Ko'nikmalar reytingi</CardTitle>
                  <CardDescription>Eng yaxshi natijalar</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {skillsData
                    .sort((a, b) => b.score - a.score)
                    .map((skill, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg ${
                          index === 0 ? 'bg-yellow-100' :
                          index === 1 ? 'bg-gray-200' :
                          index === 2 ? 'bg-orange-100' : 'bg-gray-100'
                        } flex items-center justify-center font-bold text-lg`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">{skill.skill}</h4>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
                              style={{ width: `${skill.score}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-lg font-bold text-blue-600">{skill.score}</span>
                      </div>
                    ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`${
                    achievement.earned 
                      ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-300' 
                      : 'bg-gray-50 opacity-60'
                  }`}>
                    <CardContent className="p-6 text-center">
                      <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
                        achievement.earned 
                          ? 'bg-gradient-to-br from-yellow-400 to-orange-500' 
                          : 'bg-gray-300'
                      }`}>
                        <Award className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="font-bold text-lg mb-2">{achievement.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>
                      {achievement.earned ? (
                        <Badge className="bg-green-500">
                          {new Date(achievement.date!).toLocaleDateString('uz-UZ')}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Qulflangan</Badge>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

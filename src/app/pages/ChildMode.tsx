import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { 
  Sparkles, Home, Star, Trophy, Heart, 
  Play, CheckCircle, Lock, LogOut, BookOpen
} from "lucide-react";
import { logout as apiLogout, getChildActivities } from "../../services/api";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

export function ChildMode() {
  const navigate = useNavigate();
  const [stars, setStars] = useState(0);
  const [level, setLevel] = useState(1);
  const [childName, setChildName] = useState("O'quvchi");
  const [activities, setActivities] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const data = await getChildActivities();
        setChildName(data.name || "O'quvchi");
        setStars(data.stars ?? 0);
        setLevel(data.level ?? 1);
        setProgressPct(data.progressPercentage ?? 0);
        setActivities(data.recentActivities ?? []);
        setAchievements(data.achievements ?? []);
      } catch (e) {
        console.error('Failed to load child activities', e);
      }
    })();
  }, []);

  const handleActivityClick = (activity: any) => {
    if (activity.locked) return;
    if (activity.kind === 'game' || activity.slug) {
      navigate(activity.slug ? `/games?play=${activity.slug}` : '/games');
      return;
    }
    navigate('/games');
  };

  const celebrateClick = () => {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 pb-8">
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white p-6 rounded-b-3xl shadow-lg mb-6">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Button variant="ghost" className="text-white hover:bg-white/20" onClick={() => navigate("/")}>
                <Home className="w-6 h-6" />
              </Button>
              <Button variant="ghost" className="text-white hover:bg-white/20" onClick={() => navigate("/library")}>
                <BookOpen className="w-5 h-5 mr-1" />
                Kutubxona
              </Button>
              <Button variant="ghost" className="text-white hover:bg-white/20" onClick={() => apiLogout().finally(() => navigate("/login"))}>
                <LogOut className="w-5 h-5 mr-1" />
                Chiqish
              </Button>
            </div>
            <motion.div whileHover={{ scale: 1.05 }} onClick={celebrateClick} className="cursor-pointer">
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                <span className="font-bold text-xl">{stars}</span>
              </div>
            </motion.div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold">
              {childName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <h1 className="text-3xl font-bold">Salom, {childName.split(' ')[0]}! 👋</h1>
              <p className="text-white/90">Bugun ham birga o'rganamiz!</p>
              <Badge className="mt-2 bg-white/20 text-white border-0">Daraja {level}</Badge>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span>Keyingi daraja uchun</span>
              <span>{stars}/60</span>
            </div>
            <Progress value={progressPct} className="h-3 bg-white/20" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 space-y-8">
        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Sparkles className="text-yellow-500" /> Yutuqlarim
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {achievements.map((a, i) => (
              <Card key={i} className={a.unlocked ? 'bg-yellow-50 border-yellow-200' : 'opacity-50'}>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl mb-2">{a.emoji}</div>
                  <div className="text-sm font-medium">{a.title}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Heart className="text-pink-500" /> O'yinlar va darslar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activities.map((activity) => (
              <motion.div key={activity.id} whileHover={{ scale: activity.locked ? 1 : 1.03 }}>
                <Card
                  className={`overflow-hidden cursor-pointer ${activity.locked ? 'opacity-60' : ''}`}
                  onClick={() => handleActivityClick(activity)}
                >
                  <div className={`bg-gradient-to-r ${activity.color} p-5 text-white relative`}>
                    {activity.locked ? (
                      <Lock className="absolute top-3 right-3 w-5 h-5" />
                    ) : activity.progress >= 100 ? (
                      <CheckCircle className="absolute top-3 right-3 w-5 h-5" />
                    ) : (
                      <Play className="absolute top-3 right-3 w-5 h-5" />
                    )}
                    <div className="text-4xl mb-2">{activity.emoji}</div>
                    <h3 className="font-bold text-lg">{activity.title}</h3>
                    <div className="flex items-center gap-1 mt-2">
                      {[1, 2, 3].map((s) => (
                        <Star key={s} className={`w-4 h-4 ${s <= (activity.stars || 0) ? 'fill-yellow-300 text-yellow-300' : 'text-white/40'}`} />
                      ))}
                    </div>
                    <Progress value={activity.progress || 0} className="h-2 mt-3 bg-white/20" />
                    <div className="text-xs mt-1">{activity.progress || 0}%</div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

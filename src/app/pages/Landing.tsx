import { useNavigate } from "react-router";
import { Navbar } from "../components/Navbar";
import { fetchSessionUser, getRoleDashboardPath } from "../../utils/auth";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { BookOpen, Gamepad2, Users, BarChart3, Sparkles, Heart, Shield, Zap } from "lucide-react";
import { motion } from "motion/react";

export function Landing() {
  const navigate = useNavigate();

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const handleRoleNavigate = async (path: string) => {
    const user = await fetchSessionUser();
    if (!user) {
      navigate('/login');
      return;
    }
    if (getRoleDashboardPath(user.role) === path) {
      navigate(path);
      return;
    }
    navigate(getRoleDashboardPath(user.role));
  };

  const features = [
    {
      icon: BookOpen,
      title: "Multimedia kutubxona",
      description: "Ertaklar, audio va video materiallar, didaktik resurslar",
      color: "text-blue-500"
    },
    {
      icon: Gamepad2,
      title: "Didaktik o'yinlar",
      description: "Interaktiv o'yinlar orqali nutqni rivojlantirish",
      color: "text-purple-500"
    },
    {
      icon: Users,
      title: "Jamoaviy ishlash",
      description: "Ustoz, ota-ona va o'quvchi o'rtasida aloqa",
      color: "text-green-500"
    },
    {
      icon: BarChart3,
      title: "Monitoring va analitika",
      description: "Rivojlanish statistikasi va progress tracking",
      color: "text-orange-500"
    }
  ];

  const roles = [
    {
      title: "Ustoz",
      description: "Darslar yarating, mashg'ulotlarni boshqaring va o'quvchilarni kuzating",
      icon: "👩‍🏫",
      path: "/teacher"
    },
    {
      title: "Ota-ona",
      description: "Farzandingiz rivojlanishini kuzating va uy mashg'ulotlarini bajaring",
      icon: "👨‍👩‍👧",
      path: "/parent"
    },
    {
      title: "O'quvchi",
      description: "O'yinlar orqali o'rganish va nutq ko'nikmalarini rivojlantirish",
      icon: "👶",
      path: "/child"
    },
    {
      title: "Administrator",
      description: "Platformani boshqarish va statistikani kuzatish",
      icon: "⚙️",
      path: "/admin"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      {token ? (
        <Navbar />
      ) : (
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="text-white" />
              </div>
              <div>
                <h1 className="font-bold text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  NUTQMEDIA
                </h1>
                <p className="text-sm text-gray-600">Nutq rivojlanish platformasi</p>
              </div>
            </motion.div>
            
            <Button onClick={() => navigate("/login")} size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
              Kirish
            </Button>
          </div>
        </header>
      )}

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div 
          className="text-center max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Zamonaviy ta'lim platformasi</span>
          </div>
          
          <h2 className="text-5xl font-bold mb-6 leading-tight">
            Boshlang'ich ta'lim o'quvchilari uchun nutqni rivojlantirish
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              professional platforma
            </span>
          </h2>
          
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Multimedia kontentlar, didaktik o'yinlar va monitoring tizimi orqali 
            o'quvchilarning nutq ko'nikmalarini bosqichma-bosqich rivojlantiring
          </p>
          
          <div className="flex gap-4 justify-center flex-wrap">
            <Button 
              size="lg" 
              onClick={() => navigate("/login")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-lg px-8 py-6"
            >
              Boshlash
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="text-lg px-8 py-6"
            >
              Batafsil
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            { icon: Heart, value: "1000+", label: "Faol foydalanuvchilar" },
            { icon: BookOpen, value: "500+", label: "Ta'lim materiallari" },
            { icon: Zap, value: "95%", label: "Mamnunlik darajasi" }
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <stat.icon className="w-8 h-8 mx-auto mb-3 text-blue-600" />
                  <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <h3 className="text-3xl font-bold mb-4">Platformaning imkoniyatlari</h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            NUTQMEDIA platformasi zamonaviy texnologiyalar va pedagogik yondashuvlarni birlashtiradi
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-xl transition-all hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${
                    index === 0 ? 'from-blue-100 to-blue-200' :
                    index === 1 ? 'from-purple-100 to-purple-200' :
                    index === 2 ? 'from-green-100 to-green-200' :
                    'from-orange-100 to-orange-200'
                  } flex items-center justify-center mb-4`}>
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{feature.title}</h4>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Roles Section */}
      <section className="container mx-auto px-4 py-20 bg-white/50 rounded-3xl my-12">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <h3 className="text-3xl font-bold mb-4">Kim uchun mo'ljallangan?</h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Har bir foydalanuvchi uchun maxsus moslashtirilgan interfeys va funksiyalar
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card 
                className="h-full hover:shadow-xl transition-all cursor-pointer hover:-translate-y-2"
                onClick={() => handleRoleNavigate(role.path)}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-6xl mb-4">{role.icon}</div>
                  <h4 className="font-semibold text-xl mb-2">{role.title}</h4>
                  <p className="text-gray-600 text-sm mb-4">{role.description}</p>
                  <Button variant="outline" className="w-full" onClick={(e) => { e.stopPropagation(); navigate('/login'); }}>
                    Kirish
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white border-0">
          <CardContent className="p-12 text-center">
            <h3 className="text-3xl font-bold mb-4">Bugun boshlang!</h3>
            <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
              NUTQMEDIA platformasiga qo'shiling va o'quvchilaringiz nutqini professional 
              tarzda rivojlantirishni boshlang
            </p>
            <Button 
              size="lg" 
              onClick={() => navigate("/login")}
              className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-6"
            >
              Ro'yxatdan o'tish
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="text-white w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold">NUTQMEDIA</div>
                <div className="text-sm text-gray-600">© 2026 Barcha huquqlar himoyalangan</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="w-4 h-4" />
              <span>Xavfsiz va ishonchli platforma</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

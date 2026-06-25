import { useState } from "react";
import { useNavigate } from "react-router";
import { login as apiLogin, register as apiRegister } from "../../services/api";
import { getRoleDashboardPath } from "../../utils/auth";
import { toast } from 'sonner';
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Sparkles, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tabValue, setTabValue] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<string>('child');

  const handleLoginSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const res = await apiLogin(email, password);
      navigate(getRoleDashboardPath(res.user?.role || 'child'));
    } catch (err) {
      console.error('Login error', err);
      const msg = err?.response?.data?.message || err?.message || 'Login failed';
      toast.error(msg);
    }
  };

  const handleRegisterSubmit = async (e: any) => {
    e.preventDefault();
      // register user with selected role
    try {
      const nameEl = (e.target as any).querySelector('#name');
      const regEmailEl = (e.target as any).querySelector('#reg-email');
      const regPasswordEl = (e.target as any).querySelector('#reg-password');
      const name = nameEl?.value || '';
      const regEmail = regEmailEl?.value || '';
      const regPassword = regPasswordEl?.value || '';
      const res = await apiRegister(name, regEmail, regPassword, selectedRole || 'child');
      // If backend returned a token then registration produced an active account and user is logged in.
      if (res?.token) {
        navigate(getRoleDashboardPath(res.user?.role || 'child'));
        return;
      }

      // Otherwise the account is pending — switch to login and notify the user.
      setTabValue('login');
      setEmail(regEmail);
      setPassword(regPassword);
      toast(`Ro'yxatdan o'tdingiz — Administrator tasdiqlaguncha kirish cheklangan.`, { type: 'success' });
    } catch (err) {
      console.error('Register error', err);
      alert('Register failed');
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Sparkles className="text-white w-7 h-7" />
              </div>
              <div className="text-left">
                <h1 className="font-bold text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  NUTQMEDIA
                </h1>
                <p className="text-sm text-gray-600">Platformaga kirish</p>
              </div>
            </div>
          </div>

          <Card className="shadow-2xl border-0">
            <CardHeader>
              <CardTitle>Xush kelibsiz!</CardTitle>
              <CardDescription>
                Davom etish uchun hisobingizga kiring yoki ro'yxatdan o'ting
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={tabValue} onValueChange={(v:any)=>setTabValue(v)} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">Kirish</TabsTrigger>
                  <TabsTrigger value="register">Ro'yxatdan o'tish</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="sizning@email.uz"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Parol</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <div className="text-right">
                      <Button variant="link" className="text-sm p-0 h-auto">
                        Parolni unutdingizmi?
                      </Button>
                    </div>
                    <div className="pt-2">
                      <Button type="submit">Kirish</Button>
                    </div>
                  </form>
                </TabsContent>

                  <TabsContent value="register">
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">To'liq ism</Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Ismingiz Familiyangiz"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Email</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="sizning@email.uz"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-password">Parol</Label>
                      <Input
                        id="reg-password"
                        type="password"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="pt-2">
                      <Button type="submit">Ro'yxatdan o'tish</Button>
                    </div>
                  </form>
                  {/* Role Selection (registration only) */}
                  <div className="mt-6">
                    <Label className="mb-3 block">Rolni tanlang</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "teacher", name: "Ustoz", icon: "👩‍🏫" },
                        { id: "parent", name: "Ota-ona", icon: "👨‍👩‍👧" },
                        { id: "child", name: "O'quvchi", icon: "👶" },
                      ].map((role) => (
                        <Button
                          key={role.id}
                          variant={selectedRole === role.id ? 'default' : 'outline'}
                          className={`h-auto py-4 flex flex-col items-center gap-2 hover:shadow-md transition-all ${selectedRole === role.id ? 'ring-2 ring-indigo-300' : ''}`}
                          onClick={() => setSelectedRole(role.id)}
                        >
                          <span className="text-3xl">{role.icon}</span>
                          <span className="text-sm font-medium">{role.name}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              
            </CardContent>
          </Card>

          <div className="mt-6 text-center">
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              className="text-gray-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Bosh sahifaga qaytish
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

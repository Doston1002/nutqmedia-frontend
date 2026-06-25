import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Home, ArrowLeft, Search } from "lucide-react";
import { motion } from "motion/react";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full"
      >
        <Card className="text-center shadow-2xl">
          <CardContent className="p-12">
            {/* 404 Illustration */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="mb-8"
            >
              <div className="text-9xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                404
              </div>
            </motion.div>

            {/* Icon */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-6"
            >
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                <Search className="w-12 h-12 text-purple-600" />
              </div>
            </motion.div>

            {/* Message */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <h1 className="text-3xl font-bold mb-4">Sahifa topilmadi</h1>
              <p className="text-gray-600 mb-8 text-lg">
                Kechirasiz, siz qidirayotgan sahifa mavjud emas yoki ko'chirilgan.
              </p>
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button 
                size="lg"
                onClick={() => navigate("/")}
                className="bg-gradient-to-r from-blue-600 to-purple-600"
              >
                <Home className="w-4 h-4 mr-2" />
                Bosh sahifaga
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Orqaga qaytish
              </Button>
            </motion.div>

            {/* Suggestions */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-12 pt-8 border-t"
            >
              <p className="text-sm text-gray-600 mb-4">Foydali havolalar:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                <Button 
                  variant="link" 
                  size="sm"
                  onClick={() => navigate("/teacher")}
                >
                  Ustoz paneli
                </Button>
                <span className="text-gray-400">•</span>
                <Button 
                  variant="link" 
                  size="sm"
                  onClick={() => navigate("/parent")}
                >
                  Ota-ona paneli
                </Button>
                <span className="text-gray-400">•</span>
                <Button 
                  variant="link" 
                  size="sm"
                  onClick={() => navigate("/child")}
                >
                  O'quvchi rejimi
                </Button>
                <span className="text-gray-400">•</span>
                <Button 
                  variant="link" 
                  size="sm"
                  onClick={() => navigate("/library")}
                >
                  Kutubxona
                </Button>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

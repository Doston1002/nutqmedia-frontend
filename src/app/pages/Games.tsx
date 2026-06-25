import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Navbar } from "../components/Navbar";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Sparkles, Trophy, Star, Volume2, ArrowRight, CheckCircle, XCircle, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { getGames, getGameBySlug, submitGameResult } from "../../services/api";

type GameItem = {
  id: string;
  slug: string;
  title: string;
  emoji: string;
  description: string;
  color: string;
  difficulty: string;
  points: number;
  questions?: any[];
};

export function Games() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [games, setGames] = useState<GameItem[]>([]);
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'completed'>('menu');
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const list = await getGames();
        const items = Array.isArray(list) ? list : list.data || [];
        setGames(items);
        const playSlug = searchParams.get('play');
        if (playSlug) {
          const found = items.find((g: GameItem) => g.slug === playSlug);
          if (found) handleGameStart(found);
        }
      } catch (e) {
        console.error('Failed to load games', e);
      }
    })();
  }, []);

  const handleGameStart = async (game: GameItem) => {
    try {
      const full = await getGameBySlug(game.slug);
      const qs = full.questions || [];
      if (!qs.length) {
        alert("Bu o'yin uchun savollar hali qo'shilmagan");
        return;
      }
      setSelectedGame(full);
      setQuestions(qs);
      setGameState('playing');
      setScore(0);
      setCurrentQuestion(0);
      setAnswers(new Array(qs.length).fill(null));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);

    const isCorrect = answerIndex === questions[currentQuestion].correct;
    const points = selectedGame?.points || 10;
    const newScore = isCorrect ? score + points : score;
    if (isCorrect) {
      setScore(newScore);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    }

    setTimeout(async () => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        const correctCount = newAnswers.filter((a, i) => a === questions[i].correct).length;
        const pct = Math.round((correctCount / questions.length) * 100);
        const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct > 0 ? 1 : 0;
        setScore(newScore);
        setGameState('completed');
        if (selectedGame?.id) {
          try {
            await submitGameResult(selectedGame.id, { score: newScore, stars, progress: pct, completed: true });
          } catch (e) {
            console.error('Failed to save result', e);
          }
        }
      }
    }, 1000);
  };

  const handleRestart = () => {
    setGameState('menu');
    setSelectedGame(null);
    setQuestions([]);
    setScore(0);
    setCurrentQuestion(0);
    setAnswers([]);
  };

  const renderGameMenu = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {games.map((game, index) => (
        <motion.div key={game.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} whileHover={{ scale: 1.02 }}>
          <Card className="overflow-hidden cursor-pointer hover:shadow-2xl transition-all group" onClick={() => handleGameStart(game)}>
            <div className={`bg-gradient-to-r ${game.color} p-6 text-white`}>
              <div className="flex items-center justify-between mb-4">
                <div className="text-6xl">{game.emoji}</div>
                <Badge className="bg-white/30 text-white border-0">+{game.points} ball</Badge>
              </div>
              <h3 className="text-2xl font-bold mb-2">{game.title}</h3>
              <p className="text-white/90 mb-4">{game.description}</p>
              <div className="flex items-center justify-between">
                <Badge className="bg-white/20 text-white border-0">{game.difficulty}</Badge>
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );

  const renderQuiz = () => {
    const question = questions[currentQuestion];
    if (!question) return null;
    const userAnswer = answers[currentQuestion];
    const isAnswered = userAnswer !== null;

    return (
      <div className="max-w-3xl mx-auto">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Savol {currentQuestion + 1} / {questions.length}</span>
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-bold">{score} ball</span>
              </div>
            </div>
            <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
          </CardContent>
        </Card>

        <AnimatePresence mode="wait">
          <motion.div key={currentQuestion} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <Card className="mb-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
                  <Volume2 className="w-10 h-10" />
                </div>
                <h2 className="text-3xl font-bold mb-2">{question.question}</h2>
                <p className="text-white/90">Javobni tanlang</p>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              {question.options.map((option: string, index: number) => {
                const isCorrect = index === question.correct;
                const isSelected = userAnswer === index;
                return (
                  <motion.div key={index} whileHover={{ scale: isAnswered ? 1 : 1.05 }} whileTap={{ scale: isAnswered ? 1 : 0.95 }}>
                    <Button
                      className={`w-full h-32 text-xl font-semibold ${isAnswered ? (isCorrect ? 'bg-green-500 hover:bg-green-600' : isSelected ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-200') : 'bg-white hover:bg-gray-50 text-gray-900'}`}
                      onClick={() => !isAnswered && handleAnswer(index)}
                      disabled={isAnswered}
                    >
                      {option}
                      {isAnswered && isCorrect && <CheckCircle className="ml-2 w-5 h-5" />}
                      {isAnswered && isSelected && !isCorrect && <XCircle className="ml-2 w-5 h-5" />}
                    </Button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  };

  const renderCompletedScreen = () => {
    const correctAnswers = answers.filter((a, i) => a === questions[i]?.correct).length;
    const totalQuestions = questions.length;
    const percentage = totalQuestions ? (correctAnswers / totalQuestions) * 100 : 0;

    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto text-center">
        <Card className="mb-6 bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
          <CardContent className="p-12">
            <Trophy className="w-24 h-24 mx-auto mb-4" />
            <h2 className="text-4xl font-bold mb-4">Tabriklaymiz!</h2>
            <p className="text-2xl mb-6">Siz {score} ball yig'dingiz!</p>
            <div className="flex items-center justify-center gap-1 mb-4">
              {[...Array(3)].map((_, i) => (
                <Star key={i} className={`w-12 h-12 ${percentage >= 33 * (i + 1) ? 'fill-yellow-300 text-yellow-300' : 'text-white/30'}`} />
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="flex gap-4 justify-center">
          <Button size="lg" onClick={handleRestart} className="bg-gradient-to-r from-blue-600 to-purple-600">
            <RotateCcw className="w-4 h-4 mr-2" />
            Yana o'ynash
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate("/child")}>Bosh sahifaga</Button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        {gameState === 'menu' && (
          <>
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-4xl font-bold mb-2">O'yinlar</h1>
              <p className="text-gray-600 text-lg">Boshlang'ich ta'lim uchun mos o'yinlar — o'ynab o'rganamiz!</p>
            </div>
            {renderGameMenu()}
          </>
        )}
        {gameState === 'playing' && renderQuiz()}
        {gameState === 'completed' && renderCompletedScreen()}
        {gameState !== 'menu' && (
          <div className="text-center mt-8">
            <Button variant="ghost" onClick={handleRestart}>← O'yinlar menyusiga qaytish</Button>
          </div>
        )}
      </div>
    </div>
  );
}

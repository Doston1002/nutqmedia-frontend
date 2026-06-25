import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Plus, Trash2, Edit, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import {
  getGameQuestions,
  setGameQuestions,
} from "../../services/api";

export type GameQuestionItem = {
  question: string;
  options: string[];
  correct: number;
  sound?: string;
};

const EMPTY_QUESTION: GameQuestionItem = {
  question: "",
  options: ["", "", "", ""],
  correct: 0,
  sound: "",
};

type Props = {
  gameId: string | null;
  gameTitle?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
};

export function GameQuestionsManager({ gameId, gameTitle, open, onOpenChange, onSaved }: Props) {
  const [questions, setQuestions] = useState<GameQuestionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [form, setForm] = useState<GameQuestionItem>({ ...EMPTY_QUESTION, options: [...EMPTY_QUESTION.options] });

  useEffect(() => {
    if (!open || !gameId) return;
    (async () => {
      setLoading(true);
      try {
        const data = await getGameQuestions(gameId);
        setQuestions(data.questions ?? []);
      } catch (e: any) {
        toast.error(e?.response?.data?.message || "Savollarni yuklashda xatolik");
      } finally {
        setLoading(false);
      }
    })();
  }, [open, gameId]);

  const resetForm = () => {
    setForm({ ...EMPTY_QUESTION, options: [...EMPTY_QUESTION.options] });
    setEditingIndex(null);
  };

  const handleOptionChange = (index: number, value: string) => {
    const options = [...form.options];
    options[index] = value;
    setForm({ ...form, options });
  };

  const validateForm = () => {
    if (!form.question.trim()) {
      toast.error("Savol matnini kiriting");
      return false;
    }
    const filled = form.options.filter((o) => o.trim());
    if (filled.length < 2) {
      toast.error("Kamida 2 ta javob varianti kerak");
      return false;
    }
    if (!form.options[form.correct]?.trim()) {
      toast.error("To'g'ri javob bo'sh bo'lmasligi kerak");
      return false;
    }
    return true;
  };

  const handleAddOrUpdate = () => {
    if (!validateForm()) return;
    const item: GameQuestionItem = {
      question: form.question.trim(),
      options: form.options.map((o) => o.trim()).filter(Boolean),
      correct: form.correct,
      sound: form.sound?.trim() || undefined,
    };
    if (item.correct >= item.options.length) {
      toast.error("To'g'ri javobni tanlang");
      return;
    }
    if (editingIndex !== null) {
      const next = [...questions];
      next[editingIndex] = item;
      setQuestions(next);
    } else {
      setQuestions([...questions, item]);
    }
    resetForm();
  };

  const handleEdit = (index: number) => {
    const q = questions[index];
    const options = [...q.options];
    while (options.length < 4) options.push("");
    setForm({
      question: q.question,
      options,
      correct: q.correct,
      sound: q.sound || "",
    });
    setEditingIndex(index);
  };

  const handleRemove = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
    if (editingIndex === index) resetForm();
  };

  const handleSaveAll = async () => {
    if (!gameId) return;
    setSaving(true);
    try {
      await setGameQuestions(gameId, questions);
      toast.success("Savollar saqlandi!");
      onSaved?.();
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Saqlashda xatolik");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); onOpenChange(v); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Savollar boshqaruvi</DialogTitle>
          <DialogDescription>
            {gameTitle ? `"${gameTitle}" o'yini uchun savollar` : "O'yin savollarini qo'shing va tahrirlang"}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Yuklanmoqda...</div>
        ) : (
          <div className="space-y-6">
            {/* Existing questions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Mavjud savollar ({questions.length})</h4>
              </div>
              {questions.length === 0 ? (
                <p className="text-sm text-gray-500 border rounded-lg p-4 text-center">
                  Hozircha savollar yo'q. Quyidagi formadan qo'shing.
                </p>
              ) : (
                questions.map((q, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="outline" className="mb-2">Savol {index + 1}</Badge>
                        <p className="font-medium">{q.question}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleEdit(index)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" className="text-red-600" onClick={() => handleRemove(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => (
                        <div
                          key={oi}
                          className={`text-sm px-3 py-2 rounded border ${oi === q.correct ? "border-green-500 bg-green-50" : "bg-gray-50"}`}
                        >
                          {oi === q.correct && <CheckCircle className="w-3 h-3 inline mr-1 text-green-600" />}
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add / edit form */}
            <div className="border-t pt-4 space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4" />
                {editingIndex !== null ? `Savol ${editingIndex + 1} ni tahrirlash` : "Yangi savol qo'shish"}
              </h4>
              <div className="space-y-2">
                <Label>Savol matni *</Label>
                <Textarea
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  placeholder="Masalan: Qaysi tovush 'A' harfiga mos keladi?"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Tovush / harf (ixtiyoriy)</Label>
                <Input
                  value={form.sound}
                  onChange={(e) => setForm({ ...form, sound: e.target.value })}
                  placeholder="Masalan: A"
                />
              </div>
              <div className="space-y-3">
                <Label>Javob variantlari * (to'g'risini belgilang)</Label>
                {form.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correct-answer"
                      checked={form.correct === i}
                      onChange={() => setForm({ ...form, correct: i })}
                      className="w-4 h-4"
                    />
                    <Input
                      value={opt}
                      onChange={(e) => handleOptionChange(i, e.target.value)}
                      placeholder={`Variant ${i + 1} — masalan: 🍎 Olma`}
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button type="button" onClick={handleAddOrUpdate}>
                  {editingIndex !== null ? "Yangilash" : "Ro'yxatga qo'shish"}
                </Button>
                {editingIndex !== null && (
                  <Button type="button" variant="outline" onClick={resetForm}>Bekor</Button>
                )}
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Yopish</Button>
          <Button type="button" onClick={handleSaveAll} disabled={saving || loading}>
            {saving ? "Saqlanmoqda..." : "Barchasini saqlash"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

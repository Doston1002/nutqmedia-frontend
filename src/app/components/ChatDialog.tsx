import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { MoreVertical, Pencil, Trash2, Send } from "lucide-react";
import { toast } from "sonner";
import { fetchSessionUser } from "../../utils/auth";

type Role = "parent" | "teacher";

type MessageItem = {
  id: string;
  senderRole: Role;
  senderId: string;
  text: string;
  editedAt?: string;
  deletedAt?: string;
  createdAt: string;
};

export function ChatDialog(props: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  mode: Role;
  teacherId?: string; // required when mode=parent
  parentId?: string; // required when mode=teacher
  onViewed?: (latestAt?: string) => void;
}) {
  const { open, onOpenChange, title, description, mode, teacherId, parentId, onViewed } = props;
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState("");
  const [items, setItems] = useState<MessageItem[]>([]);
  const [meId, setMeId] = useState<string | null>(null);

  const query = useMemo(() => {
    return mode === "parent" ? { teacherId } : { parentId };
  }, [mode, teacherId, parentId]);

  const canLoad = mode === "parent" ? !!teacherId : !!parentId;

  const load = async () => {
    if (!canLoad) return;
    setLoading(true);
    try {
      const api = await import("../../services/api");
      const me = await fetchSessionUser();
      setMeId(me?.id || null);
      const data = await api.getMessages({ ...query, limit: 200 });
      const arr = Array.isArray(data) ? data : data?.data || [];
      setItems(arr);
      const latest = arr.length ? arr[arr.length - 1] : null;
      if (onViewed) onViewed(latest?.createdAt);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Xabarlar yuklanmadi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, canLoad, mode, teacherId, parentId]);

  const onSend = async () => {
    const t = text.trim();
    if (!t) return;
    if (!canLoad) return;
    setSending(true);
    try {
      const api = await import("../../services/api");
      await api.sendMessage({ ...query, text: t });
      setText("");
      await load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Xabar yuborilmadi");
    } finally {
      setSending(false);
    }
  };

  const onEdit = async (m: MessageItem) => {
    const next = prompt("Xabarni tahrirlash", m.text || "");
    if (next === null) return;
    const t = String(next).trim();
    if (!t) return;
    try {
      const api = await import("../../services/api");
      await api.editMessage(m.id, { text: t });
      await load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Tahrirlashda xato");
    }
  };

  const onDelete = async (m: MessageItem) => {
    if (!confirm("Xabarni o‘chirishni tasdiqlaysizmi?")) return;
    try {
      const api = await import("../../services/api");
      await api.deleteMessageById(m.id);
      await load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "O‘chirishda xato");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>

        <div className="border rounded-lg">
          <ScrollArea className="h-[420px]">
            <div className="p-4 space-y-3">
              {loading ? (
                <div className="text-center text-sm text-gray-500 py-10">Yuklanmoqda...</div>
              ) : items.length === 0 ? (
                <div className="text-center text-sm text-gray-500 py-10">Hozircha xabar yo‘q</div>
              ) : (
                items.map((m) => {
                  const mine = meId && String(m.senderId) === String(meId);
                  const deleted = !!m.deletedAt;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-lg px-3 py-2 ${mine ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-900"}`}>
                        <div className="flex items-start gap-2">
                          <div className="flex-1 whitespace-pre-wrap break-words text-sm">
                            {deleted ? <span className={mine ? "text-white/80" : "text-gray-500"}>Xabar o‘chirildi</span> : m.text}
                            {m.editedAt && !deleted ? (
                              <span className={mine ? "text-white/70" : "text-gray-500"}> (tahrirlandi)</span>
                            ) : null}
                          </div>
                          {mine && !deleted ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button className={`mt-0.5 ${mine ? "text-white/90" : "text-gray-700"}`} aria-label="menu">
                                  <MoreVertical className="w-4 h-4" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onEdit(m)}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Tahrirlash
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600" onClick={() => onDelete(m)}>
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  O‘chirish
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : null}
                        </div>
                        <div className={`mt-1 text-[11px] ${mine ? "text-white/70" : "text-gray-500"}`}>
                          {new Date(m.createdAt).toLocaleString("uz-UZ")}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="flex gap-2">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Xabar yozing..."
            className="min-h-[44px] max-h-[120px]"
          />
          <Button onClick={onSend} disabled={sending || !text.trim() || !canLoad} className="bg-indigo-600 text-white">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}


import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Calendar } from "./ui/calendar";
import { ScrollArea } from "./ui/scroll-area";
import { Textarea } from "./ui/textarea";
import { toast } from "sonner";
import { addMinutes, format, startOfDay } from "date-fns";

type AppointmentItem = {
  id: string;
  teacherId: string;
  parentId: string;
  startAt: string;
  endAt: string;
  status: "booked" | "cancelled";
  note?: string;
};

function toIso(d: Date) {
  return d.toISOString();
}

function buildSlots(day: Date, fromHour = 9, toHour = 18) {
  const base = startOfDay(day);
  const slots: Date[] = [];
  for (let h = fromHour; h < toHour; h++) {
    slots.push(addMinutes(base, h * 60));
    slots.push(addMinutes(base, h * 60 + 30));
  }
  return slots;
}

export function AppointmentDialog(props: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  teacherId: string;
  title: string;
  description?: string;
}) {
  const { open, onOpenChange, teacherId, title, description } = props;
  const [day, setDay] = useState<Date | undefined>(new Date());
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [note, setNote] = useState("");
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);

  const daySlots = useMemo(() => (day ? buildSlots(day) : []), [day]);
  const bookedMap = useMemo(() => {
    const map = new Map<string, AppointmentItem>();
    for (const a of appointments) {
      map.set(new Date(a.startAt).toISOString(), a);
    }
    return map;
  }, [appointments]);

  const load = async () => {
    if (!teacherId || !day) return;
    setLoading(true);
    try {
      const api = await import("../../services/api");
      const from = startOfDay(day);
      const to = addMinutes(from, 24 * 60 - 1);
      const data = await api.getTeacherAppointments({ teacherId, from: toIso(from), to: toIso(to) });
      const arr = Array.isArray(data) ? data : data?.data || [];
      setAppointments(arr);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Band vaqtlar yuklanmadi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, teacherId]);

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  const book = async (startAt: Date) => {
    if (!teacherId) return;
    setBooking(true);
    try {
      const api = await import("../../services/api");
      await api.createAppointment({ teacherId, startAt: toIso(startAt), note: note.trim() || undefined });
      toast.success("Qabulga yozildingiz");
      setNote("");
      await load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Yozilishda xato");
    } finally {
      setBooking(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-screen h-screen max-w-none top-0 left-0 translate-x-0 translate-y-0 rounded-none border-0 overflow-hidden">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100%_-_2rem)] overflow-hidden">
          <div className="lg:col-span-1">
            <Calendar mode="single" selected={day} onSelect={setDay} className="rounded-md border" />
            <div className="mt-3">
              <div className="text-sm font-medium mb-2">Izoh (ixtiyoriy)</div>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Masalan: Farzandim nutqida muammo..." />
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium">
                {day ? format(day, "dd.MM.yyyy") : ""} uchun vaqtlar (30 daqiqa)
              </div>
              <Button variant="outline" onClick={load} disabled={loading}>
                Yangilash
              </Button>
            </div>
            <div className="border rounded-lg h-[72vh]">
              <ScrollArea className="h-full">
                <div className="p-3 grid grid-cols-2 md:grid-cols-3 gap-2">
                  {loading ? (
                    <div className="col-span-full text-center text-sm text-gray-500 py-10">Yuklanmoqda...</div>
                  ) : !day ? (
                    <div className="col-span-full text-center text-sm text-gray-500 py-10">Sanani tanlang</div>
                  ) : (
                    daySlots.map((slot) => {
                      const slotIso = slot.toISOString();
                      const appt = bookedMap.get(slotIso);
                      const isPast = slot.getTime() < Date.now() - 5 * 60 * 1000;
                      const disabled = !!appt || isPast || booking;
                      return (
                        <Button
                          key={slotIso}
                          variant={appt ? "secondary" : "outline"}
                          className={`justify-between ${appt ? "opacity-80" : ""}`}
                          disabled={disabled}
                          onClick={() => book(slot)}
                          title={appt ? "Band" : "Bo'sh"}
                        >
                          <span>{format(slot, "HH:mm")}</span>
                          <span className="text-xs">{appt ? "Band" : "Bo'sh"}</span>
                        </Button>
                      );
                    })
                  )}
                </div>
              </ScrollArea>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Band vaqtlar shu kunda boshqa ota-onalarga ham band ko‘rinadi. Masalan 13:00 band bo‘lsa, 13:30 bo‘sh bo‘lishi mumkin.
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


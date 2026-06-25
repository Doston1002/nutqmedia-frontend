import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { regions, districtsData } from "../../data/uzbekistan-regions";

export type StudentFormValues = {
  name: string;
  birthYear: number;
  gender: "male" | "female";
  regionId: number;
  regionName: string;
  district: string;
  schoolNumber: string;
  group: string;
  email: string;
  password?: string;
};

type Props = {
  initial?: Partial<StudentFormValues>;
  isEdit?: boolean;
  onSubmit: (values: StudentFormValues) => void | Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
};

const currentYear = new Date().getFullYear();

export function ParentStudentForm({ initial, isEdit = false, onSubmit, onCancel, submitLabel = "Saqlash" }: Props) {
  const [name, setName] = useState(initial?.name || "");
  const [birthYear, setBirthYear] = useState(String(initial?.birthYear || ""));
  const [gender, setGender] = useState<"male" | "female" | "">(initial?.gender || "");
  const [regionId, setRegionId] = useState(String(initial?.regionId || ""));
  const [district, setDistrict] = useState(initial?.district || "");
  const [schoolNumber, setSchoolNumber] = useState(initial?.schoolNumber || "");
  const [group, setGroup] = useState(initial?.group || "");
  const [email, setEmail] = useState(initial?.email || "");
  const [password, setPassword] = useState("");

  useEffect(() => {
    setName(initial?.name || "");
    setBirthYear(initial?.birthYear ? String(initial.birthYear) : "");
    setGender(initial?.gender || "");
    setRegionId(initial?.regionId ? String(initial.regionId) : "");
    setDistrict(initial?.district || "");
    setSchoolNumber(initial?.schoolNumber || "");
    setGroup(initial?.group || "");
    setEmail(initial?.email || "");
    setPassword("");
  }, [initial]);

  const districts = regionId ? districtsData[Number(regionId)] || [] : [];
  const selectedRegion = regions.find((r) => r.id === Number(regionId));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender || !regionId || !district) return;
    if (!isEdit && (!email.trim() || !password.trim())) return;
    if (isEdit && password && password.length < 6) return;

    onSubmit({
      name: name.trim(),
      birthYear: Number(birthYear),
      gender,
      regionId: Number(regionId),
      regionName: selectedRegion?.name || "",
      district,
      schoolNumber: schoolNumber.trim(),
      group: group.trim(),
      email: email.trim().toLowerCase(),
      ...(password.trim() ? { password: password.trim() } : {}),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label>O'quvchi ism familyasi *</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Aziza Karimova" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Login email *</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="aziza@example.uz"
          />
          <p className="text-xs text-gray-500 mt-1">Bola shu email bilan tizimga kiradi</p>
        </div>
        <div>
          <Label>Parol {isEdit ? "" : "*"}</Label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!isEdit}
            minLength={6}
            placeholder={isEdit ? "O'zgartirmaslik uchun bo'sh" : "Kamida 6 belgi"}
          />
        </div>
      </div>
      <div>
        <Label>Tug'ilgan yili *</Label>
        <Input
          type="number"
          value={birthYear}
          onChange={(e) => setBirthYear(e.target.value)}
          required
          min={2000}
          max={currentYear}
          placeholder="2018"
        />
      </div>
      <div>
        <Label>Jinsi *</Label>
        <Select value={gender} onValueChange={(v: "male" | "female") => setGender(v)} required>
          <SelectTrigger>
            <SelectValue placeholder="Tanlang" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="female">Ayol</SelectItem>
            <SelectItem value="male">Erkak</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Viloyat *</Label>
        <Select
          value={regionId}
          onValueChange={(v) => {
            setRegionId(v);
            setDistrict("");
          }}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Viloyatni tanlang" />
          </SelectTrigger>
          <SelectContent>
            {regions.map((r) => (
              <SelectItem key={r.id} value={String(r.id)}>{r.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Tuman / shahar *</Label>
        <Select value={district} onValueChange={setDistrict} required disabled={!regionId}>
          <SelectTrigger>
            <SelectValue placeholder={regionId ? "Tuman yoki shaharni tanlang" : "Avval viloyatni tanlang"} />
          </SelectTrigger>
          <SelectContent>
            {districts.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Maktab raqami *</Label>
        <Input value={schoolNumber} onChange={(e) => setSchoolNumber(e.target.value)} required placeholder="12" />
      </div>
      <div>
        <Label>Sinf *</Label>
        <Input value={group} onChange={(e) => setGroup(e.target.value)} required placeholder="1-A" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Bekor</Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}

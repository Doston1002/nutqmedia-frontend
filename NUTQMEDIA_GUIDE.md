# 🎓 NUTQMEDIA PLATFORMASI - TO'LIQ QOIDNOMA

## 📋 Mundarija
1. [Umumiy ma'lumot](#umumiy-malumot)
2. [Asosiy xususiyatlar](#asosiy-xususiyatlar)
3. [Texnologiyalar](#texnologiyalar)
4. [Sahifalar va funksiyalar](#sahifalar-va-funksiyalar)
5. [CRUD operatsiyalari](#crud-operatsiyalari)
6. [Foydalanish yo'riqnomasi](#foydalanish-yoriqnomasi)

---

## 🌟 Umumiy ma'lumot

**NUTQMEDIA** - bu bolalar nutqini rivojlantirish uchun yaratilgan zamonaviy raqamli ta'lim platformasi.

### Maqsadlar:
- ✅ Bolalarda nutq rivojlanishini yaxshilash
- ✅ Ta'lim jarayonini raqamlashtirish
- ✅ Ota-ona va tarbiyachi o'rtasida bog'lanishni kuchaytirish
- ✅ Interaktiv va qiziqarli o'quv muhitini yaratish

---

## 🚀 Asosiy xususiyatlar

### 1. **4 ta alohida rol**
- 👩‍🏫 **Tarbiyachi** - Darslar va o'quvchilarni boshqarish
- 👨‍👩‍👧 **Ota-ona** - Farzand rivojlanishini kuzatish
- 👶 **Bola** - O'yinlar orqali o'rganish
- ⚙️ **Administrator** - To'liq platforma boshqaruvi

### 2. **To'liq CRUD operatsiyalari**
- ✏️ **Create** - Yangi ma'lumotlar yaratish
- 📖 **Read** - Ma'lumotlarni ko'rish va qidirish
- 🔄 **Update** - Tahrirlash va yangilash
- 🗑️ **Delete** - O'chirish (tasdiqlash bilan)

### 3. **Multimedia kutubxona**
- 📹 Video darslar
- 🎵 Audio materiallar
- 📚 Didaktik hujjatlar
- 🎨 Rasm va grafikalar

### 4. **Interaktiv o'yinlar**
- 🔊 Tovush o'yinlari
- 🔤 Harflar topish
- 📝 So'z yasash
- 🧠 Xotira o'yinlari

### 5. **Analytics va Monitoring**
- 📊 Real-time statistika
- 📈 Progress tracking
- 🎯 Ko'nikmalar tahlili
- 🏆 Yutuqlar tizimi

---

## 💻 Texnologiyalar

### Frontend:
- **React 18** - UI kutubxonasi
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **React Router 7** - Routing

### UI Components:
- **Radix UI** - Accessible components
- **Shadcn/UI** - Component library
- **Lucide React** - Icons
- **Motion (Framer Motion)** - Animations

### Charts & Visualization:
- **Recharts** - Grafiklar
- **Canvas Confetti** - Mukofotlar

### Utilities:
- **Sonner** - Toast notifications
- **date-fns** - Sana ishlash
- **clsx / tailwind-merge** - Class management

---

## 📄 Sahifalar va funksiyalar

### 🏠 1. Landing Page (`/`)
**Funksiyalar:**
- Hero section
- Platform xususiyatlari
- Rollar taqdimoti
- Statistika ko'rsatkichlari
- CTA (Call to Action)

---

### 🔐 2. Login/Register (`/login`)
**Funksiyalar:**
- Login form
- Register form
- 4 ta rol tanlash
- Email/password validatsiya

---

### 👩‍🏫 3. Tarbiyachi Dashboard (`/teacher`)

#### **TO'LIQ CRUD FUNKSIYALARI:**

#### A. Darslar boshqaruvi
**CREATE:**
- Yangi dars yaratish dialog
- Form validatsiya
- Fayl yuklash
- Kategoriya va qiyinlik tanlash

**READ:**
- Barcha darslar jadvali
- Qidiruv funksiyasi
- Filter bo'yicha saralash
- Pagination

**UPDATE:**
- Darsni tahrirlash dialog
- Real-time preview
- Status o'zgartirish

**DELETE:**
- O'chirish tasdiqlash
- Cascade delete

#### B. O'quvchilar boshqaruvi
**CREATE:**
- Yangi o'quvchi qo'shish
- Ota-ona ma'lumotlari
- Guruh tayinlash

**READ:**
- O'quvchilar ro'yxati (grid view)
- Detalni ko'rish
- Progress ko'rsatkichlari

**UPDATE:**
- Profil tahrirlash
- Guruh o'zgartirish
- Holat yangilash

**DELETE:**
- O'quvchini o'chirish
- Arxivlash imkoniyati

#### C. Topshiriqlar
- Yangi topshiriq yaratish
- Baholash tizimi
- Muddat belgilash
- Natijalarni ko'rish

#### D. Kalendar
- Darslar rejasi
- Tadbirlar
- Eslatmalar

#### E. Xabarlar
- Ota-onalar bilan aloqa
- Gruppaviy xabarlar

---

### 👨‍👩‍👧 4. Ota-ona Dashboard (`/parent`)

**Funksiyalar:**
- 👶 Bola profili
- 📊 Progress monitoring
- 📚 So'nggi faoliyat
- 📅 Kelayotgan topshiriqlar
- 💬 Tarbiyachi bilan aloqa
- 🔔 Bildirishnomalar
- 📈 Haftalik statistika

---

### 👶 5. Bola Rejimi (`/child`)

**Funksiyalar:**
- ⭐ Yulduzlar va yutuqlar
- 🎮 O'yinlar ro'yxati
- 🏆 Mukofotlar tizimi
- 📊 Progress bar
- 🎯 Bugungi vazifalar
- 🎨 Interaktiv animatsiyalar
- 🎊 Confetti effektlari

---

### ⚙️ 6. Administrator Dashboard (`/admin`)

#### **TO'LIQ PLATFORMA BOSHQARUVI:**

#### A. Foydalanuvchilar (CRUD)
**CREATE:**
- Yangi foydalanuvchi yaratish
- Rol tayinlash
- Parol yaratish
- Email yuborish

**READ:**
- Barcha foydalanuvchilar jadvali
- Advanced search
- Filtering (rol, holat, sana)
- Export (CSV/Excel)

**UPDATE:**
- Profil tahrirlash
- Rol o'zgartirish
- Holat yangilash (active/suspended)
- Parol tiklash

**DELETE:**
- O'chirish tasdiqlash dialogi
- Soft delete / Hard delete
- Cascade operations

#### B. Kontent boshqaruvi (CRUD)
**CREATE:**
- Yangi kontent yuklash
- Metadata kiritish
- Kategoriyalash
- Status belgilash

**READ:**
- Kontent ro'yxati
- Preview funksiyasi
- Ko'rishlar statistikasi

**UPDATE:**
- Kontent tahrirlash
- Moderatsiya
- Tasdiqlash/Rad etish

**DELETE:**
- Arxivlash
- Butunlay o'chirish

#### C. Analytics
- 📊 Foydalanuvchilar o'sishi (Line chart)
- 🥧 Kontent taqsimoti (Pie chart)
- 📈 Haftalik/oylik hisobotlar
- 📉 Real-time metrics

#### D. Tizim monitoring
**Server holati:**
- CPU yuklanishi
- RAM ishlatish
- Disk hajmi
- Network trafik

**Operatsiyalar:**
- 💾 Backup yaratish
- 📤 Backup yuklash
- 🔄 Kesh tozalash
- 🗄️ Database optimallashtirish

#### E. Xavfsizlik
- 🔐 2FA sozlamalari
- 🔑 Parol siyosati
- ⏱️ Sessiya boshqaruvi
- 🚫 IP bloklash

#### F. Loglar
- User activity logs
- System events
- Error tracking
- Audit trail

#### G. Sozlamalar
- Global settings
- Notification settings
- Performance tuning
- Feature flags

---

### 📚 7. Multimedia Kutubxona (`/library`)

**Funksiyalar:**
- 📹 Video darslar (grid view)
- 🎵 Audio kitoblar (list view)
- 📄 PDF materiallar
- 🖼️ Rasm galereyasi
- 🔍 Qidiruv
- 🏷️ Kategoriya filter
- ⭐ Rating tizimi
- 💾 Yuklab olish

---

### 🎮 8. O'yinlar (`/games`)

**Interaktiv o'yinlar:**

#### Tovushlarni toping
- ❓ Ko'p variantli savollar
- ✅ To'g'ri javob animatsiyasi
- ❌ Noto'g'ri javob feedback
- ⭐ Ball tizimi
- 🎊 Mukofotlar (confetti)

#### O'yin xususiyatlari:
- Progress tracking
- Real-time scoring
- Natijalar ekrani
- Qayta o'ynash
- Statistika

---

### 📊 9. Analytics (`/analytics`)

**To'liq tahlil:**

#### A. Umumiy ko'rinish
- 📈 Oylik progress (Area chart)
- 📊 Haftalik faollik (Bar chart)
- 📉 Kategoriya bo'yicha progress

#### B. Ko'nikmalar
- 🎯 Radar chart
- 🏆 Reytinglar
- 📊 Taqqoslash

#### C. Yutuqlar
- 🥇 Ochilgan yutuqlar
- 🔒 Qulflangan yutuqlar
- 📅 Sana tracking

---

### 🚫 10. Not Found (`/404`)
- Chiroyli 404 sahifa
- Navigation
- Foydali havolalar

---

## 🔧 CRUD Operatsiyalari - Detalli

### Tarbiyachi paneli - Darslar CRUD

#### CREATE (Yaratish)
```typescript
1. "Yangi dars" tugmasini bosish
2. Dialog ochiladi
3. Form to'ldirish:
   - Dars nomi (required)
   - Tavsif (required)
   - Turi: video/audio/interactive/game
   - Davomiyligi (daqiqa)
   - Kategoriya
   - Qiyinlik darajasi
   - Holat: draft/active/archived
   - Fayl yuklash
4. Validatsiya
5. Saqlash
6. Toast notification
7. Ro'yxat yangilanadi
```

#### READ (O'qish)
```typescript
- Jadval ko'rinishi
- Search (real-time)
- Filter (turi, holat, kategoriya)
- Sorting (sana, nom, ko'rishlar)
- Pagination
- Export (Excel/CSV)
```

#### UPDATE (Tahrirlash)
```typescript
1. 3 nuqta menu -> Tahrirlash
2. Dialog ochiladi (ma'lumotlar to'ldirilgan)
3. O'zgartirish
4. Saqlash
5. Confirmation
6. Yangilanish
```

#### DELETE (O'chirish)
```typescript
1. 3 nuqta menu -> O'chirish
2. Confirmation dialog
3. Tasdiqlash
4. O'chiriladi
5. Toast notification
6. Ro'yxat yangilanadi
```

---

### Administrator paneli - Foydalanuvchilar CRUD

#### CREATE
```typescript
Maydonlar:
- To'liq ism (required)
- Email (required, unique)
- Rol (admin/teacher/parent/child)
- Parol (required, min 8 chars)

Validatsiya:
- Email format check
- Password strength
- Unique email

Post-create:
- Welcome email (optional)
- Account activation link
```

#### READ
```typescript
Features:
- Advanced table
- Multi-column search
- Role filter
- Status filter
- Date range filter
- Pagination (10/25/50/100)
- Export to Excel/CSV
- Print view
```

#### UPDATE
```typescript
Editable fields:
- Ism/Familiya
- Email
- Rol
- Holat (active/inactive/suspended)

Special actions:
- Parolni tiklash
- Email yuborish
- Holat o'zgartirish
```

#### DELETE
```typescript
Delete types:
1. Soft delete (arxivlash)
   - Ma'lumotlar saqlanadi
   - Restore mumkin

2. Hard delete (butunlay o'chirish)
   - Confirmation required
   - Qaytarib bo'lmaydi
   - Cascade: user -> data -> files
```

---

## 📖 Foydalanish yo'riqnomasi

### 🎯 Tarbiyachi uchun

#### 1. Dars yaratish
```
Tarbiyachi Dashboard -> Darslar tab -> "Yangi dars" tugmasi
1. Dars nomini kiriting
2. Tavsif yozing
3. Turi va kategoriyani tanlang
4. Davomiyligi va qiyinlikni belgilang
5. Fayl yuklang (video/audio/PDF)
6. Holatini tanlang (draft yoki active)
7. "Yaratish" tugmasini bosing
```

#### 2. O'quvchi qo'shish
```
O'quvchilar tab -> "O'quvchi qo'shish"
1. Bolaning F.I.O.
2. Yoshi (3-7)
3. Guruhini tanlang
4. Ota-ona ma'lumotlari
5. Aloqa raqami
6. Saqlash
```

#### 3. Topshiriq berish
```
Topshiriqlar tab -> "Yangi topshiriq"
1. Topshiriq nomi
2. Darsni tanlash
3. Muddat belgilash
4. O'quvchilarni tanlash
5. Yuborish
```

---

### 🎯 Ota-ona uchun

#### Dashboard funksiyalari:
1. **Bola profili ko'rish** - Progress, ball, faollik
2. **Darslar natijalarini kuzatish** - Oxirgi darslar, ball
3. **Uy vazifalarini ko'rish** - Muddatli topshiriqlar
4. **Tarbiyachi bilan aloqa** - Xabar yuborish, uchrashuvga yozilish
5. **Haftalik hisobot** - 7 kunlik faollik grafigi

---

### 🎯 Bola uchun

#### O'yin o'ynash:
```
1. Bola rejimiga kirish
2. O'yinni tanlash
3. Savollarga javob berish
4. Yulduz yig'ish
5. Mukofot olish
6. Yutuqlarni ko'rish
```

---

### 🎯 Administrator uchun

#### Platforma monitoring:
```
1. Dashboard -> Statistika ko'rish
2. Foydalanuvchilar -> User management
3. Kontent -> Content moderation
4. Analytics -> Deep dive
5. Tizim -> Health check
6. Xavfsizlik -> Security settings
7. Loglar -> Activity tracking
```

#### Backup yaratish:
```
Tizim tab -> "Backup yaratish"
- Database backup
- Files backup
- Settings backup
- Yuklab olish
```

---

## 🎨 Dizayn tizimi

### Ranglar:
- **Primary**: Blue (#3b82f6) to Purple (#8b5cf6)
- **Success**: Green (#10b981)
- **Warning**: Yellow/Orange (#f59e0b)
- **Error**: Red (#ef4444)
- **Info**: Blue (#3b82f6)

### Typography:
- **Headings**: Font-bold
- **Body**: Font-normal
- **Small**: text-sm
- **Muted**: text-gray-600

### Spacing:
- **Sections**: py-8, py-12
- **Cards**: p-6
- **Gaps**: gap-4, gap-6

---

## 🔐 Xavfsizlik

### Implemented:
- ✅ Role-based access control (RBAC)
- ✅ Form validatsiya
- ✅ Input sanitization
- ✅ Confirmation dialogs
- ✅ Toast notifications

### To Implement (Production):
- [ ] JWT authentication
- [ ] Password hashing
- [ ] HTTPS
- [ ] CSRF protection
- [ ] XSS prevention
- [ ] Rate limiting

---

## 📱 Responsive dizayn

### Breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Adaptive:
- Grid columns: 1 -> 2 -> 3 -> 4
- Navigation: Mobile menu
- Tables: Horizontal scroll
- Cards: Stack -> Grid

---

## ✨ Animatsiyalar

### Motion components:
- **Fade in**: opacity 0 -> 1
- **Slide in**: y: 20 -> 0
- **Scale**: scale 0.9 -> 1
- **Stagger**: delay * index

### Transitions:
- Duration: 0.3s - 0.5s
- Easing: ease-out
- Hover effects: scale, shadow

---

## 🚀 Keyingi qadamlar

### V2.0 Features:
1. **Real-time collaboration** - Socket.io
2. **Video conferencing** - WebRTC
3. **AI assistant** - ChatGPT integration
4. **Mobile app** - React Native
5. **Offline mode** - PWA
6. **Multi-language** - i18n
7. **Voice recognition** - Web Speech API
8. **AR/VR integration** - WebXR

---

## 📞 Yordam

### Texnik qo'llab-quvvatlash:
- Email: support@nutqmedia.uz
- Telegram: @nutqmedia_support
- Tel: +998 71 123 45 67

---

## 📜 Litsenziya

Copyright © 2026 NUTQMEDIA. Barcha huquqlar himoyalangan.

---

**Platforma bilan muvaffaqiyatli ishlashingizni tilaymiz! 🎉**

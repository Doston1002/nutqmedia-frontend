# 🎓 NUTQMEDIA - Bolalar nutqini rivojlantirish platformasi

![Platform Banner](https://img.shields.io/badge/NUTQMEDIA-Platform-blue?style=for-the-badge&logo=react)
![Status](https://img.shields.io/badge/Status-Production_Ready-success?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## 📖 Tavsif

**NUTQMEDIA** - bu bolalar nutqini rivojlantirish uchun mo'ljallangan zamonaviy, to'liq funksional raqamli ta'lim platformasi. Platforma tarbiyachilar, ota-onalar va bolalar o'rtasida samarali aloqani ta'minlaydi.

## ✨ Asosiy xususiyatlar

### 🎯 4 ta maxsus rol

| Rol | Tavsif | Asosiy funksiyalar |
|-----|--------|-------------------|
| 👩‍🏫 **Tarbiyachi** | Darslar va o'quvchilarni boshqarish | CRUD operatsiyalar, monitoring, baholash |
| 👨‍👩‍👧 **Ota-ona** | Farzand rivojlanishini kuzatish | Progress tracking, xabarlar, hisobotlar |
| 👶 **Bola** | O'yinlar orqali o'rganish | Interaktiv o'yinlar, yutuqlar, ball tizimi |
| ⚙️ **Administrator** | Platformani boshqarish | User management, analytics, system control |

### 🚀 To'liq CRUD funksiyalari

#### Tarbiyachi paneli:
- ✅ Darslarni yaratish, tahrirlash, o'chirish
- ✅ O'quvchilarni boshqarish (to'liq CRUD)
- ✅ Topshiriqlar va baholash tizimi
- ✅ Kalendar va rejalashtirish
- ✅ Ota-onalar bilan xabar almashish

#### Administrator paneli:
- ✅ Foydalanuvchilarni to'liq boshqarish
- ✅ Kontent moderatsiyasi
- ✅ Tizim monitoring va health check
- ✅ Backup va restore
- ✅ Xavfsizlik sozlamalari
- ✅ Activity logs va audit trail

### 📚 Multimedia kutubxona
- 📹 Video darslar
- 🎵 Audio materiallar
- 📄 PDF hujjatlar
- 🖼️ Rasm galereyasi

### 🎮 Interaktiv o'yinlar
- 🔊 Tovush o'yinlari
- 🔤 Harflar topish
- 📝 So'z yasash
- 🧠 Xotira mashqlari

### 📊 Professional Analytics
- Real-time statistika
- Progress tracking
- Ko'nikmalar tahlili
- Batafsil hisobotlar

## 🛠️ Texnologiyalar

### Core:
- **React 18.3.1** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router 7** - Routing

### UI & Styling:
- **Tailwind CSS v4** - Utility-first CSS
- **Radix UI** - Accessible components
- **Shadcn/UI** - Component library
- **Lucide React** - Icons
- **Motion (Framer Motion)** - Animations

### Data Visualization:
- **Recharts** - Charts va grafiklar
- **Canvas Confetti** - Celebrate effects

### Utilities:
- **Sonner** - Toast notifications
- **date-fns** - Date utilities
- **clsx / tailwind-merge** - Class utilities

## 📁 Loyiha strukturasi

```
nutqmedia/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── ui/              # Shadcn UI components
│   │   │   ├── Navbar.tsx       # Navigation component
│   │   │   └── QuickStats.tsx   # Stats component
│   │   ├── pages/
│   │   │   ├── Landing.tsx      # Bosh sahifa
│   │   │   ├── Login.tsx        # Autentifikatsiya
│   │   │   ├── TeacherDashboard.tsx    # Tarbiyachi paneli
│   │   │   ├── ParentDashboard.tsx     # Ota-ona paneli
│   │   │   ├── ChildMode.tsx           # Bola rejimi
│   │   │   ├── AdminDashboard.tsx      # Admin paneli
│   │   │   ├── MultimediaLibrary.tsx   # Kutubxona
│   │   │   ├── Games.tsx               # O'yinlar
│   │   │   ├── Analytics.tsx           # Analitika
│   │   │   └── NotFound.tsx            # 404 sahifa
│   │   ├── routes.tsx           # Route konfiguratsiyasi
│   │   └── App.tsx              # Main component
│   └── styles/
│       ├── tailwind.css         # Tailwind imports
│       ├── theme.css            # Custom theme
│       ├── fonts.css            # Font imports
│       └── index.css            # Global styles
├── package.json
├── vite.config.ts
├── README.md                    # Ushbu fayl
└── NUTQMEDIA_GUIDE.md          # To'liq qo'llanma
```

## 🚀 Ishga tushirish

### Talablar:
- Node.js 18+ yoki 20+
- npm yoki pnpm

### O'rnatish:

```bash
# Dependencies o'rnatish
npm install
# yoki
pnpm install

# Development server ishga tushirish
npm run dev
# yoki
pnpm dev

# Production build
npm run build
# yoki
pnpm build
```

### Development URL:
Brauzerda ochish: `http://localhost:5173`

## 📖 Foydalanish

### 1. Platformaga kirish
- Bosh sahifaga o'ting: `http://localhost:5173`
- "Kirish" tugmasini bosing
- Rolni tanlang (Tarbiyachi, Ota-ona, Bola, Administrator)

### 2. Tarbiyachi sifatida:

#### Dars yaratish:
```
1. Teacher Dashboard -> Darslar tab
2. "Yangi dars" tugmasini bosing
3. Formani to'ldiring:
   - Dars nomi
   - Tavsif
   - Turi (video/audio/game/interactive)
   - Davomiyligi
   - Kategoriya
   - Qiyinlik darajasi
4. "Yaratish" tugmasini bosing
```

#### O'quvchi qo'shish:
```
1. O'quvchilar tab
2. "O'quvchi qo'shish"
3. Ma'lumotlarni kiriting
4. Saqlash
```

### 3. Ota-ona sifatida:
- Farzand progressini kuzatish
- Darslar natijalarini ko'rish
- Tarbiyachi bilan aloqa

### 4. Bola rejimida:
- O'yinlarni o'ynash
- Yulduz yig'ish
- Yutuqlar olish

### 5. Administrator sifatida:

#### Foydalanuvchi yaratish:
```
1. Admin Dashboard -> Foydalanuvchilar tab
2. "Yangi foydalanuvchi"
3. Ma'lumotlar:
   - Ism
   - Email
   - Rol
   - Parol
4. Yaratish
```

#### Tizimni monitoring qilish:
```
1. Tizim tab
2. Server holatini tekshirish
3. Backup yaratish
4. Kesh tozalash
```

## 🎨 Dizayn tizimi

### Ranglar:
- **Primary**: Gradient (Blue → Purple)
- **Success**: Green (#10b981)
- **Warning**: Orange (#f59e0b)
- **Error**: Red (#ef4444)

### Componentlar:
- Barcha componentlar Radix UI asosida
- Accessible va responsive
- Dark mode ready

## 📊 CRUD operatsiyalari

### CREATE (Yaratish)
```typescript
- Dialog/Modal ochish
- Form validatsiya
- Ma'lumotlarni saqlash
- Toast notification
- Ro'yxatni yangilash
```

### READ (O'qish)
```typescript
- Jadval/Grid ko'rinish
- Qidiruv (real-time)
- Filter va sorting
- Pagination
- Export (CSV/Excel)
```

### UPDATE (Yangilash)
```typescript
- Edit dialog
- Pre-filled form
- Validatsiya
- Update
- Confirmation
```

### DELETE (O'chirish)
```typescript
- Confirmation dialog
- Soft/Hard delete
- Cascade operations
- Success notification
```

## 🔐 Xavfsizlik

### Implemented:
- ✅ Role-based access control
- ✅ Form validatsiya
- ✅ Input sanitization
- ✅ Confirmation dialogs

### Production uchun qo'shilishi kerak:
- [ ] JWT authentication
- [ ] Password hashing (bcrypt)
- [ ] HTTPS
- [ ] Rate limiting
- [ ] CSRF protection

## 📱 Responsive dizayn

Platforma to'liq responsive:
- 📱 Mobile (< 768px)
- 📱 Tablet (768px - 1024px)
- 💻 Desktop (> 1024px)

## 🎯 Key Features

### Tarbiyachi uchun:
- ✅ To'liq darslar CRUD
- ✅ O'quvchilar boshqaruvi
- ✅ Topshiriqlar va baholash
- ✅ Kalendar
- ✅ Analytics

### Ota-ona uchun:
- ✅ Bola progress tracking
- ✅ Darslar natijalari
- ✅ Xabarlar tizimi
- ✅ Bildirishnomalar

### Bola uchun:
- ✅ Interaktiv o'yinlar
- ✅ Yutuqlar tizimi
- ✅ Motivatsion design
- ✅ Gamification

### Administrator uchun:
- ✅ User management (CRUD)
- ✅ Content moderation
- ✅ System monitoring
- ✅ Analytics dashboard
- ✅ Backup va restore
- ✅ Security settings
- ✅ Activity logs

## 📈 Performance

- ⚡ Vite - Lightning fast HMR
- 🎨 Tailwind CSS - Optimized bundles
- 📦 Code splitting
- 🖼️ Lazy loading
- ⚙️ Production optimizations

## 🧪 Testing (Keyingi versiya)

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage
```

## 🌐 Deployment

### Vercel:
```bash
vercel --prod
```

### Netlify:
```bash
netlify deploy --prod
```

### Docker:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

## 📚 To'liq dokumentatsiya

Platformaning to'liq qo'llanmasi uchun `NUTQMEDIA_GUIDE.md` faylini o'qing.

## 🤝 Hissa qo'shish

1. Fork qiling
2. Feature branch yarating (`git checkout -b feature/AmazingFeature`)
3. O'zgarishlarni commit qiling (`git commit -m 'Add AmazingFeature'`)
4. Branch'ga push qiling (`git push origin feature/AmazingFeature`)
5. Pull Request oching

## 📄 Litsenziya

Copyright © 2026 NUTQMEDIA. Barcha huquqlar himoyalangan.

## 👥 Muallif

NUTQMEDIA Development Team

## 📞 Aloqa

- **Email**: support@nutqmedia.uz
- **Telegram**: @nutqmedia_support
- **Telefon**: +998 71 123 45 67

## 🎉 Tashakkur

Ushbu platformani yaratishda yordam bergan barcha texnologiyalar va kutubxonalarga rahmat!

---

**Platformadan foydalanganingiz uchun rahmat! 🚀**

Made with ❤️ by NUTQMEDIA Team

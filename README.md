# المكتبة الصوتية العلمية — موقع دروس دينية صوتية مجاني 100%

موقع إسلامي حديث وسريع لنشر الدروس الصوتية لشيخ أو متحدث واحد، مرتبة كـ **سلاسل علمية** و**دروس مفردة وخطب**، مع **لوحة تحكم مدمجة** وتكامل مباشر مع **Internet Archive (`archive.org`)** للتخزين الصوتي المجاني بلا حدود وبدون بطاقة بنكية.

---

## 🌐 Live Deployments (Vercel)

Two beautiful design directions, both fully functional and live:

### **First Design Choice** (Gemini Design by Antigravity)
- **Live**: [https://islamic-audio-library.vercel.app](https://islamic-audio-library.vercel.app)
- **Branch**: `first-design-choice`
- **Aesthetic**: Handwritten typography + Botanical watercolors + Contemporary editorial style
- **Tech Stack**: Thmanyah Display, Lama Sans, Next.js 15, Supabase, Archive.org

### **Second Design Choice** (Claude's Botanical Design)
- **Live**: [https://islamic-audio-library-claude-botani.vercel.app](https://islamic-audio-library-claude-botani.vercel.app)
- **Branch**: `second-design-choice`
- **Aesthetic**: Classical typography + Engraved botanicals + Academic historical style
- **Tech Stack**: Thulth, Markazi Text, Next.js 15, Supabase, Archive.org

> Both designs share the same core functionality and backend. The difference is purely visual and aesthetic. Auto-deployment enabled—every git push rebuilds and deploys.

---

## 🎨 Fork Information

**Repository**: [Shefaa-atef/islamic-audio-library](https://github.com/Shefaa-atef/islamic-audio-library)

This fork maintains **two separate design branches** for comparison and evaluation:

| Branch | Design | Live URL | Worktree |
|--------|--------|----------|----------|
| `first-design-choice` | Gemini (Editorial) | [vercel.app](https://islamic-audio-library.vercel.app) | `E:\Projects\islamic-audio-library` |
| `second-design-choice` | Claude (Botanical) | [vercel.app](https://islamic-audio-library-claude-botani.vercel.app) | `E:\Projects\islamic-audio-library-claude-botanical` |

### Git Worktrees

Both designs run independently using Git worktrees:
```
E:\Projects\islamic-audio-library                    → first-design-choice branch
E:\Projects\islamic-audio-library-claude-botanical   → second-design-choice branch
```

This allows parallel development without conflicts while maintaining a single GitHub repository.

---

## 🎯 Design Comparison

| Aspect | First Design (Gemini) | Second Design (Claude) |
|--------|----------------------|----------------------|
| **Display Font** | Thmanyah Display (Handwritten) | Thulth (Classical) |
| **UI Font** | Lama Sans | Markazi Text |
| **Imagery** | Watercolor botanicals | Engraved botanicals |
| **Color Palette** | Warm, cotton paper texture | Cool, academic tones |
| **Mood** | Contemporary, artistic | Scholarly, timeless |
| **UI Details** | Custom Qalam cursor, scroll reveals | Ornamental flourishes, historical aesthetic |
| **Target** | Modern audiences | Traditional/academic |

---

## أبرز المميزات
- **تصميم عربي (RTL) هادئ ومريح للقراءة** بخطي `Amiri` و `IBM Plex Sans Arabic`.
- **مشغل صوتي ثابت أسفل الشاشة** يعمل أثناء التنقل بين الصفحات مع:
  - حفظ تلقائي لآخر ثانية توقفت عندها في كل درس.
  - التحكم بسرعة التشغيل (`1x` إلى `2x`).
  - تقديم وتأخير 15 ثانية + تشغيل تلقائي للدرس التالي في السلسلة.
  - مؤقت النوم (15 / 30 / 60 دقيقة) + تحميل مباشر MP3.
- **لوحة تحكم محمية بتسجيل دخول (`/admin`)**:
  - إدارة السلاسل العلمية والدروس المفردة وإعدادات الشيخ والموقع.
  - **استيراد ذكي من `archive.org`**: الصق رابط أي عنصر على أرشيف الإنترنت لاستخراج كل ملفات MP3 واستيراد سلسلة كاملة بضغطة زر.
  - **رفع مباشر من لوحة التحكم إلى `archive.org`** (عبر مفاتيح S3 المجانية).
- **يعمل فوراً محلياً بدون أي إعداد مسبق** (عبر `data/db.json`)، ويتحول تلقائياً إلى **Supabase** عند النشر المجاني على **Vercel**.

## 🚀 Quick Start (Local Development)

### Single Design (Default)
```bash
npm install
npm run dev
```
Then open:
- **Website**: `http://localhost:3000`
- **Admin Dashboard**: `http://localhost:3000/admin` (default for local testing: `admin` / `admin123`)

### Both Designs (Parallel Development)
If you want to run both designs side-by-side locally:

**Terminal 1 (First Design Choice)**:
```bash
cd E:\Projects\islamic-audio-library
npm install
npm run dev -- -p 3109
```

**Terminal 2 (Second Design Choice)**:
```bash
cd E:\Projects\islamic-audio-library-claude-botanical
npm install
npm run dev -- -p 3107
```

Then access:
- **First Design**: `http://localhost:3109`
- **Second Design**: `http://localhost:3107`

---

## 📂 Repository Structure

```
islamic-audio-library/
├── app/                          # Next.js app directory
│   ├── page.tsx                 # Home page
│   ├── layout.tsx               # Root layout
│   ├── admin/                   # Admin dashboard
│   ├── lessons/[id]/            # Lesson pages (dynamic)
│   ├── series/[id]/             # Series pages (dynamic)
│   └── api/                     # API routes
│
├── components/
│   ├── editorial/               # First design components (Gemini)
│   │   ├── EditorialHomeClient.tsx
│   │   ├── EditorialNavbar.tsx
│   │   ├── EditorialFooter.tsx
│   │   └── ...
│   │
│   ├── botanical/               # Second design components (Claude)
│   │   ├── BotanicalLessonRow.tsx
│   │   ├── Ornaments.tsx
│   │   └── ...
│   │
│   ├── AudioPlayerBar.tsx       # Shared audio player
│   ├── NotificationBell.tsx
│   ├── SeriesDetailClient.tsx
│   ├── LessonDetailClient.tsx
│   └── ...
│
├── public/
│   ├── fonts/                   # Custom fonts (Thmanyah, Markazi, Lama Sans, etc.)
│   ├── images/
│   │   ├── editorial/          # Watercolor botanical images
│   │   └── botanical/          # Engraved botanical images
│   └── ...
│
├── lib/
│   ├── types.ts                # TypeScript types
│   ├── format.ts               # Arabic formatting utilities
│   ├── supabase.ts             # Supabase client
│   └── ...
│
├── data/
│   └── db.json                 # Local JSON database (for development)
│
└── styles/
    ├── editorial-home.css      # First design styles
    └── botanical-home.css      # Second design styles
```

---

## 🌳 Git Worktrees

This fork uses **Git worktrees** to maintain both designs in separate directories while sharing the same Git repository:

```bash
# List all worktrees
git worktree list

# Output:
# E:/Projects/islamic-audio-library                 25d3694 [first-design-choice]
# E:/Projects/islamic-audio-library-claude-botanical f67fe9d [second-design-choice]
```

**Benefits**:
- ✅ Parallel development without conflicts
- ✅ Independent `node_modules` and `.next` builds
- ✅ Separate deployments to Vercel
- ✅ Easy comparison and switching
- ✅ Single GitHub repository with multiple branches

---

## 🔐 Admin Dashboard

Access the admin panel at `/admin`:

**Default credentials** (local development only):
- Username: `admin`
- Password: `admin123`

**Features**:
- Manage series (create, edit, delete)
- Manage lessons (upload, categorize)
- Site settings and speaker information
- Direct archive.org integration
- S3 upload configuration

---

## 🌐 Free Deployment (100% No Credit Card)

### ✅ Already Deployed!

Both designs are already live on Vercel with auto-deployment enabled:

- **First Design**: [https://islamic-audio-library.vercel.app](https://islamic-audio-library.vercel.app) (pushed to `first-design-choice` branch)
- **Second Design**: [https://islamic-audio-library-claude-botani.vercel.app](https://islamic-audio-library-claude-botani.vercel.app) (pushed to `second-design-choice` branch)

Every git push to either branch automatically triggers a rebuild and redeploy. No manual deployment needed!

### Manual Deployment Setup (if needed)

1. **Audio Storage**: Create a free account on [archive.org](https://archive.org) (optionally get upload keys from `https://archive.org/account/s3.php`).
2. **Database**: Create a free project on [supabase.com](https://supabase.com) and run `supabase/schema.sql` in the SQL Editor.
3. **Hosting**: Push to GitHub and connect to [vercel.com](https://vercel.com) with environment variables from `.env.example`.

---

## 🔧 Environment Variables

Create a `.env.local` file (or add to Vercel project settings):

```env
# Supabase (Production)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Archive.org (Optional - for audio storage)
ARCHIVE_ORG_USERNAME=your_username
ARCHIVE_ORG_PASSWORD=your_password
ARCHIVE_ORG_S3_KEY=your_s3_key
ARCHIVE_ORG_S3_SECRET=your_s3_secret

# Admin Credentials (Change in production!)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

---

## 📚 Documentation

- **[DESIGN_SHOWCASE.md](./DESIGN_SHOWCASE.md)** — Complete design documentation and branching strategies
- **[.env.example](./.env.example)** — Environment variable reference
- **[supabase/schema.sql](./supabase/schema.sql)** — Database schema for Supabase

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Supabase PostgreSQL
- **Audio Storage**: Archive.org (free, unlimited)
- **Hosting**: Vercel (free tier)
- **Typography**: Custom Arabic fonts (Thmanyah, Thulth, Markazi, Lama Sans)
- **Icons**: Lucide React
- **State**: React hooks + local storage
- **Deployment**: Vercel (auto-deploy on git push)

---

## 📋 Features

### For Listeners
- 🎵 Persistent audio player (remembers playback position)
- 🎚️ Playback speed control (1x to 2x)
- ⏭️ Skip/rewind 15 seconds
- 😴 Sleep timer (15/30/60 minutes)
- 📥 Direct MP3 download
- 🔍 Search series and lessons
- 📱 Responsive design (mobile, tablet, desktop)
- 🌍 Right-to-left Arabic layout
- 🔔 Notifications & announcements
- 📊 Admin-managed content

### For Administrators
- 🎯 Manage series and lessons
- 📤 Direct upload to archive.org
- 🔗 Smart import from archive.org (paste URL, auto-import entire series)
- ⚙️ Site settings and speaker information
- 🔐 Secure login
- 📊 Content analytics

---

## 🎨 Design Philosophy

This project showcases two distinct design approaches:

1. **First Design (Gemini)**: Contemporary, artistic, modern audiences
2. **Second Design (Claude)**: Scholarly, classical, traditional audiences

Both approaches maintain identical functionality while exploring different visual languages and aesthetic choices.

---

## 📄 License

This project is provided as-is. Feel free to fork, modify, and deploy.

---

## 🤝 Contributing

Both design branches welcome contributions and improvements:
- Bug fixes
- Performance optimizations
- New features
- Design improvements
- Documentation

---

## 📞 Support

For issues or questions:
1. Check [DESIGN_SHOWCASE.md](./DESIGN_SHOWCASE.md) for detailed documentation
2. Review the code comments and inline documentation
3. Test locally with `npm run dev`
4. Check environment variables are correctly set

---

**Made with ❤️ for Islamic learning and education.**

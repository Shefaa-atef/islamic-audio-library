# Islamic Audio Library — Design Showcase

Two complementary design directions for the Islamic Audio Library, running in parallel Git worktrees.

## 🎨 Designs

### 1. **Editorial Design** (Main Branch)
**Repository**: `E:\Projects\islamic-audio-library`  
**Branch**: `main`  
**Live Preview**: http://localhost:3109/  
**GitHub Pages**: https://Shefaa-atef.github.io/islamic-audio-library/

**Aesthetic**: Refined editorial with handwritten character and botanical motifs
- **Display Font**: Thmanyah Display (handwritten serif)
- **Text Font**: Lama Sans (modern sans-serif)
- **Imagery**: Watercolor botanical illustrations
- **Mood**: Contemporary, warm, handmade
- **Components**: 
  - `components/editorial/` — Full editorial component suite
  - `app/editorial-home.css` — Complete editorial styling
  - `public/images/editorial/` — Cotton paper textures, botanical watercolors
  - Custom Qalam cursor, scroll reveals, Arabic count-ups

### 2. **Claude's Botanical Design** (Claude-Botanical Branch)
**Repository**: `E:\Projects\islamic-audio-library-claude-botanical`  
**Branch**: `claude-botanical`  
**Live Preview**: http://localhost:3107/  
**GitHub Pages**: https://Shefaa-atef.github.io/islamic-audio-library/tree/claude-botanical

**Aesthetic**: Naturalistic botanical approach with engraved botanicals and historical typography
- **Display Font**: Thulth (classical Arabic)
- **Text Font**: Markazi Text (traditional)
- **Imagery**: Hand-colored botanical engravings (peony, rose, iris, crocus)
- **Mood**: Scholarly, refined, timeless
- **Components**:
  - `components/botanical/` — Botanical-specific components
  - `botanical-*.css` — Modular botanical styling
  - `public/images/botanical/` — Engraved botanicals, cotton grain
  - Ornamental flourishes, print-inspired layouts

---

## 🔄 Git Worktree Setup

```
E:\Projects\
├── islamic-audio-library              (Main editorial design, main branch)
├── islamic-audio-library-claude-botanical    (Claude's botanical, claude-botanical branch)
└── islamic-audio-library-original     (Original untouched, detached HEAD)
```

### Switching Between Designs Locally

```bash
# To work on Editorial Design
cd E:\Projects\islamic-audio-library
git checkout main

# To work on Botanical Design
cd E:\Projects\islamic-audio-library-claude-botanical
git checkout claude-botanical

# To view original untouched version
cd E:\Projects\islamic-audio-library-original
```

---

## 🚀 GitHub Repository Structure

**Single Fork, Two Branches**

```
Shefaa-atef/islamic-audio-library
├── main (Editorial Design)
│   ├── components/editorial/
│   ├── app/editorial-home.css
│   ├── public/images/editorial/
│   └── ...
└── claude-botanical (Botanical Design)
    ├── components/botanical/
    ├── botanical-*.css
    ├── public/images/botanical/
    └── ...
```

### Both Branches Deploy to GitHub Pages
- **Main**: Root of GitHub Pages (`/`)
- **Claude-Botanical**: Can be accessed as a separate branch or subdirectory

---

## 📂 File Structure

### Editorial Design (`main`)
```
app/
├── editorial-home.css         ← Complete editorial styling
├── globals.css
├── layout.tsx
└── page.tsx

components/editorial/
├── EditorialHomeClient.tsx    ← Hero section
├── EditorialNavbar.tsx        ← Desktop nav + mobile drawer
├── EditorialFooter.tsx        ← Sage footer
├── EditorialLessonRow.tsx     ← Lesson ledger rows
├── EditorialBrandMark.tsx     ← SVG brand emblem
├── EditorialCursor.tsx        ← Qalam nib cursor + Rub el Hizb compass
└── EditorialMotion.tsx        ← Scroll animations, Arabic count-ups, parallax

public/images/editorial/
├── cotton-paper.webp          ← Paper texture
├── botanical-watercolor-stem.webp
└── botanical-etching-sprig.webp

public/fonts/
├── thmanyahserifdisplay-*.otf
├── thmanyahseriftext-*.otf
├── LamaSans-*.otf
└── AmiriQuran-Regular.ttf
```

### Botanical Design (`claude-botanical`)
```
components/botanical/
├── botanical-home.css
├── botanical-sections.css
├── botanical-lessons.css
├── botanical-pages.css        ← Inner pages, player, modals
├── BotanicalLessonRow.tsx
└── Ornaments.tsx

public/images/botanical/
├── cotton-grain.webp
├── peony-handcoloured-*.jpg
├── rose-villosa-*.jpg
├── iris-engraving-*.jpg
├── crocus-*.jpg
└── cursor-arrow.png

public/fonts/botanical/
├── thulth.woff2
├── markazi-var.woff2
├── plex-*.woff2
└── amiri-quran.woff2
```

---

## 🌳 Shared Components (Both Branches)

The editorial and botanical designs share the same underlying components, with CSS customization per design:

- `components/HomeClient.tsx` — Styled by design CSS
- `components/Navbar.tsx` — Navigation (editorial vs botanical)
- `components/Footer.tsx` — Footer (editorial vs botanical)
- `components/AudioPlayerBar.tsx` — Player (design-specific styling)
- `components/SeriesDetailClient.tsx` & `SeriesPageDynamicClient.tsx`
- `components/LessonDetailClient.tsx` & `LessonPageDynamicClient.tsx`
- `components/ContactModal.tsx` & `ShareMenu.tsx`
- `components/NotificationBell.tsx`
- `app/not-found.tsx` & `app/admin/login/page.tsx`

Each component uses design-specific CSS to achieve the desired aesthetic.

---

## 🎯 Design Decision Framework

### Choose **Editorial Design** (`main`) if you want:
✅ Modern, contemporary aesthetic  
✅ Handwritten character and warmth  
✅ Watercolor botanical imagery  
✅ Casual, inviting mood  
✅ Contemporary UI patterns  

### Choose **Botanical Design** (`claude-botanical`) if you want:
✅ Classical, timeless aesthetic  
✅ Academic, scholarly authority  
✅ Engraved botanical precision  
✅ Refined, premium feel  
✅ Historical print-inspired layouts  

---

## 🔀 Merging Strategies

### Option A: Keep Both (Parallel Development)
- Continue developing both independently
- Use GitHub Pages to showcase both
- Merge features between branches as needed

### Option B: Choose One Direction
- Decide on preferred aesthetic
- Merge chosen design into `main`
- Archive alternative branch
- Focus resources on single direction

### Option C: Hybrid Approach
- Use botanical imagery with editorial typography
- Use editorial layout with botanical colors
- Create new CSS that blends both directions
- Best of both worlds

---

## 📊 Comparison Table

| Aspect | Editorial | Botanical |
|--------|-----------|-----------|
| **Branch** | `main` | `claude-botanical` |
| **Display Font** | Thmanyah Display | Thulth |
| **Text Font** | Lama Sans | Markazi Text |
| **Imagery** | Watercolor botanicals | Engraved botanicals |
| **Background** | Cotton paper texture | Cotton grain + engravings |
| **Typography Mood** | Handwritten, warm | Classical, scholarly |
| **UI Aesthetic** | Contemporary, modern | Historical, academic |
| **Target Audience** | General users | Academic/serious learners |
| **Installation** | 3 font families | 4 font families |
| **Motion** | Scroll reveals, parallax | Ornamental draws, static |

---

## 🛠️ Local Development

### Running Both Simultaneously (Git Worktrees)

Each design runs in its own worktree with independent `node_modules` and `.next`:

```bash
# Terminal 1: Editorial Design
cd E:\Projects\islamic-audio-library
npm run dev
# Runs on http://localhost:3109/

# Terminal 2: Botanical Design
cd E:\Projects\islamic-audio-library-claude-botanical
npm run dev
# Runs on http://localhost:3107/

# Terminal 3: Original (optional)
cd E:\Projects\islamic-audio-library-original
npm run dev
# Runs on http://localhost:3108/
```

### Switching Between Branches

```bash
# In the main project directory
cd E:\Projects\islamic-audio-library

# Switch to editorial (main)
git checkout main
npm run dev

# To see botanical branch
cd E:\Projects\islamic-audio-library-claude-botanical
git checkout claude-botanical
npm run dev
```

---

## 🚀 GitHub Pages Deployment

Both branches are automatically deployed to GitHub Pages:

```
Main branch →  https://Shefaa-atef.github.io/islamic-audio-library/
Claude-botanical → https://Shefaa-atef.github.io/islamic-audio-library/tree/claude-botanical
```

The landing page (this README's accompanying `index.html`) links to both live versions.

---

## 📋 Implementation Checklist

### For Editorial Design (main)
- ✅ Handwritten typography implemented
- ✅ Botanical watercolor imagery integrated
- ✅ Custom Qalam cursor created
- ✅ Scroll animations defined
- ✅ Cotton paper texture applied
- ⏳ Full page coverage and testing
- ⏳ Performance optimization
- ⏳ Mobile responsiveness refinement

### For Botanical Design (claude-botanical)
- ✅ Classical typography selected
- ✅ Engraved botanical imagery sourced
- ✅ Ornamental flourishes designed
- ✅ Print-inspired layouts created
- ⏳ Full page coverage and testing
- ⏳ Performance optimization
- ⏳ Accessibility audit

---

## 🔗 Important Links

**Repository**
- Main: https://github.com/Shefaa-atef/islamic-audio-library
- Claude Botanical Branch: https://github.com/Shefaa-atef/islamic-audio-library/tree/claude-botanical

**Live Previews**
- Editorial (Local): http://localhost:3109/
- Botanical (Local): http://localhost:3107/
- Editorial (GitHub Pages): https://Shefaa-atef.github.io/islamic-audio-library/
- Botanical (GitHub Pages): https://Shefaa-atef.github.io/islamic-audio-library/tree/claude-botanical

**Local Worktrees**
- Editorial: `E:\Projects\islamic-audio-library`
- Botanical: `E:\Projects\islamic-audio-library-claude-botanical`
- Original: `E:\Projects\islamic-audio-library-original`

---

## 🎓 Design Philosophy

Both designs share a common mission:

> **Content is Hero** — Immediate access to lessons and search  
> **Reverent Typography** — Respect for Arabic language and Quranic text  
> **Botanical Aesthetic** — Connection to nature and growth  
> **Accessibility First** — All users, all devices, all abilities  

The choice between them is about aesthetic preference, not functionality.

---

## 📞 Development Workflow

### Adding a Feature to Both Designs

```bash
# 1. Develop in Editorial (main)
cd E:\Projects\islamic-audio-library
git checkout main
# ... make changes ...
git add .
git commit -m "feat: add new feature"
git push preview-fork main

# 2. Cherry-pick or port to Botanical
cd E:\Projects\islamic-audio-library-claude-botanical
git checkout claude-botanical
git cherry-pick <commit-hash>  # If compatible
# OR manually port the changes
git add .
git commit -m "feat: add new feature (botanical version)"
git push preview-fork claude-botanical
```

### Styling Variations

Create separate CSS files for each design:
- `editorial-*.css` — Editorial styling
- `botanical-*.css` — Botanical styling

Import the appropriate file based on a design flag or branch.

---

## ✨ Next Steps

1. **Explore Both Designs**
   - Visit http://localhost:3109/ (Editorial)
   - Visit http://localhost:3107/ (Botanical)
   - See which aesthetic resonates

2. **Review the Code**
   - Examine component structures
   - Compare CSS approaches
   - Understand typography choices

3. **Make a Decision**
   - Choose primary direction (or keep both)
   - Plan feature development
   - Decide on merge strategy

4. **Implement Chosen Direction**
   - Build out all pages
   - Optimize performance
   - Test accessibility
   - Deploy to production

---

**Last Updated**: November 30, 2024  
**Repository**: https://github.com/Shefaa-atef/islamic-audio-library  
**Designs**: Editorial (Shefaa) + Botanical (Claude)  
**Mission**: أنزله بعلمه — Reverence for Islamic learning, accessibility for all

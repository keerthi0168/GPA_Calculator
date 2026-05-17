# GradeFlow — B.Tech CGPA Tracker 🚀

A **cyberpunk-powered, Gen-Z focused** CGPA tracking dashboard built for India's **10-point CGPA system** and **B.Tech 8-semester structure**.

## 🔗 Live Demo
**➡️ [https://gpacalculator-jqbe0wjx5-keerthi0168s-projects.vercel.app/](https://gpacalculator-jqbe0wjx5-keerthi0168s-projects.vercel.app/)**

Try it now — no installation needed!

## 📸 Screenshots

### Main Dashboard
- **Real-time CGPA Display**: Shows your current CGPA (e.g., 7.64) prominently
- **Semester Cards**: Track each semester with marks obtained, total marks, and calculated SGPA
- **Live Analytics**:
  - Semester trend chart (visual graph of your SGPA progression)
  - Quick insights (showing solid progress, "You're building a strong CGPA")
  - Program completion status (Final CGPA when all semesters are done)
- **Dark Mode (Cyberpunk)**: Neon violet, cyan, and hot pink accents on dark background

### Add Semester Modal
- Clean dialog to add semesters manually with semester name input
- Smooth glassmorphism design with cancel/save buttons
- Pre-filled with "Semester 9" and auto-increment support

## ✨ Features

- **8-Semester B.Tech Support**: Pre-configured for standard B.Tech programs
- **Indian 10-Point CGPA**: Real-time grade mapping and SGPA calculation
- **Cyberpunk UI/UX**: Neon accents, glass morphism, smooth animations
- **Smart Analytics**:
  - Real-time CGPA and SGPA tracking
  - Semester trends chart with visual progression
  - Quick insights & progress tracking
  - Predictive CGPA forecasting
  - Target CGPA planning
- **Quick Fill**: Auto-create 8 semesters in one click
- **Modal-Based Quick Add**: Add semesters with a polished dialog
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Autosave**: Persists data in browser's localStorage
- **Exports**: CSV, PDF (print), and screenshot support
- **Zero Backend**: Fully static, runs entirely in the browser

## 🚀 Quick Start

### Local Development
```bash
# Clone or download the repo
git clone https://github.com/<your-username>/gradeflow.git
cd gradeflow

# Open in browser
open index.html  # macOS
# or
start index.html  # Windows
# or
xdg-open index.html  # Linux
```

### Free Deployment

Deploy GradeFlow to any of these free static hosting platforms:

#### **Vercel (Recommended)**
1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Click "New Project"
4. Import your GradeFlow repository
5. Deploy settings: Leave defaults (no build step needed)
6. Click "Deploy"
7. Your site goes live instantly at `https://<project>.vercel.app`

#### **Netlify**
1. Go to [netlify.com](https://netlify.com)
2. Sign in with GitHub
3. Click "New site from Git"
4. Select your GradeFlow repo
5. Build settings: Leave empty (it's static)
6. Click "Deploy"
7. Live at `https://<site-name>.netlify.app`

#### **GitHub Pages**
1. Push your code to GitHub
2. Go to repo Settings → Pages
3. Set source to "main" branch, "/" folder
4. Save
5. Live at `https://<username>.github.io/gradeflow`

#### **Cloudflare Pages**
1. Go to [pages.cloudflare.com](https://pages.cloudflare.com)
2. Create a project → Connect to GitHub
3. Select your repo
4. Build: None | Publish: /
5. Deploy
6. Live instantly

## 📝 How to Use

1. **Quick Start**: Click "Auto-create 8 sems" in the hero to populate 8 semester slots
2. **Add Subjects**: Click "+ Add subject" in each semester to add courses
3. **Enter Marks**: Input marks (0-100) and credits for each subject
4. **Instant CGPA**: CGPA, SGPA, and progress update in real-time
5. **Plan Ahead**: Set target CGPA and future credits to see predictions
6. **Export**: Download as CSV, PDF, or snapshot image

## 🎨 Customization

### Color Scheme
Edit CSS variables in `styles.css` `:root`:
```css
--accent: #7c5cff;      /* neon violet */
--accent-2: #00f0ff;    /* cyan glow */
--accent-3: #ff3db8;    /* hot pink */
```

### Grading Scale
Change in `app.js` `gradeBands()` function:
- Supports both Indian 10-point and CBSE systems
- Easily add custom scales

### Default Settings
Modify `defaultState()` in `app.js`:
```javascript
totalCredits: 160,      // Total credits for B.Tech
passMark: 40,           // Pass mark %
```

## 📱 Features Highlight

✅ Real-time CGPA / SGPA calculation  
✅ Semester trend visualization  
✅ Grade distribution breakdown  
✅ Predictive forecasting  
✅ Mobile-responsive layout  
✅ Dark & light theme toggle  
✅ Local data persistence  
✅ Zero dependencies (pure vanilla JS)  
✅ Cyberpunk neon aesthetic  

## 🛠️ Tech Stack

- **HTML5**: Semantic markup
- **CSS3**: Glassmorphism, gradients, animations
- **Vanilla JavaScript**: No frameworks (lightweight & fast)
- **LocalStorage API**: Client-side data persistence
- **SVG**: Inline charts and visualizations

## 💡 Future Roadmap

- [ ] React + Tailwind migration for advanced animations
- [ ] Framer Motion for smooth micro-interactions
- [ ] Interactive Recharts visualizations
- [ ] AI-powered grade suggestions
- [ ] Cloud sync & multi-device support
- [ ] Semester comparison charts
- [ ] Study group analytics

## 📄 License

MIT — Feel free to use, modify, and share!

## 🙌 Contributing

Found a bug or have a feature idea? Open an issue or submit a PR!

---

**Built with 💜 for Indian students chasing their CGPA dreams.**

*"8 semesters, infinite possibilities."*

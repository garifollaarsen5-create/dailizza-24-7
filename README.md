# Dailizza 24/7 — Landing Site

Атырау қаласындағы фаст фуд «Dailizza 24/7» үшін лендинг.

## Құрылымы
```
dailizza-site/
├── index.html
├── styles.css
├── script.js
├── data.js
├── images/
└── README.md
```

## Локально іске қосу
**1-жолы:** `index.html` файлын браузерде екі рет басыңыз.

**2-жолы (ұсынылады):** PowerShell-де:
```powershell
cd "c:\Users\HP\Downloads\PROJECTS\dailizza-site"
python -m http.server 8000
```
Браузерден ашыңыз: http://localhost:8000

## Деплой

### Vercel
1. [vercel.com/new](https://vercel.com/new) → GitHub repo-ны таңдаңыз.
2. Framework Preset: **Other** қалдырыңыз.
3. **Deploy** басыңыз. Бітті.

### Netlify
1. [app.netlify.com](https://app.netlify.com/) → "Add new site" → "Import from Git".
2. GitHub repo-ны таңдаңыз.
3. Build command: бос қалдырыңыз. Publish directory: `.` (нүкте).
4. **Deploy** басыңыз.

### GitHub Pages
Repo Settings → Pages → Source: `main` branch / root.

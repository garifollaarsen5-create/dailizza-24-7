# Dailizza 24/7 — Landing Site

Атырау қаласындағы фаст фуд «Dailizza 24/7» үшін лендинг.

## Мүмкіндіктер
- Екі тілді (KZ / RU), KZ — басты
- Қараңғы / жарық режим
- Меню категориялары + tabs (sticky)
- Корзина + WhatsApp-қа автоматты тапсырыс жіберу
- 2GIS картасы embed
- Hero parallax анимация
- Hit / Жаңа badge-тер
- 24/7 live статус индикатор
- Instagram галерея
- Клиенттер пікірі
- Жеткізу/алып кету ақпараты
- Мобайл sticky bottom bar

## Құрылымы
```
dailizza-site/
├── site/              ← сайт файлдары
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── data.js
│   └── images/
├── vercel.json        ← Vercel config
└── README.md
```

## Локально іске қосу
**1-жолы:** `site/index.html` файлын браузерде екі рет басыңыз.

**2-жолы (ұсынылады):** PowerShell-де:
```powershell
cd "c:\Users\HP\Downloads\PROJECTS\dailizza-site\site"
python -m http.server 8000
```
Браузерден ашыңыз: http://localhost:8000

## Деплой (Vercel)
1. [vercel.com/new](https://vercel.com/new) → GitHub repo-ны импорттаңыз.
2. Framework: **Other** қалдырыңыз.
3. **Deploy** басыңыз — `vercel.json` бәрін автоматты түрде дұрыстайды.

## Байланыс
- Тел: +7 771 055 25 25
- Instagram: [@dailizza.24.7](https://www.instagram.com/dailizza.24.7)
- 2GIS: [Атырау](https://2gis.kz/atyrau/geo/70000001102442551/54.023891,46.958001)

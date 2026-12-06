# AirAsia Corporate Website — IMD318 Group Project

Academic corporate website representing **AirAsia Berhad (Capital A)**, developed for **IMD318 — Introduction to Web Content Management & Design**, Faculty of Information Management, Universiti Teknologi MARA (UiTM).

## Features Included (Aligned with IMD318 Rubric)
- **Theme:** Modern Sleek Aviation — Red & White (`#E31837` / `#B80F29` & `#FFFFFF`)
- **6 Structured Pages:**
  1. `index.html` — Interactive Three.js 3D Flight Route Globe, Live Route Ticker, Flight Fare Estimator, 3D Flip Boarding Pass, Animated Stat Counters, Promo Video
  2. `about.html` — Corporate Identity, Vision/Mission/Values, 2001–2026 Timeline, Regional Airline Competitors Table
  3. `services.html` — Interactive Tabs (Cabin, Santan, AirAsia MOVE, Teleport), Pre-Booked Baggage & Add-On Calculator, Cabin Policies Accordion
  4. `destinations.html` — Region-Filterable Destination Gallery with 3D Tilt Cards, Local HTML5 Promo Video (with WebVTT Captions & Transcript), Local HTML5 Boarding Chime Audio (with Transcript), Route Data Collection Log
  5. `contact.html` — Validated Inquiry Form, RedQ HQ Information, Live Traveller Guestbook (DOM + `localStorage`), FAQ Accordion
  6. `sitemap.html` — Live Site Search Engine, Visual Site Map, Accessibility & Assistive Software Links (NVDA, VoiceOver, JAWS), 6-Member Team Authority Table, Publication & Data Dates Log
- **Accessibility Bar on Every Page:** Text-Only Mode, High Contrast Mode, Reduce Motion, Font Size (`A-` / `A+`), and Reset — persisted across pages via `localStorage`.
- **Member Login Modal:** Accessible from the navigation bar on every page.

## How to Host on GitHub Pages
1. Create a new public repository on GitHub (e.g. `airasia-imd318-website`).
2. Upload all files and folders (`index.html`, `about.html`, `services.html`, `destinations.html`, `contact.html`, `sitemap.html`, `css/`, `js/`, `assets/`) to the root of the repository.
3. Go to **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
5. Wait 1–2 minutes and open your live URL: `https://<your-username>.github.io/airasia-imd318-website/`.

## Before Final Submission
- Open `sitemap.html` in Notepad/Notepad++ and replace the 6 placeholder member names, Student IDs, and Group letter (`A–F`) inside the `#authority` table.

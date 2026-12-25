# Turbo Duo — 2D Top-Down Split-Screen Arcade Racing & Trivia

> **EN:** A fast-paced 2-player vertical split-screen arcade racing game combined with quick trivia **Mystery Boxes**, procedural **Web Audio API** soundtracks, a **360° 2.5D Garage**, **4 dynamic seasonal tracks**, and a local **Top 10 Leaderboard** — built with zero external image or audio assets.
>
> **VI:** Game đua xe góc nhìn từ trên xuống chia đôi màn hình kết hợp giải đố **Hộp Bí Ẩn** nhanh tay, nhạc nền tổng hợp bằng **Web Audio API**, **Gara xoay 360° 2.5D**, **4 mùa thời tiết** có hiệu ứng vật lý riêng và **Bảng xếp hạng Top 10** lưu trên `localStorage`.

---

## 1. Overview | Tổng quan

| Item | Detail |
| :--- | :--- |
| **Title** | Turbo Duo |
| **Genre** | 2D Top-Down Split-Screen Arcade Racing & Trivia |
| **Stack** | React 19 (`^19.3.1`), TypeScript (`~6.0.3`), Vite (`^8.4.5`) |
| **Rendering** | HTML5 Canvas 2D (HiDPI / DPR-aware, 60fps `requestAnimationFrame`) |
| **Styling** | Pure CSS Modules (`*.module.css`) + CSS Custom Properties (`:root`) |
| **Audio** | Procedural Web Audio API (no external `.mp3` files) |
| **Icons** | `lucide-react` |
| **Persistence** | Browser `localStorage` (settings, audio prefs, Top 10 records) |

---

## 2. Key Features | Tính năng nổi bật

- **Two Game Modes (1P vs Bot & 2P Local):**
  - Race solo against a lane-scoring AI Bot or head-to-head on a single keyboard.
  - Selectable race distances: **`1000m`**, **`2000m`**, or **`3000m`**.
  - Shared course difficulty (**`Easy` / `Medium` / `Hard`** — *Dễ / Vừa / Khó*) controlling obstacle density, overall race speed, and Bot tuning.
- **360° 2.5D Garage Modal (*Gara độ xe*):**
  - Interactive stacked-layer 2.5D turntable preview with smooth auto-rotation and manual mouse/touch drag.
  - **4 distinct vehicle silhouettes:** `Sport` (*Xe Thể Thao*), `Formula` (*Siêu Xe F1*), `Muscle` (*Xe Cơ Bắp*), `SUV` (*Xe Địa Hình*).
  - **6 neon/metallic paint colors:** `Xanh Neon`, `Đỏ Laser`, `Lục Cyber`, `Tím Synth`, `Vàng Nitro`, `Băng Cyan`.
  - Applied consistently across live track rendering, home-screen thumbnails, and the leaderboard.
- **4-Season Dynamic Tracks & Weather (*4 Mùa*):**
  - Illustrated mini Canvas previews right on the Home screen.
  - **Spring (`Xuân`):** Dense cherry blossom trees, petals on the grass, and drifting sakura petals.
  - **Summer (`Hạ`):** Bright sunlit glare, lush green foliage, and repeating **river bridge segments** (every `200m` cycle, `80m` span) with animated turquoise river ripples and bridge guardrails.
  - **Autumn (`Thu`):** Golden/orange foliage and tumbling leaves blowing sideways across the road.
  - **Winter (`Đông`):** Snow-covered shoulders, layered snow-capped pine trees, falling snowflakes, icy road edges, and **subtle slippery lane-change physics** (`LANE_LERP_SPEED` reduced from `16` to `8.2`).
- **Mystery Box Trivia & Buff/Debuff System (*Hộp Bí Ẩn*):**
  - **60 concise multiple-choice questions** across 3 topics (`20` each): **Anime & Manga**, **English Fun & Reflex** (*Tiếng Anh vui*), and **Riddles & Gaming** (*Đố mẹo & Game*), with topic filtering on the Home screen.
  - **12-second** countdown timer; answering correctly displays a floating **`+1 BUFF!`** pop-up and grants a random buff for **`3.5s`**:
    - **`Nitro x1.8`:** Massive speed surge with twin jet flames and golden speed lines.
    - **`Shield` (*Khiên*):** Energy dome that smashes obstacle cars aside with zero slowdown.
    - **`Slow Opponent` (*Làm chậm đối thủ*):** Reduces the opponent's speed by **40%**.
  - Wrong answer or timeout applies **`Scrambled` (*Nhiễu sóng*)** for **`2.0s`**, reversing `Left ↔ Right` steering.
  - Bot solves Mystery Boxes silently in **`1.5s`** (*"Bot đang giải đố..."*) without interrupting the player with a modal.
- **Original 4-Track Procedural Playlist (Web Audio API):**
  1. **`Neon Turbo`** — Energetic arcade synthwave (`~138 BPM`, saw bass & square lead)
  2. **`Sakura Chill`** — Calm lo-fi chords (`sine`/`triangle`, `Fmaj7 → Em7 → Dm7 → Cmaj7`)
  3. **`Cyber Sprint`** — Intense dark electro (`~152 BPM`, driving bass & rapid arpeggio)
  4. **`Midnight Cruise`** — Relaxed retro vaporwave (`~96 BPM`, warm pads & triangle lead)
  - Separate **Music track selector / Next / Mute** and **SFX toggle** available both on the Home screen and in the center bar while racing.
  - Procedural SFX for countdown (`3-2-1-GO!`), lane switching, box pickup, correct/wrong answers, Nitro, Shield, Slow, crash impact, shield smash, and finish fanfare.
- **Top 10 Leaderboard & Auto-Saved Settings:**
  - Automatically persists player names, car models, colors, season, distance, difficulty, topic filter, mode, audio track, and SFX preference in `localStorage`.
  - Records Top 10 fastest human finishes with distance filters (`All` / `1000m` / `2000m` / `3000m`), car thumbnails, difficulty badge, finish time, quiz accuracy, and a clear-records action.

---

## 3. Controls | Hướng dẫn điều khiển

| Action | Player 1 (Left) | Player 2 (Right — 2P Mode) |
| :--- | :---: | :---: |
| **Switch Lane (Left / Right)** | `A` / `D` | `←` / `→` |
| **Accelerate / Brake** | `W` / `S` | `↑` / `↓` |
| **Answer Mystery Box Quiz** | `1` / `2` / `3` / `4` *(or Click)* | `J` / `K` / `L` / `;` *(or Click)* |

**Global Shortcuts | Phím chức năng chung:**

| Key | Action |
| :---: | :--- |
| `Space` / `Enter` | Start race / Quick rematch *(ignored while typing names or inside Garage/Leaderboard modals)* |
| `P` / `Esc` | Pause / Resume race *(or close active Garage/Leaderboard modal)* |
| `R` | Quick restart during or after a race *(disabled during active quiz)* |

---

## 4. Project Structure | Kiến trúc mã nguồn

```text
src/
├── App.tsx                           # Root split-screen layout & modal orchestration
├── App.module.css                    # Split-screen layout styles
├── index.css                         # Shared :root CSS variables, base reset & keyframes
├── main.tsx                          # React 19 entry point
├── data/
│   └── questions.ts                  # 60 concise trivia questions (20 anime / 20 english / 20 trivia)
├── types/
│   └── game.ts                       # Shared TypeScript interfaces & union types
├── game/
│   ├── constants.ts                  # Tuning values, difficulty specs, car models, colors & seasons
│   ├── engine.ts                     # Pure simulation engine (seeded layout, physics, Bot AI, Split Quiz)
│   ├── renderer.ts                   # Canvas 2D track renderer (4 seasons, river bridge, VFX, HUD cues)
│   ├── carRenderer.ts                # Reusable 4-model car renderer + 2.5D 360° turntable preview
│   ├── soundManager.ts               # Web Audio API 4-track BGM sequencer & procedural SFX synthesizer
│   └── storage.ts                    # localStorage persistence for config & Top 10 leaderboard
├── hooks/
│   └── useRacingGame.ts              # 60fps RAF loop, keyboard routing, audio flush & HUD throttling
└── components/
    ├── TrackCanvas.{tsx,module.css}       # DPR-aware responsive Canvas wrapper (ResizeObserver)
    ├── PlayerHud.{tsx,module.css}         # Distance, speedometer, buff/debuff pills & "+1 BUFF!" toast
    ├── CenterProgressBar.{tsx,module.css} # Vertical progress tracker, timer, playlist & quick controls
    ├── QuizModal.{tsx,module.css}         # Per-viewport Split Quiz overlay (prevents dual-pickup overwrite)
    ├── GameOverlay.{tsx,module.css}       # Home (2-card layout), Countdown, Pause & Finish comparison
    ├── GarageModal.{tsx,module.css}       # Interactive 360° 2.5D vehicle & paint customization modal
    ├── CarThumbnail.{tsx,module.css}      # Mini Canvas car preview badge
    ├── SeasonPreview.{tsx,module.css}     # Mini Canvas illustration card for each season
    └── LeaderboardModal.{tsx,module.css}  # Top 10 records modal with distance filters
```

---

## 5. QA & Game Balance Notes | Góc nhìn Kiểm thử & Cân bằng Game

Built and refined with real-world **Game QA** edge-cases and competitive fairness in mind:

- **Deterministic Fairness via Shared Seed:**
  `generateTrackLayout(seed, raceDistance, difficulty)` uses a **Mulberry32 PRNG** so both P1 and P2 receive the exact same obstacle waves and Mystery Box positions per race. Each player owns a cloned array so smashing or colliding on one side never mutates the opponent's track.
- **Guaranteed Navigable Lane & Safe Box Spawning:**
  Traffic waves reserve at least one guaranteed `openLane`, and Mystery Boxes are placed strictly inside that open lane so pickups never spawn overlapping obstacle cars.
- **Simultaneous Dual-Pickup Handling (Split Quiz Modal):**
  Instead of a single global quiz modal that would overwrite P2's question if both players hit boxes in the same frame, `engine.ts` tracks `activeQuizzes: { p1, p2 }`, always steps **both** players before entering `'quiz'` phase, renders each card inside its own viewport half, ticks both 12s timers independently, and resumes racing **only after both active quizzes resolve**.
- **Delta-Time Clamping & Input Safety:**
  - `dt` is clamped to `0.05s` to prevent physics teleportation when switching browser tabs.
  - `blur` clears held throttle/brake states to avoid "stuck keys".
  - `e.repeat` is ignored for lane switches and quiz shortcuts so a held key never double-jumps lanes.
  - Keyboard shortcuts are suppressed when typing in `<input>`/`<select>` or when `GarageModal` / `LeaderboardModal` is open.
- **Decoupled Simulation & Audio Queue:**
  `engine.ts` has zero DOM or Web Audio dependencies. Sound cues are pushed to `soundQueue` and drained by `useRacingGame.ts`, making game logic straightforward to inspect and test.
- **Tuned Game Balance Table:**

| Difficulty | Road Speed Scale | Traffic Gap | Double-Wave Chance | Bot Speed Ratio | Bot Reaction Delay | Bot Quiz Accuracy |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Easy (*Dễ*)** | `0.90x` | `38–60m` | `14% → 36%` | `0.89x` | `0.26–0.35s` | `45%` |
| **Medium (*Vừa*)** | `1.00x` | `30–48m` | `25% → 65%` | `0.94x` | `0.20–0.28s` | `65%` |
| **Hard (*Khó*)** | `1.14x` | `24–38m` | `38% → 78%` | `0.99x` | `0.12–0.19s` | `85%` |

- **Frustration-Reduced Timers:**
  - Post-crash slowdown recovers smoothly with **`1.5s` blinking invulnerability**.
  - Quiz timer extended to **`12s`** with concise, 2–3 second skimmable prompts.
  - `Scrambled` (*Nhiễu sóng*) penalty tuned down to **`2.0s`** so players recover quickly.
  - Finish comparison screen explicitly shows **`Chưa về đích (XX.XXs)`** for a runner-up who has not crossed the line yet instead of a blank placeholder.
- **HUD Performance:**
  Canvas renders at full `60fps+` while React HUD snapshots are throttled to `~20Hz` (with immediate sync on phase or countdown transitions).
- **Web Audio Browser Policy & Graceful Storage:**
  `AudioContext` unlocks lazily on the first click/keypress, BGM ducks cleanly during quiz modals and stops on pause/finish, and all `localStorage` calls are wrapped in `try/catch` to handle restricted/private contexts.

---

## 6. Getting Started | Cài đặt & chạy local

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server (Vite)
npm run dev

# 3. Type-check & build for production
npm run build

# 4. Run ESLint
npm run lint

# 5. Preview production build locally
npm run preview
```

---

*Built with React 19, TypeScript, HTML5 Canvas 2D, pure CSS Modules, and Web Audio API.*

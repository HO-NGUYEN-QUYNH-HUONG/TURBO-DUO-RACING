# Turbo Duo — Game Đua Xe 2 Người Chia Đôi Màn Hình & Giải Đố Nhanh

**Turbo Duo** là tựa game đua xe góc nhìn từ trên xuống (`2D Top-Down Split-Screen`) kết hợp cơ chế giải đố nhanh qua **Hộp Bí Ẩn** (`Mystery Box`), nhạc nền tổng hợp bằng **Web Audio API**, **Gara xe xoay 360° phối cảnh 2.5D**, **đường đua 4 mùa** có hiệu ứng thời tiết/vật lý riêng và **Bảng xếp hạng Top 10** lưu trên `localStorage`.

Toàn bộ đồ họa xe, đường đua, hiệu ứng hạt và âm thanh đều được sinh bằng mã nguồn (procedural) — không phụ thuộc bất kỳ file ảnh hay file `.mp3` bên ngoài nào.

---

## 1. Tổng quan dự án (Overview)

| Hạng mục | Chi tiết |
| :--- | :--- |
| **Tên game** | Turbo Duo |
| **Thể loại** | Đua xe đối kháng 2D góc nhìn từ trên xuống & Giải đố (`Arcade Racing & Trivia`) |
| **Thư viện giao diện** | React `^19.3.1`, React DOM `^19.3.1`, Lucide React `^1.96.0` |
| **Ngôn ngữ & công cụ build** | TypeScript `~6.0.3`, Vite `^8.4.5` (`@vitejs/plugin-react ^6.3.1`), ESLint `^10.17.0` |
| **Cơ chế đồ họa (Render)** | HTML5 Canvas 2D (hỗ trợ màn hình `HiDPI / devicePixelRatio`, vòng lặp `requestAnimationFrame` 60fps) |
| **Định kiểu giao diện (Styling)** | CSS Modules thuần (`*.module.css`) kết hợp biến màu dùng chung (`:root` CSS Variables) |
| **Hệ thống âm thanh (Audio)** | Web Audio API (tự tổng hợp 4 bản nhạc nền & toàn bộ hiệu ứng `SFX`) |
| **Lưu trữ dữ liệu (Storage)** | Trình duyệt `localStorage` (lưu cài đặt người chơi, tùy chọn âm thanh & Top 10 kỷ lục) |

---

## Ảnh chụp màn hình (Screenshots)

> *Khu vực chừa sẵn để chèn ảnh chụp màn hình hoặc GIF minh họa sau:*

| Trang chủ & Cài đặt đường đua | Gara độ xe xoay 360° (2.5D) |
| :---: | :---: |
| ![Trang chủ](docs/screenshots/home.png) | ![Gara 360](docs/screenshots/garage.png) |

| Đua xe chia đôi màn hình (4 mùa) | Split Quiz Modal & Bảng xếp hạng |
| :---: | :---: |
| ![Đường đua](docs/screenshots/gameplay.png) | ![Quiz & BXH](docs/screenshots/quiz-leaderboard.png) |

---

## 2. Tính năng nổi bật (Key Features)

- **2 chế độ chơi linh hoạt (`1P vs Bot` & `2P` cùng máy):**
  - Đấu solo với AI Bot có khả năng tự né chướng ngại vật và ưu tiên săn Hộp Bí Ẩn, hoặc thi đấu trực tiếp 2 người trên cùng một bàn phím.
  - Chọn chiều dài chặng đua: **`1000m`**, **`2000m`** hoặc **`3000m`**.
  - Chọn **Độ khó đường đua** dùng chung cho cả 1P & 2P (**Dễ / Vừa / Khó**), điều chỉnh mật độ xe cản, tốc độ chung và hành vi Bot.
- **Gara độ xe xoay 360° phối cảnh 2.5D (`Garage Modal`):**
  - Khu vực xem trước (`Preview Canvas`) vẽ mô phỏng xe xếp lớp (`stacked-layer extrusion`) tự động xoay tròn 360° mượt mà, hỗ trợ kéo chuột/cảm ứng để xoay thủ công.
  - **4 kiểu dáng xe riêng biệt:** `Sport` (*Xe Thể Thao*), `Formula` (*Siêu Xe F1 bánh hở*), `Muscle` (*Xe Cơ Bắp*) và `SUV` (*Xe Địa Hình có giá nóc & lốp dự phòng*).
  - **6 màu sơn Neon / Metallic:** `Xanh Neon`, `Đỏ Laser`, `Lục Cyber`, `Tím Synth`, `Vàng Nitro`, `Băng Cyan`.
  - Đồng bộ tức thì trên đường đua thật, ảnh thu nhỏ ở Trang chủ và Bảng xếp hạng.
- **Đường đua 4 mùa có hiệu ứng thời tiết & vật lý riêng:**
  - Có 4 thẻ Canvas minh họa trực quan ngay tại Trang chủ.
  - **🌸 Mùa Xuân:** Hàng cây hoa anh đào nở rộ hai bên lề, cánh hoa hồng/trắng rơi rải rác trên thảm cỏ và bay chéo nhẹ.
  - **☀️ Mùa Hạ:** Ánh nắng vàng rực rỡ, cây xanh mướt và **các đoạn cầu bắc qua sông** (chu kỳ `200m`, mỗi đoạn cầu dài `80m`) với mặt nước xanh gợn sóng động và lan can cầu thép.
  - **🍂 Mùa Thu:** Cây lá vàng/đỏ cam nhuộm sắc thu, lá khô bay xào xạc ngang đường.
  - **❄️ Mùa Đông:** Lề đường phủ tuyết trắng, **cây thông nhiều tầng phủ tuyết**, tuyết rơi liên tục, mép đường đóng băng kèm hiệu ứng vật lý chuyển làn hơi trượt/có quán tính (`LANE_LERP_SPEED` giảm từ `16` xuống `8.2`).
- **Cơ chế Hộp Bí Ẩn (`Mystery Box`) & 60 câu hỏi trắc nghiệm:**
  - Kho **60 câu hỏi ngắn gọn** chia đều cho **3 chủ đề** (mỗi chủ đề `20` câu): **Anime & Manga**, **Tiếng Anh vui** và **Đố mẹo & Game**, có bộ lọc chủ đề ngay tại Trang chủ và hạn chế lặp câu trong cùng một ván.
  - Thời gian trả lời **`12 giây`**. Khi trả lời **ĐÚNG**, hiển thị chữ nổi **`+1 BUFF!`** trên xe và nhận ngẫu nhiên 1 trong 3 buff trong **`3.5 giây`**:
    - **`Nitro x1.8`:** Tăng tốc mạnh kèm luồng lửa kép sau đuôi xe và đường tốc độ (`speed lines`) vàng.
    - **`Khiên` (`Shield`):** Vòm năng lượng xanh ngọc giúp húc văng xe cản mà không bị giảm tốc hay tính va chạm.
    - **`Làm chậm đối thủ` (`Slow Opponent`):** Giảm **40%** tốc độ xe kia (`x0.6`).
  - Khi trả lời **SAI** hoặc hết giờ: dính **`Nhiễu sóng` (`Scrambled`)** trong **`2.0 giây`** (đảo ngược điều khiển `Trái ↔ Phải` và hiện cảnh báo `⚠ L ↔ R` trên xe).
  - Trong chế độ `1P`, Bot tự giải đố ngầm trong **`1.5 giây`** (hiện trạng thái *`Bot đang giải đố...`*), không bật Modal làm gián đoạn người chơi.
- **Playlist 4 bản nhạc nền gốc (Web Audio API — không bản quyền):**
  1. **`Neon Turbo`** — Sôi nổi, tiết tấu nhanh (`~138 BPM`, phong cách `synthwave arcade`).
  2. **`Sakura Chill`** — Nhẹ nhàng, êm dịu (`~70 BPM`, sóng `sine`/`triangle` hợp âm `lo-fi`).
  3. **`Cyber Sprint`** — Kịch tính, dồn dập (`~153 BPM`, bass điện tử & `chiptune arpeggio`).
  4. **`Midnight Cruise`** — Thư giãn, cổ điển (`~96 BPM`, `vaporwave / retro synth-pop`).
  - Có nút chọn bài, chuyển bài nhanh, tắt/bật nhạc nền và nút **`SFX`** riêng biệt trên cả Trang chủ lẫn thanh giữa lúc đua.
- **Bảng xếp hạng Top 10 & tự động lưu cài đặt (`localStorage`):**
  - Tự động lưu tên người chơi, kiểu xe, màu xe, mùa, cự ly, độ khó, chủ đề câu hỏi, chế độ chơi (`turbo_duo_config_v1`) và tùy chọn nhạc/SFX (`turbo_duo_audio_v3`).
  - Lưu **Top 10 kỷ lục về đích nhanh nhất** (`turbo_duo_leaderboard_v1`) cho người chơi thật, hỗ trợ lọc theo cự ly (`Tất cả` / `1000m` / `2000m` / `3000m`), hiển thị hình thu nhỏ xe, độ khó, thời gian hoàn thành, số câu trả lời đúng và nút **`Xóa kỷ lục`**.

---

## 3. Hướng dẫn điều khiển (Controls)

| Thao tác | Người chơi 1 (Bên trái) | Người chơi 2 (Bên phải — chế độ 2P) |
| :--- | :---: | :---: |
| **Chuyển làn (Trái / Phải)** | `A` / `D` | `←` / `→` |
| **Tăng tốc / Phanh giảm tốc** | `W` / `S` | `↑` / `↓` |
| **Trả lời Hộp Bí Ẩn** | `1` / `2` / `3` / `4` *(hoặc click chuột)* | `J` / `K` / `L` / `;` *(hoặc click chuột)* |

**Phím chức năng chung:**

| Phím | Chức năng |
| :---: | :--- |
| `Space` / `Enter` | Bắt đầu đua hoặc đua lại nhanh *(bị khóa khi đang nhập tên hoặc mở Modal Gara / BXH)* |
| `P` / `Esc` | Tạm dừng / Tiếp tục cuộc đua *(hoặc đóng Modal Gara / BXH đang mở)* |
| `R` | Chơi lại ngay từ đầu *(vô hiệu hóa trong lúc đang mở câu hỏi)* |

---

## 4. Kiến trúc mã nguồn (Project Structure)

```text
src/
├── App.tsx                           # Bố cục chia đôi màn hình gốc & điều phối các Modal
├── App.module.css                    # CSS Module cho bố cục chính
├── index.css                         # Biến CSS Variables (:root), reset cơ bản & keyframes dùng chung
├── main.tsx                          # Điểm khởi chạy React 19
├── data/
│   └── questions.ts                  # Ngân hàng 60 câu hỏi ngắn gọn (20 Anime / 20 Tiếng Anh / 20 Đố mẹo & Game)
├── types/
│   └── game.ts                       # Định nghĩa toàn bộ kiểu dữ liệu TypeScript (state, config, quiz, BXH...)
├── game/
│   ├── constants.ts                  # Hằng số tốc độ, va chạm, độ khó, 4 mẫu xe, 6 màu sơn & 4 mùa
│   ├── engine.ts                     # Lõi mô phỏng thuần TS (seed, sinh map, vật lý, AI Bot, Split Quiz)
│   ├── renderer.ts                   # Bộ vẽ đường đua Canvas 2D (4 mùa, cầu bắc sông, VFX, hiệu ứng thời tiết)
│   ├── carRenderer.ts                # Bộ vẽ 4 dáng xe dùng chung & bệ xoay 360° phối cảnh 2.5D
│   ├── soundManager.ts               # Bộ phát 4 bài nhạc nền & tổng hợp hiệu ứng SFX bằng Web Audio API
│   └── storage.ts                    # Đọc/ghi cài đặt & Bảng xếp hạng Top 10 vào localStorage
├── hooks/
│   └── useRacingGame.ts              # Vòng lặp 60fps RAF, xử lý bàn phím, xả sự kiện âm thanh & điều tiết HUD
└── components/
    ├── TrackCanvas.{tsx,module.css}       # Canvas tự co giãn theo ResizeObserver & hỗ trợ HiDPI
    ├── PlayerHud.{tsx,module.css}         # Hiển thị quãng đường, km/h, pill Buff/Debuff & thông báo "+1 BUFF!"
    ├── CenterProgressBar.{tsx,module.css} # Thanh tiến trình dọc 2 xe ở giữa, đồng hồ & điều khiển nhạc/SFX
    ├── QuizModal.{tsx,module.css}         # Thẻ câu hỏi Split Quiz nằm gọn theo từng nửa màn hình
    ├── GameOverlay.{tsx,module.css}       # Màn hình Trang chủ (2 khối rõ ràng), đếm ngược, tạm dừng & kết thúc
    ├── GarageModal.{tsx,module.css}       # Modal Gara xoay 360° 2.5D chọn kiểu dáng & màu xe
    ├── CarThumbnail.{tsx,module.css}      # Ảnh thu nhỏ chiếc xe đang chọn (Canvas)
    ├── SeasonPreview.{tsx,module.css}     # Thẻ minh họa Canvas trực quan cho từng mùa
    └── LeaderboardModal.{tsx,module.css}  # Modal Bảng xếp hạng Top 10 kèm lọc cự ly
```

---

## 5. Góc nhìn Kiểm thử & Cân bằng Game (QA & Game Balance Notes)

Mã nguồn được thiết kế và tinh chỉnh xoay quanh các tình huống biên (`edge-case`) thực tế từ góc nhìn **Game QA**:

- **Công bằng tuyệt đối bằng dùng chung `seed`:**
  Hàm `generateTrackLayout(seed, raceDistance, difficulty)` dùng bộ sinh số giả ngẫu nhiên tất định **Mulberry32 PRNG** để cả P1 và P2 gặp cùng một chuỗi đợt xe cản và Hộp Bí Ẩn giống hệt nhau. Mỗi người chơi giữ một bản sao (`clone`) mảng riêng để va chạm hoặc húc văng xe ở bên này không làm biến đổi đường đua bên kia.
- **Đảm bảo luôn có làn an toàn:**
  Mỗi đợt sinh xe chướng ngại vật luôn chừa ít nhất một làn trống (`openLane`). Hộp Bí Ẩn chỉ được đặt đúng vào làn trống đó để tránh tình trạng hộp nằm đè lên xe cản không thể ăn được.
- **Chia đôi Modal câu hỏi (`Split Quiz Modal`) — chống ghi đè:**
  Thay vì dùng một Modal chung ở giữa dễ làm mất câu hỏi khi 2 người ăn hộp cùng một khung hình (`frame`), engine lưu `activeQuizzes: { p1, p2 }`, luôn cập nhật cả hai xe trước khi chuyển sang pha `'quiz'`, hiển thị 2 thẻ câu hỏi độc lập ở hai nửa màn hình, đếm ngược `12s` riêng cho từng người và chỉ cho cuộc đua tiếp tục khi **cả hai** đều đã trả lời xong hoặc hết giờ.
- **Giới hạn `delta-time` & chống kẹt phím (`input safety`):**
  - Giới hạn `dt` tối đa `0.05s` để xe không bị "dịch chuyển tức thời" khi người chơi chuyển tab trình duyệt rồi quay lại.
  - Bắt sự kiện `blur` để xóa toàn bộ trạng thái giữ phím ga/phanh, tránh hiện tượng kẹt phím.
  - Bỏ qua `e.repeat` khi chuyển làn và trả lời câu hỏi để tránh nhấn giữ bị nhảy 2 làn hoặc chọn nhầm đáp án.
  - Tự động vô hiệu hóa phím tắt đua xe khi người dùng đang gõ tên trong `<input>`/`<select>` hoặc đang mở Modal Gara / Bảng xếp hạng.
- **Tách biệt mô phỏng & hiệu năng hiển thị:**
  - `engine.ts` không phụ thuộc DOM hay Web Audio; sự kiện âm thanh được đẩy vào `soundQueue` để `useRacingGame.ts` tiêu thụ, giúp dễ kiểm thử và bảo trì.
  - Canvas vẽ mượt ở tần suất `60fps+`, trong khi snapshot dữ liệu gửi lên React HUD được điều tiết khoảng `~20Hz` (vẫn đồng bộ tức thì khi đổi pha hoặc đổi số đếm ngược).
- **Bảng thông số cân bằng độ khó (`DIFFICULTY_SPECS`):**

| Độ khó | Hệ số tốc độ chung | Khoảng cách đợt xe | Tỷ lệ đợt 2 xe | Tốc độ Bot | Độ trễ phản xạ Bot | Tỷ lệ Bot trả lời đúng |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dễ (`easy`)** | `0.90x` | `38–60m` | `14% → 36%` | `0.89x` | `0.26–0.35s` | `45%` |
| **Vừa (`medium`)** | `1.00x` | `30–48m` | `25% → 65%` | `0.94x` | `0.20–0.28s` | `65%` |
| **Khó (`hard`)** | `1.14x` | `24–38m` | `38% → 78%` | `0.99x` | `0.12–0.19s` | `85%` |

- **Giảm cảm giác ức chế & xử lý ngoại lệ trình duyệt:**
  - Va chạm bị giảm tốc mạnh kèm **`1.5s` nhấp nháy miễn nhiễm** để tránh dính liên hoàn.
  - Thời gian phạt **`Nhiễu sóng`** giảm còn **`2.0s`**, thời gian đọc câu hỏi tăng lên **`12s`**.
  - Màn hình kết thúc hiển thị rõ **`Chưa về đích (XX.XXs)`** đối với người chưa cán đích thay vì để dấu `--`.
  - `AudioContext` chỉ mở khóa (`unlock`) khi có tương tác người dùng đầu tiên, tự hạ âm lượng khi mở Modal câu hỏi và dừng hẳn khi tạm dừng/kết thúc; toàn bộ thao tác `localStorage` đều bọc trong `try/catch`.

---

## 6. Hướng dẫn cài đặt & chạy trên máy (Getting Started)

```bash
# 1. Cài đặt các thư viện phụ thuộc
npm install

# 2. Chạy dev server (Vite) trên máy local
npm run dev

# 3. Kiểm tra kiểu TypeScript và build bản production
npm run build

# 4. Kiểm tra lỗi mã nguồn với ESLint
npm run lint
```

Để xem trước bản build production ngay trên máy, chạy thêm:

```bash
npm run preview
```

---

*Xây dựng bằng React 19, TypeScript, HTML5 Canvas 2D, CSS Modules thuần và Web Audio API.*

# Turbo Duo — Game Đua Xe 2 Người Chia Đôi Màn Hình & Giải Đố Nhanh

**Turbo Duo** là tựa game đua xe đối kháng góc nhìn từ trên xuống (`2D Top-Down Split-Screen`) kết hợp cơ chế giải đố nhanh qua **Hộp Bí Ẩn** (`Mystery Box`), **Gara độ xe xoay 360° phối cảnh 2.5D**, **đường đua 4 mùa & chế độ Ngày/Đêm**, **địa hình biến hóa theo cự ly**, **phòng xem trước lộ trình trực tiếp**, **Playlist 4 nhạc nền gốc (Web Audio API)** và **Bảng xếp hạng Top 10** lưu trên `localStorage`.

Toàn bộ đồ họa xe, đường đua, hiệu ứng thời tiết, tia lửa và âm thanh đều được sinh bằng mã nguồn (`procedural`) — không phụ thuộc bất kỳ file ảnh hay `.mp3` bên ngoài nào.

---

## 1. Tổng quan dự án (Overview)

| Hạng mục | Chi tiết |
| :--- | :--- |
| **Tên game** | Turbo Duo |
| **Thể loại** | Đua xe đối kháng 2D góc nhìn từ trên xuống & Giải đố (`Arcade Racing & Trivia`) |
| **Giao diện & Icon** | React `^19.3.1`, React DOM `^19.3.1`, Lucide React `^1.96.0` |
| **Ngôn ngữ & Build** | TypeScript `~6.0.3`, Vite `^8.4.5` (`@vitejs/plugin-react ^6.3.1`), ESLint `^10.17.0` |
| **Đồ họa (Render)** | HTML5 Canvas 2D (hỗ trợ `HiDPI / devicePixelRatio`, vòng lặp `requestAnimationFrame` `60fps`) |
| **Định kiểu (Styling)** | CSS Modules thuần (`*.module.css`) + biến màu dùng chung (`:root` CSS Variables) |
| **Âm thanh (Audio)** | Web Audio API (tự tổng hợp 4 bài nhạc nền & toàn bộ hiệu ứng `SFX`) |
| **Lưu trữ (Storage)** | Trình duyệt `localStorage` (tự lưu cấu hình, tùy chọn âm thanh & Top 10 kỷ lục) |

---

## Ảnh chụp màn hình (Screenshots)

> *Khu vực chừa sẵn để bạn chèn ảnh chụp màn hình hoặc GIF thực tế sau:*

| Trang chủ & Cài đặt đường đua | Gara độ xe xoay 360° (2.5D) |
| :---: | :---: |
| ![Trang chủ](docs/screenshots/home.png) | ![Gara 360](docs/screenshots/garage.png) |

| Đua xe Ngày / Đêm & 4 mùa | Xem trước lộ trình & Split Quiz |
| :---: | :---: |
| ![Đường đua](docs/screenshots/gameplay.png) | ![Preview & Quiz](docs/screenshots/preview-quiz.png) |

---

## 2. Tính năng nổi bật (Key Features)

- **Chế độ `1P vs Bot` & `2P` cùng máy với Độ khó liên kết đa tầng:**
  - Chọn **Độ khó đường đua (`Dễ` / `Vừa` / `Khó`)** dùng chung cho cả 1P và 2P — đồng thời điều chỉnh **mật độ xe cản**, **tốc độ chung**, **cường độ thời tiết của mùa đang chọn** và **hành vi/tỷ lệ giải đố của Bot**.
  - Ở chế độ `1P`, Bot tự nhận diện xe cản, ưu tiên săn Hộp Bí Ẩn an toàn và giải đố ngầm trong `1.5s` (*`Bot đang giải đố...`*) mà không làm gián đoạn người chơi.
- **3 chặng cự ly biến hóa địa hình (`1000m` / `2000m` / `3000m`):**
  - **`1000m`:** Đường đua theo mùa tiêu chuẩn từ đầu đến đích *(riêng mùa Hạ có sẵn các đoạn cầu sông chu kỳ `200m`)*.
  - **`2000m`:** `0m–1000m` đường theo mùa → `1000m–2000m` chuyển sang **Cao tốc hiện đại** (vạch phân làn phát sáng cyan, dải phân cách kim loại có phản quang, cột đèn LED & biển mũi tên `▲` ven đường).
  - **`3000m`:** `0m–1000m` đường theo mùa → `1000m–2000m` **Cầu lớn vượt sông/vịnh** (mặt nước xanh gợn sóng động & lan can cầu thép/bê tông) → `2000m–3000m` **Đại lộ cao tốc ánh đèn** nước rút về đích.
- **4 mùa thời tiết & chế độ Ngày / Đêm:**
  - **🌸 Mùa Xuân:** Hoa anh đào hồng/trắng rơi nhẹ; mức Khó có gió lốc mạnh & hiệu ứng nghiêng xe nhẹ khi đi thẳng.
  - **☀️ Mùa Hạ:** Nắng vàng trong trẻo (Dễ) → mưa rào (Vừa) → bão giông có chớp sáng (Khó), kèm đoạn cầu qua sông.
  - **🍂 Mùa Thu:** Lá vàng/cam bay thưa (Dễ) → gió lá bay mạnh (Vừa) → bão lá & mưa lớn kèm chớp nhẹ (Khó).
  - **❄️ Mùa Đông:** Lề đường tuyết phủ, cây thông nhiều tầng phủ tuyết; độ trơn khi chuyển làn tăng theo độ khó (`winterLaneLerp`: `11.8` → `8.2` → `5.4`), mức Khó có bão tuyết dày & sương mù giảm tầm nhìn.
  - **☀️ Ngày / 🌙 Đêm:** Chế độ Đêm phủ lớp ánh sáng xanh tối lên đường đua, tự động bật **đèn pha chiếu sáng hình nón (`headlight beams`)** cho cả xe người chơi lẫn xe cản đường và tăng quầng phát sáng của Hộp Bí Ẩn *(tùy chọn được lưu trong `localStorage`)*.
- **Xem trước lộ trình trực tiếp (`Track & Weather Preview Modal`) & Modal Cách chơi:**
  - Nút **`Xem trước lộ trình`** nằm ngay trong thẻ *1. Cài đặt Đường đua* kèm tóm tắt cấu hình đang chọn (ví dụ: `1000m • Xuân • Đêm • Dễ`).
  - Tái sử dụng trực tiếp bộ render của `renderer.ts` và AI tự lái của `engine.ts` để chạy demo sống động, có nút **Tạm dừng / Tiếp tục**, **thanh kéo tua cự ly** và các **nút nhảy nhanh** (`0m`, `1000m`, `2000m`, `Đích`).
  - Nút **`Cách chơi`** nằm cạnh nút **`Bảng xếp hạng`** mở Modal trực quan chia thẻ theo 3 mục (Điều khiển, Cơ chế Hộp Bí Ẩn, Yếu tố đường đua & Thời tiết).
- **Gara độ xe xoay 360° phối cảnh 2.5D (`Garage Modal`):**
  - Bệ xoay Canvas 2.5D xếp lớp (`stacked-layer extrusion`) tự xoay tròn mượt mà, hỗ trợ kéo chuột/cảm ứng xoay thủ công.
  - **4 dáng xe:** `Sport` (*Xe Thể Thao*), `Formula` (*Siêu Xe F1 bánh hở*), `Muscle` (*Xe Cơ Bắp*), `SUV` (*Xe Địa Hình có giá nóc & lốp dự phòng*).
  - **6 màu sơn Neon / Metallic:** `Xanh Neon`, `Đỏ Laser`, `Lục Cyber`, `Tím Synth`, `Vàng Nitro`, `Băng Cyan`.
- **Cơ chế Hộp Bí Ẩn (`Mystery Box`) & 60 câu hỏi trắc nghiệm:**
  - **60 câu hỏi ngắn gọn** chia đều **3 chủ đề** (mỗi chủ đề `20` câu): **Anime & Manga**, **Tiếng Anh vui**, **Đố mẹo & Game**.
  - **Tự động xáo trộn vị trí 4 đáp án** (`Fisher-Yates shuffle`) mỗi lần mở hộp và cập nhật lại `correctIndex` để phím bấm đúng luôn đổi luân phiên.
  - Đếm ngược **`12s`**. Trả lời **ĐÚNG** hiện chữ nổi **`+1 BUFF!`** và nhận ngẫu nhiên 1 trong 3 Buff trong **`3.5s`**:
    - **`Nitro x1.8`:** Tăng tốc bùng nổ + luồng lửa kép & speed line vàng.
    - **`Khiên` (`Shield`):** Húc văng xe cản không bị giảm tốc hay cộng va chạm.
    - **`Làm chậm đối thủ` (`Slow Opponent`):** Giảm **40%** tốc độ xe kia (`x0.6`).
  - Trả lời **SAI / hết giờ:** Phạt **`Nhiễu sóng` (`Scrambled`)** trong **`2.0s`** (đảo phím `Trái ↔ Phải`, hiện cảnh báo nhấp nháy rõ trên đầu xe).
  - Hiệu ứng **tăng tốc chủ động (`W` / `↑`)** có cặp tia lửa ống xả cam/vàng nhỏ, vệt khói dày hơn và vệt gió lướt nhẹ hai bên thân xe *(phân biệt rõ với Nitro `x1.8`)*.
- **Playlist 4 nhạc nền Web Audio API (phát ngay tại Trang chủ) & Bảng xếp hạng Top 10:**
  - 4 bản nhạc gốc tự tổng hợp: **`Neon Turbo`** (`~138 BPM`, sôi nổi), **`Sakura Chill`** (`~70 BPM`, nhẹ nhàng), **`Cyber Sprint`** (`~153 BPM`, kịch tính), **`Midnight Cruise`** (`~96 BPM`, retro thư giãn).
  - Bắt đầu phát **ngay tại màn hình Trang chủ** ở tương tác đầu tiên (`pointerdown` hoặc `keydown`), có chọn bài, chuyển bài nhanh, tắt/bật nhạc và nút **`SFX`** riêng.
  - **Bảng xếp hạng Top 10** (`turbo_duo_leaderboard_v1`) tự động ghi nhận người chơi thật cán đích nhanh nhất, hỗ trợ lọc theo cự ly (`Tất cả` / `1000m` / `2000m` / `3000m`), xem ảnh thu nhỏ xe và xóa kỷ lục.

---

## 3. Hướng dẫn điều khiển (Controls)

| Thao tác | Người chơi 1 (Trái) | Người chơi 2 (Phải — 2P) |
| :--- | :---: | :---: |
| **Chuyển làn (Trái / Phải)** | `A` / `D` | `←` / `→` |
| **Tăng tốc / Phanh giảm tốc** | `W` / `S` | `↑` / `↓` |
| **Trả lời Hộp Bí Ẩn** | `1` / `2` / `3` / `4` *(hoặc click)* | `J` / `K` / `L` / `;` *(hoặc click)* |

**Phím chức năng chung:**

| Phím | Chức năng |
| :---: | :--- |
| `Space` / `Enter` | Bắt đầu đua / Đua lại nhanh *(bị khóa khi đang nhập tên hoặc mở các modal)* |
| `P` / `Esc` | Tạm dừng / Tiếp tục *(trên Trang chủ hoặc đang mở modal, `Esc` dùng để đóng modal)* |
| `R` | Chơi lại ngay từ đầu *(vô hiệu hóa trong lúc đang mở câu hỏi)* |

---

## 4. Kiến trúc mã nguồn (Project Structure)

```text
src/
├── App.tsx                                    # Bố cục chia đôi màn hình gốc & điều phối các modal
├── App.module.css                             # CSS Module cho bố cục chính
├── index.css                                  # Biến CSS Variables (:root), reset & keyframes dùng chung
├── main.tsx                                   # Điểm khởi chạy React 19
├── data/
│   └── questions.ts                           # 60 câu hỏi ngắn gọn (20 Anime / 20 Tiếng Anh / 20 Đố mẹo & Game)
├── types/
│   └── game.ts                                # Kiểu dữ liệu TypeScript dùng chung (state, config, quiz, BXH...)
├── game/
│   ├── constants.ts                           # Hằng số tốc độ, va chạm, độ khó × thời tiết, 4 dáng xe & 6 màu
│   ├── engine.ts                              # Lõi mô phỏng thuần TS (seed, vật lý, Bot AI, Split Quiz, shuffle)
│   ├── renderer.ts                            # Render Canvas 2D (địa hình theo cự ly, 4 mùa, Đêm/đèn pha, VFX)
│   ├── carRenderer.ts                         # Bộ vẽ 4 dáng xe dùng chung & bệ xoay 360° phối cảnh 2.5D
│   ├── soundManager.ts                        # Playlist 4 bài nhạc nền & tổng hợp SFX bằng Web Audio API
│   └── storage.ts                             # Tự động lưu/khôi phục cấu hình & Top 10 BXH trên localStorage
├── hooks/
│   └── useRacingGame.ts                       # Vòng lặp 60fps RAF, xử lý e.code, Lobby BGM & điều tiết HUD
└── components/
    ├── track/
    │   ├── TrackCanvas.{tsx,module.css}       # Canvas tự co giãn theo ResizeObserver & hỗ trợ HiDPI
    │   └── SeasonPreview.{tsx,module.css}     # Thẻ minh họa Canvas trực quan cho từng mùa
    ├── hud/
    │   ├── PlayerHud.{tsx,module.css}         # Quãng đường, km/h, pill Buff/Debuff & thông báo "+1 BUFF!"
    │   └── CenterProgressBar.{tsx,module.css} # Thanh tiến trình dọc 2 xe, chỉ báo mùa/ngày-đêm & nút nhạc/SFX
    ├── modals/
    │   ├── QuizModal.{tsx,module.css}         # Thẻ câu hỏi Split Quiz nằm gọn theo từng nửa màn hình
    │   ├── GarageModal.{tsx,module.css}       # Modal Gara xoay 360° 2.5D chọn kiểu dáng & màu sơn xe
    │   ├── LeaderboardModal.{tsx,module.css}  # Modal Bảng xếp hạng Top 10 kèm bộ lọc cự ly
    │   ├── HowToPlayModal.{tsx,module.css}    # Modal hướng dẫn Cách chơi chia thẻ trực quan
    │   └── TrackPreviewModal.{tsx,module.css} # Modal xem trước lộ trình trực tiếp có thanh tua mốc cự ly
    └── overlay/
        ├── GameOverlay.{tsx,module.css}       # Trang chủ (2 khối rõ ràng), đếm ngược, tạm dừng & tổng kết
        └── CarThumbnail.{tsx,module.css}      # Ảnh thu nhỏ chiếc xe đang chọn (Canvas)
```

---

## 5. Góc nhìn Kiểm thử & Cân bằng Game (QA & Game Balance Notes)

Các kịch bản biên (`edge-case`) và cân bằng gameplay đã được xử lý trực tiếp trong mã nguồn:

- **Chống kẹt/nuốt phím do bộ gõ tiếng Việt (`Unikey` / `EVKey`):**
  Trong `useRacingGame.ts`, hàm `resolveGameKeyCode(e)` luôn ưu tiên **mã phím vật lý `e.code`** (`KeyA`, `KeyD`, `KeyW`, `KeyS`, `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`) thay vì `e.key` — tránh lỗi bộ gõ Telex/VNI biến phím thành `đ`, `ă`, `â`, `ư`. Chỉ fallback sang `e.key` khi trình duyệt trả `e.code` rỗng.
- **Đổi hướng linh hoạt & không khóa phím chuyển làn (`Instant Cancel / Counter-steer`):**
  Người chơi thật không bị khóa `cooldown` khi đang trượt giữa 2 làn. Khi bấm đổi sang hướng ngược lại dở chừng, `engine.ts` đổi ngay mục tiêu `player.lane` và tăng nhẹ hệ số `laneLerp` (`x1.28`) lúc đánh lái ngược chiều để xe phản xạ nhạy hơn. Đồng thời **gió mùa Xuân (mức Khó)** chỉ tạo độ nghiêng hình ảnh khi xe chạy thẳng (`|laneDiff| < 0.05`), tuyệt đối không ghi đè hay hủy lệnh chuyển làn.
- **Chống ghi đè UI bằng Split Quiz Modal:**
  Engine lưu `activeQuizzes: { p1, p2 }`, luôn cập nhật **cả 2 xe** trước khi chuyển sang pha `'quiz'`. Nếu cả hai cùng chạm Hộp Bí Ẩn trong cùng 1 frame, 2 thẻ câu hỏi hiển thị song song ở 2 nửa màn hình với đồng hồ `12s` độc lập và chỉ tiếp tục đua khi **cả hai** đều xong hoặc hết giờ.
- **Xáo trộn đáp án (`Fisher-Yates`) & cảnh báo debuff rõ ràng:**
  Mỗi lần mở Hộp Bí Ẩn đều tạo bản sao câu hỏi với 4 đáp án đã xáo trộn ngẫu nhiên và cập nhật lại `correctIndex`. Khi bị phạt **`Nhiễu sóng` (`2.0s`)**, trên đầu xe hiện bảng cảnh báo lớn **`⚠ NHIỄU SÓNG X.Xs / ĐẢO PHÍM: L ↔ R`** để người chơi phân biệt rõ debuff với lỗi bàn phím.
- **Công bằng tuyệt đối bằng dùng chung `seed`:**
  `generateTrackLayout(seed, raceDistance, difficulty)` dùng PRNG tất định **Mulberry32** để cả 2 người chơi gặp cùng một chuỗi xe cản & Hộp Bí Ẩn giống hệt nhau. Mỗi đợt xe luôn chừa ít nhất một `openLane` và Hộp Bí Ẩn chỉ đặt trong làn an toàn đó.
- **An toàn vòng lặp & tiêu điểm bàn phím (`focus/blur safety`):**
  - Giới hạn `dt <= 0.05s` chống dịch chuyển tức thời khi chuyển tab.
  - Bắt `blur` để xóa phím ga/phanh đang giữ; bỏ qua `e.repeat` khi chuyển làn/chọn đáp án.
  - Tự `blur()` nút UI sau khi bấm bắt đầu/tạm dừng và khóa phím `Space`/`Enter` khi đang nhập tên hoặc mở bất kỳ modal nào (`Garage`, `Leaderboard`, `HowToPlay`, `TrackPreview`).
- **Tối ưu hiệu năng & âm thanh trình duyệt:**
  - `engine.ts` tách rời DOM/Audio, đẩy sự kiện vào `soundQueue`.
  - Canvas vẽ mượt `60fps+`, HUD React điều tiết ở `~20Hz`.
  - `AudioContext` tự mở khóa (`unlock`) ở tương tác đầu tiên để phát nhạc ngay tại Trang chủ, hạ âm lượng (`duck`) khi mở câu hỏi và bọc mọi thao tác `localStorage` trong `try/catch`.
- **Bảng thông số cân bằng độ khó (`DIFFICULTY_SPECS`):**

| Độ khó | Hệ số tốc độ chung | Khoảng cách đợt xe | Tỷ lệ đợt 2 xe | Độ trơn mùa Đông (`winterLaneLerp`) | Tốc độ Bot | Độ trễ phản xạ Bot | Bot trả lời đúng |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dễ (`easy`)** | `0.90x` | `38–60m` | `14% → 36%` | `11.8` *(bám tốt)* | `0.89x` | `0.26–0.35s` | `45%` |
| **Vừa (`medium`)** | `1.00x` | `30–48m` | `25% → 65%` | `8.2` *(hơi trơn)* | `0.94x` | `0.20–0.28s` | `65%` |
| **Khó (`hard`)** | `1.14x` | `24–38m` | `38% → 78%` | `5.4` *(rất trơn)* | `0.99x` | `0.12–0.19s` | `85%` |

---

## 6. Hướng dẫn cài đặt & chạy local (Getting Started)

```bash
# 1. Cài đặt các thư viện phụ thuộc
npm install

# 2. Chạy dev server (Vite) trên máy local
npm run dev

# 3. Kiểm tra kiểu TypeScript và build bản production
npm run build

# 4. Kiểm tra lỗi mã nguồn với ESLint
npm run lint

# 5. Xem trước bản build production trên máy
npm run preview
```

---

*Xây dựng bằng React 19, TypeScript, HTML5 Canvas 2D, CSS Modules thuần và Web Audio API.*

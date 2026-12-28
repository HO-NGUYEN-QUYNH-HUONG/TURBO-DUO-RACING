# Turbo Duo — Game Đua Xe 2 Người Chia Đôi Màn Hình & Giải Đố Nhanh

**Turbo Duo** là tựa game đua xe đối kháng góc nhìn từ trên xuống (`2D Top-Down Split-Screen`) kết hợp cơ chế giải đố nhanh qua **Hộp Bí Ẩn** (`Mystery Box`), **Gara độ xe xoay 360° phối cảnh 2.5D**, **đường đua 4 mùa & chế độ Ngày/Đêm**, **địa hình biến hóa theo cự ly**, **phòng xem trước lộ trình trực tiếp**, **Giao diện Sáng / Tối (`Light / Dark UI Theme`)**, **Playlist 4 nhạc nền gốc (Web Audio API)**, **Bảng xếp hạng Top 10** lưu trên `localStorage`, và **hỗ trợ đa nền tảng chuẩn PWA (`Progressive Web App`)** để cài đặt như ứng dụng độc lập từ link deploy Vercel.

Toàn bộ đồ họa xe, đường đua, hiệu ứng thời tiết, tia lửa và âm thanh đều được sinh bằng mã nguồn (`procedural`) — không phụ thuộc file ảnh nền hay `.mp3` bên ngoài nào.

---

## 1. Tổng quan dự án (Overview)

| Hạng mục | Chi tiết |
| :--- | :--- |
| **Tên game** | Turbo Duo |
| **Thể loại** | Đua xe đối kháng 2D góc nhìn từ trên xuống & Giải đố (`Arcade Racing & Trivia`) |
| **Nền tảng & PWA** | Máy tính (`Web` bàn phím) & Điện thoại / Tablet (`Touch & Swipe`, cài đặt `PWA standalone` qua Vercel) |
| **Giao diện & Icon** | React `^19.3.1`, React DOM `^19.3.1`, Lucide React `^1.96.0` |
| **Ngôn ngữ & Build** | TypeScript `~6.0.3`, Vite `^8.4.5` (`@vitejs/plugin-react ^6.3.1`), ESLint `^10.17.0` |
| **Đồ họa (Render)** | HTML5 Canvas 2D (hỗ trợ `HiDPI / devicePixelRatio`, vòng lặp `requestAnimationFrame` `60fps`) |
| **Định kiểu (Styling)** | CSS Modules thuần (`*.module.css`) + CSS Variables (`:root` / `:root[data-theme='light']`) |
| **Âm thanh (Audio)** | Web Audio API (tự tổng hợp 4 bài nhạc nền & toàn bộ hiệu ứng `SFX`) |
| **Lưu trữ (Storage)** | Trình duyệt `localStorage` (tự lưu cấu hình, giao diện Sáng/Tối, âm thanh & Top 10 kỷ lục) |

---

## 2. Tính năng nổi bật (Key Features)

- **Đa nền tảng & Cài đặt như App (`PWA — Progressive Web App`):**
  - Chơi mượt trên cả **máy tính (bàn phím)** lẫn **điện thoại / tablet** (vuốt `Swipe` trực tiếp trên Canvas + cụm nút cảm ứng đa chạm `Multi-touch` góc dưới tự động hiện trên thiết bị cảm ứng hoặc màn hình `< 1024px`).
  - Cấu hình `public/manifest.webmanifest` (`display: "standalone"`, `orientation: "any"`, `theme_color: "#0f172a"`, `background_color: "#020617"`), bộ icon tùy chỉnh (`pwa-icon.svg`, `icon-192.png`, `icon-512.png`) và thẻ meta iOS/Android trong `index.html` để người chơi dễ dàng **"Thêm vào màn hình chính" (`Add to Home Screen`)** như ứng dụng độc lập từ link deploy Vercel.
- **Modal "Cách chơi" (`How to Play`) chia 2 tab trực quan:**
  - **Tab `[Máy tính (Web)]`:** Hướng dẫn bàn phím cho P1/P2 và các phím tắt nhanh (`Space`, `Enter`, `P`/`Esc`, `R`).
  - **Tab `[Điện thoại (App / Touch)]`:** Hướng dẫn vuốt ngang/dọc, cụm nút cảm ứng đa chạm, chạm chọn đáp án và cách cài đặt lên màn hình chính (iOS Safari / Android Chrome).
  - Tự động chọn sẵn tab tương ứng với thiết bị đang mở (`pointer: coarse` hoặc `innerWidth < 768`), vẫn cho phép chuyển qua lại mượt mà; phần cơ chế Hộp Bí Ẩn & Thời tiết luôn hiển thị bên dưới.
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
- **Giao diện Sáng / Tối (`Light / Dark UI Theme`) tách biệt với Ngày / Đêm đường đua:**
  - Nút **`Giao diện: Tối / Sáng`** ngay trên thanh công cụ Trang chủ, lưu độc lập qua `turbo_duo_theme_v1` trên `localStorage`.
  - Đồng bộ toàn bộ Trang chủ, 5 Modal (`Cách chơi`, `Bảng xếp hạng`, `Gara`, `Xem trước lộ trình`, `Split Quiz`), `PlayerHud` và `CenterProgressBar` bằng hệ biến CSS Variables (`:root` / `:root[data-theme='light']`), **không làm ảnh hưởng** bối cảnh `Ngày / Đêm` trên Canvas.
- **Xem trước lộ trình trực tiếp sắc nét (`Track & Weather Preview Modal`):**
  - Nút **`Xem trước lộ trình`** nằm ngay trong thẻ *1. Cài đặt Đường đua* kèm tóm tắt cấu hình đang chọn (ví dụ: `1000m • Xuân • Đêm • Dễ`).
  - Tái sử dụng trực tiếp bộ render của `renderer.ts` (với cờ `isPreview = true`) và AI tự lái của `engine.ts` để chạy demo mượt `60fps`, **tắt hoàn toàn các hiệu ứng nhiễu/chớp nháy** gây mỏi mắt trên khung nhỏ; có nút **Tạm dừng / Tiếp tục**, **thanh kéo tua cự ly**, **nút nhảy nhanh** (`0m`, `1000m`, `2000m`, `Đích`) kèm hiệu ứng chuyển mờ êm (`160ms`).
- **Thiết kế Responsive đa thiết bị (`Desktop` / `Tablet / iPad` / `Mobile / iPhone`):**
  - **Desktop / Laptop (`>= 1025px`):** Khóa khung hình `100dvh` (`overflow: hidden`), bố cục 2 cột vừa gọn trong 1 màn hình (`1280×720`, `1366×768`) không thanh cuộn thừa.
  - **Tablet / iPad (`768px–1024px`):** Thanh công cụ trên cùng ép gọn trên **1 hàng duy nhất** (`flex-wrap: nowrap`, nhãn ngắn gọn `SFX`, `Tối/Sáng`, `Luật`, `BXH`), chữ dễ đọc và tỷ lệ cột *Chiều dài / Độ khó* `1.32fr 1fr` giúp nút `1000m`, `2000m`, `3000m` hiển thị thoải mái.
  - **Mobile / iPhone (`< 768px` & `< 640px`):** Ghim nút **`BẮT ĐẦU ĐUA`** ở footer riêng (không đè lên tùy chọn); giữ **chia đôi 50% - 50% cân đối** giữa P1 và Bot/P2; thu mảnh `CenterProgressBar` còn `36px`; tối giản `PlayerHud`; **Modal Gara** hạ chiều cao canvas xoay xe 360° còn `148px` (tự co tỷ lệ xe theo chiều cao); **Bảng xếp hạng** đổi từ `<table>` sang **thẻ (`Card`) xếp dọc**.
- **Gara độ xe xoay 360° phối cảnh 2.5D (`Garage Modal`):**
  - Bệ xoay Canvas 2.5D xếp lớp (`stacked-layer extrusion`) tự xoay tròn mượt mà, hỗ trợ kéo chuột/cảm ứng xoay thủ công.
  - **4 dáng xe:** `Sport` (*Xe Thể Thao*), `Formula` (*Siêu Xe F1 bánh hở*), `Muscle` (*Xe Cơ Bắp*), `SUV` (*Xe Địa Hình có giá nóc & lốp dự phòng*).
  - **6 màu sơn Neon / Metallic:** `Xanh Neon`, `Đỏ Laser`, `Lục Cyber`, `Tím Synth`, `Vàng Nitro`, `Băng Cyan`.
- **Cơ chế Hộp Bí Ẩn (`Mystery Box`) & 60 câu hỏi trắc nghiệm:**
  - **60 câu hỏi ngắn gọn** chia đều **3 chủ đề** (mỗi chủ đề `20` câu): **Anime & Manga**, **Tiếng Anh vui**, **Đố mẹo & Game**.
  - **Tự động xáo trộn vị trí 4 đáp án** (`Fisher-Yates shuffle`) mỗi lần mở hộp và cập nhật lại `correctIndex`.
  - Đếm ngược **`12s`**. Trả lời **ĐÚNG** hiện chữ nổi **`+1 BUFF!`** và nhận ngẫu nhiên 1 trong 3 Buff trong **`3.5s`**:
    - **`Nitro x1.8`:** Tăng tốc bùng nổ + luồng lửa kép & speed line vàng.
    - **`Khiên` (`Shield`):** Húc văng xe cản không bị giảm tốc hay cộng va chạm.
    - **`Làm chậm đối thủ` (`Slow Opponent`):** Giảm **40%** tốc độ xe kia (`x0.6`).
  - Trả lời **SAI / hết giờ:** Phạt **`Nhiễu sóng` (`Scrambled`)** trong **`2.0s`** (đảo điều khiển `Trái ↔ Phải`, hiện cảnh báo nhấp nháy rõ trên đầu xe).
  - Hiệu ứng **tăng tốc chủ động (`W` / `↑` hoặc giữ nút Ga)** có cặp tia lửa ống xả cam/vàng nhỏ, vệt khói dày hơn và vệt gió lướt nhẹ hai bên thân xe *(phân biệt rõ với Nitro `x1.8`)*.
- **Playlist 4 nhạc nền Web Audio API (phát ngay tại Trang chủ) & Bảng xếp hạng Top 10:**
  - 4 bản nhạc gốc tự tổng hợp: **`Neon Turbo`** (`~138 BPM`, sôi nổi), **`Sakura Chill`** (`~70 BPM`, nhẹ nhàng), **`Cyber Sprint`** (`~153 BPM`, kịch tính), **`Midnight Cruise`** (`~96 BPM`, retro thư giãn).
  - Bắt đầu phát **ngay tại màn hình Trang chủ** ở tương tác đầu tiên (`pointerdown` hoặc `keydown`), có chọn bài, chuyển bài nhanh, tắt/bật nhạc và nút **`SFX`** riêng.
  - **Bảng xếp hạng Top 10** (`turbo_duo_leaderboard_v1`) tự động ghi nhận người chơi thật cán đích nhanh nhất, hỗ trợ lọc theo cự ly (`Tất cả` / `1000m` / `2000m` / `3000m`), xem ảnh thu nhỏ xe và xóa kỷ lục.

---

## 3. Hướng dẫn điều khiển (Controls)

### A. Bàn phím trên Máy tính (`Web`)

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

### B. Thao tác cảm ứng trên Điện thoại / Tablet (`Touch & Swipe`)

| Thao tác | Cách thực hiện |
| :--- | :--- |
| **Chuyển làn (Trái / Phải)** | Vuốt ngang Trái / Phải trực tiếp trên làn đua *(≥ `26px`, hỗ trợ vuốt liên tiếp)* **hoặc** chạm nút `◄` / `►` góc dưới |
| **Tăng tốc / Giảm tốc** | Vuốt giữ Lên / Xuống trên làn đua *(≥ `28px`)* **hoặc** nhấn giữ nút `▲` / `▼` góc dưới |
| **Trả lời Hộp Bí Ẩn** | Chạm trực tiếp vào 1 trong 4 nút đáp án *(vùng chạm tối thiểu `min-height: 44px`)* |
| **2 người chơi cùng lúc** | Hỗ trợ đa chạm độc lập (`Multi-touch`) ở cả 2 nửa màn hình mà không khóa nhau |

---

## 4. Kiến trúc mã nguồn (Project Structure)

```text
index.html                                     # Viewport khóa zoom, meta iOS/Android PWA & liên kết manifest
public/
├── manifest.webmanifest                       # Cấu hình PWA ("Turbo Duo", standalone, orientation: any)
├── pwa-icon.svg                               # Biểu tượng vector SVG sắc nét cho PWA & favicon
├── icon-192.png                               # Icon PNG 192×192 (Android & iOS apple-touch-icon)
└── icon-512.png                               # Icon PNG 512×512 (màn hình chờ / maskable)
src/
├── App.tsx                                    # Bố cục chia đôi 50/50 cân đối, state Light/Dark & điều phối modal
├── App.module.css                             # CSS Module bố cục chính (`100dvh`, `overflow: hidden`)
├── index.css                                  # Biến CSS Variables (:root & data-theme="light"), reset & keyframes
├── main.tsx                                   # Điểm khởi chạy React 19
├── data/
│   └── questions.ts                           # 60 câu hỏi ngắn gọn (20 Anime / 20 Tiếng Anh / 20 Đố mẹo & Game)
├── types/
│   └── game.ts                                # Kiểu dữ liệu TypeScript (GameState, GameConfig, UiTheme, BXH...)
├── game/
│   ├── constants.ts                           # Hằng số tốc độ, va chạm, độ khó × thời tiết, 4 dáng xe & 6 màu
│   ├── engine.ts                              # Lõi mô phỏng thuần TS (seed, vật lý, Bot AI, Split Quiz, shuffle)
│   ├── renderer.ts                            # Render Canvas 2D (địa hình theo cự ly, 4 mùa, Đêm/đèn pha, isPreview)
│   ├── carRenderer.ts                         # Bộ vẽ 4 dáng xe dùng chung & bệ xoay 360° 2.5D tự co giãn theo height
│   ├── soundManager.ts                        # Playlist 4 bài nhạc nền & tổng hợp SFX bằng Web Audio API
│   └── storage.ts                             # Lưu/khôi phục cấu hình, UiTheme & Top 10 BXH trên localStorage
├── hooks/
│   └── useRacingGame.ts                       # Vòng lặp 60fps RAF, xử lý e.code, action touch/swipe & Lobby BGM
└── components/
    ├── track/
    │   ├── TrackCanvas.{tsx,module.css}       # Canvas HiDPI (cache kích thước chống nhấp nháy) & vuốt Swipe đa chạm
    │   └── SeasonPreview.{tsx,module.css}     # Thẻ minh họa Canvas trực quan cho từng mùa
    ├── hud/
    │   ├── PlayerHud.{tsx,module.css}         # Quãng đường, km/h, pill Buff/Debuff (tối giản trên < 640px)
    │   ├── CenterProgressBar.{tsx,module.css} # Thanh tiến trình dọc 2 xe (thu mảnh còn 36px trên < 640px)
    │   └── TouchControls.{tsx,module.css}     # Cụm nút cảm ứng đa chạm bán trong suốt theo touch.identifier
    ├── modals/
    │   ├── QuizModal.{tsx,module.css}         # Split Quiz nửa màn hình, nút đáp án min-height 44px dễ chạm
    │   ├── GarageModal.{tsx,module.css}       # Modal Gara xoay 360° 2.5D (thu gọn 148px trên mobile)
    │   ├── LeaderboardModal.{tsx,module.css}  # Bảng xếp hạng Top 10 (table desktop / card xếp dọc mobile)
    │   ├── HowToPlayModal.{tsx,module.css}    # Modal Cách chơi 2 tab: [Máy tính (Web)] & [Điện thoại (App / Touch)]
    │   └── TrackPreviewModal.{tsx,module.css} # Xem trước lộ trình mượt 60fps (cache kích thước, không nhấp nháy)
    └── overlay/
        ├── GameOverlay.{tsx,module.css}       # Trang chủ 2 khối, nút theme, responsive tablet/mobile, tổng kết
        └── CarThumbnail.{tsx,module.css}      # Ảnh thu nhỏ chiếc xe đang chọn (Canvas)
```

---

## 5. Góc nhìn Kiểm thử & UX (QA & UX Notes)

Các kịch bản biên (`edge-case`), cân bằng gameplay và tối ưu trải nghiệm đa thiết bị đã được xử lý trực tiếp trong mã nguồn:

- **Cảm ứng đa chạm độc lập (`Multi-touch`) & chống cuộn/zoom nhầm:**
  - Cả `TrackCanvas.tsx` (vuốt `Swipe`) lẫn `TouchControls.tsx` (nút ảo `◄ ► ▲ ▼`) đều lắng nghe `onTouchStart` / `onTouchEnd` / `onTouchCancel` và đọc **`TouchEvent.changedTouches` theo `touch.identifier` riêng biệt** (dùng `Map` / `Set`). Nhờ đó, 2 người chơi chạm và giữ nút cùng lúc trên cùng một màn hình không khóa hoặc hủy thao tác của nhau.
  - Gắn `touch-action: none` trên làn đua và cụm nút cảm ứng, đồng thời khóa zoom nhầm trong `index.html` (`maximum-scale=1.0, user-scalable=no, viewport-fit=cover`) để tránh trình duyệt phóng to khi chạm nhanh liên tục.
  - Các nút đáp án trong `QuizModal` đảm bảo vùng chạm **`min-height: 44px`** và `touch-action: manipulation` cho thao tác ngón tay chính xác.
- **Ổn định kích thước Canvas (`ResizeObserver`) chống nhấp nháy trên mobile:**
  - Trong cả `TrackPreviewModal.tsx` và `TrackCanvas.tsx`, mã nguồn cache `cachedPixelW` / `cachedPixelH` và **chỉ gán lại `canvas.width` / `canvas.height` khi kích thước pixel thực sự thay đổi**, tránh việc trình duyệt di động liên tục xóa và cấp phát lại GPU backing buffer gây nhấp nháy khung hình.
  - `TrackPreviewModal` quan sát container bọc ngoài (`stageRef`) thay vì `<canvas>` để tránh vòng lặp phản hồi resize; đồng thời truyền cờ `isPreview = true` vào `renderPlayerViewport` nhằm tắt các hiệu ứng chớp/nhiễu (`drawWindStreaks`, `drawLightningFlash`, `drawSpeedLines`, dải nhựa đường xen kẽ `4m`, rung màn hình, chớp đỏ va chạm và viền sáng nhấp nháy `Nitro`/`Scrambled`).
- **Bố cục 50/50 cân đối trên mobile & Responsive đa viewport:**
  - Khóa toàn bộ ứng dụng trong `100dvh` (`overflow: hidden`), không để thanh cuộn dọc thừa trên máy tính.
  - Trên điện thoại (`< 640px`), cả `1P vs Bot` và `2P Cùng máy` đều giữ tỷ lệ **chia đôi 50% - 50% cân xứng** (không banner gợi ý xoay ngang che tầm nhìn); vùng cài đặt `.cardsGrid` cuộn độc lập phía trên nút **`BẮT ĐẦU ĐUA`** ghim footer (`env(safe-area-inset-bottom)`).
  - Trên tablet/iPad (`768px–1024px`), thanh công cụ giữ trên **1 hàng duy nhất** (`flex-wrap: nowrap`), dãy nút `1000m`, `2000m`, `3000m` dùng `white-space: nowrap` với tỷ lệ `1.32fr 1fr`.
  - Trên `< 640px`, `LeaderboardModal` tự chuyển sang **Card xếp dọc** (không còn cuộn ngang) và `GarageModal` hạ canvas xuống `148px` kèm tự co tỷ lệ xe theo chiều cao.
- **Tách biệt Theme UI (`Light / Dark`) và Bối cảnh đường đua (`Ngày / Đêm`):**
  Giao diện Sáng/Tối điều khiển qua thuộc tính `data-theme` trên `<html>` và khóa `turbo_duo_theme_v1` — độc lập hoàn toàn với `config.timeOfDay` (`day` / `night`), đảm bảo độ tương phản cao trên cả 2 chế độ.
- **Chống kẹt/nuốt phím do bộ gõ tiếng Việt (`Unikey` / `EVKey`):**
  `resolveGameKeyCode(e)` trong `useRacingGame.ts` luôn ưu tiên **mã phím vật lý `e.code`** (`KeyA`, `KeyD`, `KeyW`, `KeyS`, `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`) thay vì `e.key`, tránh lỗi bộ gõ Telex/VNI biến phím thành `đ`, `ă`, `â`, `ư`.
- **Đổi hướng linh hoạt & không khóa phím chuyển làn (`Instant Cancel / Counter-steer`):**
  Người chơi thật không bị khóa `cooldown` khi đang trượt giữa 2 làn. Khi bấm đổi hướng ngược lại dở chừng, `engine.ts` đổi ngay mục tiêu `player.lane` và tăng nhẹ `laneLerp` (`x1.28`). Gió mùa Xuân (mức Khó) chỉ tạo nghiêng xe khi đi thẳng (`|laneDiff| < 0.05`), không ghi đè hay hủy lệnh chuyển làn.
- **Chống ghi đè UI bằng Split Quiz Modal & Xáo trộn đáp án:**
  Engine lưu `activeQuizzes: { p1, p2 }`, luôn cập nhật **cả 2 xe** trước khi chuyển pha `'quiz'`; 2 thẻ câu hỏi hiển thị song song với đồng hồ `12s` độc lập. Mỗi lần mở Hộp Bí Ẩn đều xáo trộn ngẫu nhiên 4 đáp án (`Fisher-Yates`) và cập nhật lại `correctIndex`. Khi dính **`Nhiễu sóng` (`2.0s`)**, trên đầu xe hiện bảng cảnh báo **`⚠ NHIỄU SÓNG X.Xs / ĐẢO PHÍM: L ↔ R`**.
- **Công bằng tuyệt đối bằng dùng chung `seed` & an toàn vòng lặp:**
  - `generateTrackLayout(seed, raceDistance, difficulty)` dùng PRNG tất định **Mulberry32**, chừa ít nhất 1 `openLane` mỗi đợt xe và chỉ đặt Hộp Bí Ẩn trong làn an toàn.
  - Giới hạn `dt <= 0.05s`, bắt `blur` xóa phím đang giữ, bỏ qua `e.repeat`, tự `blur()` nút UI sau khi bấm và khóa `Space`/`Enter` khi đang nhập tên hoặc mở modal.
  - `engine.ts` tách rời DOM/Audio (đẩy sự kiện vào `soundQueue`); Canvas vẽ `60fps+`, HUD React điều tiết `~20Hz`; `AudioContext` tự mở khóa ở tương tác đầu tiên để phát nhạc ngay tại Trang chủ và bọc mọi thao tác `localStorage` trong `try/catch`.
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

*Xây dựng bằng React 19, TypeScript, HTML5 Canvas 2D, CSS Modules thuần, Web Audio API và chuẩn PWA.*

# Turbo Duo — Game Đua Xe 2 Người & Giải Đố Nhanh

**Turbo Duo** là game đua xe đối kháng góc nhìn từ trên xuống (`2D Top-Down Split-Screen`) kết hợp cơ chế giải đố nhanh qua Hộp Bí Ẩn. Toàn bộ đồ họa xe, đường đua, hiệu ứng thời tiết và âm thanh đều được sinh bằng mã nguồn (`procedural`) với HTML5 Canvas 2D và Web Audio API, không phụ thuộc file ảnh nền hay audio bên ngoài.

Trò chơi hỗ trợ đa nền tảng trên cả máy tính (bàn phím) lẫn điện thoại/tablet (vuốt `Swipe` và cụm nút cảm ứng đa chạm `Multi-touch`). Có thể chơi trực tiếp hoặc cài đặt như ứng dụng web độc lập (`PWA`) tại: [https://turbo-duo-racing.vercel.app](https://turbo-duo-racing.vercel.app).

---

## 1. Tổng quan công nghệ

| Hạng mục | Chi tiết |
| :--- | :--- |
| **Nền tảng & PWA** | Desktop, Tablet & Mobile (`manifest.webmanifest`, `standalone`, `orientation: any`) |
| **Giao diện & Icon** | React `^19.3.1`, React DOM `^19.3.1`, Lucide React `^1.96.0` |
| **Build & Lint** | TypeScript `~6.0.3`, Vite `^8.4.5` (`@vitejs/plugin-react ^6.3.1`), ESLint `^10.17.0` |
| **Đồ họa** | HTML5 Canvas 2D (hỗ trợ `devicePixelRatio`, vòng lặp `requestAnimationFrame` 60fps) |
| **Định kiểu** | CSS Modules thuần (`*.module.css`) + CSS Variables (`:root` / `data-theme="light"`) |
| **Âm thanh** | Web Audio API (tổng hợp 4 bản nhạc nền gốc & toàn bộ SFX) |
| **Lưu trữ** | `localStorage` (cấu hình người chơi, giao diện Sáng/Tối, âm thanh & Top 10 kỷ lục) |

---

## 2. Tính năng nổi bật

- **Đa nền tảng & PWA:** Chơi trên trình duyệt desktop hoặc thiết bị cảm ứng; hỗ trợ thao tác vuốt trực tiếp trên đường đua, cụm nút ảo đa chạm góc dưới (tự hiện trên thiết bị cảm ứng hoặc màn hình `< 1024px`) và tùy chọn thêm vào màn hình chính như app độc lập.
- **Chế độ chơi `1P vs Bot` / `2P` & độ khó liên kết đa tầng:** Độ khó (`Dễ` / `Vừa` / `Khó`) dùng chung cho cả 2 chế độ, đồng thời điều chỉnh tốc độ đường đua, mật độ xe cản, cường độ thời tiết và AI/tỷ lệ trả lời đúng của Bot. Trong chế độ 1P, Bot giải đố ngầm trong `1.5s` để không ngắt nhịp người chơi.
- **3 chặng cự ly biến hóa địa hình (`1000m` / `2000m` / `3000m`):** `1000m` chạy đường theo mùa (riêng mùa Hạ có cầu sông chu kỳ `200m`); `2000m` chuyển sang cao tốc đèn LED ở nửa sau; `3000m` kết hợp đường mùa (`0–1000m`), cầu lớn vượt sông (`1000–2000m`) và đại lộ cao tốc nước rút (`2000–3000m`).
- **4 mùa thời tiết & Ngày / Đêm:** Xuân (hoa anh đào, gió mạnh ở mức Khó), Hạ (nắng trong trẻo, mưa rào, giông chớp ở mức Khó), Thu (lá vàng bay, bão mưa ở mức Khó), Đông (tuyết rơi và độ trơn khi chuyển làn tăng theo độ khó). Chế độ Đêm tự động phủ ánh sáng tối và bật đèn pha hình nón cho mọi xe.
- **Gara độ xe 360° 2.5D & Xem trước lộ trình 60fps:** Gara cho chọn 4 dáng xe (`Sport`, `Formula`, `Muscle`, `SUV`) và 6 màu sơn với bệ xoay Canvas 2.5D hỗ trợ kéo tay. Cửa sổ Xem trước lộ trình tái sử dụng bộ render thực tế để xem mượt ở 60fps, có nút tạm dừng, thanh tua và nhảy nhanh qua các mốc `0m`, `1000m`, `2000m`, `Đích`.
- **Cơ chế Hộp Bí Ẩn (60 câu hỏi, 3 chủ đề):** Gồm 60 câu hỏi ngắn chia đều cho *Anime & Manga*, *Tiếng Anh vui*, *Đố mẹo & Game*, tự động xáo trộn vị trí 4 đáp án mỗi lần mở. Đếm ngược `12s`; trả lời đúng nhận ngẫu nhiên 1 trong 3 buff `3.5s` (`Nitro x1.8`, `Khiên`, `Làm chậm đối thủ -40%`), trả lời sai hoặc hết giờ bị phạt `Nhiễu sóng` `2.0s` (đảo điều khiển trái/phải).
- **Giao diện Sáng / Tối & Responsive:** Nút chuyển đổi giao diện `Sáng / Tối` tách biệt hoàn toàn với bối cảnh `Ngày / Đêm` của đường đua. Bố cục khóa `100dvh` không cuộn dọc trên desktop, thanh công cụ gọn 1 hàng trên iPad, Bảng xếp hạng chuyển sang dạng thẻ dọc và giữ chia đôi 50/50 cân đối trên điện thoại.
- **Nhạc nền Web Audio API & Bảng xếp hạng Top 10:** Playlist 4 bài nhạc gốc (*Neon Turbo*, *Sakura Chill*, *Cyber Sprint*, *Midnight Cruise*) phát ngay tại Trang chủ sau tương tác đầu tiên, tách riêng nút bật/tắt `SFX`. Top 10 thành tích về đích nhanh nhất được lưu cục bộ và lọc theo từng cự ly.
- **Modal Cách chơi 2 tab:** Tự động mở sẵn tab `[Máy tính (Web)]` hoặc `[Điện thoại (App / Touch)]` tùy theo thiết bị đang truy cập và cho phép chuyển đổi qua lại.

---

## 3. Hướng dẫn điều khiển

### Máy tính (bàn phím)

| Thao tác | P1 (Trái) | P2 (Phải — 2P) |
| :--- | :---: | :---: |
| Chuyển làn (Trái / Phải) | `A` / `D` | `←` / `→` |
| Tăng tốc / Giảm tốc | `W` / `S` | `↑` / `↓` |
| Trả lời Hộp Bí Ẩn | `1` / `2` / `3` / `4` | `J` / `K` / `L` / `;` |

- `Space` / `Enter`: Bắt đầu hoặc đua lại (bị khóa khi đang nhập tên hoặc mở modal).
- `P` / `Esc`: Tạm dừng / Tiếp tục (hoặc đóng modal đang mở).
- `R`: Chơi lại ngay từ đầu (tạm khóa khi đang mở câu hỏi).

### Điện thoại / Tablet (cảm ứng)

- **Chuyển làn:** Vuốt ngang Trái / Phải trực tiếp trên làn đua hoặc chạm nút `◄` / `►` ở góc dưới.
- **Tăng / giảm tốc:** Vuốt giữ Lên / Xuống trên làn đua hoặc nhấn giữ nút `▲` / `▼` ở góc dưới.
- **Trả lời câu hỏi:** Chạm trực tiếp vào 1 trong 4 nút đáp án (vùng chạm tối thiểu `44px`).
- **2 người chơi:** Hỗ trợ chạm và giữ nút đồng thời trên cả hai nửa màn hình.

---

## 4. Kiến trúc mã nguồn

```text
index.html                         # Viewport khóa zoom, meta iOS/Android & liên kết manifest PWA
public/
├── manifest.webmanifest           # Cấu hình cài đặt PWA (Turbo Duo, standalone)
├── pwa-icon.svg                   # Icon vector cho PWA và favicon
├── icon-192.png                   # Icon PNG 192×192 (Android / iOS touch icon)
└── icon-512.png                   # Icon PNG 512×512 (splash / maskable)
src/
├── App.{tsx,module.css}           # Bố cục chia đôi 50/50, state giao diện Sáng/Tối & điều phối modal
├── index.css                      # Biến màu CSS Variables (:root & data-theme="light") và keyframes
├── main.tsx                       # Điểm khởi chạy React
├── data/
│   └── questions.ts               # Bộ 60 câu hỏi trắc nghiệm 3 chủ đề
├── types/
│   └── game.ts                    # Định nghĩa kiểu dữ liệu dùng chung
├── game/
│   ├── constants.ts               # Thông số tốc độ, va chạm, độ khó × thời tiết, xe & màu sơn
│   ├── engine.ts                  # Lõi mô phỏng thuần TS (seed, vật lý, Bot AI, Split Quiz, shuffle)
│   ├── renderer.ts                # Vẽ đường đua Canvas 2D (cự ly, 4 mùa, Ngày/Đêm, VFX)
│   ├── carRenderer.ts             # Vẽ 4 dáng xe & bệ xoay 360° 2.5D
│   ├── soundManager.ts            # Playlist 4 nhạc nền & hiệu ứng SFX bằng Web Audio API
│   └── storage.ts                 # Đọc/ghi cấu hình, theme và Top 10 BXH trên localStorage
├── hooks/
│   └── useRacingGame.ts           # Vòng lặp 60fps, xử lý bàn phím e.code, action cảm ứng & BGM
└── components/
    ├── track/                     # TrackCanvas (HiDPI & swipe đa chạm), SeasonPreview
    ├── hud/                       # PlayerHud, CenterProgressBar, TouchControls
    ├── modals/                    # QuizModal, GarageModal, LeaderboardModal, HowToPlayModal, TrackPreviewModal
    └── overlay/                   # GameOverlay (Trang chủ, đếm ngược, tạm dừng, tổng kết), CarThumbnail
```

---

## 5. Ghi chú Kiểm thử & Cân bằng Game (QA & UX Notes)

- **Công bằng bằng `seed` chung:** Bố cục xe cản và Hộp Bí Ẩn được sinh tất định bằng thuật toán Mulberry32 theo cùng một `seed` cho cả 2 người chơi; mỗi đợt xe luôn chừa ít nhất một làn an toàn và chỉ đặt hộp trong làn đó.
- **Split Quiz & đa chạm không khóa nhau:** Khi hai người cùng ăn hộp trong một khung hình, hai thẻ câu hỏi hiển thị song song với bộ đếm `12s` độc lập. Điều khiển vuốt và nút ảo theo dõi từng ngón tay qua `TouchEvent.changedTouches` theo `identifier` kết hợp `touch-action: none` và khóa zoom viewport trên mobile.
- **Tương thích bộ gõ tiếng Việt:** Đọc mã phím vật lý `e.code` thay vì `e.key` để tránh Unikey/EVKey chặn phím điều hướng hoặc sinh ký tự dấu; không khóa chuyển làn khi đổi hướng ngược lại đột ngột.
- **Xáo trộn đáp án & nhận diện debuff:** Mỗi lần mở câu hỏi đều xáo trộn 4 đáp án bằng thuật toán Fisher-Yates và cập nhật lại đáp án đúng. Trạng thái `Nhiễu sóng` hiển thị cảnh báo đảo phím trực tiếp trên đầu xe.
- **Ổn định Canvas trên di động:** Chỉ cấp phát lại kích thước `canvas.width` / `canvas.height` trong `ResizeObserver` khi kích thước pixel thực sự thay đổi, đồng thời tắt các hiệu ứng chớp/nhiễu trong chế độ xem trước lộ trình để loại bỏ hiện tượng nhấp nháy.
- **An toàn vòng lặp:** Giới hạn `delta-time <= 0.05s`, xóa phím đang giữ khi mất tiêu điểm (`blur`), bỏ qua `repeat` khi chuyển làn/chọn đáp án, và khóa `Space`/`Enter` khi đang nhập liệu hoặc mở modal.

### Bảng thông số cân bằng độ khó

| Độ khó | Hệ số tốc độ chung | Khoảng cách đợt xe | Tỷ lệ đợt 2 xe | Độ bám mùa Đông (`lerp`) | Tốc độ Bot | Độ trễ phản xạ Bot | Bot trả lời đúng |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dễ** | `0.90x` | `38–60m` | `14% → 36%` | `11.8` *(bám tốt)* | `0.89x` | `0.26–0.35s` | `45%` |
| **Vừa** | `1.00x` | `30–48m` | `25% → 65%` | `8.2` *(hơi trơn)* | `0.94x` | `0.20–0.28s` | `65%` |
| **Khó** | `1.14x` | `24–38m` | `38% → 78%` | `5.4` *(rất trơn)* | `0.99x` | `0.12–0.19s` | `85%` |

---

## 6. Cài đặt & Chạy trên máy

```bash
# Cài đặt thư viện
npm install

# Chạy dev server
npm run dev

# Kiểm tra TypeScript và build production
npm run build

# Kiểm tra code với ESLint
npm run lint
```

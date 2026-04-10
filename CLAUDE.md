# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tổng quan
Game đối kháng 2 người chơi trên cùng 1 bàn phím, phong cách stickman với mặt người thật.

- **Stack:** Phaser 3.60 (CDN) + Vanilla JavaScript — không có build tool, không có module system
- **Chạy game:** Double-click `start_game.bat` → mở `http://localhost:8080`
- **KHÔNG** mở `index.html` trực tiếp — sẽ bị lỗi CORS khi load assets

## Điều khiển
| | Player 1 | Player 2 |
|--|----------|----------|
| Di chuyển | A / D | ← / → |
| Nhảy | W | ↑ |
| Đỡ | S (giữ) | ↓ (giữ) |
| Đấm | G | U hoặc Numpad 1 |
| Đá | H | I hoặc Numpad 2 |
| Special | J | O hoặc Numpad 3 |

## Nhân vật
| ID | Tên | File mặt | Màu thân |
|----|-----|----------|----------|
| 0 | TUYẾT | `assets/images/faces/char1_face.png` | Đỏ |
| 1 | HIẾU | `assets/images/faces/char2_face.png` | Xanh dương |
| 2 | RYU | `assets/images/faces/char3_face.png` | Xanh lá |
| 3 | AKUMA | `assets/images/faces/char4_face.png` | Vàng |

**Quy cách ảnh mặt:** PNG, nền trong suốt, 64×64px (khuyến nghị). Nếu thiếu file, BootScene tự vẽ placeholder.

## Kiến trúc

### Script loading order (index.html)
Vì không có module system, thứ tự `<script>` trong `index.html` quan trọng — tất cả class/const đều là **global**:
```
gameConfig.js → characters.js → InputHandler.js → Fighter.js
→ CombatSystem.js → BootScene → MenuScene → CharSelectScene
→ GameScene → ResultScene → main.js
```
`CONFIG` và `CHARACTERS` phải load trước mọi scene.

### Scene flow
```
BootScene (load assets + tạo placeholder faces)
  → MenuScene (title screen)
    → CharSelectScene (chọn nhân vật, pass p1Char/p2Char qua scene.start)
      → GameScene (trận đấu; tự restart cho mỗi round, pass p1Wins/p2Wins/roundNum)
        → ResultScene (kết quả) → MenuScene
```

### Fighter state machine
`Fighter.state`: `idle | walk | jump | punch | kick | special | block | hit | ko`

- **Physics body** (`Fighter.body`): hình chữ nhật vô hình 30×100px làm anchor, Phaser arcade physics
- **Graphics** (`Fighter.gfx`): vẽ lại toàn bộ stickman mỗi frame trong `_draw()`
- **Face** (`Fighter.faceImg`): Phaser Image đặt chồng lên đầu; fallback sang `_drawProceduralFace()` nếu không có PNG
- Hitbox tấn công chỉ active khi `attackProg` trong khoảng 0.15–0.82 (giữa animation), tránh hit ngay khi bắt đầu/kết thúc đòn

### Combat flow (mỗi frame)
```
GameScene.update()
  → InputHandler.getP1/P2() → Fighter.update() × 2
  → CombatSystem.update()
      → Fighter.getAttackHitbox() vs Fighter.getBodyRect()
      → Fighter.takeDamage() → emit 'hit' event
  → GameScene._onHit() (flash + số damage + sfx + camera shake)
```

### Thêm nhân vật mới
1. Thêm object vào `CHARACTERS` array trong `src/config/characters.js`
2. Đặt PNG mặt vào `assets/images/faces/charX_face.png` (X = index + 1)
3. Không cần sửa code khác — BootScene tự load theo index

### Tune gameplay
Mọi số liệu vật lý và chiến đấu đều nằm trong `src/config/gameConfig.js` (`CONFIG` object). Sửa ở đây để thay đổi tốc độ, sát thương, thời gian cooldown, v.v.

### Debug hitbox
Trong `src/main.js`, đổi `arcade.debug: false` thành `true` để xem hitbox physics.

## Cơ chế game
- **Round system:** Best of 3 (thắng 2 round trước)
- **Mỗi round:** 60 giây
- **Đỡ đòn:** Nhận 25% sát thương (`CONFIG.BLOCK_MULT = 0.25`)
- **Special:** Cooldown 8 giây

## Các việc cần làm
- [ ] Thêm ảnh mặt cho RYU (`char3_face.png`) và AKUMA (`char4_face.png`)
- [ ] Thêm file âm thanh: `assets/audio/bgm.mp3`, `hit.mp3`, `block.mp3`, `ko.mp3`
- [ ] Thêm nền sân đấu (background image) — hiện đang vẽ bằng Graphics trong `GameScene._drawBackground()`

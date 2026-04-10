// ============================================================
//  FIGHTER — stickman với mặt người
//
//  Thân + tay + chân được vẽ bằng Phaser Graphics mỗi frame.
//  Mặt: nếu có faceKey (PNG bạn vẽ) → dùng Image.
//        Nếu không → vẽ mặt đơn giản bằng Graphics.
// ============================================================
class Fighter {
  constructor(scene, x, y, charData, playerIndex) {
    this.scene       = scene;
    this.charData    = charData;
    this.playerIndex = playerIndex;
    this.facingRight = playerIndex === 0; // P1 nhìn phải, P2 nhìn trái

    // ── Stats ───────────────────────────────────────────────
    this.hp    = charData.hp;
    this.maxHp = charData.hp;

    // ── State ───────────────────────────────────────────────
    // 'idle' | 'walk' | 'jump' | 'punch' | 'kick' | 'special'
    // 'block' | 'hit' | 'ko'
    this.state         = 'idle';
    this.isBlocking    = false;
    this.isKO          = false;
    this.attackHasHit  = false;

    // Cooldowns & timers (ms)
    this.stateTimer    = 0;   // còn bao lâu trong state hiện tại
    this.punchCD       = 0;
    this.kickCD        = 0;
    this.specialCD     = 0;
    this.hitStun       = 0;
    this.attackProg    = 0;   // 0→1 trong suốt animation tấn công
    this.animTime      = 0;   // đồng hồ animation tổng

    // ── Physics body (hình chữ nhật vô hình làm anchor) ────
    // Kích thước 30×100; body.x/y = tâm của hình chữ nhật
    this.body = scene.add.rectangle(x, y, 30, 100, 0xffffff, 0);
    scene.physics.add.existing(this.body);
    const pb = this.body.body;
    pb.setGravityY(CONFIG.GRAVITY);
    pb.setCollideWorldBounds(true);
    pb.setMaxVelocity(500, 900);

    // ── Graphics (vẽ stickman) ───────────────────────────────
    this.gfx = scene.add.graphics();
    this.gfx.setDepth(playerIndex);

    // ── Face image (nếu có PNG) ──────────────────────────────
    this.faceImg = null;
    if (charData.faceKey && scene.textures.exists(charData.faceKey)
        && scene.textures.get(charData.faceKey).key !== '__MISSING') {
      this.faceImg = scene.add.image(x, y, charData.faceKey);
      this.faceImg.setDisplaySize(46, 46);
      this.faceImg.setDepth(playerIndex + 0.1);
    }

    // ── Armor image (nếu nhân vật có armorKey) ───────────────
    this.armorImg = null;
    if (charData.armorKey && scene.textures.exists(charData.armorKey)
        && scene.textures.get(charData.armorKey).key !== '__MISSING') {
      this.armorImg = scene.add.image(x, y, charData.armorKey);
      this.armorImg.setDisplaySize(charData.armorW || 64, charData.armorH || 76);
      this.armorImg.setDepth(playerIndex + 0.05);
    }
  }

  // ─── UPDATE ────────────────────────────────────────────────
  update(delta, input, opponent) {
    if (delta > 100) delta = 100; // tránh lag spike làm game vỡ

    this.animTime   += delta;
    this.stateTimer  = Math.max(0, this.stateTimer - delta);
    this.punchCD     = Math.max(0, this.punchCD    - delta);
    this.kickCD      = Math.max(0, this.kickCD     - delta);
    this.specialCD   = Math.max(0, this.specialCD  - delta);
    this.hitStun     = Math.max(0, this.hitStun    - delta);

    if (this.isKO) {
      this.body.body.setVelocityX(this.body.body.velocity.x * 0.88);
      this.state = 'ko';
      this._draw();
      return;
    }

    const pb       = this.body.body;
    const onGround = pb.blocked.down;

    // Tự xoay nhìn về phía đối thủ (trừ khi đang tấn công/bị đánh)
    if (opponent && this.stateTimer <= 0 && this.hitStun <= 0) {
      this.facingRight = opponent.body.x > this.body.x;
    }

    // ── Xử lý input ─────────────────────────────────────────
    if (this.hitStun <= 0) {
      this.isBlocking = input.block && onGround && this.stateTimer <= 0;

      if (!this.isBlocking) {
        // Di chuyển ngang
        if (input.left) {
          pb.setVelocityX(-this.charData.speed);
        } else if (input.right) {
          pb.setVelocityX(this.charData.speed);
        } else {
          pb.setVelocityX(pb.velocity.x * 0.78);
        }

        // Nhảy
        if (input.jump && onGround) {
          pb.setVelocityY(CONFIG.JUMP_VELOCITY);
        }

        // Tấn công (chỉ khi không đang trong 1 action khác)
        if (this.stateTimer <= 0) {
          if (input.punch && this.punchCD <= 0) {
            this._startAttack('punch', CONFIG.PUNCH_DURATION);
            this.punchCD = CONFIG.PUNCH_DURATION + 50;
          } else if (input.kick && this.kickCD <= 0) {
            this._startAttack('kick', CONFIG.KICK_DURATION);
            this.kickCD = CONFIG.KICK_DURATION + 80;
          } else if (input.special && this.specialCD <= 0) {
            this._startAttack('special', CONFIG.SPECIAL_DURATION);
            this.specialCD = CONFIG.SPECIAL_CD;
          }
        }
      } else {
        // Đang đỡ — giảm tốc
        pb.setVelocityX(pb.velocity.x * 0.5);
      }
    } else {
      // Đang bị hit stun — phanh dần
      pb.setVelocityX(pb.velocity.x * 0.82);
    }

    // ── Cập nhật state di chuyển ────────────────────────────
    if (this.stateTimer <= 0 && this.hitStun <= 0) {
      if (!onGround) {
        this.state = 'jump';
      } else if (this.isBlocking) {
        this.state = 'block';
      } else if (Math.abs(pb.velocity.x) > 25) {
        this.state = 'walk';
      } else {
        this.state = 'idle';
      }
    }

    // Tiến trình animation tấn công (0→1)
    if (this.stateTimer > 0 &&
        (this.state === 'punch' || this.state === 'kick' || this.state === 'special')) {
      const dur = this.state === 'punch'   ? CONFIG.PUNCH_DURATION
                : this.state === 'kick'    ? CONFIG.KICK_DURATION
                :                            CONFIG.SPECIAL_DURATION;
      this.attackProg = 1 - (this.stateTimer / dur);
    }

    this._draw();
  }

  _startAttack(type, duration) {
    this.state        = type;
    this.stateTimer   = duration;
    this.attackProg   = 0;
    this.attackHasHit = false;
  }

  // ─── VẼ STICKMAN ───────────────────────────────────────────
  _draw() {
    const bx  = this.body.x;
    const by  = this.body.y;
    const dir = this.facingRight ? 1 : -1;
    const t   = this.animTime;
    const c   = this.charData.bodyColor;
    const g   = this.gfx;

    g.clear();

    // ── KO — nằm xuống ──────────────────────────────────────
    if (this.state === 'ko') {
      this._drawKO(bx, by, dir, c);
      if (this.faceImg) {
        this.faceImg.setPosition(bx + dir * 30, by + 32);
        this.faceImg.setAngle(90);
      }
      if (this.armorImg) this.armorImg.setVisible(false);
      return;
    }

    // Đặt lại góc mặt
    if (this.faceImg) this.faceImg.setAngle(0);

    // ── Vị trí cố định ──────────────────────────────────────
    const legMult  = this.charData.legMult || 1;
    const yShift   = Math.round(38 * (1 - legMult)); // đẩy thân xuống để chân ngắn vẫn chạm đất
    const headCY   = by - 38 + yShift;  // tâm đầu
    const neckTopY = by - 24 + yShift;  // đỉnh cổ
    const shldrY   = by - 20 + yShift;  // vai
    const hipY     = by + 12 + yShift;  // hông
    const feetY    = by + 50;           // bàn chân — luôn chạm đất

    // ── Tính vị trí tay/chân theo state ─────────────────────
    let fAx, fAy, bAx, bAy;  // front arm, back arm
    let fLx, fLy, bLx, bLy;  // front leg, back leg

    const A = CONFIG.ARM_LEN;
    const L = CONFIG.LEG_LEN;

    switch (this.state) {
      case 'idle': {
        const b = Math.sin(t * 0.002) * 2;
        fAx = bx + dir * 18;  fAy = shldrY + 22 + b;
        bAx = bx - dir * 14;  bAy = shldrY + 20 + b;
        fLx = bx + dir * 10;  fLy = feetY;
        bLx = bx - dir * 8;   bLy = feetY;
        break;
      }
      case 'walk': {
        const sw = Math.sin(t * 0.009) * 24;
        fAx = bx + dir * 14 + sw * 0.4;  fAy = shldrY + 22;
        bAx = bx - dir * 10 - sw * 0.4;  bAy = shldrY + 20;
        fLx = bx + dir * 8  + sw * 0.5;  fLy = feetY - Math.abs(sw) * 0.35;
        bLx = bx - dir * 6  - sw * 0.5;  bLy = feetY - Math.abs(sw) * 0.35;
        break;
      }
      case 'jump': {
        fAx = bx + dir * 22;  fAy = shldrY - 12;
        bAx = bx - dir * 18;  bAy = shldrY - 8;
        fLx = bx + dir * 16;  fLy = hipY + 20;
        bLx = bx - dir * 12;  bLy = hipY + 18;
        break;
      }
      case 'punch': {
        const p = Math.sin(this.attackProg * Math.PI);
        fAx = bx + dir * (18 + p * 38);  fAy = shldrY + 2 - p * 4;
        bAx = bx - dir * 18;             bAy = shldrY + 20;
        fLx = bx + dir * 10;  fLy = feetY;
        bLx = bx - dir * 8;   bLy = feetY;
        break;
      }
      case 'kick': {
        const p = Math.sin(this.attackProg * Math.PI);
        fAx = bx + dir * 14;  fAy = shldrY + 18;
        bAx = bx - dir * 18;  bAy = shldrY + 14;
        fLx = bx + dir * (12 + p * 48);  fLy = hipY + 20 - p * 22;
        bLx = bx - dir * 8;              bLy = feetY;
        break;
      }
      case 'special': {
        const p = Math.sin(this.attackProg * Math.PI);
        const spin = Math.sin(this.attackProg * Math.PI * 3);
        fAx = bx + dir * (20 + p * 42);  fAy = shldrY - 10 + spin * 12;
        bAx = bx - dir * (20 + p * 20);  bAy = shldrY + spin * 8;
        fLx = bx + dir * (10 + p * 20);  fLy = feetY - p * 15;
        bLx = bx - dir * 8;              bLy = feetY;
        break;
      }
      case 'block': {
        fAx = bx + dir * 16;  fAy = shldrY - 12;
        bAx = bx + dir * 10;  bAy = shldrY - 6;
        fLx = bx + dir * 12;  fLy = feetY;
        bLx = bx - dir * 10;  bLy = feetY;
        break;
      }
      case 'hit': {
        fAx = bx - dir * 22;  fAy = shldrY + 5;
        bAx = bx + dir * 16;  bAy = shldrY + 8;
        fLx = bx + dir * 10;  fLy = feetY;
        bLx = bx - dir * 8;   bLy = feetY;
        break;
      }
      default: {
        fAx = bx + dir * 18;  fAy = shldrY + 22;
        bAx = bx - dir * 14;  bAy = shldrY + 20;
        fLx = bx + dir * 10;  fLy = feetY;
        bLx = bx - dir * 8;   bLy = feetY;
      }
    }

    // ── Vẽ (back layer → front layer) ───────────────────────

    // Giáp PNG (nếu có) — cập nhật vị trí; vẽ programmatic nếu không có ảnh
    if (this.armorImg) {
      this.armorImg.setPosition(bx, (shldrY + hipY) / 2 - 4);
      this.armorImg.setFlipX(!this.facingRight);
      this.armorImg.setVisible(true);
    } else if (this.charData.hasArmor) {
      this._drawArmor(bx, shldrY, hipY, dir);
    }

    // Cánh tay sau (mờ hơn)
    g.lineStyle(3, c, 0.6);
    g.lineBetween(bx, shldrY, bAx, bAy);

    // Chân sau
    g.lineBetween(bx, hipY, bLx, bLy);

    // Thân chính
    if (this.charData.fatBody) {
      const torsoH = hipY - neckTopY + 10;
      g.fillStyle(c, 1);
      g.fillEllipse(bx, (neckTopY + hipY) / 2, 34, torsoH);
      g.lineStyle(2, c, 0.5);
      g.strokeEllipse(bx, (neckTopY + hipY) / 2, 34, torsoH);
    } else {
      g.lineStyle(5, c, 1);
      g.lineBetween(bx, neckTopY, bx, hipY);
    }

    // Cổ
    g.lineStyle(4, c, 1);
    g.lineBetween(bx, neckTopY, bx, headCY + 16);

    // Cánh tay trước
    g.lineStyle(4, c, 1);
    g.lineBetween(bx, shldrY, fAx, fAy);

    // Chân trước
    g.lineStyle(4, c, 1);
    g.lineBetween(bx, hipY, fLx, fLy);

    // Kiếm (vẽ sau chi để nằm trên cùng)
    if (this.charData.hasSword) {
      this._drawSword(bx, shldrY, fAx, fAy, dir);
    }

    // ── Mặt ─────────────────────────────────────────────────
    if (this.faceImg) {
      this.faceImg.setPosition(bx, headCY);
      this.faceImg.setFlipX(!this.facingRight);
    } else {
      this._drawProceduralFace(bx, headCY, dir);
    }
  }

  _drawProceduralFace(cx, cy, dir) {
    const g    = this.gfx;
    const skin = this.charData.skinColor || 0xffddaa;
    const hair = this.charData.hairColor || 0x332211;

    // Tóc
    g.fillStyle(hair, 1);
    g.fillEllipse(cx, cy - 14, 38, 14);

    // Da mặt
    g.fillStyle(skin, 1);
    g.fillCircle(cx, cy, CONFIG.HEAD_RADIUS);
    g.lineStyle(2, 0x88441100 | (hair >> 8), 0.6);
    g.strokeCircle(cx, cy, CONFIG.HEAD_RADIUS);

    // Mắt
    const ex = dir * 3;
    g.fillStyle(0x111111, 1);
    g.fillCircle(cx + ex - 5, cy - 4, 3.2);
    g.fillCircle(cx + ex + 5, cy - 4, 3.2);

    // Lòng trắng mắt
    g.fillStyle(0xffffff, 1);
    g.fillCircle(cx + ex - 5, cy - 5, 1.2);
    g.fillCircle(cx + ex + 5, cy - 5, 1.2);

    // Miệng
    g.lineStyle(2, 0x883322, 1);
    g.lineBetween(cx + ex - 5, cy + 8, cx + ex + 5, cy + 8);

    // Mũi
    g.fillStyle(0xcc8866, 0.7);
    g.fillTriangle(
      cx + ex, cy + 1,
      cx + ex - 3, cy + 6,
      cx + ex + 3, cy + 6
    );
  }

  _drawKO(bx, by, dir, c) {
    const g = this.gfx;
    g.lineStyle(4, c, 1);

    const gY = by + 40; // nằm trên mặt đất
    // Thân nằm ngang
    g.lineBetween(bx - dir * 50, gY, bx + dir * 35, gY);

    // Tay 1
    g.lineStyle(3, c, 0.9);
    g.lineBetween(bx - dir * 20, gY, bx - dir * 30, gY - 22);
    // Tay 2
    g.lineBetween(bx - dir * 10, gY, bx - dir * 5, gY + 20);

    // Chân 1
    g.lineStyle(4, c, 1);
    g.lineBetween(bx + dir * 20, gY, bx + dir * 36, gY - 18);
    // Chân 2
    g.lineBetween(bx + dir * 20, gY, bx + dir * 32, gY + 16);

    // Mặt (không dùng faceImg khi KO — vẽ thẳng)
    const headX = bx - dir * 50;
    if (!this.faceImg) {
      this._drawProceduralFace(headX, gY - 5, dir);
    }
  }

  // ─── COMBAT ────────────────────────────────────────────────
  getAttackHitbox() {
    if (this.attackHasHit) return null;
    if (this.state !== 'punch' && this.state !== 'kick' && this.state !== 'special') return null;
    // Hitbox chỉ active ở giữa animation
    if (this.attackProg < 0.15 || this.attackProg > 0.82) return null;

    const bx  = this.body.x;
    const by  = this.body.y;
    const dir = this.facingRight ? 1 : -1;

    let hx, hy, hw, hh;
    if (this.state === 'punch') {
      hx = bx + dir * 20; hy = by - 28; hw = dir * 55; hh = 32;
    } else if (this.state === 'kick') {
      hx = bx + dir * 12; hy = by + 2;  hw = dir * 62; hh = 30;
    } else {
      // special — vùng rộng hơn
      hx = bx + dir * 10; hy = by - 36; hw = dir * 68; hh = 72;
    }

    // Chuẩn hoá (xử lý dir âm)
    return new Phaser.Geom.Rectangle(
      Math.min(hx, hx + hw), hy,
      Math.abs(hw), hh
    );
  }

  getBodyRect() {
    return new Phaser.Geom.Rectangle(
      this.body.x - 18, this.body.y - 50, 36, 100
    );
  }

  takeDamage(amount, knockbackX) {
    if (this.isKO) return 0;

    const mult   = this.isBlocking ? CONFIG.BLOCK_MULT : 1;
    const dmg    = Math.round(amount * mult);
    this.hp      = Math.max(0, this.hp - dmg);

    if (!this.isBlocking) {
      this.hitStun    = CONFIG.HITSTUN;
      this.state      = 'hit';
      this.stateTimer = CONFIG.HITSTUN;
      this.body.body.setVelocityX(knockbackX);
      this.body.body.setVelocityY(-220);
    } else {
      this.body.body.setVelocityX(knockbackX * 0.25);
    }

    if (this.hp <= 0) {
      this.isKO = true;
      this.state = 'ko';
      this.body.body.setVelocityX(knockbackX * 0.6);
    }

    return dmg;
  }

  reset(x, y) {
    this.hp           = this.maxHp;
    this.state        = 'idle';
    this.isKO         = false;
    this.isBlocking   = false;
    this.hitStun      = 0;
    this.stateTimer   = 0;
    this.punchCD      = 0;
    this.kickCD       = 0;
    this.specialCD    = 0;
    this.attackHasHit = false;
    this.attackProg   = 0;
    this.animTime     = 0;

    this.body.setPosition(x, y);
    this.body.body.setVelocity(0, 0);

    if (this.faceImg) this.faceImg.setAngle(0);
    if (this.armorImg) this.armorImg.setVisible(true);
  }

  // ─── GIÁP ──────────────────────────────────────────────────
  _drawArmor(bx, shldrY, hipY, dir) {
    const g     = this.gfx;
    const plate = 0x4466cc;
    const trim  = 0x99bbee;

    // Thân giáp (chest plate)
    g.fillStyle(plate, 0.88);
    g.fillRect(bx - 11, shldrY + 1, 22, hipY - shldrY - 1);
    g.lineStyle(1.5, trim, 0.9);
    g.strokeRect(bx - 11, shldrY + 1, 22, hipY - shldrY - 1);
    // Đường giữa
    g.lineStyle(1, trim, 0.45);
    g.lineBetween(bx, shldrY + 4, bx, hipY - 3);

    // Bả vai trước
    g.fillStyle(plate, 1);
    g.fillEllipse(bx + dir * 13, shldrY - 3, 22, 13);
    g.lineStyle(1.5, trim, 0.85);
    g.strokeEllipse(bx + dir * 13, shldrY - 3, 22, 13);

    // Bả vai sau (mờ hơn)
    g.fillStyle(plate, 0.6);
    g.fillEllipse(bx - dir * 13, shldrY - 2, 17, 10);
  }

  // ─── KIẾM ──────────────────────────────────────────────────
  _drawSword(bx, shldrY, fAx, fAy, dir) {
    const g = this.gfx;

    // Vector hướng cánh tay → kéo dài ra làm blade
    const dx  = fAx - bx;
    const dy  = fAy - shldrY;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx  = dx / len;  // normalized
    const ny  = dy / len;

    // Perpendicular (cho crossguard)
    const px = -ny;
    const py =  nx;

    // ── Blade ──────────────────────────────────────────────
    const bladeLen = 42;
    const tipX = fAx + nx * bladeLen;
    const tipY = fAy + ny * bladeLen;

    g.lineStyle(3.5, 0xddeeff, 1);
    g.lineBetween(fAx, fAy, tipX, tipY);

    // Highlight cạnh sáng
    g.lineStyle(1.5, 0xffffff, 0.65);
    g.lineBetween(fAx + px * 1.2, fAy + py * 1.2,
                  tipX + px * 1.2, tipY + py * 1.2);

    // ── Crossguard ─────────────────────────────────────────
    const guardLen = 9;
    g.lineStyle(4, 0xaa8822, 1);
    g.lineBetween(fAx - px * guardLen, fAy - py * guardLen,
                  fAx + px * guardLen, fAy + py * guardLen);

    // ── Chuôi kiếm ────────────────────────────────────────
    const handleLen = 13;
    const hx = fAx - nx * handleLen;
    const hy = fAy - ny * handleLen;
    g.lineStyle(4, 0x663311, 1);
    g.lineBetween(fAx, fAy, hx, hy);

    // Pommel (đầu chuôi)
    g.fillStyle(0xaa8822, 1);
    g.fillCircle(hx, hy, 4);
  }

  destroy() {
    this.body.destroy();
    this.gfx.destroy();
    if (this.faceImg)  this.faceImg.destroy();
    if (this.armorImg) this.armorImg.destroy();
  }
}

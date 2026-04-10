// ============================================================
//  GAME SCENE — trận đấu chính
// ============================================================
class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  init(data) {
    this.p1CharData = data.p1Char || CHARACTERS[0];
    this.p2CharData = data.p2Char || CHARACTERS[1];
    this.p1Wins     = data.p1Wins || 0;
    this.p2Wins     = data.p2Wins || 0;
    this.roundNum   = (data.roundNum || 0) + 1;
  }

  create() {
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;
    const GY = CONFIG.GROUND_Y;

    // ── Nền ────────────────────────────────────────────────
    this._drawBackground(W, H, GY);

    // ── Mặt đất (có physics) ────────────────────────────────
    this.ground = this.add.rectangle(W / 2, GY + 17, W, 35, 0x8B5E3C);
    this.physics.add.existing(this.ground, true); // static

    // ── Fighters ────────────────────────────────────────────
    const startY = GY - 50;   // body center khi đứng
    this.fighter1 = new Fighter(this, 200, startY, this.p1CharData, 0);
    this.fighter2 = new Fighter(this, 600, startY, this.p2CharData, 1);

    // Collider với đất
    this.physics.add.collider(this.fighter1.body, this.ground);
    this.physics.add.collider(this.fighter2.body, this.ground);

    // Fighters không xuyên qua nhau
    this.physics.add.collider(this.fighter1.body, this.fighter2.body);

    // ── Systems ────────────────────────────────────────────
    this.inputHandler  = new InputHandler(this);
    this.combatSystem  = new CombatSystem(this);

    // ── UI ────────────────────────────────────────────────
    this._createUI(W);

    // ── Audio ─────────────────────────────────────────────
    this._setupAudio();

    // ── Touch controls ────────────────────────────────────
    this._createTouchControls();

    // ── Hit event ─────────────────────────────────────────
    this.events.on('hit', this._onHit, this);

    // ── Trạng thái round ──────────────────────────────────
    this.roundActive = false;
    this.roundOver   = false;
    this.timeLeft    = CONFIG.ROUND_TIME;

    this._startRound();
  }

  // ─── Background ──────────────────────────────────────────
  _drawBackground(W, H, GY) {
    if (this.textures.exists('background')) {
      const bg = this.add.image(0, 0, 'background').setOrigin(0, 0);
      bg.setDisplaySize(W, H);
    } else {
      // Fallback: vẽ bằng Graphics nếu thiếu file
      const sky = this.add.graphics();
      sky.fillGradientStyle(0x1a2a6c, 0x1a2a6c, 0x3a1c71, 0x3a1c71, 1);
      sky.fillRect(0, 0, W, GY);

      const floor = this.add.graphics();
      floor.fillStyle(0x5c3d1e, 1);
      floor.fillRect(0, GY, W, H - GY);
      floor.fillStyle(0x3d8c1e, 1);
      floor.fillRect(0, GY, W, 7);
    }
  }

  // ─── UI ──────────────────────────────────────────────────
  _createUI(W) {
    const uiDepth = 20;

    // Health bar P1 (trái → phải)
    this.add.rectangle(10, 15, 300, 26, 0x333333, 0.9)
      .setOrigin(0, 0.5).setDepth(uiDepth);
    this.p1HpBar = this.add.rectangle(10, 15, 300, 26, 0x22cc22, 1)
      .setOrigin(0, 0.5).setDepth(uiDepth);
    this.add.rectangle(10, 15, 300, 26, 0, 0)
      .setStrokeStyle(2, 0xffffff, 0.6)
      .setOrigin(0, 0.5).setDepth(uiDepth);

    // Health bar P2 (phải → trái)
    this.add.rectangle(W - 10, 15, 300, 26, 0x333333, 0.9)
      .setOrigin(1, 0.5).setDepth(uiDepth);
    this.p2HpBar = this.add.rectangle(W - 10, 15, 300, 26, 0x22cc22, 1)
      .setOrigin(1, 0.5).setDepth(uiDepth);
    this.add.rectangle(W - 10, 15, 300, 26, 0, 0)
      .setStrokeStyle(2, 0xffffff, 0.6)
      .setOrigin(1, 0.5).setDepth(uiDepth);

    // Tên nhân vật
    this.add.text(14, 28, this.p1CharData.name, {
      fontSize: '13px', fontFamily: 'Arial Black',
      color: '#ffffff', stroke: '#000', strokeThickness: 3,
    }).setDepth(uiDepth);
    this.add.text(W - 14, 28, this.p2CharData.name, {
      fontSize: '13px', fontFamily: 'Arial Black',
      color: '#ffffff', stroke: '#000', strokeThickness: 3,
    }).setOrigin(1, 0).setDepth(uiDepth);

    // Chấm thắng P1
    this.p1Dots = [];
    for (let i = 0; i < CONFIG.ROUNDS_TO_WIN; i++) {
      this.p1Dots.push(
        this.add.circle(100 + i * 22, 43, 7, 0x444444).setDepth(uiDepth)
      );
    }
    // Chấm thắng P2
    this.p2Dots = [];
    for (let i = 0; i < CONFIG.ROUNDS_TO_WIN; i++) {
      this.p2Dots.push(
        this.add.circle(W - 100 - i * 22, 43, 7, 0x444444).setDepth(uiDepth)
      );
    }

    // Timer trung tâm
    this.timerBg = this.add.rectangle(W / 2, 22, 64, 36, 0x000000, 0.6)
      .setDepth(uiDepth);
    this.timerText = this.add.text(W / 2, 22, `${CONFIG.ROUND_TIME}`, {
      fontSize: '30px', fontFamily: 'Arial Black',
      color: '#ffffff', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(uiDepth);

    // ROUND text
    this.roundText = this.add.text(W / 2, 75, '', {
      fontSize: '26px', fontFamily: 'Arial Black',
      color: '#ffee00', stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5).setAlpha(0).setDepth(uiDepth);

    // Text lớn trung tâm (FIGHT! / KO! / DRAW!)
    this.bigText = this.add.text(W / 2, CONFIG.HEIGHT / 2 - 20, '', {
      fontSize: '80px', fontFamily: 'Arial Black',
      color: '#ffffff', stroke: '#ff2200', strokeThickness: 10,
    }).setOrigin(0.5).setAlpha(0).setDepth(uiDepth + 1);

    // Special cooldown
    this.p1SpecialUI = this.add.text(14, 50, '', {
      fontSize: '11px', fontFamily: 'Arial', color: '#ffee44',
    }).setDepth(uiDepth);
    this.p2SpecialUI = this.add.text(W - 14, 50, '', {
      fontSize: '11px', fontFamily: 'Arial', color: '#ffee44',
    }).setOrigin(1, 0).setDepth(uiDepth);
  }

  // ─── Audio ───────────────────────────────────────────────
  _setupAudio() {
    this.sfxHit   = null;
    this.sfxBlock = null;
    this.sfxKO    = null;
    this.bgm      = null;

    const trySound = (key, opts) => {
      try {
        if (this.cache.audio.exists(key)) return this.sound.add(key, opts);
      } catch (e) {}
      return null;
    };

    this.bgm      = trySound('bgm',       { loop: true, volume: 0.38 });
    this.sfxHit   = trySound('sfx_hit',   { volume: 0.65 });
    this.sfxBlock = trySound('sfx_block', { volume: 0.5  });
    this.sfxKO    = trySound('sfx_ko',    { volume: 0.85 });

    if (this.bgm) this.bgm.play();
  }

  // ─── Hit effect ──────────────────────────────────────────
  _onHit(data) {
    const depth = 25;

    // Flash
    const flash = this.add.circle(data.x, data.y, 22,
      data.blocked ? 0x6688ff : 0xffee00, 0.85).setDepth(depth);
    this.tweens.add({
      targets: flash, alpha: 0, scaleX: 2.2, scaleY: 2.2,
      duration: 220, onComplete: () => flash.destroy(),
    });

    // Số damage
    const dmgTxt = this.add.text(data.x, data.y - 10, `-${data.damage}`, {
      fontSize: '22px', fontFamily: 'Arial Black',
      color: data.blocked ? '#aabbff' : '#ffee00',
      stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(depth);

    this.tweens.add({
      targets: dmgTxt, y: data.y - 65, alpha: 0,
      duration: 750, ease: 'Quad.easeOut',
      onComplete: () => dmgTxt.destroy(),
    });

    // Rung camera nhẹ nếu không đỡ
    if (!data.blocked) {
      this.cameras.main.shake(80, 0.006);
    }

    // Âm thanh
    if (data.blocked) {
      if (this.sfxBlock) this.sfxBlock.play();
    } else {
      if (this.sfxHit) this.sfxHit.play();
    }
  }

  // ─── Round management ────────────────────────────────────
  _startRound() {
    this.roundActive = false;
    this.roundOver   = false;
    this.timeLeft    = CONFIG.ROUND_TIME;

    // Reset fighters
    this.fighter1.reset(200, CONFIG.GROUND_Y - 50);
    this.fighter2.reset(600, CONFIG.GROUND_Y - 50);
    this.combatSystem.reset();

    // Cập nhật chấm thắng
    for (let i = 0; i < CONFIG.ROUNDS_TO_WIN; i++) {
      this.p1Dots[i].setFillStyle(i < this.p1Wins ? 0xff5555 : 0x444444);
      this.p2Dots[i].setFillStyle(i < this.p2Wins ? 0x5588ff : 0x444444);
    }

    // Hiện "ROUND X"
    this.roundText.setText(`ROUND  ${this.roundNum}`).setAlpha(1).setScale(1.3);
    this.tweens.add({
      targets: this.roundText, alpha: 0, scale: 1,
      duration: 500, delay: 900,
    });

    // Sau 1.6s → FIGHT!
    this.time.delayedCall(1600, () => {
      this._showBigText('FIGHT!', '#ff4400');
      this.roundActive = true;
    });
  }

  _showBigText(txt, color = '#ffffff', duration = 800) {
    this.bigText.setText(txt)
      .setStyle({ color })
      .setAlpha(1)
      .setScale(1.4);

    this.tweens.add({
      targets: this.bigText, alpha: 0, scale: 1,
      duration, delay: 150,
    });
  }

  // ─── UPDATE ──────────────────────────────────────────────
  update(time, delta) {
    if (!this.roundActive || this.roundOver) return;

    const in1 = this.inputHandler.getP1();
    const in2 = this.inputHandler.getP2();

    this.fighter1.update(delta, in1, this.fighter2);
    this.fighter2.update(delta, in2, this.fighter1);

    this.combatSystem.update(this.fighter1, this.fighter2);

    // ── Health bars ──────────────────────────────────────
    const p1pct = this.fighter1.hp / this.fighter1.maxHp;
    const p2pct = this.fighter2.hp / this.fighter2.maxHp;

    this.p1HpBar.setDisplaySize(300 * p1pct, 26)
      .setFillStyle(this._hpColor(p1pct));
    this.p2HpBar.setDisplaySize(300 * p2pct, 26)
      .setFillStyle(this._hpColor(p2pct));

    // ── Special cooldown text ────────────────────────────
    const f1scd = this.fighter1.specialCD;
    this.p1SpecialUI.setText(f1scd > 0
      ? `⚡ ${(f1scd / 1000).toFixed(1)}s`
      : '⚡ SPECIAL READY');

    const f2scd = this.fighter2.specialCD;
    this.p2SpecialUI.setText(f2scd > 0
      ? `${(f2scd / 1000).toFixed(1)}s ⚡`
      : 'SPECIAL READY ⚡');

    // ── Timer ────────────────────────────────────────────
    this.timeLeft -= delta / 1000;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this._endRound('time');
    }

    const displayTime = Math.ceil(this.timeLeft);
    this.timerText.setText(`${displayTime}`);
    this.timerText.setStyle({ color: displayTime <= 10 ? '#ff4400' : '#ffffff' });

    // ── Kiểm tra KO ──────────────────────────────────────
    if (this.fighter1.isKO)      this._endRound('p2wins');
    else if (this.fighter2.isKO) this._endRound('p1wins');
  }

  // ─── TOUCH CONTROLS ──────────────────────────────────────
  _touchBtn(x, y, w, h, label, color, onDown, onUp) {
    const d = 50;
    const bg = this.add.rectangle(x + w/2, y + h/2, w, h, color, 0.5)
      .setDepth(d).setInteractive();
    this.add.text(x + w/2, y + h/2, label, {
      fontSize: '13px', fontFamily: 'Arial Black',
      color: '#fff', stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(d + 1);

    bg.on('pointerdown',  onDown);
    bg.on('pointerup',    onUp);
    bg.on('pointerout',   onUp);   // nhả khi trượt ra ngoài
  }

  _createTouchControls() {
    const p1 = this.inputHandler.p1Touch;
    const p2 = this.inputHandler.p2Touch;
    const C1 = 0xdd2222;  // đỏ P1
    const C2 = 0x2255cc;  // xanh P2

    const hold = (state, key) => ({
      down: () => { state[key] = true;  },
      up:   () => { state[key] = false; },
    });
    const pulse = (state, key) => ({
      down: () => { state[key] = true;  },  // getP1/P2 tự clear sau 1 frame
      up:   () => {},
    });

    // ── Player 1 (góc trái) ────────────────────────────────
    // D-pad
    const b = this._touchBtn.bind(this);
    b(  5, 386, 44, 36, '←', C1, ...Object.values(hold(p1,'left')));
    b( 52, 372, 44, 36, '↑', C1, ...Object.values(pulse(p1,'jump')));
    b( 99, 386, 44, 36, '→', C1, ...Object.values(hold(p1,'right')));
    b( 52, 411, 44, 36, '↓', C1, ...Object.values(hold(p1,'block')));
    // Actions
    b(158, 375, 52, 30, 'P',  C1, ...Object.values(pulse(p1,'punch')));
    b(213, 375, 52, 30, 'K',  C1, ...Object.values(pulse(p1,'kick')));
    b(185, 409, 52, 30, 'SP', C1, ...Object.values(pulse(p1,'special')));

    // ── Player 2 (góc phải) ───────────────────────────────
    // D-pad
    b(751, 386, 44, 36, '→', C2, ...Object.values(hold(p2,'right')));
    b(704, 372, 44, 36, '↑', C2, ...Object.values(pulse(p2,'jump')));
    b(657, 386, 44, 36, '←', C2, ...Object.values(hold(p2,'left')));
    b(704, 411, 44, 36, '↓', C2, ...Object.values(hold(p2,'block')));
    // Actions
    b(535, 375, 52, 30, 'P',  C2, ...Object.values(pulse(p2,'punch')));
    b(590, 375, 52, 30, 'K',  C2, ...Object.values(pulse(p2,'kick')));
    b(562, 409, 52, 30, 'SP', C2, ...Object.values(pulse(p2,'special')));
  }

  _hpColor(pct) {
    if (pct > 0.5) return 0x22cc22;
    if (pct > 0.25) return 0xddbb00;
    return 0xdd2222;
  }

  _endRound(result) {
    if (this.roundOver) return;
    this.roundOver   = true;
    this.roundActive = false;

    let winner = 0;

    if (result === 'p1wins') {
      winner = 1;
      this.p1Wins++;
      this._showBigText('K.O.!', '#ff2200', 1400);
      if (this.sfxKO) this.sfxKO.play();
    } else if (result === 'p2wins') {
      winner = 2;
      this.p2Wins++;
      this._showBigText('K.O.!', '#ff2200', 1400);
      if (this.sfxKO) this.sfxKO.play();
    } else {
      // Hết giờ
      if (this.fighter1.hp > this.fighter2.hp) {
        winner = 1; this.p1Wins++;
        this._showBigText('TIME!', '#ffdd00', 1100);
      } else if (this.fighter2.hp > this.fighter1.hp) {
        winner = 2; this.p2Wins++;
        this._showBigText('TIME!', '#ffdd00', 1100);
      } else {
        this._showBigText('DRAW!', '#aaaaff', 1000);
      }
    }

    // Cập nhật chấm thắng
    for (let i = 0; i < CONFIG.ROUNDS_TO_WIN; i++) {
      this.p1Dots[i].setFillStyle(i < this.p1Wins ? 0xff5555 : 0x444444);
      this.p2Dots[i].setFillStyle(i < this.p2Wins ? 0x5588ff : 0x444444);
    }

    // Trận xong hay tiếp tục?
    const matchOver = this.p1Wins >= CONFIG.ROUNDS_TO_WIN
                   || this.p2Wins >= CONFIG.ROUNDS_TO_WIN;

    this.time.delayedCall(2200, () => {
      if (this.bgm) this.bgm.stop();

      if (matchOver) {
        const isP1Winner = this.p1Wins >= CONFIG.ROUNDS_TO_WIN;
        this.scene.start('ResultScene', {
          winner:      isP1Winner ? 1 : 2,
          winnerName:  isP1Winner ? this.p1CharData.name : this.p2CharData.name,
          winnerColor: isP1Winner ? this.p1CharData.bodyColor : this.p2CharData.bodyColor,
          p1Wins:      this.p1Wins,
          p2Wins:      this.p2Wins,
          p1Char:      this.p1CharData,
          p2Char:      this.p2CharData,
        });
      } else {
        // Tiếp round
        this.scene.restart({
          p1Char:   this.p1CharData,
          p2Char:   this.p2CharData,
          p1Wins:   this.p1Wins,
          p2Wins:   this.p2Wins,
          roundNum: this.roundNum,
        });
      }
    });
  }
}

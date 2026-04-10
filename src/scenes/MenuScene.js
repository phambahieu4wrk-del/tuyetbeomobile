// ============================================================
//  MENU SCENE — màn hình chính
// ============================================================
class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  create() {
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;

    // Nền gradient
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x1a1a3e, 0x1a1a3e, 0x0d0d1f, 0x0d0d1f, 1);
    sky.fillRect(0, 0, W, H);

    // Sàn trang trí
    this.add.rectangle(W / 2, H - 25, W, 50, 0x4a3020).setOrigin(0.5, 0.5);
    this.add.rectangle(W / 2, H - 48, W, 6,  0x6aaa30).setOrigin(0.5, 0.5);

    // Stickman trang trí (trái / phải)
    this._drawDecorStickman(140, H - 80, 0xff3333, true);
    this._drawDecorStickman(660, H - 80, 0x3366ff, false);

    // "VS"
    this.add.text(W / 2, H - 90, 'VS', {
      fontSize: '36px', fontFamily: 'Arial Black',
      color: '#ffff00', stroke: '#ff6600', strokeThickness: 5,
    }).setOrigin(0.5, 1);

    // Tiêu đề
    this.add.text(W / 2, 85, 'STICKMAN', {
      fontSize: '64px', fontFamily: 'Arial Black',
      color: '#ffffff', stroke: '#ff3300', strokeThickness: 8,
    }).setOrigin(0.5);

    this.add.text(W / 2, 145, 'FIGHTER', {
      fontSize: '48px', fontFamily: 'Arial Black',
      color: '#ffdd00', stroke: '#cc6600', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(W / 2, 192, '— 2 NGƯỜI CHƠI —', {
      fontSize: '17px', fontFamily: 'Arial',
      color: '#aaaacc',
    }).setOrigin(0.5);

    // Nút BẮT ĐẦU
    const btn = this.add.text(W / 2, 265, '  ▶  BẮT ĐẦU CHƠI  ', {
      fontSize: '30px', fontFamily: 'Arial Black',
      color: '#ffffff',
      backgroundColor: '#cc2200',
      padding: { x: 24, y: 12 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.tweens.add({
      targets: btn,
      scaleX: 1.05, scaleY: 1.05,
      yoyo: true, repeat: -1, duration: 700,
    });

    btn.on('pointerover', () => btn.setStyle({ backgroundColor: '#ff4400' }));
    btn.on('pointerout',  () => btn.setStyle({ backgroundColor: '#cc2200' }));
    btn.on('pointerdown', () => this.scene.start('CharSelectScene'));

    // Bảng điều khiển
    const ctrlLines = [
      'Player 1:  A/D di chuyển  |  W nhảy  |  S đỡ  |  G đấm  |  H đá  |  J special',
      'Player 2:  ← / → di chuyển  |  ↑ nhảy  |  ↓ đỡ  |  U đấm  |  I đá  |  O special',
      '                                ( hoặc Numpad  1 / 2 / 3 )',
    ].join('\n');

    this.add.text(W / 2, 355, ctrlLines, {
      fontSize: '12px', fontFamily: 'Arial',
      color: '#777799', align: 'center',
    }).setOrigin(0.5);

    // Phím ENTER
    this.add.text(W / 2, 430, 'Nhấn  ENTER  để bắt đầu', {
      fontSize: '15px', color: '#555577',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('CharSelectScene'));
  }

  _drawDecorStickman(x, y, color, facingRight) {
    const g   = this.add.graphics();
    const dir = facingRight ? 1 : -1;

    g.lineStyle(3, color, 0.7);

    // Tóc + đầu
    g.fillStyle(0x332211, 0.7);
    g.fillEllipse(x, y - 58, 30, 10);
    g.fillStyle(0xffddaa, 0.7);
    g.fillCircle(x, y - 50, 13);
    g.lineStyle(2, color, 0.5);
    g.strokeCircle(x, y - 50, 13);

    // Mắt
    g.fillStyle(0x111111, 0.7);
    g.fillCircle(x + dir * 4, y - 52, 2.5);
    g.fillCircle(x + dir * 9, y - 52, 2.5);

    // Thân
    g.lineStyle(3, color, 0.7);
    g.lineBetween(x, y - 37, x, y - 5);

    // Tay
    const swing = Math.sin(Date.now() * 0.001) * 12;
    g.lineBetween(x, y - 28, x + dir * 22,  y - 10);
    g.lineBetween(x, y - 28, x - dir * 18,  y - 12);

    // Chân
    g.lineBetween(x, y - 5, x + dir * 14, y + 30);
    g.lineBetween(x, y - 5, x - dir * 10, y + 30);
  }
}

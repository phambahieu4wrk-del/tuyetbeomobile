// ============================================================
//  RESULT SCENE — màn hình kết quả
// ============================================================
class ResultScene extends Phaser.Scene {
  constructor() { super({ key: 'ResultScene' }); }

  init(data) {
    this.data = data;
  }

  create() {
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;
    const d = this.data;

    // Nền
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x080820, 0x080820, 0x150530, 0x150530, 1);
    bg.fillRect(0, 0, W, H);

    // Pháo hoa đơn giản
    this._spawnConfetti();

    // Màu thắng
    const hexColor = '#' + d.winnerColor.toString(16).padStart(6, '0');

    // "PLAYER X THẮNG!"
    this.add.text(W / 2, 70, `PLAYER  ${d.winner}  THẮNG!`, {
      fontSize: '50px', fontFamily: 'Arial Black',
      color: hexColor, stroke: '#ffffff', strokeThickness: 5,
    }).setOrigin(0.5);

    // Tên nhân vật thắng
    this.add.text(W / 2, 130, d.winnerName, {
      fontSize: '26px', fontFamily: 'Arial Black', color: '#eeeeee',
    }).setOrigin(0.5);

    // Score
    const scoreStr = `${d.p1Wins}   –   ${d.p2Wins}`;
    this.add.text(W / 2, 215, scoreStr, {
      fontSize: '66px', fontFamily: 'Arial Black',
      color: '#ffffff', stroke: '#000000', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(W / 2 - 120, 265, d.p1Char.name, {
      fontSize: '17px', color: '#ff5555',
    }).setOrigin(0.5);
    this.add.text(W / 2 + 120, 265, d.p2Char.name, {
      fontSize: '17px', color: '#5588ff',
    }).setOrigin(0.5);

    // ── Nút ─────────────────────────────────────────────────
    const btnStyle = {
      fontSize: '26px', fontFamily: 'Arial Black', color: '#ffffff',
      backgroundColor: '#1a3a1a', padding: { x: 22, y: 10 },
    };

    const rematch = this.add.text(W / 2 - 120, 340, '↺  REMATCH', btnStyle)
      .setOrigin(0.5).setInteractive({ useHandCursor: true });

    rematch.on('pointerover', () => rematch.setStyle({ backgroundColor: '#2a7a2a' }));
    rematch.on('pointerout',  () => rematch.setStyle({ backgroundColor: '#1a3a1a' }));
    rematch.on('pointerdown', () => this.scene.start('GameScene', {
      p1Char: d.p1Char, p2Char: d.p2Char,
    }));

    const charSel = this.add.text(W / 2 + 120, 340, '⚙  CHỌN LẠI', {
      ...btnStyle, backgroundColor: '#1a1a3a',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    charSel.on('pointerover', () => charSel.setStyle({ backgroundColor: '#2a2a7a' }));
    charSel.on('pointerout',  () => charSel.setStyle({ backgroundColor: '#1a1a3a' }));
    charSel.on('pointerdown', () => this.scene.start('CharSelectScene'));

    const menu = this.add.text(W / 2, 410, '⌂  MENU CHÍNH', {
      fontSize: '20px', color: '#888899',
      backgroundColor: '#111122', padding: { x: 18, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    menu.on('pointerover', () => menu.setStyle({ color: '#ccccff' }));
    menu.on('pointerout',  () => menu.setStyle({ color: '#888899' }));
    menu.on('pointerdown', () => this.scene.start('MenuScene'));

    // Phím tắt
    this.add.text(W / 2, 450, 'R: Rematch  |  C: Chọn lại  |  M: Menu', {
      fontSize: '13px', color: '#444466',
    }).setOrigin(0.5);

    this.input.keyboard.on('keydown', (e) => {
      const K = Phaser.Input.Keyboard.KeyCodes;
      if (e.keyCode === K.R) {
        this.scene.start('GameScene', { p1Char: d.p1Char, p2Char: d.p2Char });
      } else if (e.keyCode === K.C) {
        this.scene.start('CharSelectScene');
      } else if (e.keyCode === K.M) {
        this.scene.start('MenuScene');
      }
    });
  }

  _spawnConfetti() {
    const colors = [0xff5555, 0x5588ff, 0xffee00, 0x44dd88, 0xff88ff];
    for (let i = 0; i < 45; i++) {
      const x   = Phaser.Math.Between(0, CONFIG.WIDTH);
      const col = Phaser.Utils.Array.GetRandom(colors);
      const dot = this.add.rectangle(x, -10, 8, 8, col).setDepth(5);

      this.tweens.add({
        targets: dot,
        y: CONFIG.HEIGHT + 20,
        x: x + Phaser.Math.Between(-60, 60),
        angle: Phaser.Math.Between(0, 720),
        duration: Phaser.Math.Between(1800, 3500),
        delay: Phaser.Math.Between(0, 1200),
        repeat: -1,
        ease: 'Quad.easeIn',
        onRepeat: (tween) => {
          dot.setX(Phaser.Math.Between(0, CONFIG.WIDTH));
          dot.setY(-10);
        },
      });
    }
  }
}

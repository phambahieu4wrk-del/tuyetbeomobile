// ============================================================
//  CHAR SELECT SCENE — chọn nhân vật
//  P1: A/D để chọn, G để xác nhận
//  P2: ← / → để chọn, U (hoặc Numpad 1) để xác nhận
// ============================================================
class CharSelectScene extends Phaser.Scene {
  constructor() { super({ key: 'CharSelectScene' }); }

  create() {
    const W = CONFIG.WIDTH;
    const H = CONFIG.HEIGHT;

    // Nền
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x111133, 0x111133, 0x050518, 0x050518, 1);
    bg.fillRect(0, 0, W, H);

    // Tiêu đề
    this.add.text(W / 2, 28, 'CHỌN NHÂN VẬT', {
      fontSize: '34px', fontFamily: 'Arial Black',
      color: '#ffffff', stroke: '#2244cc', strokeThickness: 5,
    }).setOrigin(0.5);

    // Nhãn player
    this.add.text(200, 68, 'PLAYER  1', {
      fontSize: '20px', fontFamily: 'Arial Black', color: '#ff5555',
    }).setOrigin(0.5);
    this.add.text(600, 68, 'PLAYER  2', {
      fontSize: '20px', fontFamily: 'Arial Black', color: '#5588ff',
    }).setOrigin(0.5);

    // Cards
    this._cardPositions = CHARACTERS.map((_, i) => ({
      x: 110 + i * 190,
      y: 230,
    }));
    CHARACTERS.forEach((ch, i) => this._createCard(ch, i));

    // Cursors
    this.p1Cursor = this.add.rectangle(0, 0, 130, 150, 0, 0)
      .setStrokeStyle(4, 0xff5555);
    this.p2Cursor = this.add.rectangle(0, 0, 130, 150, 0, 0)
      .setStrokeStyle(4, 0x5588ff);

    // State
    this.p1Choice  = 0;
    this.p2Choice  = 1;
    this.p1Ready   = false;
    this.p2Ready   = false;
    this._starting = false;

    // Hint bên dưới
    this.p1ReadyText = this.add.text(200, 360, 'A / D  để chọn', {
      fontSize: '13px', color: '#ff7777', align: 'center',
    }).setOrigin(0.5);
    this.p2ReadyText = this.add.text(600, 360, '← / →  để chọn', {
      fontSize: '13px', color: '#7799ff', align: 'center',
    }).setOrigin(0.5);

    // ENTER hint
    this.add.text(W / 2, 390, 'Nhấn  ENTER  hoặc  SPACE  để bắt đầu', {
      fontSize: '16px', fontFamily: 'Arial Black', color: '#ffff66',
    }).setOrigin(0.5);

    // Stats panel
    this.statsText = this.add.text(W / 2, 415, '', {
      fontSize: '12px', color: '#aaaacc', align: 'center',
    }).setOrigin(0.5);

    // Thanh tiến trình
    this.bothReadyText = this.add.text(W / 2, 435, '', {
      fontSize: '22px', fontFamily: 'Arial Black', color: '#ffff00',
    }).setOrigin(0.5);

    // Khởi tạo cursors SAU KHI statsText đã tạo
    this._updateCursors();

    // Keyboard
    this.input.keyboard.on('keydown', this._handleKey, this);

    // ENTER = bắt đầu ngay với nhân vật đang chọn
    this.input.keyboard.on('keydown-ENTER', () => this._startGame());
    this.input.keyboard.on('keydown-SPACE', () => this._startGame());
  }

  _startGame() {
    if (this._starting) return;
    this._starting = true;
    this.bothReadyText.setText('BẮT ĐẦU!').setStyle({ color: '#ffff00' });
    this.cameras.main.flash(300, 255, 255, 255);
    this.time.delayedCall(400, () => {
      this.scene.start('GameScene', {
        p1Char: CHARACTERS[this.p1Choice],
        p2Char: CHARACTERS[this.p2Choice],
      });
    });
  }

  _createCard(char, i) {
    const { x, y } = this._cardPositions[i];

    // Nền card
    this.add.rectangle(x, y, 130, 150, 0x1a1a3a)
      .setStrokeStyle(2, 0x334466);

    // Ảnh mặt
    this.add.image(x, y - 28, char.faceKey).setDisplaySize(72, 72);

    // Tên
    this.add.text(x, y + 30, char.name, {
      fontSize: '13px', fontFamily: 'Arial Black', color: '#ffffff',
    }).setOrigin(0.5);

    // Màu thân
    this.add.rectangle(x, y + 48, 36, 8, char.bodyColor);

    // Mô tả
    this.add.text(x, y + 62, char.desc, {
      fontSize: '11px', color: '#888899',
    }).setOrigin(0.5);
  }

  _updateCursors() {
    const c1 = this._cardPositions[this.p1Choice];
    const c2 = this._cardPositions[this.p2Choice];
    this.p1Cursor.setPosition(c1.x, c1.y);
    this.p2Cursor.setPosition(c2.x, c2.y);
    this._updateStats();
  }

  _updateStats() {
    const c1 = CHARACTERS[this.p1Choice];
    const c2 = CHARACTERS[this.p2Choice];
    this.statsText.setText(
      `P1: HP ${c1.hp}  SPD ${c1.speed}  ATK ${c1.punchDmg}/${c1.kickDmg}/${c1.specialDmg}` +
      `      |      ` +
      `P2: HP ${c2.hp}  SPD ${c2.speed}  ATK ${c2.punchDmg}/${c2.kickDmg}/${c2.specialDmg}`
    );
  }

  _handleKey(event) {
    const kc = event.keyCode;
    const K  = Phaser.Input.Keyboard.KeyCodes;

    if (!this.p1Ready) {
      if (kc === K.A) {
        this.p1Choice = (this.p1Choice - 1 + CHARACTERS.length) % CHARACTERS.length;
        this._updateCursors();
      } else if (kc === K.D) {
        this.p1Choice = (this.p1Choice + 1) % CHARACTERS.length;
        this._updateCursors();
      } else if (kc === K.G) {
        this.p1Ready = true;
        this.p1ReadyText.setText('✔ READY!').setStyle({ color: '#00ff88' });
        this._checkBothReady();
      }
    }

    if (!this.p2Ready) {
      if (kc === K.LEFT) {
        this.p2Choice = (this.p2Choice - 1 + CHARACTERS.length) % CHARACTERS.length;
        this._updateCursors();
      } else if (kc === K.RIGHT) {
        this.p2Choice = (this.p2Choice + 1) % CHARACTERS.length;
        this._updateCursors();
      } else if (kc === K.NUMPAD_ONE || kc === K.U) {
        this.p2Ready = true;
        this.p2ReadyText.setText('✔ READY!').setStyle({ color: '#00ff88' });
        this._checkBothReady();
      }
    }
  }

  _checkBothReady() {
    if (!this.p1Ready || !this.p2Ready) return;

    this.bothReadyText.setText('BẮTĐẦU!');
    this.cameras.main.flash(300, 255, 255, 255);

    this.time.delayedCall(600, () => {
      this.scene.start('GameScene', {
        p1Char: CHARACTERS[this.p1Choice],
        p2Char: CHARACTERS[this.p2Choice],
      });
    });
  }
}

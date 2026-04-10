// ============================================================
//  BOOT SCENE — load assets, tạo placeholder nếu thiếu file
// ============================================================
class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  preload() {
    // Tracking which face images loaded thành công
    this._faceLoaded = [false, false, false, false];

    this.load.on('filecomplete', (key) => {
      for (let i = 0; i < 4; i++) {
        if (key === `face${i}`) this._faceLoaded[i] = true;
      }
    });

    // Background sân đấu
    this.load.image('background', 'Background.png');

    // Giáp samurai của HIẾU
    this.load.image('hieu_armor', 'giapsamurice_HIEU.png');

    // Trang phục của TUYẾT
    this.load.image('tuyet_outfit', 'ruffled-trim-bikiniiii.png');

    // Thử load ảnh mặt bạn vẽ
    // ─── HƯỚNG DẪN ───────────────────────────────────────────
    // Đặt file PNG (64x64, nền trong suốt) vào:
    //   assets/images/faces/char1_face.png   ← Nhân vật 1
    //   assets/images/faces/char2_face.png   ← Nhân vật 2
    //   assets/images/faces/char3_face.png   ← Nhân vật 3
    //   assets/images/faces/char4_face.png   ← Nhân vật 4
    // Game sẽ tự dùng file đó nếu có, không có thì dùng mặt tạm.
    // ─────────────────────────────────────────────────────────
    for (let i = 0; i < 4; i++) {
      this.load.image(`face${i}`, `assets/images/faces/char${i + 1}_face.png`);
    }

    // Audio (không crash nếu thiếu file)
    this.load.audio('bgm',   'assets/audio/bgm.mp3');
    this.load.audio('sfx_hit',   'assets/audio/hit.mp3');
    this.load.audio('sfx_block', 'assets/audio/block.mp3');
    this.load.audio('sfx_ko',    'assets/audio/ko.mp3');
  }

  create() {
    // Với mỗi face chưa load được → tạo texture vẽ tay
    for (let i = 0; i < 4; i++) {
      if (!this._faceLoaded[i]) {
        this._makePlaceholderFace(i);
      }
    }

    // Tạo ground texture đơn giản
    const gg = this.add.graphics();
    gg.fillStyle(0x8B5E3C, 1);
    gg.fillRect(0, 0, CONFIG.WIDTH, 35);
    gg.fillStyle(0x5C8A2A, 1);
    gg.fillRect(0, 0, CONFIG.WIDTH, 6);
    gg.generateTexture('ground_tex', CONFIG.WIDTH, 35);
    gg.destroy();

    this.scene.start('MenuScene');
  }

  _makePlaceholderFace(index) {
    const skinColors = [0xffddaa, 0xffe0b0, 0xffd080, 0xffcc88];
    const hairColors = [0x221100, 0x111133, 0x003300, 0x443300];

    const g = this.add.graphics();
    const s = skinColors[index];
    const h = hairColors[index];

    // Tóc
    g.fillStyle(h, 1);
    g.fillEllipse(32, 14, 46, 18);

    // Da
    g.fillStyle(s, 1);
    g.fillCircle(32, 32, 24);
    g.lineStyle(2, 0x00000033, 0.4);
    g.strokeCircle(32, 32, 24);

    // Mắt
    g.fillStyle(0x111111, 1);
    g.fillCircle(24, 26, 4);
    g.fillCircle(40, 26, 4);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(24, 25, 1.5);
    g.fillCircle(40, 25, 1.5);

    // Mũi
    g.fillStyle(0xcc8866, 0.8);
    g.fillTriangle(32, 29, 29, 35, 35, 35);

    // Miệng
    g.lineStyle(2, 0x883322, 1);
    g.lineBetween(26, 41, 38, 41);

    g.generateTexture(`face${index}`, 64, 64);
    g.destroy();
  }
}

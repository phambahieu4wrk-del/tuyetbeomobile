// ============================================================
//  MAIN — khởi tạo Phaser game
// ============================================================
const game = new Phaser.Game({
  autoFocus: true,
  type: Phaser.AUTO,
  input: {
    activePointers: 10,   // hỗ trợ 10 ngón tay cùng lúc
  },

  width:  CONFIG.WIDTH,
  height: CONFIG.HEIGHT,

  backgroundColor: '#111133',

  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },   // gravity xử lý per-body trong Fighter
      debug:   false,       // đổi thành true để xem hitbox
    },
  },

  scale: {
    mode:       Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },

  scene: [
    BootScene,
    MenuScene,
    CharSelectScene,
    GameScene,
    ResultScene,
  ],
});

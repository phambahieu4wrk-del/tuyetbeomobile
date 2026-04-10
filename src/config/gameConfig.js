// ============================================================
//  GAME CONFIG — chỉnh các con số này để tune gameplay
// ============================================================
const CONFIG = {
  WIDTH:  800,
  HEIGHT: 450,

  // Mặt đất (tính từ đỉnh màn hình)
  GROUND_Y: 370,

  // Vật lý
  GRAVITY:       1000,
  PLAYER_SPEED:  185,
  JUMP_VELOCITY: -540,

  // Kích thước stickman (dùng để tính hitbox và vẽ)
  HEAD_RADIUS: 18,
  ARM_LEN:     32,
  LEG_LEN:     42,
  TORSO_LEN:   45,

  // Chiến đấu
  PUNCH_DURATION:   380,   // ms
  KICK_DURATION:    600,
  SPECIAL_DURATION: 650,
  BLOCK_MULT:       0.25,  // nhận 25% sát thương khi đỡ
  HITSTUN:          320,   // ms

  // Special cooldown (ms)
  SPECIAL_CD: 8000,

  // Round
  ROUND_TIME:    60,   // giây
  ROUNDS_TO_WIN: 2,
};

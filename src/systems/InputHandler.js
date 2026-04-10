// ============================================================
//  INPUT HANDLER — keyboard + touch cho 2 player
// ============================================================
class InputHandler {
  constructor(scene) {
    this.keys = scene.input.keyboard.addKeys({
      p1Left:    Phaser.Input.Keyboard.KeyCodes.A,
      p1Right:   Phaser.Input.Keyboard.KeyCodes.D,
      p1Jump:    Phaser.Input.Keyboard.KeyCodes.W,
      p1Block:   Phaser.Input.Keyboard.KeyCodes.S,
      p1Punch:   Phaser.Input.Keyboard.KeyCodes.G,
      p1Kick:    Phaser.Input.Keyboard.KeyCodes.H,
      p1Special: Phaser.Input.Keyboard.KeyCodes.J,

      p2Left:       Phaser.Input.Keyboard.KeyCodes.LEFT,
      p2Right:      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      p2Jump:       Phaser.Input.Keyboard.KeyCodes.UP,
      p2Block:      Phaser.Input.Keyboard.KeyCodes.DOWN,
      p2Punch:      Phaser.Input.Keyboard.KeyCodes.NUMPAD_ONE,
      p2Kick:       Phaser.Input.Keyboard.KeyCodes.NUMPAD_TWO,
      p2Special:    Phaser.Input.Keyboard.KeyCodes.NUMPAD_THREE,
      p2PunchAlt:   Phaser.Input.Keyboard.KeyCodes.U,
      p2KickAlt:    Phaser.Input.Keyboard.KeyCodes.I,
      p2SpecialAlt: Phaser.Input.Keyboard.KeyCodes.O,
    });

    // Touch state — hold: true while finger down; pulse: true for 1 frame then auto-clear
    this.p1Touch = { left:false, right:false, block:false,
                     jump:false, punch:false, kick:false, special:false };
    this.p2Touch = { left:false, right:false, block:false,
                     jump:false, punch:false, kick:false, special:false };
  }

  _just(key) { return Phaser.Input.Keyboard.JustDown(key); }

  getP1() {
    const k = this.keys;
    const t = this.p1Touch;
    const result = {
      left:    k.p1Left.isDown    || t.left,
      right:   k.p1Right.isDown   || t.right,
      block:   k.p1Block.isDown   || t.block,
      jump:    this._just(k.p1Jump)    || t.jump,
      punch:   this._just(k.p1Punch)   || t.punch,
      kick:    this._just(k.p1Kick)    || t.kick,
      special: this._just(k.p1Special) || t.special,
    };
    // Xóa pulse sau khi đọc
    t.jump = t.punch = t.kick = t.special = false;
    return result;
  }

  getP2() {
    const k = this.keys;
    const t = this.p2Touch;
    const result = {
      left:    k.p2Left.isDown  || t.left,
      right:   k.p2Right.isDown || t.right,
      block:   k.p2Block.isDown || t.block,
      jump:    this._just(k.p2Jump)                                    || t.jump,
      punch:   (this._just(k.p2Punch)   || this._just(k.p2PunchAlt))  || t.punch,
      kick:    (this._just(k.p2Kick)    || this._just(k.p2KickAlt))   || t.kick,
      special: (this._just(k.p2Special) || this._just(k.p2SpecialAlt))|| t.special,
    };
    t.jump = t.punch = t.kick = t.special = false;
    return result;
  }
}

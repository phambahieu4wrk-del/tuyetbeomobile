// ============================================================
//  COMBAT SYSTEM — kiểm tra va chạm tấn công
// ============================================================
class CombatSystem {
  constructor(scene) {
    this.scene = scene;
  }

  update(f1, f2) {
    this._check(f1, f2,  1);
    this._check(f2, f1, -1);
  }

  _check(attacker, defender, knockDir) {
    const hitbox = attacker.getAttackHitbox();
    if (!hitbox) return;

    const body = defender.getBodyRect();
    if (!Phaser.Geom.Intersects.RectangleToRectangle(hitbox, body)) return;

    // Đánh trúng!
    attacker.attackHasHit = true;

    const cd  = attacker.charData;
    let dmg   = 0;
    let knock = 0;

    if (attacker.state === 'punch') {
      dmg = cd.punchDmg;  knock = 200 * knockDir;
    } else if (attacker.state === 'kick') {
      dmg = cd.kickDmg;   knock = 320 * knockDir;
    } else {
      dmg = cd.specialDmg; knock = 400 * knockDir;
    }

    const actualDmg = defender.takeDamage(dmg, knock);

    this.scene.events.emit('hit', {
      x:       defender.body.x,
      y:       defender.body.y - 20,
      damage:  actualDmg,
      blocked: defender.isBlocking,
    });
  }

  reset() {
    // không cần clear gì — state reset qua attackHasHit trong Fighter
  }
}

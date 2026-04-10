// ============================================================
//  CHARACTERS — thêm/sửa nhân vật tại đây
//
//  faceKey: key của texture ảnh mặt PNG bạn vẽ.
//           Đặt file vào assets/images/faces/charX_face.png
//           Nếu để null → game tự vẽ mặt placeholder
// ============================================================
const CHARACTERS = [
  {
    id:         0,
    name:       'TUYẾT',
    faceKey:    'face0',        // assets/images/faces/char1_face.png
    bodyColor:  0xff3333,
    hp:         100,
    speed:      185,
    punchDmg:   10,
    kickDmg:    22,
    specialDmg: 35,
    specialName:'Cú đấm thép',
    desc:       'Cân bằng',
    hairColor:  0x221100,
    skinColor:  0xffddaa,
    armorKey:   'tuyet_outfit',
    armorW:     36,
    armorH:     48,
    legMult:    0.6,
    fatBody:    true,
  },
  {
    id:         1,
    name:       'HIẾU',
    faceKey:    'face1',        // assets/images/faces/char2_face.png
    bodyColor:  0x3366ff,
    hp:         200,
    speed:      148,
    punchDmg:   22,
    kickDmg:    40,
    specialDmg: 65,
    specialName:'Bức tường thép',
    desc:       'Tank — chậm, máu rất nhiều, cầm kiếm',
    hairColor:  0x111133,
    skinColor:  0xffe0b0,
    hasSword:   true,
    hasArmor:   true,
    armorKey:   'hieu_armor',
    armorW:     64,
    armorH:     76,
  },
  {
    id:         2,
    name:       'RYU',
    faceKey:    'face2',        // assets/images/faces/char3_face.png
    bodyColor:  0x33cc44,
    hp:         75,
    speed:      240,
    punchDmg:   8,
    kickDmg:    16,
    specialDmg: 28,
    specialName:'Lướt tốc độ',
    desc:       'Nhanh — ít máu',
    hairColor:  0x003300,
    skinColor:  0xffd080,
  },
  {
    id:         3,
    name:       'AKUMA',
    faceKey:    'face3',        // assets/images/faces/char4_face.png
    bodyColor:  0xddaa00,
    hp:         85,
    speed:      172,
    punchDmg:   15,
    kickDmg:    33,
    specialDmg: 52,
    specialName:'Đòn tử thần',
    desc:       'Sát thương rất cao',
    hairColor:  0x443300,
    skinColor:  0xffcc88,
  },
];

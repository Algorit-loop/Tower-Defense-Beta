// Icon tháp (canvas nhỏ sắc nét) dùng trong cửa hàng, bảng chi tiết và cẩm nang.

import { TOWERS } from '../data/towers.js';
import { drawTower } from '../../asset/index.js';

export const ICONS = {};

export function makeIcons() {
  for (const type of Object.keys(TOWERS)) {
    const c = document.createElement('canvas');
    c.width = c.height = 116;
    const x = c.getContext('2d');
    x.scale(2, 2);
    drawTower(x, type, 29, 27, 1, -0.55, 0, 0.8);
    ICONS[type] = c;
  }
}

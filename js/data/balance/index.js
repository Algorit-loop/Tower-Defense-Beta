// Hệ thống áp dụng bản vá cân bằng theo mùa (Base Data + Season Patch).
// Mỗi file mùa chỉ ghi các trường thay đổi; dữ liệu gốc luôn giữ nguyên để dễ rollback.

import { ACTIVE_SEASON } from '../../config.js';
import { BALANCE_S1 } from './s1.js';
import { BALANCE_S2 } from './s2.js';

export const SEASONS = {
  s1: BALANCE_S1,
  s2: BALANCE_S2,
};

export const ACTIVE_BALANCE = SEASONS[ACTIVE_SEASON] || BALANCE_S1;

const isPlainObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

function deepClone(v) {
  if (Array.isArray(v)) return v.map(deepClone);
  if (isPlainObj(v)) {
    const out = {};
    for (const k of Object.keys(v)) out[k] = deepClone(v[k]);
    return out;
  }
  return v;
}

export function applyPatch(base, patch) {
  if (patch === undefined) return deepClone(base);
  if (Array.isArray(base) && Array.isArray(patch)) {
    const len = Math.max(base.length, patch.length);
    const out = [];
    for (let i = 0; i < len; i++) {
      out[i] = patch[i] === undefined ? deepClone(base[i]) : applyPatch(base[i], patch[i]);
    }
    return out;
  }
  if (isPlainObj(base) && isPlainObj(patch)) {
    const out = deepClone(base);
    for (const k of Object.keys(patch)) {
      out[k] = applyPatch(base[k], patch[k]);
    }
    return out;
  }
  return deepClone(patch);
}

// Áp dụng phần patch tương ứng (vd: 'towers', 'enemies') của mùa đang chọn lên dữ liệu gốc.
export function applyBalance(section, baseData) {
  return applyPatch(baseData, ACTIVE_BALANCE[section]);
}

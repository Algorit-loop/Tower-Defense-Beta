// Công cụ tính toán & kiểm tra cân bằng (Balance Analyzer & Audit Engine).
// Thuần ES Module — chạy được cả trên trình duyệt (/balance) lẫn Node.js CLI.

import { BASE_TOWERS } from '../js/data/towers.js';
import { BASE_ENEMIES } from '../js/data/enemies.js';
import { STAGES } from '../js/data/stages.js';
import { composition as waveComposition, spawnInterval as waveSpawnInterval, waveBonus as waveBonusGold } from '../js/data/waves.js';
import { SEASONS, applyPatch } from '../js/data/balance/index.js';
import { TILE, SELL_RATIO, BURN_HEAL_REDUCTION, ACTIVE_SEASON } from '../js/config.js';

export {
  STAGES, SEASONS, ACTIVE_SEASON, TILE, SELL_RATIO, BURN_HEAL_REDUCTION,
  waveComposition, waveSpawnInterval, waveBonusGold,
};

// Lấy dữ liệu tháp & quái sau khi áp dụng bản vá của một mùa bất kỳ (không cần sửa config.js).
export function getSeasonData(seasonId = ACTIVE_SEASON) {
  const patch = SEASONS[seasonId] || SEASONS.s1;
  return {
    season: patch,
    towers: applyPatch(BASE_TOWERS, patch.towers),
    enemies: applyPatch(BASE_ENEMIES, patch.enemies),
  };
}

// Tính độ dài đường đi (px) của một màn chơi.
export function calcPathLength(stage) {
  let len = 0;
  const wp = stage.waypoints;
  for (let i = 1; i < wp.length; i++) {
    const dx = (wp[i][0] - wp[i - 1][0]) * TILE;
    const dy = (wp[i][1] - wp[i - 1][1]) * TILE;
    len += Math.hypot(dx, dy);
  }
  return len;
}

// Phân tích chi tiết mọi cấp độ của toàn bộ tháp.
export function analyzeTowers(towers) {
  const rows = [];
  const byId = {};

  for (const [id, t] of Object.entries(towers)) {
    let spent = t.cost;
    const levels = [];
    for (let i = 0; i < t.levels.length; i++) {
      const lv = t.levels[i];
      const upCost = i === 0 ? t.cost : (t.upgrades[i - 1]?.cost ?? 0);
      if (i > 0) spent += upCost;

      const bolts = lv.bolts || 1;
      const singleDirectDps = lv.dmg / lv.rate;
      const directDps = singleDirectDps * bolts;
      const singleBurnDps = lv.burnDps || 0;
      const burnDps = singleBurnDps * bolts;
      const singleTotalDps = singleDirectDps + singleBurnDps;
      const totalDps = directDps + burnDps;

      const dpsPerGold = totalDps / spent;
      const singleDpsPerGold = singleTotalDps / spent;
      const costPerDps = totalDps > 0 ? spent / totalDps : Infinity;
      const sellVal = Math.round(spent * SELL_RATIO);
      const area = Math.PI * lv.range * lv.range;

      const prev = levels[i - 1];
      const dpsPerGoldDelta = prev ? dpsPerGold - prev.dpsPerGold : 0;
      const inverted = prev ? dpsPerGold > prev.dpsPerGold + 1e-6 : false;

      const entry = {
        id,
        name: t.name,
        level: i + 1,
        spent,
        upCost,
        sellVal,
        dmg: lv.dmg,
        rate: lv.rate,
        range: lv.range,
        area,
        bolts,
        splash: lv.splash || 0,
        slow: lv.slow || 0,
        slowT: lv.slowT || 0,
        burnDps: lv.burnDps || 0,
        burnT: lv.burnT || 0,
        singleDirectDps,
        directDps,
        singleBurnDps,
        burnDpsTotal: burnDps,
        singleTotalDps,
        totalDps,
        dpsPerGold,
        singleDpsPerGold,
        costPerDps,
        dpsPerGoldDelta,
        inverted,
      };
      levels.push(entry);
      rows.push(entry);
    }
    byId[id] = { id, name: t.name, def: t, levels };
  }

  return { rows, byId };
}

// Phân tích quái theo màn chơi.
export function analyzeEnemies(enemies, stage) {
  const pathLen = calcPathLength(stage);
  const { hpScale, speedScale } = stage.waveMod;
  return Object.entries(enemies).map(([id, e]) => {
    const hp = e.hp * hpScale;
    const speed = e.speed * speedScale;
    const travelTime = pathLen / speed;
    const hpPerGold = hp / e.reward;
    const healPerSec = e.heal ? (e.heal.amount * hpScale) / e.heal.interval : 0;
    return {
      id,
      name: e.name,
      baseHp: e.hp,
      hp,
      baseSpeed: e.speed,
      speed,
      reward: e.reward,
      cost: e.cost,
      r: e.r,
      travelTime,
      hpPerGold,
      healPerSec,
      color: e.mid,
    };
  });
}

// Phân tích toàn bộ các đợt (waves) và kinh tế của 1 màn chơi.
export function analyzeStage(stage, enemies, towers) {
  const pathLen = calcPathLength(stage);
  const enemyList = analyzeEnemies(enemies, stage);
  const enemyMap = Object.fromEntries(enemyList.map(e => [e.id, e]));
  const towerAnalysis = analyzeTowers(towers);

  // Hệ số DPS/Gold trung bình đại diện cho đội hình thực tế của người chơi (đã trừ hao 20% thời gian ngắm/di chuyển/overkill).
  // Đầu game dùng tháp cấp 1–2 (DPS/G cao hơn), cuối game nâng cấp 3–4 (DPS/G thấp hơn nhưng cô đặc hỏa lực).
  const dmgTowers = ['arrow', 'cannon', 'sniper', 'flamethrower']
    .map(id => towerAnalysis.byId[id])
    .filter(Boolean);

  const avgDpsPerGoldAtLevel = lvIdx => {
    if (!dmgTowers.length) return 0.2;
    const sum = dmgTowers.reduce((acc, t) => acc + t.levels[lvIdx].dpsPerGold, 0);
    return sum / dmgTowers.length;
  };

  const dpgEarly = avgDpsPerGoldAtLevel(0); // Lv1
  const dpgMid = avgDpsPerGoldAtLevel(1);   // Lv2
  const dpgLate = avgDpsPerGoldAtLevel(3);  // Lv4
  const practicalFactor = 0.80; // Trừ hao 20% cho góc bắn, di chuyển đạn, overkill

  const waves = [];
  let cumGold = stage.startGold;

  for (let w = 1; w <= stage.maxWave; w++) {
    const comp = waveComposition(w, stage);
    let count = 0;
    let totalHp = 0;
    let killGold = 0;
    let weightedTravel = 0;
    let totalHealPerSec = 0;

    for (const [k, c] of Object.entries(comp)) {
      if (!c) continue;
      const e = enemyMap[k];
      count += c;
      const hpPart = c * e.hp;
      totalHp += hpPart;
      killGold += c * e.reward;
      weightedTravel += hpPart * e.travelTime;
      if (e.healPerSec) totalHealPerSec += c * e.healPerSec;
    }

    const avgTravelTime = totalHp > 0 ? weightedTravel / totalHp : enemyMap.normal.travelTime;
    const spawnInt = waveSpawnInterval(w, stage);
    const spawnDur = count * spawnInt;
    const hps = totalHp / spawnDur;
    // DPS duy trì tối thiểu để dọn sạch đợt trong tổng thời gian đợt hiện diện trên bản đồ
    const activeWindow = spawnDur + avgTravelTime * 0.65;
    const requiredDps = totalHp / activeWindow;

    const bonus = waveBonusGold(w, stage);
    const waveGold = killGold + bonus;
    const goldStart = cumGold;
    cumGold += waveGold;

    // Ước lượng DPS đội hình người chơi dựa trên tổng vàng tích lũy (giả sử đầu tư 90% vàng hiện có)
    const progress = (w - 1) / Math.max(1, stage.maxWave - 1);
    const effectiveDpg = progress < 0.35
      ? dpgEarly * (1 - progress) + dpgMid * progress
      : dpgMid * (1 - (progress - 0.35) / 0.65) + dpgLate * ((progress - 0.35) / 0.65);

    const estPlayerDps = goldStart * 0.90 * effectiveDpg * practicalFactor;
    const powerRatio = requiredDps > 0 ? estPlayerDps / requiredDps : 0;

    // Ước lượng Boss đi được bao nhiêu % quãng đường trước khi chết (giả sử ~55% tổng DPS tập trung bắn Boss cùng lúc)
    let bossPathPct = null;
    if (comp.boss > 0 && enemyMap.boss) {
      const bossTotalHp = enemyMap.boss.hp * comp.boss;
      const focusDps = Math.max(1, estPlayerDps * 0.55);
      const ttk = bossTotalHp / focusDps;
      bossPathPct = Math.min(150, (ttk / enemyMap.boss.travelTime) * 100);
    }

    const prevWave = waves[waves.length - 1];
    const hpsJump = prevWave ? hps / prevWave.hps : 1;

    waves.push({
      wave: w,
      comp,
      count,
      totalHp,
      spawnInt,
      spawnDur,
      avgTravelTime,
      hps,
      hpsJump,
      requiredDps,
      killGold,
      bonus,
      waveGold,
      goldStart,
      goldEnd: cumGold,
      estPlayerDps,
      powerRatio,
      bossPathPct,
      totalHealPerSec,
      isBossWave: comp.boss > 0,
    });
  }

  return {
    stage,
    pathLen,
    enemies: enemyList,
    waves,
    summary: {
      totalGold: cumGold,
      maxHps: Math.max(...waves.map(w => w.hps)),
      maxPowerRatio: Math.max(...waves.map(w => w.powerRatio)),
      minPowerRatio: Math.min(...waves.map(w => w.powerRatio)),
    },
  };
}

// Tính đối đầu 1 loại tháp (tại 1 cấp) vs 1 loại quái trong 1 màn chơi.
export function calcMatchup(towerRow, enemy, targetsHit = 1) {
  const effectiveTargets = Math.min(targetsHit, towerRow.bolts > 1 ? towerRow.bolts : (towerRow.splash > 0 ? targetsHit : 1));
  const perTargetDps = towerRow.singleDirectDps + towerRow.singleBurnDps;
  const effectiveSpeed = towerRow.slow > 0 ? enemy.speed * towerRow.slow : enemy.speed;
  const travelTime = (enemy.travelTime * enemy.speed) / effectiveSpeed;
  const ttk = perTargetDps > 0 ? enemy.hp / perTargetDps : Infinity;
  const shots = Math.ceil(enemy.hp / Math.max(1, towerRow.dmg));
  const overkill = Math.max(0, shots * towerRow.dmg - enemy.hp);
  const pathPct = (ttk / travelTime) * 100;
  return {
    perTargetDps,
    multiTargetDps: perTargetDps * effectiveTargets,
    effectiveTargets,
    effectiveSpeed,
    travelTime,
    ttk,
    shots,
    overkill,
    pathPct,
  };
}

// Kiểm tra cân bằng tự động (Audit Engine) — chạy khi bấm nút "Kiểm tra cân bằng nhanh".
export function runBalanceAudit(seasonId, stage, towers, enemies) {
  const tAnalysis = analyzeTowers(towers);
  const sAnalysis = analyzeStage(stage, enemies, towers);
  const findings = [];
  let score = 100;

  const push = (status, category, title, detail, metric) => {
    findings.push({ status, category, title, detail, metric });
    if (status === 'fail') score -= 18;
    else if (status === 'warn') score -= 8;
  };

  // 1. Kiểm tra đường cong DPS/Gold theo cấp (Golden Rule: nâng cấp thì DPS/Gold phải giảm dần)
  const invertedTowers = [];
  for (const t of Object.values(tAnalysis.byId)) {
    const badLvs = t.levels.filter(l => l.inverted);
    if (badLvs.length) {
      invertedTowers.push(`${t.name} (${badLvs.map(l => 'Lv' + l.level).join(', ')})`);
    }
  }
  if (invertedTowers.length) {
    push(
      'fail',
      'Tháp',
      'Đường cong DPS/Gold bị đảo ngược',
      `Tháp ${invertedTowers.join('; ')} có DPS/Gold TĂNG khi nâng cấp — dễ gây meta chỉ dồn tiền spam 1 loại tháp.`,
      `${invertedTowers.length} tháp lỗi`
    );
  } else {
    push(
      'pass',
      'Tháp',
      'Đường cong DPS/Gold hợp lý ở mọi tháp',
      'Tất cả tháp đều có DPS/Gold giảm dần từ Lv1 → Lv4 (trả phí cao hơn để đổi lấy hiệu quả ô đất).',
      '5/5 đạt'
    );
  }

  // 2. Kiểm tra tháp quá vượt trội ở Lv4 (Outlier / Meta Dominance)
  const lv4Dmg = ['arrow', 'cannon', 'sniper', 'flamethrower']
    .map(id => tAnalysis.byId[id]?.levels[3])
    .filter(Boolean);
  const avgLv4Dpg = lv4Dmg.reduce((s, r) => s + r.dpsPerGold, 0) / Math.max(1, lv4Dmg.length);
  const outliers = lv4Dmg.filter(r => r.dpsPerGold > avgLv4Dpg * 1.45 && r.totalDps > 100);
  if (outliers.length) {
    push(
      'fail',
      'Tháp',
      'Phát hiện tháp Lv4 quá vượt trội (Overpowered)',
      `${outliers.map(r => `${r.name} (${r.totalDps.toFixed(0)} DPS, ${r.dpsPerGold.toFixed(3)} DPS/G)`).join(', ')} vượt quá 45% trung bình DPS/Gold Lv4 (${avgLv4Dpg.toFixed(3)}).`,
      `${outliers[0].dpsPerGold.toFixed(3)} DPS/G`
    );
  } else {
    const topLv4 = [...lv4Dmg].sort((a, b) => b.totalDps - a.totalDps)[0];
    push(
      'pass',
      'Tháp',
      'Không có tháp Lv4 phá vỡ cân bằng DPS/Gold',
      `Cao nhất là ${topLv4.name} Lv4 (${topLv4.totalDps.toFixed(1)} DPS, ${topLv4.dpsPerGold.toFixed(3)} DPS/G — nằm trong ngưỡng an toàn so với trung bình ${avgLv4Dpg.toFixed(3)}).`,
      `TB ${avgLv4Dpg.toFixed(3)} DPS/G`
    );
  }

  // 3. Kiểm tra cú nhảy HPS đột ngột giữa các wave (Wave Spike)
  const spikes = sAnalysis.waves.filter(w => w.wave > 1 && w.hpsJump >= 2.2);
  if (spikes.length) {
    const worst = [...spikes].sort((a, b) => b.hpsJump - a.hpsJump)[0];
    push(
      'warn',
      'Wave',
      `Cú nhảy áp lực HPS đột ngột tại Wave ${worst.wave}`,
      `Có ${spikes.length} wave tăng HPS ≥ 2.2× so với wave liền trước (${spikes.map(s => `W${s.wave}: ×${s.hpsJump.toFixed(1)}`).join(', ')}). Người chơi dễ bị sốc sát thương nếu chưa chuẩn bị.`,
      `×${worst.hpsJump.toFixed(1)} HPS`
    );
  } else {
    push(
      'pass',
      'Wave',
      'Nhịp tăng độ khó HPS giữa các đợt khá mượt',
      'Không có đợt nào tăng vọt HPS quá 2.2× so với đợt liền trước.',
      'Mượt'
    );
  }

  // 4. Kiểm tra lạm phát vàng giữa & cuối game (Mid/Late Gold Inflation)
  const lateWaves = sAnalysis.waves.filter(w => w.wave >= 12);
  const inflated = lateWaves.filter(w => w.powerRatio >= 2.6);
  const bossLate = lateWaves.filter(w => w.bossPathPct !== null && w.bossPathPct < 50);
  if (inflated.length || bossLate.length) {
    const maxPR = Math.max(...lateWaves.map(w => w.powerRatio));
    const minBossPct = bossLate.length ? Math.min(...bossLate.map(w => w.bossPathPct)) : null;
    push(
      'warn',
      'Kinh tế',
      'Lạm phát vàng mạnh từ giữa → cuối game (Wave 12+)',
      `Sức mạnh đội hình ước tính vượt tới ×${maxPR.toFixed(1)} mức DPS yêu cầu` +
      (minBossPct !== null ? `; Boss cuối game có thể gục chỉ sau ~${minBossPct.toFixed(0)}% quãng đường.` : '.'),
      `×${maxPR.toFixed(1)} Power`
    );
  } else {
    push(
      'pass',
      'Kinh tế',
      'Kinh tế vàng giữa và cuối game trong ngưỡng kiểm soát',
      'Tỉ lệ sức mạnh người chơi so với áp lực đợt không bị lạm phát quá mức.',
      'Ổn định'
    );
  }

  // 5. Kiểm tra độ chặt đầu game (Wave 1–5)
  const earlyWaves = sAnalysis.waves.filter(w => w.wave <= 5);
  const hardestEarly = [...earlyWaves].sort((a, b) => a.powerRatio - b.powerRatio)[0];
  if (hardestEarly.powerRatio < 0.75) {
    push(
      'fail',
      'Đầu game',
      `Áp lực quá gắt ở Wave ${hardestEarly.wave}`,
      `Power Ratio chỉ đạt ${hardestEarly.powerRatio.toFixed(2)} (DPS ước tính ${hardestEarly.estPlayerDps.toFixed(0)} vs yêu cầu ${hardestEarly.requiredDps.toFixed(0)}) — người chơi mới dễ thua sớm.`,
      `${hardestEarly.powerRatio.toFixed(2)}×`
    );
  } else if (hardestEarly.powerRatio > 1.8) {
    push(
      'warn',
      'Đầu game',
      'Đầu game (Wave 1–5) hơi dư giả vàng',
      `Ngay cả wave khó nhất đầu game (W${hardestEarly.wave}) cũng có Power Ratio ${hardestEarly.powerRatio.toFixed(2)}×.`,
      `${hardestEarly.powerRatio.toFixed(2)}×`
    );
  } else {
    push(
      'pass',
      'Đầu game',
      'Đầu game (Wave 1–5) có độ căng hợp lý',
      `Mốc thử thách nhất đầu game là Wave ${hardestEarly.wave} với Power Ratio ${hardestEarly.powerRatio.toFixed(2)}×.`,
      `${hardestEarly.powerRatio.toFixed(2)}×`
    );
  }

  // 6. Kiểm tra hệ thống khắc chế giáp/kháng phép
  const hasArmor = Object.values(enemies).some(e => e.armor || e.magicRes);
  if (!hasArmor) {
    push(
      'warn',
      'Cơ chế',
      'Chưa có hệ thống Giáp / Kháng phép (đã note phát triển sau)',
      'Hiện mọi tháp gây sát thương cùng 1 hệ. Khi mở rộng sau này, thêm giáp vật lý/kháng phép (kiểu Kingdom Rush) sẽ buộc người chơi phối hợp nhiều loại tháp hơn.',
      'Dự kiến'
    );
  }

  score = Math.max(0, Math.min(100, score));
  return {
    seasonId,
    stageId: stage.id,
    score,
    counts: {
      pass: findings.filter(f => f.status === 'pass').length,
      warn: findings.filter(f => f.status === 'warn').length,
      fail: findings.filter(f => f.status === 'fail').length,
    },
    findings,
  };
}

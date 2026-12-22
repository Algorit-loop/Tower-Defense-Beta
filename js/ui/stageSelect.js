// Màn hình Chọn màn chơi (hiện sau màn hình chào hoặc khi bấm nút Đổi màn).

import { STAGES, TOTAL_PLANNED_STAGES } from '../data/stages.js';
import { selectStage } from '../logic/game.js';
import { $ } from './dom.js';

let enteredGame = false;

export function openStageSelect(canClose = false) {
  const screen = $('stage-screen');
  const closeBtn = $('close-stages');
  if (closeBtn) closeBtn.hidden = !(canClose && enteredGame);
  screen.classList.remove('hide');
}

export function closeStageSelect() {
  $('stage-screen').classList.add('hide');
}

export function initStageSelect() {
  const grid = $('stage-grid');
  if (!grid) return;
  grid.innerHTML = '';

  for (const st of STAGES) {
    const m = st.waveMod;
    const card = document.createElement('div');
    card.className = `stage-card diff-${st.difficulty}`;
    card.innerHTML = `
      <div class="sc-top">
        <span class="sc-num">MÀN ${String(st.num).padStart(2, '0')}</span>
        <span class="sc-diff ${st.difficulty}">${st.diffLabel}</span>
      </div>
      <div class="sc-name">${st.name}</div>
      <div class="sc-desc">${st.desc}</div>
      <div class="sc-stats">
        <span>❤️ Máu thành <b>${st.baseHp}</b></span>
        <span>💰 Vàng đầu <b>${st.startGold}</b></span>
        <span>🌊 Số đợt <b>${st.maxWave}</b></span>
        <span>👾 Máu quái <b>×${m.hpScale}</b></span>
        <span>🏃 Tốc độ <b>×${m.speedScale}</b></span>
        <span>👑 Boss đôi <b>Đợt ${m.doubleBossFrom}+</b></span>
      </div>
      <button class="primary sc-play">▶ Chơi màn ${st.num}</button>
    `;
    card.onclick = () => {
      enteredGame = true;
      selectStage(st.id);
      closeStageSelect();
    };
    grid.appendChild(card);
  }

  // Thẻ giới thiệu các màn tiếp theo trong lộ trình 100 màn
  const locked = document.createElement('div');
  locked.className = 'stage-card locked';
  locked.innerHTML = `
    <div class="sc-top">
      <span class="sc-num">MÀN 03 – ${TOTAL_PLANNED_STAGES}</span>
      <span class="sc-diff soon">Sắp ra mắt</span>
    </div>
    <div class="sc-name">🔒 Đang phát triển</div>
    <div class="sc-desc">Bản BETA hiện mở 2 màn mẫu (Thường & Khó) để thử nghiệm cơ chế. Các màn tiếp theo sẽ bổ sung bản đồ, tháp và quái mới.</div>
  `;
  grid.appendChild(locked);

  const closeBtn = $('close-stages');
  if (closeBtn) closeBtn.onclick = closeStageSelect;
}

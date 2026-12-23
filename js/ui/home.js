// Màn hình Home (hiện sau Intro Animation), popup Cẩm nang và popup Cài đặt.

import { on } from '../core/events.js';
import { openStageSelect } from './stageSelect.js';
import { $ } from './dom.js';

export function openHome() {
  const home = $('home-screen');
  if (!home) return;
  home.classList.remove('hide');
  // Kích hoạt animation xuất hiện nội dung ở frame kế tiếp
  requestAnimationFrame(() => home.classList.add('entered'));
}

export function closeHome() {
  const home = $('home-screen');
  if (!home) return;
  home.classList.add('hide');
  home.classList.remove('entered');
}

export function openGuide() {
  const modal = $('guide-modal');
  if (modal) modal.classList.remove('hide');
}

export function closeGuide() {
  const modal = $('guide-modal');
  if (modal) modal.classList.add('hide');
}

export function openSettings() {
  const modal = $('settings-modal');
  if (modal) modal.classList.remove('hide');
}

export function closeSettings() {
  const modal = $('settings-modal');
  if (modal) modal.classList.add('hide');
}

export function initHome() {
  const playBtn = $('play-btn');
  const guideBtn = $('guide-btn');
  const guideModal = $('guide-modal');
  const closeGuideBtn = $('close-guide');
  const settingsBtn = $('settings-btn');
  const settingsModal = $('settings-modal');
  const closeSettingsBtn = $('close-settings');

  // Mở màn Chọn màn chơi đè lên Home (Home chỉ đóng khi người chơi thực sự chọn màn)
  if (playBtn) playBtn.onclick = () => openStageSelect(false);
  on('stagechange', closeHome);

  if (guideBtn) guideBtn.onclick = openGuide;
  if (closeGuideBtn) closeGuideBtn.onclick = closeGuide;
  if (guideModal) {
    guideModal.onclick = ev => {
      if (ev.target === guideModal) closeGuide();
    };
  }

  if (settingsBtn) settingsBtn.onclick = openSettings;
  if (closeSettingsBtn) closeSettingsBtn.onclick = closeSettings;
  if (settingsModal) {
    settingsModal.onclick = ev => {
      if (ev.target === settingsModal) closeSettings();
    };
  }
}

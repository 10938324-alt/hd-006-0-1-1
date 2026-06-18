const STORAGE_KEY = 'ride-buddy-board:v1';
const USER_KEY = 'ride-buddy-board:current-user';

export function loadState(fallbackState) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallbackState;

    return {
      ...fallbackState,
      ...JSON.parse(raw),
    };
  } catch (error) {
    console.warn('读取本地拼车数据失败，已使用默认数据。', error);
    return fallbackState;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadCurrentUserId() {
  try {
    return localStorage.getItem(USER_KEY) || '';
  } catch (error) {
    console.warn('读取当前用户失败。', error);
    return '';
  }
}

export function saveCurrentUserId(userId) {
  localStorage.setItem(USER_KEY, userId);
}

const THEME_KEY = 'temanbulu-theme';
const REPORTED_KEY = 'temanbulu-reported-posts';
const LAST_POST_KEY = 'temanbulu-last-post-at';

export function getSavedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function getReportedPostIds() {
  try {
    const raw = localStorage.getItem(REPORTED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function hasReportedPost(postId) {
  return getReportedPostIds().includes(postId);
}

export function markPostReported(postId) {
  try {
    const existing = getReportedPostIds();
    if (!existing.includes(postId)) {
      existing.push(postId);
      localStorage.setItem(REPORTED_KEY, JSON.stringify(existing.slice(-200)));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getLastPostTimestamp() {
  try {
    const raw = localStorage.getItem(LAST_POST_KEY);
    const num = Number(raw);
    return Number.isFinite(num) ? num : 0;
  } catch {
    return 0;
  }
}

export function saveLastPostTimestamp(ts = Date.now()) {
  try {
    localStorage.setItem(LAST_POST_KEY, String(ts));
  } catch {
    // Ignore storage errors
  }
}

export function getCooldownRemainingSeconds(cooldownSeconds = 60) {
  const last = getLastPostTimestamp();
  if (!last) return 0;
  const elapsed = (Date.now() - last) / 1000;
  return Math.max(0, Math.ceil(cooldownSeconds - elapsed));
}

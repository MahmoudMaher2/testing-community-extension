/**
 * Pure helpers for the extension. No chrome.* and no DOM.
 * The service worker is the only caller of the API; this maps its responses.
 */

export const DEFAULT_API_BASE = 'https://istqb.top/laravel-backend/public/api';

export const SESSION_KEYS = ['token', 'userName', 'uninstallKey', 'canCapture', 'avatarUrl'];

const API_SUFFIXES = ['/laravel-backend/public/api', '/api'];

const MEDIA_HOST = /^media[a-z0-9.-]*\.licdn\.com$/;

export function siteOriginFromApiBase(apiBase) {
  const url = new URL(apiBase);
  let path = url.pathname.replace(/\/+$/, '');
  const suffix = API_SUFFIXES.find((candidate) => path.endsWith(candidate));
  if (suffix) path = path.slice(0, -suffix.length);
  return path ? `${url.origin}${path}` : url.origin;
}

export function suggestPageUrl(apiBase, postUrl) {
  const origin = siteOriginFromApiBase(apiBase);
  return `${origin}/community/suggest?url=${encodeURIComponent(postUrl)}`;
}

export function uninstallUrl(apiBase, key) {
  return `${apiBase}/community/extension/uninstalled?k=${encodeURIComponent(key)}`;
}

/** [1, 2, 3] for "1.2.3", or null for anything that is not a release number. */
function versionParts(value) {
  if (typeof value !== 'string' || !/^\d{1,5}(\.\d{1,5}){0,3}$/.test(value)) return null;
  return value.split('.').map(Number);
}

/** Negative when a is older than b, zero when they are the same release. */
export function compareVersions(a, b) {
  const left = versionParts(a) || [];
  const right = versionParts(b) || [];
  for (let index = 0; index < 4; index += 1) {
    const difference = (left[index] || 0) - (right[index] || 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

/**
 * The server's answer to "which release is current", or null when it cannot be trusted.
 * A store build ignores download_url: the store ships the update, so a missing zip must not drop the release.
 */
export function readReleaseInfo(status, body, { channel = 'github', storeUrl = '' } = {}) {
  if (status !== 200 || !versionParts(body?.latest)) return null;
  const downloadUrl = channel === 'store' ? storeUrl : avatarLink(body.download_url);
  if (channel !== 'store' && !downloadUrl) return null;
  return {
    latest: body.latest,
    minSupported: versionParts(body.min_supported) ? body.min_supported : '',
    downloadUrl,
    notesUrl: avatarLink(body.notes_url),
  };
}

/**
 * none, available, or required for the installed version.
 * A minimum above the latest release is a server mistake that would block everyone, so it blocks nobody.
 * A store build ignores an optional update. The store delivers it, so the extension must not offer a download.
 */
export function updateStatus(release, current, { channel = 'github', storeUrl = '' } = {}) {
  const none = { state: 'none', current };
  if (!release || compareVersions(current, release.latest) >= 0) return none;
  const { latest, minSupported, downloadUrl, notesUrl } = release;
  const required = minSupported !== ''
    && compareVersions(current, minSupported) < 0
    && compareVersions(minSupported, latest) <= 0;
  if (channel === 'store' && !required) return none;
  if (channel === 'store') return { state: 'required', current, latest, downloadUrl: storeUrl, notesUrl: '' };
  return { state: required ? 'required' : 'available', current, latest, downloadUrl, notesUrl };
}

export function updateToast(status, { channel = 'github', storeUrl = '' } = {}) {
  if (channel === 'store') {
    return toast('update', 'Update the extension from the store to keep sending.', storeUrl, 'افتح المتجر',
      'حدّث إضافة Test Genius من المتجر عشان تقدر تبعت');
  }
  return toast('update', 'Update the extension to keep sending.', status.downloadUrl, 'نزّل التحديث',
    'حدّث إضافة Test Genius عشان تقدر تبعت');
}

export function supportPageUrl(siteOrigin) {
  return `${siteOrigin}/support`;
}

export function communityPostHref(siteOrigin, postId) {
  const id = Number(postId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return `${siteOrigin}/community?post=${id}`;
}

export function deviceName(platform) {
  const label = String(platform || 'Unknown').replace(/\s+/g, ' ').trim() || 'Unknown';
  return Array.from(`Chrome on ${label}`).slice(0, 60).join('');
}

export function linkedInPostUrl(value) {
  let url;
  try {
    url = new URL(String(value ?? '').trim());
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'lnkd.in') return true;
  if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) return false;
  let path;
  try {
    path = decodeURIComponent(url.pathname);
  } catch (error) {
    if (error instanceof URIError) return false;
    throw error;
  }
  if (/\/(posts|feed|pulse)\//i.test(path)) return true;
  return /(activity|ugcPost|share)[-:]\d{6,}/i.test(path);
}

/** One post's own link. The feed or a profile page is not something to suggest. */
export function singlePostUrl(value) {
  if (!linkedInPostUrl(value)) return false;
  const url = new URL(String(value).trim());
  if (url.hostname.toLowerCase().replace(/^www\./, '') === 'lnkd.in') return url.pathname.length > 1;
  return /^\/(posts|pulse)\/[^/]+|^\/feed\/update\/[^/]+/i.test(url.pathname);
}

export function isLicdnMediaUrl(value) {
  let url;
  try {
    url = new URL(String(value ?? '').trim());
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  return host === 'media.licdn.com' || MEDIA_HOST.test(host);
}

export function normalizeLinkedInProfileUrl(value) {
  let url;
  try {
    url = new URL(String(value ?? '').trim());
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '');
  if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) return null;
  const match = url.pathname.match(/^\/(in|company)\/([^/?#]+)/i);
  if (!match) return null;
  return `https://www.linkedin.com/${match[1].toLowerCase()}/${match[2]}/`;
}

export function messageFromApiBody(body) {
  if (!body || typeof body !== 'object') return '';
  const errors = body.errors;
  if (errors && typeof errors === 'object') {
    for (const messages of Object.values(errors)) {
      if (Array.isArray(messages) && typeof messages[0] === 'string' && messages[0].trim()) {
        return clip(messages[0], 300);
      }
    }
  }
  if (typeof body.message === 'string' && body.message.trim()) return clip(body.message, 300);
  return '';
}

export function readLogin(status, body) {
  if (status === 401 || status === 403) return { signedOut: true, error: 'signed out' };
  if (status === 429) return { error: 'Too many attempts. Try again in a minute.' };
  const token = secretString(body?.token);
  const uninstallKey = secretString(body?.uninstall_key);
  if (status === 200 && token && uninstallKey) {
    const name = typeof body.user?.name === 'string' ? body.user.name.trim() : '';
    return { token, uninstallKey, userName: name || 'Account', avatarUrl: avatarLink(body.user?.avatar_url) };
  }
  return { error: messageFromApiBody(body) || 'Invalid email or password.' };
}

export function readProfile(status, body) {
  if (status === 401 || status === 403) return { signedOut: true, error: 'signed out' };
  if (status === 200 && typeof body?.name === 'string') {
    return {
      name: body.name.trim() || 'Account',
      avatarUrl: avatarLink(body.avatar_url),
      canCapture: body.can_capture === true,
    };
  }
  return { error: messageFromApiBody(body) || 'Could not read your account.' };
}

/** Fields allowed in chrome.storage.local for a session. Never the password. */
export function sessionRecord(login, profile) {
  return {
    token: login.token,
    userName: profile.name || login.userName,
    uninstallKey: login.uninstallKey,
    canCapture: profile.canCapture === true,
    avatarUrl: avatarLink(profile.avatarUrl) || avatarLink(login.avatarUrl),
  };
}

/** The account photo shown in the popup: an https link only, else ''. */
export function avatarLink(value) {
  if (typeof value !== 'string' || value.length > 2000) return '';
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

/**
 * Google profile photos refuse to load inside an extension page.
 * The service worker can fetch these hosts and hand the popup a data URL.
 */
export function canProxyAvatar(value) {
  const href = avatarLink(value);
  if (!href) return false;
  const host = new URL(href).hostname.toLowerCase();
  return host === 'istqb.top'
    || host.endsWith('.googleusercontent.com')
    || host.endsWith('.ggpht.com');
}

export function mapCheckResponse(status, body, siteOrigin) {
  if (status === 401 || status === 403) return { ok: false, signedOut: true, error: 'signed out' };
  if (status !== 200) {
    return { ok: false, error: messageFromApiBody(body) || 'Could not check this post.' };
  }
  const state = body?.data?.state;
  if (state === 'post_exists') {
    return {
      ok: true,
      state,
      badge: 'on_site',
      label: 'On',
      href: communityPostHref(siteOrigin, body.data.post?.id),
    };
  }
  if (state === 'pending') {
    return { ok: true, state, badge: 'pending', label: 'Pending on', href: null };
  }
  return { ok: true, state: 'new', badge: null, label: null, href: null };
}

export function mapCaptureResponse(status, body, siteOrigin) {
  if (status === 401 || status === 403) {
    const out = toast('error', 'signed out', null, null, 'خرجت من الحساب. ادخل تاني من أيقونة الإضافة');
    return { signedOut: true, toast: out, badge: null };
  }
  if (status === 201) return acceptedCapture(body, siteOrigin);
  if (status === 409) return duplicateCapture(body, siteOrigin);
  if (status === 429) {
    const busy = toast('error', 'Too many attempts. Try again in a minute.', null, null, 'محاولات كتير. استنى دقيقة وجرّب تاني');
    return { signedOut: false, toast: busy, badge: null };
  }
  const reason = messageFromApiBody(body);
  const failed = toast('error', reason || 'Could not send this post.', null, null, reason ? null : 'البوست ما اتبعتش');
  return { signedOut: false, toast: failed, badge: null };
}

export function badgeLabel(badge) {
  if (badge === 'on_site') return 'On';
  if (badge === 'pending') return 'Pending on';
  if (badge === 'copied') return 'Rejected by';
  return null;
}

export function buildCaptureBody(post) {
  const source = typeof post?.source_url === 'string' ? post.source_url.trim() : '';
  const body = { source_url: source };
  const text = clip(post?.content_text, 20000);
  if (text) body.content_text = text;
  const author = authorPayload(post?.author);
  if (author) body.author = author;
  const images = imagePayload(post?.image_urls);
  if (images.length) body.image_urls = images;
  const published = publishedPayload(post?.published_at);
  if (published) body.published_at = published;
  return body;
}

export function networkToast() {
  return toast('error', 'Could not reach Test Genius.', null, null, 'ما وصلناش للموقع. اتأكد من النت');
}

/** A 201 is stored, but the content check may already have rejected it or found a lookalike. */
function acceptedCapture(body, siteOrigin) {
  const similar = body?.similar && typeof body.similar === 'object' ? body.similar : null;
  const href = communityPostHref(siteOrigin, similar?.post_id);
  const label = linkLabel(similar?.post_title);
  if (body?.status === 'rejected') {
    const copied = toast('copied', 'Rejected: it copies a post on Test Genius', href, label,
      'اترفض لأنه منسوخ');
    return { signedOut: false, toast: copied, badge: 'copied' };
  }
  const sent = similar
    ? lookalikeToast(similar, href, label)
    : toast('sent', 'Sent to review', null, null, 'اتبعت للمراجعة');
  // Only a post that reached review asks for support: never a failure or a rejection.
  return { signedOut: false, toast: { ...sent, support: supportPageUrl(siteOrigin) }, badge: 'pending' };
}

function lookalikeToast(similar, href, label) {
  const percent = Number.isInteger(similar.percent) ? `${similar.percent}% ` : '';
  const detail = similar.flag === 'same_author'
    ? 'اتبعت، بس شبه بوست لنفس الكاتب'
    : 'اتبعت، بس شبه بوست موجود';
  const found = toast('similar', `Sent to review. It is ${percent}similar to another post`, href, label, detail);
  return percent ? { ...found, percent: similar.percent } : found;
}

function duplicateCapture(body, siteOrigin) {
  const data = body?.data && typeof body.data === 'object' ? body.data : {};
  const href = communityPostHref(siteOrigin, data.post_id);
  if (data.state === 'post_exists' || data.post_id) {
    return {
      signedOut: false,
      toast: toast('exists', 'Already on Test Genius', href, linkLabel(data.post_title), 'البوست ده موجود على الموقع.'),
      badge: 'on_site',
    };
  }
  if (data.state === 'pending' || /pending review/i.test(body?.message || '')) {
    const waiting = toast('pending', 'Already pending review', null, null, 'البوست ده لسه مستني المراجعة');
    return { signedOut: false, toast: waiting, badge: 'pending' };
  }
  const message = messageFromApiBody(body) || 'Could not send this post.';
  return { signedOut: false, toast: toast('info', message), badge: null };
}

function authorPayload(author) {
  if (!author || typeof author !== 'object') return null;
  const payload = {};
  const name = clip(author.name, 255);
  const title = clip(author.title, 500);
  const profile = normalizeLinkedInProfileUrl(author.profile_url);
  const avatar = isLicdnMediaUrl(author.avatar_url) ? clip(author.avatar_url, 2000) : '';
  if (name) payload.name = name;
  if (title) payload.title = title;
  if (profile) payload.profile_url = profile;
  if (avatar) payload.avatar_url = avatar;
  return Object.keys(payload).length ? payload : null;
}

function imagePayload(urls) {
  if (!Array.isArray(urls)) return [];
  const kept = [];
  for (const url of urls) {
    if (!isLicdnMediaUrl(url)) continue;
    const clipped = clip(url, 2000);
    if (!clipped || kept.includes(clipped)) continue;
    kept.push(clipped);
    if (kept.length === 10) break;
  }
  return kept;
}

function publishedPayload(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString();
}

function toast(kind, message, href = null, label = null, detail = null) {
  return { kind, message, detail, href, linkLabel: href ? label || 'Open' : null };
}

function linkLabel(title) {
  const text = clip(title, 80);
  return text || 'Open';
}

function clip(value, max) {
  if (typeof value !== 'string') return '';
  return Array.from(value.trim()).slice(0, max).join('');
}

function secretString(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (trimmed.length < 20 || trimmed.length > 2000 || /\s/.test(trimmed)) return '';
  return trimmed;
}

/**
 * The only code that talks to the Test Genius API.
 * Content scripts and the popup send messages here. The password is never stored.
 */

import {
  DEFAULT_API_BASE,
  SESSION_KEYS,
  buildCaptureBody,
  deviceName,
  linkedInPostUrl,
  mapCaptureResponse,
  mapCheckResponse,
  networkToast,
  avatarLink,
  canProxyAvatar,
  readLogin,
  readProfile,
  sessionRecord,
  siteOriginFromApiBase,
  suggestPageUrl,
  uninstallUrl,
  badgeLabel,
  readReleaseInfo,
  updateStatus,
  updateToast,
} from './lib.js';
import { CHANNEL, STORE_URL } from './channel.js';

const releaseOptions = { channel: CHANNEL, storeUrl: STORE_URL };

const CHECK_CONCURRENCY = 2;

// Asked once a day. Sooner after a failure, and much sooner while blocked so a fix on the server is felt.
const UPDATE_EVERY = 24 * 60 * 60 * 1000;
const UPDATE_RETRY = 60 * 60 * 1000;
const UPDATE_WHILE_BLOCKED = 5 * 60 * 1000;
const UPDATE_BADGES = {
  available: { text: '↑', background: '#f6b24d', color: '#0f2947' },
  required: { text: '!', background: '#c4501f', color: '#ffffff' },
};
let updateRequest = null;

const checkCache = new Map();
const checkWaiters = new Map();
const checkQueue = [];
let activeChecks = 0;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id || !message || typeof message.type !== 'string') return false;
  onExtensionMessage(message)
    .then(sendResponse)
    .catch((error) => {
      console.error('Test Genius request failed:', error instanceof Error ? error.name : 'Error');
      sendResponse({ ok: false, error: 'Something went wrong.' });
    });
  return true;
});

chrome.runtime.onInstalled.addListener(() => {
  void applyUninstallHook();
  void refreshUpdate({ force: true });
});

chrome.runtime.onStartup.addListener(() => {
  void applyUninstallHook();
  void refreshUpdate({ force: true });
});

void applyUninstallHook();

async function onExtensionMessage(message) {
  switch (message.type) {
    case 'login':
      return signIn(message.email, message.password);
    case 'logout':
      return signOut();
    case 'session':
      return currentSession();
    case 'avatar':
      return loadAvatar(message.url);
    case 'check':
      return checkPost(message.url);
    case 'capture':
      return capturePost(message.post);
    case 'openSuggest':
      return openSuggest(message.postUrl);
    case 'update':
      return updateAnswer();
    default:
      return { ok: false, error: 'Unknown request.' };
  }
}

async function signIn(email, password) {
  const response = await apiFetch('/community/extension/login', {
    method: 'POST',
    body: loginBody(email, password),
  });
  if (response.status === 0) return { ok: false, error: networkToast().message };
  const login = readLogin(response.status, response.body);
  if (!login.token) {
    return { ok: false, error: login.error || 'signed out', signedOut: Boolean(login.signedOut) };
  }
  return persistLogin(login);
}

function loginBody(email, password) {
  return {
    email: String(email ?? '').trim(),
    password: String(password ?? ''),
    device_name: deviceName(navigator.userAgentData?.platform || navigator.platform),
  };
}

async function persistLogin(login) {
  const profile = await loadProfile(login.token);
  if (profile.signedOut) {
    await clearSession();
    return { ok: false, error: 'signed out', signedOut: true };
  }
  const record = sessionRecord(login, profile);
  await storeSession(record);
  return signedInPayload(record);
}

async function loadProfile(token) {
  const response = await apiFetch('/community/extension/me', { method: 'GET', token });
  if (response.status === 0) return { name: '', canCapture: false };
  const profile = readProfile(response.status, response.body);
  if (profile.signedOut) return profile;
  if (profile.error) return { name: '', canCapture: false };
  return profile;
}

async function signOut() {
  const session = await readSession();
  if (session) {
    await apiFetch('/community/extension/logout', { method: 'POST', token: session.token });
  }
  await clearSession();
  return { ok: true, signedIn: false };
}

async function updateAnswer() {
  const status = await refreshUpdate();
  return status.state === 'required' ? { ...status, toast: updateToast(status, releaseOptions) } : status;
}

/**
 * The only update check there is: no alarm and no extra permission. Everything that wakes the worker
 * calls this, and the stored time keeps it to one request a day.
 */
function refreshUpdate({ force = false } = {}) {
  updateRequest ??= runUpdateCheck(force).finally(() => {
    updateRequest = null;
  });
  return updateRequest;
}

async function runUpdateCheck(force) {
  const stored = await chrome.storage.local.get(['release', 'releaseNextCheck']);
  let release = stored.release || null;
  if (force || !(Date.now() < stored.releaseNextCheck)) {
    const response = await apiFetch('/extension/version', { method: 'GET', timeout: 8000 });
    const answer = readReleaseInfo(response.status, response.body, releaseOptions);
    // No answer keeps what was known: it neither blocks anyone nor unblocks them.
    release = answer || release;
    const blocked = updateStatus(release, installedVersion(), releaseOptions).state === 'required';
    let wait = answer ? UPDATE_EVERY : UPDATE_RETRY;
    if (blocked) wait = UPDATE_WHILE_BLOCKED;
    await chrome.storage.local.set({ release, releaseNextCheck: Date.now() + wait });
  }
  const status = updateStatus(release, installedVersion(), releaseOptions);
  await showUpdate(status);
  return status;
}

/** From what is stored, so sending never waits for the version request. */
async function knownUpdate() {
  const { release } = await chrome.storage.local.get('release');
  return updateStatus(release, installedVersion(), releaseOptions);
}

async function showUpdate(status) {
  const badge = UPDATE_BADGES[status.state];
  await chrome.action.setBadgeText({ text: badge?.text || '' });
  if (badge) {
    await chrome.action.setBadgeBackgroundColor({ color: badge.background });
    await chrome.action.setBadgeTextColor({ color: badge.color });
  }
  // Content scripts read this. It names the blocked version, so installing a newer one lifts the block by itself.
  if (status.state === 'required') await chrome.storage.local.set({ updateRequiredFor: status.current });
  else await chrome.storage.local.remove('updateRequiredFor');
}

function installedVersion() {
  return chrome.runtime.getManifest().version;
}

async function currentSession() {
  const session = await readSession();
  if (!session) return { ok: true, signedIn: false };
  const response = await apiFetch('/community/extension/me', { method: 'GET', token: session.token });
  if (response.status === 0) return signedInPayload(session);
  const profile = readProfile(response.status, response.body);
  if (profile.signedOut) {
    await clearSession();
    return { ok: false, signedIn: false, signedOut: true, error: 'signed out' };
  }
  if (profile.error) return signedInPayload(session);
  const record = sessionRecord(session, profile);
  await chrome.storage.local.set(record);
  return signedInPayload(record);
}

async function checkPost(url) {
  const session = await readSession();
  if (!session) return { ok: true, signedIn: false };
  void refreshUpdate();
  if ((await knownUpdate()).state === 'required') return { ok: true, signedIn: true };
  if (!linkedInPostUrl(url)) {
    return { ok: false, signedIn: true, error: 'This does not look like a LinkedIn post.' };
  }
  return scheduleCheck(url);
}

async function capturePost(post) {
  const session = await readSession();
  if (!session) return { ok: true, signedIn: false };
  const update = await knownUpdate();
  if (update.state === 'required') {
    return { ok: false, signedIn: true, updateRequired: true, toast: updateToast(update, releaseOptions) };
  }
  const body = buildCaptureBody(post);
  if (!linkedInPostUrl(body.source_url)) return rejectedCapture('This does not look like a LinkedIn post.');
  const response = await apiFetch('/community/extension/captures', {
    method: 'POST',
    token: session.token,
    body,
  });
  if (response.status === 0) return { ok: false, signedIn: true, toast: networkToast() };
  return applyCapture(body.source_url, response);
}

function rejectedCapture(message) {
  return {
    ok: false,
    signedIn: true,
    toast: { kind: 'error', message, href: null, linkLabel: null },
  };
}

async function applyCapture(sourceUrl, response) {
  const mapped = mapCaptureResponse(response.status, response.body, siteOriginFromApiBase(await readApiBase()));
  if (mapped.signedOut) {
    await clearSession();
    return { ok: false, signedIn: false, signedOut: true, error: 'signed out', toast: mapped.toast };
  }
  // A rejected copy leaves the link free, so it is not remembered as waiting.
  if (mapped.badge && mapped.badge !== 'copied') rememberPost(sourceUrl, mapped);
  return {
    ok: !['error', 'copied'].includes(mapped.toast.kind),
    signedIn: true,
    toast: mapped.toast,
    badge: mapped.badge,
    label: badgeLabel(mapped.badge),
    href: mapped.toast.href,
  };
}

async function openSuggest(postUrl) {
  if (!linkedInPostUrl(postUrl)) {
    return { ok: false, error: 'This does not look like a LinkedIn post.' };
  }
  const url = suggestPageUrl(await readApiBase(), postUrl);
  // chrome.tabs.create opens a tab without the "tabs" permission. That permission only reads tab details.
  try {
    await chrome.tabs.create({ url });
  } catch (error) {
    if (error instanceof Error) return { ok: true, url, opened: false };
    throw error;
  }
  return { ok: true, url, opened: true };
}

function scheduleCheck(url) {
  const cached = checkCache.get(url);
  if (cached) return Promise.resolve(cached);
  return new Promise((resolve, reject) => {
    const waiting = checkWaiters.get(url);
    if (waiting) {
      waiting.push({ resolve, reject });
      return;
    }
    checkWaiters.set(url, [{ resolve, reject }]);
    checkQueue.push(url);
    pumpChecks();
  });
}

function pumpChecks() {
  while (activeChecks < CHECK_CONCURRENCY && checkQueue.length > 0) {
    const url = checkQueue.shift();
    const cached = checkCache.get(url);
    if (cached) {
      settleCheck(url, cached);
      continue;
    }
    activeChecks += 1;
    runCheck(url).then(
      (outcome) => {
        if (outcome.cacheable) checkCache.set(url, outcome);
        settleCheck(url, outcome);
      },
      (error) => settleCheck(url, null, error),
    ).finally(() => {
      activeChecks -= 1;
      pumpChecks();
    });
  }
}

async function runCheck(url) {
  const session = await readSession();
  if (!session) return { ok: true, signedIn: false, cacheable: false };
  const response = await apiFetch(`/community/extension/check?url=${encodeURIComponent(url)}`, {
    method: 'GET',
    token: session.token,
  });
  if (response.status === 0) {
    return { ok: false, signedIn: true, error: networkToast().message, cacheable: false };
  }
  const mapped = mapCheckResponse(response.status, response.body, siteOriginFromApiBase(await readApiBase()));
  if (mapped.signedOut) {
    await clearSession();
    return { ok: false, signedIn: false, signedOut: true, error: 'signed out', cacheable: false };
  }
  return { ...mapped, signedIn: true, cacheable: mapped.ok === true };
}

function settleCheck(url, outcome, error) {
  const waiting = checkWaiters.get(url) || [];
  checkWaiters.delete(url);
  for (const waiter of waiting) {
    if (error) waiter.reject(error);
    else waiter.resolve(outcome);
  }
}

function rememberPost(url, mapped) {
  checkCache.set(url, {
    ok: true,
    signedIn: true,
    cacheable: true,
    state: mapped.badge === 'on_site' ? 'post_exists' : 'pending',
    badge: mapped.badge,
    label: badgeLabel(mapped.badge),
    href: mapped.toast.href,
  });
}

async function loadAvatar(url) {
  if (!canProxyAvatar(url)) return { ok: false };
  try {
    const response = await fetch(avatarLink(url), {
      credentials: 'omit',
      cache: 'force-cache',
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return { ok: false };
    const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!type.startsWith('image/')) return { ok: false };
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > 1500000) return { ok: false };
    return { ok: true, dataUrl: `data:${type};base64,${bytesToBase64(bytes)}` };
  } catch (error) {
    if (error instanceof DOMException || error instanceof TypeError) return { ok: false };
    throw error;
  }
}

function bytesToBase64(bytes) {
  let binary = '';
  const size = 0x8000;
  for (let index = 0; index < bytes.length; index += size) {
    binary += String.fromCharCode(...bytes.subarray(index, index + size));
  }
  return btoa(binary);
}

function signedInPayload(session) {
  return {
    ok: true,
    signedIn: true,
    userName: session.userName,
    avatarUrl: session.avatarUrl || '',
    canCapture: session.canCapture,
  };
}

async function storeSession(record) {
  await chrome.storage.local.set({
    token: record.token,
    userName: record.userName,
    uninstallKey: record.uninstallKey,
    canCapture: record.canCapture,
    avatarUrl: record.avatarUrl || '',
  });
  await chrome.runtime.setUninstallURL(uninstallUrl(await readApiBase(), record.uninstallKey));
}

async function clearSession() {
  checkCache.clear();
  await chrome.storage.local.remove(SESSION_KEYS);
  await chrome.runtime.setUninstallURL('');
}

async function readSession() {
  const stored = await chrome.storage.local.get(SESSION_KEYS);
  if (typeof stored.token !== 'string' || stored.token === '') return null;
  return {
    token: stored.token,
    userName: typeof stored.userName === 'string' ? stored.userName : '',
    uninstallKey: typeof stored.uninstallKey === 'string' ? stored.uninstallKey : '',
    canCapture: stored.canCapture === true,
    avatarUrl: typeof stored.avatarUrl === 'string' ? stored.avatarUrl : '',
  };
}

/** The API is fixed to the live site; there is no settings page. */
async function readApiBase() {
  return DEFAULT_API_BASE;
}

async function applyUninstallHook() {
  const session = await readSession();
  if (!session?.uninstallKey) {
    await chrome.runtime.setUninstallURL('');
    return;
  }
  await chrome.runtime.setUninstallURL(uninstallUrl(await readApiBase(), session.uninstallKey));
}

async function apiFetch(path, { method, token, body, timeout = 20000 }) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(`${await readApiBase()}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(timeout),
    });
  } catch (error) {
    if (error instanceof DOMException || error instanceof TypeError) return { status: 0, body: null };
    throw error;
  }
  return { status: response.status, body: await readJson(response) };
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

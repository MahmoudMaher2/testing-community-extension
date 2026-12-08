/**
 * Chrome loads content scripts as classic scripts and ignores "type": "module" on them,
 * so a static import here is a SyntaxError and nothing runs. The extractor module is loaded
 * with import() from the extension origin instead; LinkedIn's page CSP does not apply to it.
 * The service worker owns the API. This file only reads the post the user is already looking at.
 */

const BUTTON_CLASS = 'tg-send';
const TOAST_ID = 'tg-toast';
const SHOW_BUTTON_KEY = 'showButton';
const TOKEN_KEY = 'token';
const BLOCK_KEY = 'updateRequiredFor';
const NO_LINK_MESSAGE = 'مقدرناش نجيب رابط البوست ده. من ⋯ اختار Copy link to post وابعته من أيقونة الإضافة.';

const TOAST_MARKS = { sent: '✓', exists: '✓', pending: '≈', similar: '≈', copied: '✕', error: '!', info: '!', update: '↑' };

let toastTimer = 0;
let toldSignedOut = false;

// On only when the popup left the button on and a sign-in token is stored.
// While that is false this script neither reads nor changes the page.
let optionOn = true;
let hasToken = false;
let blocked = false;
let wanted = false;
let observer = null;

void init().catch(reportStart);

function tokenPresent(value) {
  return typeof value === 'string' && value !== '';
}

function buttonsWanted() {
  return optionOn && hasToken;
}

async function init() {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (Object.prototype.hasOwnProperty.call(changes, BLOCK_KEY)) setBlocked(changes[BLOCK_KEY]?.newValue);
    const optionChanged = Object.prototype.hasOwnProperty.call(changes, SHOW_BUTTON_KEY);
    const tokenChanged = Object.prototype.hasOwnProperty.call(changes, TOKEN_KEY);
    if (!optionChanged && !tokenChanged) return;
    if (optionChanged) optionOn = changes[SHOW_BUTTON_KEY]?.newValue !== false;
    if (tokenChanged) {
      hasToken = tokenPresent(changes[TOKEN_KEY]?.newValue);
      if (hasToken) toldSignedOut = false;
    }
    const shown = buttonsWanted();
    // A replacement token keeps the buttons and rechecks them. Losing either one hides them.
    if (shown === wanted) {
      if (shown && tokenChanged) refreshBadges();
      return;
    }
    setShown(shown);
  });
  const stored = await chrome.storage.local.get([SHOW_BUTTON_KEY, TOKEN_KEY, BLOCK_KEY]);
  setBlocked(stored[BLOCK_KEY]);
  optionOn = stored[SHOW_BUTTON_KEY] !== false;
  hasToken = tokenPresent(stored[TOKEN_KEY]);
  setShown(buttonsWanted());
}

function setShown(shown) {
  wanted = shown;
  if (shown) {
    void start().catch(reportStart);
    return;
  }
  observer?.disconnect();
  observer = null;
  for (const button of document.querySelectorAll(`.${BUTTON_CLASS}`)) button.remove();
}

async function start() {
  const extractor = await import(chrome.runtime.getURL('extractor.js'));
  // The option or the sign-in may have gone while the module was loading.
  if (!wanted || observer) return;
  // A visit to LinkedIn is one of the moments the daily update check can happen.
  void chrome.runtime.sendMessage({ type: 'update' })?.catch(reportStart);
  const scan = debounce(() => {
    if (wanted) addButtons(extractor);
  }, 200);
  addButtons(extractor);
  observer = new MutationObserver(scan);
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

/** Too old to send: every button says so until a newer version is loaded. */
function setBlocked(version) {
  const next = typeof version === 'string' && version === chrome.runtime.getManifest().version;
  if (next === blocked) return;
  blocked = next;
  for (const button of document.querySelectorAll(`.${BUTTON_CLASS}`)) {
    if (blocked) markBlocked(button);
    else {
      delete button.dataset.state;
      delete button.dataset.checked;
      setLabel(button, 'Send to');
      void badgeButton(button, button.dataset.url);
    }
  }
}

function markBlocked(button) {
  setLabel(button, 'Update');
  button.dataset.state = 'update';
}

function reportStart(error) {
  console.error('Test Genius could not start on this page:', error instanceof Error ? error.name : 'Error');
}

function addButtons(extractor) {
  for (const root of extractor.findPostRoots(document)) addButton(extractor, root);
}

function addButton(extractor, root) {
  const bar = extractor.findActionBar(root);
  if (!bar || bar.querySelector(`.${BUTTON_CLASS}`)) return;
  // Empty on the current feed, whose cards carry no post id: it is read when the user clicks.
  const url = extractor.postUrl(extractor.getActivityUrn(root)) || '';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = BUTTON_CLASS;
  const mark = document.createElement('img');
  mark.className = 'tg-send__mark';
  mark.src = chrome.runtime.getURL('icons/mark32.png');
  mark.alt = 'Test Genius';
  const label = document.createElement('span');
  label.className = 'tg-send__label';
  button.append(label, mark);
  setLabel(button, 'Send to');
  button.dataset.url = url;
  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    void sendPost(extractor, root, button).catch((error) => {
      console.error('Test Genius could not send this post:', error instanceof Error ? error.name : 'Error');
    });
  });
  const after = extractor.findInsertionPoint(bar);
  if (after) after.after(button);
  else bar.append(button);
  if (blocked) markBlocked(button);
  else void badgeButton(button, url);
}

function setLabel(button, text) {
  const label = button.querySelector('.tg-send__label');
  button.title = `${text} Test Genius`;
  if (label) label.textContent = text;
  else button.textContent = text;
}

async function badgeButton(button, url) {
  if (!url || button.dataset.checked) return;
  button.dataset.checked = '1';
  let response;
  try {
    response = await chrome.runtime.sendMessage({ type: 'check', url });
  } catch (error) {
    if (error instanceof Error) {
      console.error('Test Genius could not check a post:', error.name);
      return;
    }
    throw error;
  }
  if (response?.signedOut) {
    noteSignedOut();
    return;
  }
  if (!response || response.signedIn === false) return;
  applyBadge(button, response);
}

function refreshBadges() {
  for (const button of document.querySelectorAll(`.${BUTTON_CLASS}`)) {
    delete button.dataset.checked;
    void badgeButton(button, button.dataset.url);
  }
}

async function sendPost(extractor, root, button) {
  button.disabled = true;
  try {
    // Say why before touching the post: reading its link can open menus and use the clipboard.
    if (blocked) {
      const answer = await chrome.runtime.sendMessage({ type: 'update' });
      showToast(answer?.toast);
      return;
    }
    const link = await extractor.readPostLink(root);
    if (!link) {
      showToast({ kind: 'error', message: NO_LINK_MESSAGE });
      return;
    }
    const { urn, url } = link;
    button.dataset.url = url;
    extractor.expandSeeMore(root);
    await nextFrames(2);
    const response = await chrome.runtime.sendMessage({ type: 'capture', post: { ...extractor.extractPost(root, urn), source_url: url } });
    if (response?.signedOut) noteSignedOut();
    else applyBadge(button, response);
    showToast(response?.toast);
  } finally {
    button.disabled = false;
  }
}

function noteSignedOut() {
  if (toldSignedOut) return;
  toldSignedOut = true;
  hasToken = false;
  setShown(false);
  showToast({ kind: 'error', message: 'signed out' });
}

function applyBadge(button, response) {
  if (!button || !['on_site', 'pending', 'copied'].includes(response?.badge)) return;
  if (response.label) setLabel(button, response.label);
  button.dataset.state = response.badge;
}

function showToast(toast) {
  if (!toast || typeof toast.message !== 'string' || !toast.message) return;
  const node = toastNode();
  fillToast(node, toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.remove(), 7000);
}

function toastNode() {
  const existing = document.getElementById(TOAST_ID);
  if (existing) return existing;
  const node = document.createElement('div');
  node.id = TOAST_ID;
  node.className = 'tg-toast';
  node.setAttribute('role', 'status');
  node.dir = 'rtl';
  document.documentElement.append(node);
  return node;
}

/** A white card: what happened as a coloured mark, one Arabic sentence, a link when there is a post to see. */
function fillToast(node, toast) {
  const mark = document.createElement('span');
  mark.className = 'tg-toast__mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = TOAST_MARKS[toast.kind] || '!';
  const text = document.createElement('span');
  text.className = 'tg-toast__text';
  text.dir = 'auto';
  text.textContent = toast.detail || toast.message;
  const logo = document.createElement('img');
  logo.className = 'tg-toast__logo';
  logo.src = chrome.runtime.getURL('icons/mark32.png');
  logo.alt = 'Test Genius';
  node.replaceChildren(mark, text);
  const href = safeHref(toast.href);
  if (href) node.append(toastLink(href, toast.linkLabel));
  node.append(logo);
  const support = safeHref(toast.support);
  if (support) node.append(supportLink(support));
  node.dataset.kind = toast.kind || 'info';
}

function toastLink(href, label) {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.dir = 'auto';
  link.textContent = label && label !== 'Open' ? label : 'افتح';
  return link;
}

function supportLink(href) {
  const link = toastLink(href, 'ادعم الموقع 💙');
  link.className = 'tg-toast__support';
  return link;
}

function safeHref(value) {
  if (typeof value !== 'string' || !value) return '';
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch (error) {
    if (error instanceof TypeError) return '';
    throw error;
  }
  return '';
}

function nextFrames(count) {
  return new Promise((resolve) => {
    const step = (left) => {
      if (left === 0) resolve();
      else requestAnimationFrame(() => step(left - 1));
    };
    step(count);
  });
}

function debounce(fn, wait) {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, wait);
  };
}

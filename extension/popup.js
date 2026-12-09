import { CHANNEL, STORE_URL } from './channel.js';
import { DEFAULT_API_BASE, canProxyAvatar, singlePostUrl, siteOriginFromApiBase, supportPageUrl } from './lib.js';
import { CHIP_LABELS, SCREENS, loginProblem, outcomeFor, pageOptionVisible, updateNote } from './screens.js';

const $ = (selector) => document.querySelector(selector);

const loginForm = $('#login-form');
const passwordEl = $('#password');
const togglePassword = $('#toggle-password');
const linkEl = $('#post-link');
const showButtonEl = $('#show-button');
const avatarEl = $('#user-avatar');
const initialEl = $('#user-initial');

let signedIn = false;
let admin = false;
let update = { state: 'none' };
let beforeUpdate = 'login';
let drawn = false;

$('#profile-link').href = `${siteOriginFromApiBase(DEFAULT_API_BASE)}/profile`;
$('#support-link').href = supportPageUrl(siteOriginFromApiBase(DEFAULT_API_BASE));

togglePassword.addEventListener('click', () => {
  const reveal = passwordEl.type === 'password';
  passwordEl.type = reveal ? 'text' : 'password';
  togglePassword.setAttribute('aria-pressed', String(reveal));
  togglePassword.setAttribute('aria-label', reveal ? 'خبّي الباسورد' : 'اظهر الباسورد');
  togglePassword.querySelector('.eye-open').hidden = reveal;
  togglePassword.querySelector('.eye-off').hidden = !reveal;
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  void submitLogin();
});

$('#send-form').addEventListener('submit', (event) => {
  event.preventDefault();
  void sendLink();
});

showButtonEl.addEventListener('change', () => {
  void chrome.storage.local.set({ showButton: showButtonEl.checked });
  if (signedIn) showHome();
  else describeOption();
});

$('#again').addEventListener('click', () => showHome());
$('#rules-open').addEventListener('click', () => show('rules'));
$('#rules-close').addEventListener('click', () => showHome());
$('#update-chip').addEventListener('click', () => {
  beforeUpdate = document.body.dataset.screen;
  show('update');
});
$('#update-later').addEventListener('click', () => show(beforeUpdate));
$('#sign-out').addEventListener('click', () => {
  void signOut();
});

void start();

async function start() {
  // Not awaited: the popup must not wait for the version request.
  void checkUpdate();
  const stored = await chrome.storage.local.get('showButton');
  showButtonEl.checked = stored.showButton !== false;
  const session = await chrome.runtime.sendMessage({ type: 'session' });
  if (session?.signedIn) showSignedIn(session);
  else showSignedOut(session?.signedOut ? session.error || 'signed out' : '');
}

async function checkUpdate() {
  const answer = await chrome.runtime.sendMessage({ type: 'update' });
  if (!answer?.state || answer.state === 'none') return;
  update = answer;
  $('#update-note').textContent = updateNote(update, CHANNEL);
  $('#update-get').href = CHANNEL === 'store' ? STORE_URL : update.downloadUrl;
  $('#update-get').textContent = CHANNEL === 'store' ? 'افتح صفحة الإضافة في المتجر' : `نزّل النسخة ${update.latest}`;
  $('#update-later').hidden = update.state === 'required';
  $('#update-notes').hidden = CHANNEL === 'store' || !update.notesUrl;
  if (CHANNEL !== 'store' && update.notesUrl) $('#update-notes').href = update.notesUrl;
  // Redraws the current screen: it gains the chip, or gives way to the blocked screen.
  // Before the session is known there is nothing to redraw, and drawing the login form would flash it.
  if (drawn || update.state === 'required') show(document.body.dataset.screen);
}

/** One screen at a time: the colour, the two words, the preview and the part of the sheet that goes with it. */
function show(requested) {
  // Too old to send: every way in leads to the same screen.
  const key = update.state === 'required' ? 'blocked' : requested;
  const screen = SCREENS[key];
  const { chip } = screen;
  const updating = key === 'update' || key === 'blocked';
  const form = key === 'login' || key === 'badpass';
  const home = key === 'home' || key === 'off';
  const result = !form && !home && !updating && key !== 'rules';

  drawn = true;
  document.body.dataset.screen = key;
  document.body.dataset.tone = screen.tone;
  const light = screen.tone === 'sky';
  $('#giant').src = light ? 'assets/mark.png' : 'assets/mark-white.png';
  $('#headline').replaceChildren(...screen.words.map(line));
  $('#headline').classList.toggle('long', Boolean(screen.long));

  $('#preview').hidden = !chip;
  $('#guide').hidden = key !== 'off';
  $('#chip').dataset.chip = chip || '';
  $('#chip-label').textContent = CHIP_LABELS[chip] || '';

  loginForm.hidden = !form;
  $('#home').hidden = !home;
  $('#result').hidden = !result;
  $('#rules').hidden = key !== 'rules';
  $('#update').hidden = !updating;
  $('#update-chip').hidden = !(update.state === 'available' && !updating);
  $('#page-option').hidden = !pageOptionVisible(signedIn, key);
  $('#links').hidden = !home;
  // The note is about what the button sends, so it has nothing to say while the button is off.
  $('#admin-note').hidden = !(key === 'home' && admin);
  $('#who').hidden = !signedIn;
  describeOption();
}

function line(text) {
  const span = document.createElement('span');
  span.textContent = text;
  return span;
}

function describeOption() {
  $('#option-note').textContent = showButtonEl.checked
    ? 'اقفله وهيختفي من تحت البوست'
    : 'مقفول. الصفحة مش بتتلمس';
}

function showHome() {
  const on = showButtonEl.checked;
  $('#link-error').hidden = true;
  show(on ? 'home' : 'off');
}

function showResult(key, text, href = null) {
  const screen = SCREENS[key];
  show(key);
  $('#result-text').textContent = text;
  $('#loader').hidden = key !== 'sending';
  const open = $('#result-open');
  open.hidden = !href;
  if (href) {
    open.href = href;
    open.textContent = screen.open || 'افتح على الموقع';
  }
  $('#again').hidden = key === 'sending';
  $('#again').textContent = screen.again || 'ابعت بوست تاني';
}

async function submitLogin() {
  const button = loginForm.querySelector('button[type="submit"]');
  const password = passwordEl.value;
  passwordEl.value = '';
  button.disabled = true;
  $('#login-error').hidden = true;
  try {
    const response = await chrome.runtime.sendMessage({ type: 'login', email: $('#email').value, password });
    if (response?.ok) showSignedIn(response);
    else showSignedOut(response?.error || 'ما عرفناش ندخلك. جرّب تاني.', 'badpass');
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    showSignedOut('ما عرفناش ندخلك. جرّب تاني.', 'badpass');
  } finally {
    button.disabled = false;
  }
}

async function signOut() {
  await chrome.runtime.sendMessage({ type: 'logout' });
  showSignedOut('');
}

function showSignedIn(session) {
  signedIn = true;
  admin = Boolean(session.canCapture);
  showAvatar(session.avatarUrl, session.userName);
  $('#who').title = session.userName || '';
  showHome();
  void fillFromCurrentTab();
}

function showSignedOut(message, key = 'login') {
  signedIn = false;
  admin = false;
  const problem = loginProblem(message);
  $('#login-error').hidden = !problem;
  $('#login-error').textContent = problem;
  show(key);
}

/** When the open tab is a post's own page, its link is ready to send. */
async function fillFromCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!linkEl.value && singlePostUrl(tab?.url)) linkEl.value = tab.url;
}

async function sendLink() {
  const url = linkEl.value.trim();
  const problem = $('#link-error');
  if (!singlePostUrl(url)) {
    problem.textContent = 'الزق لينك بوست واحد من لينكدإن.';
    problem.hidden = false;
    return;
  }
  showResult('sending', SCREENS.sending.text);
  let response;
  try {
    response = await chrome.runtime.sendMessage({ type: 'capture', post: { source_url: url } });
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    response = null;
  }
  if (response?.updateRequired) {
    await checkUpdate();
    return;
  }
  if (response?.signedOut || response?.signedIn === false) {
    showSignedOut(response.error || 'signed out');
    return;
  }
  const outcome = outcomeFor(response);
  // The link stays after a failure so that "try again" does not need another paste.
  if (outcome.key !== 'error') linkEl.value = '';
  showResult(outcome.key, outcome.text, outcome.href);
}

/** The account photo, or the first letter of the name when there is none or it fails to load. */
function showAvatar(url, name) {
  initialEl.textContent = (name || 'T').trim().charAt(0).toUpperCase() || 'T';
  const useInitial = () => {
    avatarEl.hidden = true;
    initialEl.hidden = false;
  };
  const showImage = (src) => {
    avatarEl.onload = () => {
      avatarEl.hidden = false;
      initialEl.hidden = true;
    };
    avatarEl.onerror = useInitial;
    avatarEl.src = src;
  };
  useInitial();
  if (!url) return;
  if (canProxyAvatar(url)) {
    chrome.runtime.sendMessage({ type: 'avatar', url }).then((response) => {
      if (response?.dataUrl) showImage(response.dataUrl);
    }).catch(() => {});
    return;
  }
  showImage(url);
}

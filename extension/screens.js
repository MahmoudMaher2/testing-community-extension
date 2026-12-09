/**
 * What each popup screen says. Pure data and mapping, so every state can be tested without a browser.
 * words: the huge lines (long: a size smaller, so they fit). tone: the background colour. chip: how the button looks on the post.
 */
export const SCREENS = {
  login: { words: ['سجّل دخول', 'بإيميلك', 'في المنصة.'], long: true, tone: 'navy', chip: null },
  badpass: { words: ['جرّب', 'تاني.'], tone: 'red', chip: null },
  home: { words: ['ابعت', 'البوست.'], tone: 'sky', chip: 'new' },
  off: { words: ['ضيف', 'اللينك.'], tone: 'navy', chip: null },
  sending: { words: ['رايح', 'أهو.'], tone: 'sky', chip: 'busy', text: 'بنبعت البوست للمراجعة.' },
  sent: { words: ['وصل', 'تمام.'], tone: 'navy', chip: 'wait', text: 'هينزل في المجتمع بعد الموافقة.' },
  exists: { words: ['عندنا', 'خلاص.'], tone: 'teal', chip: 'on', text: 'حد سبقك وضافه للمجتمع.', open: 'افتح البوست على الموقع' },
  pending: { words: ['مستني', 'دوره.'], tone: 'orange', chip: 'wait', text: 'لسه مستني دوره في المراجعة.' },
  similar: { words: ['شبه', 'حاجة.'], tone: 'amber', chip: 'wait', text: 'اتبعت، بس منه حاجات شبه بوست موجود.', open: 'شوف البوست الشبيه' },
  copied: { words: ['ده', 'منسوخ.'], tone: 'red', chip: 'bad', text: 'المحتوى منسوخ من بوست موجود.', open: 'شوف البوست الأصلي' },
  info: { words: ['خد', 'بالك.'], tone: 'teal', chip: 'on' },
  error: { words: ['ما', 'وصلش.'], tone: 'slate', chip: 'new', again: 'حاول تاني', text: 'البوست ما اتبعتش. جرّب تاني.' },
  rules: { words: ['قواعد الإرسال', 'الثلاثة.'], long: true, tone: 'navy', chip: null },
  update: { words: ['فيه', 'جديد.'], tone: 'teal', chip: null },
  blocked: { words: ['لازم', 'تحدّث.'], tone: 'orange', chip: null },
};

export const CHIP_LABELS = { new: 'Send to', busy: 'Send to', wait: 'Pending on', on: 'On', bad: 'Rejected by' };

/**
 * The LinkedIn toggle row.
 * Hidden while signed out. Signed in, it stays on the form and home screens, so a result or the rules still hide it.
 * Login and bad-password are signed-out screens, so the sign-in check is what hides them.
 */
export function pageOptionVisible(signedIn, key) {
  if (signedIn !== true) return false;
  return key === 'login' || key === 'badpass' || key === 'home' || key === 'off';
}

/** The screen, sentence and link for the answer to a pasted link. */
export function outcomeFor(response) {
  const toast = response?.toast || null;
  const key = toast && toast.kind !== 'error' && SCREENS[toast.kind] ? toast.kind : 'error';
  const text = sentenceFor(key, toast);
  const href = typeof toast?.href === 'string' && toast.href.startsWith('https://') ? toast.href : null;
  return { key, text, href };
}

/** The popup has room for its own sentence; failures and unknown answers say what the server or network said. */
function sentenceFor(key, toast) {
  if (key === 'error' || key === 'info') return toast?.detail || toast?.message || SCREENS.error.text;
  if (key !== 'similar') return SCREENS[key].text;
  if (!toast.percent) return `${toast.detail}.`;
  return `اتبعت، بس ${toast.percent}% منه شبه بوست موجود.`;
}

/** The sentence above the update steps. The store build says to update there, not to download a zip. */
export function updateNote({ state, current, latest }, channel = 'github') {
  if (state === 'required' && channel === 'store') {
    return `النسخة ${current} ما بقتش مدعومة. حدّث الإضافة من المتجر عشان تقدر تبعت.`;
  }
  if (state === 'required') return `النسخة ${current} ما بقتش مدعومة. حدّث عشان تقدر تبعت.`;
  return `عندك ${current} والجديدة ${latest}.`;
}

/** A sign-in failure in the user's words. */
export function loginProblem(message) {
  if (!message) return '';
  if (message === 'signed out') return 'خرجت من الحساب. ادخل تاني.';
  if (/invalid email or password/i.test(message)) return 'الإيميل أو الباسورد غلط.';
  if (/could not reach/i.test(message)) return 'ما وصلناش للموقع. اتأكد من النت.';
  if (/too many attempts/i.test(message)) return 'محاولات كتير. استنى دقيقة وجرّب تاني.';
  return message;
}

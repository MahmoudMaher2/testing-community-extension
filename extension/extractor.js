/**
 * Every LinkedIn selector lives in this file so a markup change has one place to update.
 * The page DOM is untrusted: missing nodes become null or empty, they do not throw.
 */

import { isLicdnMediaUrl, normalizeLinkedInProfileUrl, singlePostUrl } from './lib.js';

const URN_PATTERN = /^urn:li:(activity|share|ugcPost):\d+$/;

const ROOT_SELECTOR = [
  '.feed-shared-update-v2[data-urn]',
  '.feed-shared-update-v2[data-id]',
  '.occludable-update[data-urn]',
  '.occludable-update[data-id]',
  'article[data-urn]',
  'article[data-id]',
  '[data-urn^="urn:li:activity:"]',
  '[data-urn^="urn:li:share:"]',
  '[data-urn^="urn:li:ugcPost:"]',
  '[data-id^="urn:li:activity:"]',
  '[data-id^="urn:li:share:"]',
  '[data-id^="urn:li:ugcPost:"]',
  '[data-view-name="feed-full-update"]',
].join(',');

const ACTION_SELECTOR = '.feed-shared-social-action-bar, .social-details-social-actions, [data-view-name="feed-social-action-bar"]';

const SEE_MORE_SELECTOR = [
  'button.feed-shared-inline-show-more-text__see-more-less-toggle',
  'button.see-more',
  'button[data-testid="expandable-text-button"]',
  'button[aria-label*="see more" i]',
].join(',');

const ACTOR_SELECTOR = '.update-components-actor, .feed-shared-actor';

const TEXT_SELECTOR = [
  '[data-testid="expandable-text-box"]',
  '[data-view-name="feed-commentary"]',
  '.update-components-text',
  '.feed-shared-update-v2__description',
  '.feed-shared-inline-show-more-text',
].join(', ');

const IMAGE_SELECTOR = '[data-view-name="feed-update-image"] img, .update-components-image img, .feed-shared-image img';

const SKIP_IMAGE = '.update-components-actor, .feed-shared-actor, [data-view-name="feed-actor-image"], .social-details-social-counts, .reactions-react-button, .social-details-reactors-face-pile';

const URN_IN_TEXT = /urn:li:(activity|share|ugcPost):(\d+)/;

/*
 * The 2026 feed, search results and single post page. A card carries no post id in its markup. The
 * feed's ⋯ menu has an "Embed this post" link with the id. Search results offer only "Copy link to
 * post", after which LinkedIn's own message links to the post. Icons are matched by id so the
 * interface language does not matter.
 */
const CARD_SELECTOR = '[role="listitem"][componentkey^="update-card-focus"]';
const CARD_COMMENT_ICON = 'svg[id^="comment-outline"]';
const CARD_SEND_ICON = 'svg[id^="paper-plane"]';
const CARD_MENU_ICON = 'svg[id^="ellipses-horizontal"]';
const CARD_ACTOR_NAME = '[role="group"] a div[aria-label]';
const CARD_MEDIA = /\/dms\/image\/(?:v2\/)?[^/]+\/(?:feedshare|image-shrink|articleshare)/;
const MENU_SELECTOR = '[role="menu"]';
const EMBED_LINK = 'a[href*="/preload/embed-modal/"]';
const COPY_ICON = 'svg[id^="link-outline"]';
const NOTICE_SELECTOR = '[role="alert"]';
const NOTICE_CLOSE_ICON = 'svg[id^="xmark"]';
const NOTICE_RETRY_MS = 700;
const NOTICE_CLOSE_TRIES = 6;
const NOT_A_HEADLINE = /^(?:[·•]|\d+\s?(?:s|m|h|d|w|mo|yr)\b.*|promoted|[\d,.]+ followers)?$/i;

const SOCIAL_LABEL = /comment|repost|republish|react|like|send|تعليق|إعادة النشر|اعادة النشر|إعجاب|اعجاب|إرسال|ارسال/i;

const BLOCK_TAGS = new Set(['P', 'LI', 'H1', 'H2', 'H3', 'BLOCKQUOTE']);

export function findPostRoots(doc) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return [];
  const found = [...doc.querySelectorAll(CARD_SELECTOR)].filter((card) => cardActionBar(card));
  for (const node of doc.querySelectorAll(ROOT_SELECTOR)) {
    if (!getActivityUrn(node) || found.includes(node)) continue;
    found.push(node);
  }
  return found.filter((node) => !found.some((other) => other !== node && other.contains(node)));
}

export function getActivityUrn(root) {
  // Links inside a card can point at other posts, so a card's id is never guessed from them.
  if (!isElement(root) || isCard(root)) return null;
  const own = ownActivityUrn(root);
  if (own) return own;
  for (const node of root.querySelectorAll('[data-urn], [data-id], [componentkey], a[href]')) {
    if (hasCloserPostShell(root, node)) continue;
    const urn = ownActivityUrn(node);
    if (urn) return urn;
  }
  return null;
}

/**
 * Call only from the user's click: for a card it opens the post's ⋯ menu. With an embed link the id
 * is read and the menu closed again. Without one it presses "Copy link to post", which replaces the
 * clipboard, and reads the link LinkedIn then shows. Returns { urn, url } (urn is null for a copied
 * link), or null when neither way works.
 */
export async function readPostLink(root, { timeout = 2500, interval = 50 } = {}) {
  if (!isElement(root) || !isCard(root)) return linkFromUrn(getActivityUrn(root));
  const toggle = root.querySelector(CARD_MENU_ICON)?.closest('button');
  if (!toggle) return null;
  const doc = root.ownerDocument;
  const wait = { timeout, interval };
  const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
  // A menu that was already on the page belongs to another post.
  const others = new Set(wasOpen ? [] : doc.querySelectorAll(MENU_SELECTOR));
  if (!wasOpen) toggle.click();
  const menu = await waitFor(() => [...doc.querySelectorAll(MENU_SELECTOR)]
    .find((node) => !others.has(node) && node.querySelector(`${EMBED_LINK}, ${COPY_ICON}`)), wait);
  const embed = menu?.querySelector(EMBED_LINK);
  const link = embed ? linkFromUrn(urnFromEmbedLink(embed)) : await copiedLink(menu, wait);
  if (!wasOpen && toggle.isConnected && toggle.getAttribute('aria-expanded') === 'true') toggle.click();
  return link;
}

function linkFromUrn(urn) {
  const url = postUrl(urn);
  return url ? { urn, url } : null;
}

async function copiedLink(menu, wait) {
  const item = menu?.querySelector(COPY_ICON)?.closest('[role="menuitem"]');
  if (!item) return null;
  const doc = menu.ownerDocument;
  // Messages already showing may link to another post.
  const earlier = new Set(doc.querySelectorAll(`${NOTICE_SELECTOR} a[href]`));
  item.click();
  const found = await waitFor(() => [...doc.querySelectorAll(`${NOTICE_SELECTOR} a[href]`)]
    .filter((anchor) => !earlier.has(anchor))
    .map((anchor) => ({ anchor, url: urlFromNotice(anchor) }))
    .find((candidate) => candidate.url), wait);
  if (!found) return null;
  closeNotice(found.anchor.closest(NOTICE_SELECTOR), NOTICE_CLOSE_TRIES);
  return { urn: null, url: found.url };
}

/** LinkedIn ignores its close button for a moment after the message appears, so try until it is gone. */
function closeNotice(notice, tries) {
  if (!tries) return;
  setTimeout(() => {
    if (!notice.isConnected) return;
    notice.querySelector(NOTICE_CLOSE_ICON)?.closest('button')?.click();
    closeNotice(notice, tries - 1);
  }, NOTICE_RETRY_MS);
}

/** The "View post" link goes through LinkedIn's /safety/go/?url=<the post's link>. */
function urlFromNotice(anchor) {
  try {
    const href = new URL(anchor.getAttribute('href'), 'https://www.linkedin.com');
    const target = href.searchParams.get('url') || href.href;
    if (!singlePostUrl(target)) return null;
    const url = new URL(target);
    return `${url.origin}${url.pathname}`;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

async function waitFor(find, { timeout, interval }) {
  for (let waited = 0; waited <= timeout; waited += interval) {
    await new Promise((resolve) => setTimeout(resolve, interval));
    const result = find();
    if (result) return result;
  }
  return null;
}

export function postUrl(urn) {
  const value = typeof urn === 'string' ? urn.trim() : '';
  if (!URN_PATTERN.test(value)) return null;
  return `https://www.linkedin.com/feed/update/${value}/`;
}

/** LinkedIn ids are snowflakes: timestamp ms is the id shifted right by 22 bits. */
export function publishedAtFromId(id) {
  const raw = typeof id === 'string' || typeof id === 'number' ? String(id).trim() : '';
  if (!/^\d+$/.test(raw)) return null;
  let ms;
  try {
    ms = Number(BigInt(raw) >> 22n);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
  if (!Number.isSafeInteger(ms) || ms <= 0) return null;
  return new Date(ms).toISOString();
}

export function expandSeeMore(root) {
  if (!isElement(root)) return false;
  const button = [...root.querySelectorAll(SEE_MORE_SELECTOR)].filter((node) => !belowCardActions(root, node)).find(isCollapsedToggle);
  if (!button) return false;
  button.click();
  return true;
}

export function extractText(root) {
  if (!isElement(root)) return '';
  const blocks = outermost(root, TEXT_SELECTOR).filter((node) => !belowCardActions(root, node));
  if (!blocks.length) return '';
  return tidyPost(blocks.map(readText).filter(Boolean).join('\n\n'));
}

export function extractAuthor(root) {
  const empty = { name: '', title: '', profile_url: null, avatar_url: null };
  if (!isElement(root)) return empty;
  if (isCard(root)) return cardAuthor(root) || empty;
  const actor = [...root.querySelectorAll(ACTOR_SELECTOR)].find((node) => !insideNestedPost(root, node));
  if (!actor) return authorFromCard(root);
  return {
    name: actorName(actor),
    title: tidyInline(actor.querySelector('.update-components-actor__description, .feed-shared-actor__description')?.textContent || ''),
    profile_url: profileFromActor(actor),
    avatar_url: avatarFromActor(actor),
  };
}

export function extractImages(root) {
  if (!isElement(root)) return [];
  const urls = [];
  const images = isCard(root) ? cardImages(root) : root.querySelectorAll(IMAGE_SELECTOR);
  for (const img of images) {
    if (img.closest(SKIP_IMAGE)) continue;
    const url = imageUrl(img);
    if (!url || urls.includes(url)) continue;
    urls.push(url);
    if (urls.length === 10) break;
  }
  return urls;
}

export function findActionBar(root) {
  if (!isElement(root)) return null;
  if (isCard(root)) return cardActionBar(root);
  const bars = [...root.querySelectorAll(ACTION_SELECTOR)].filter((bar) => !insideNestedPost(root, bar));
  return bars[0] || socialActionRow(root);
}

/** The row child our button goes after, so it sits with the actions and not after the counters. */
export function findInsertionPoint(bar) {
  if (!isElement(bar)) return null;
  const icon = bar.querySelector(CARD_SEND_ICON) || bar.querySelector(CARD_COMMENT_ICON);
  if (!icon) return null;
  return [...bar.children].find((child) => child.contains(icon)) || null;
}

export function extractPost(root, urn = getActivityUrn(root)) {
  const id = typeof urn === 'string' ? urn.slice(urn.lastIndexOf(':') + 1) : '';
  return {
    urn,
    source_url: postUrl(urn),
    content_text: extractText(root),
    author: extractAuthor(root),
    image_urls: extractImages(root),
    published_at: publishedAtFromId(id),
  };
}

function isElement(node) {
  return Boolean(node) && node.nodeType === 1;
}

function isCard(node) {
  return node.matches(CARD_SELECTOR);
}

function cardActionBar(card) {
  return card.querySelector(CARD_COMMENT_ICON)?.closest('button')?.parentElement || null;
}

/** Comment previews sit after the action row; they are not part of the post. */
function belowCardActions(root, node) {
  if (!isCard(root)) return false;
  const bar = cardActionBar(root);
  return Boolean(bar) && Boolean(bar.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING);
}

function cardImages(card) {
  return [...card.querySelectorAll('img')].filter((img) => !belowCardActions(card, img) && CARD_MEDIA.test(img.getAttribute('src') || ''));
}

/** The "X commented on this" line above a post has no named group, so the first group is the author. */
function cardAuthor(card) {
  const label = card.querySelector(CARD_ACTOR_NAME);
  if (!label || belowCardActions(card, label)) return null;
  const link = label.closest('a');
  const href = link.getAttribute('href');
  const avatar = [...card.querySelectorAll('a[href]')]
    .filter((node) => node.getAttribute('href') === href)
    .map((node) => node.querySelector('img'))
    .find(Boolean);
  const headline = [...label.closest('[role="group"]').querySelectorAll('p')]
    .filter((p) => !label.contains(p) && !p.closest('[role="button"]'))
    .map((p) => tidyInline(p.textContent || ''))
    .find((text) => !NOT_A_HEADLINE.test(text));
  return {
    name: tidyInline(label.querySelector('p')?.textContent || label.getAttribute('aria-label') || ''),
    title: headline || '',
    profile_url: profileFromActor(link),
    avatar_url: avatar ? avatarFromNode(avatar) : null,
  };
}

function urnFromEmbedLink(link) {
  try {
    const target = new URL(link.getAttribute('href'), 'https://www.linkedin.com').searchParams.get('targetUrn') || '';
    return URN_PATTERN.test(target) ? target : null;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

function ownActivityUrn(node) {
  if (!isElement(node)) return null;
  for (const attr of ['data-urn', 'data-id', 'componentkey']) {
    const urn = urnFromText(node.getAttribute(attr));
    if (urn) return urn;
  }
  if (node.tagName === 'A') return urnFromText(node.getAttribute('href'));
  return null;
}

function urnFromText(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) return null;
  if (URN_PATTERN.test(text)) return text;
  const embedded = text.match(URN_IN_TEXT);
  if (embedded) return `urn:li:${embedded[1]}:${embedded[2]}`;
  try {
    const url = new URL(text, 'https://www.linkedin.com');
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) return null;
    const slug = `${url.pathname}`.match(/-activity-(\d{8,})(?:-|$)/);
    if (slug) return `urn:li:activity:${slug[1]}`;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
  return null;
}

function isPostShell(node) {
  if (!isElement(node)) return false;
  if (node.getAttribute('data-view-name') === 'feed-full-update') return true;
  return node.matches?.('.feed-shared-update-v2, .occludable-update, article') === true;
}

function hasCloserPostShell(root, node) {
  let parent = node.parentElement;
  while (parent && parent !== root) {
    if (isPostShell(parent)) return true;
    parent = parent.parentElement;
  }
  return false;
}

function insideNestedPost(root, node) {
  const rootUrn = ownActivityUrn(root) || getActivityUrn(root);
  let parent = node.parentElement;
  while (parent && parent !== root) {
    const urn = ownActivityUrn(parent) || (isPostShell(parent) ? getActivityUrn(parent) : null);
    const wrappedSamePost = Boolean(urn) && urn === rootUrn;
    if (urn && !wrappedSamePost && isPostShell(parent)) return true;
    parent = parent.parentElement;
  }
  return false;
}

function socialActionRow(root) {
  const buttons = [...root.querySelectorAll('button')].filter((button) => isSocialAction(button) && !insideNestedPost(root, button));
  if (!buttons.length) return null;
  let node = buttons[0].parentElement;
  while (node && node !== root) {
    const inside = buttons.filter((button) => node.contains(button));
    if (inside.length >= 2) {
      const parent = node.parentElement;
      const parentInside = parent && parent !== root ? buttons.filter((button) => parent.contains(button)) : inside;
      if (parent && parent !== root && parentInside.length === inside.length) {
        node = parent;
        continue;
      }
      return node;
    }
    node = node.parentElement;
  }
  return buttons[0].parentElement;
}

function isSocialAction(button) {
  const label = `${button.getAttribute('aria-label') || ''}`.trim();
  const text = `${button.textContent || ''}`.replace(/\s+/g, ' ').trim();
  const value = label || text;
  if (/see more|see less|عرض المزيد|المزيد من التعليقات/i.test(value)) return false;
  return SOCIAL_LABEL.test(value);
}

function authorFromCard(root) {
  const empty = { name: '', title: '', profile_url: null, avatar_url: null };
  const image = [...root.querySelectorAll('[data-view-name="feed-actor-image"]')].find((node) => !insideNestedPost(root, node));
  if (!image) return empty;
  const actorLink = image.closest('a');
  const info = actorLink?.nextElementSibling?.tagName === 'A' ? actorLink.nextElementSibling : null;
  const paragraphs = info ? [...info.querySelectorAll('p')] : [];
  const scope = info || actorLink || image.parentElement || root;
  return {
    name: tidyInline(paragraphs[0]?.textContent || '').replace(/\s*[•·|]\s*(?:1st|2nd|3rd)\+?.*$/i, '').trim(),
    title: tidyInline(paragraphs[1]?.textContent || ''),
    profile_url: profileFromActor(scope),
    avatar_url: avatarFromNode(image),
  };
}

function avatarFromNode(node) {
  const img = node.tagName === 'IMG' ? node : node.querySelector('img');
  const src = img?.getAttribute('src') || '';
  return isLicdnMediaUrl(src) ? src : null;
}

function outermost(root, selector) {
  const nodes = [...root.querySelectorAll(selector)];
  return nodes.filter((node) => !nodes.some((other) => other !== node && other.contains(node)));
}

function isCollapsedToggle(button) {
  if (button.getAttribute('aria-expanded') === 'true') return false;
  const label = `${button.getAttribute('aria-label') || ''} ${button.textContent || ''}`.toLowerCase();
  return !label.includes('see less') && !label.includes('عرض أقل');
}

function actorName(actor) {
  const nameEl = actor.querySelector('.update-components-actor__name')
    || actor.querySelector('.update-components-actor__title');
  if (!nameEl) return '';
  const visible = nameEl.querySelector('[aria-hidden="true"]') || nameEl;
  const clone = visible.cloneNode(true);
  clone.querySelectorAll('.update-components-actor__supplementary-actor-info, .visually-hidden').forEach((node) => node.remove());
  return tidyInline(clone.textContent || '').replace(/\s*[•·|]\s*(?:1st|2nd|3rd)\+?.*$/i, '').trim();
}

function profileFromActor(actor) {
  const links = actor.tagName === 'A' ? [actor, ...actor.querySelectorAll('a[href]')] : [...actor.querySelectorAll('a[href]')];
  for (const link of links) {
    const profile = normalizeLinkedInProfileUrl(link.getAttribute('href'));
    if (profile) return profile;
  }
  return null;
}

function avatarFromActor(actor) {
  const img = actor.querySelector('.update-components-actor__avatar img, .feed-shared-actor__avatar img, img.update-components-actor__avatar-image, img.presence-entity__image, img');
  const src = img?.getAttribute('src') || '';
  return isLicdnMediaUrl(src) ? src : null;
}

function imageUrl(img) {
  const fromSet = largestLicdn(img.getAttribute('srcset') || '');
  if (fromSet) return fromSet;
  const src = img.getAttribute('src') || '';
  return isLicdnMediaUrl(src) ? src : null;
}

function largestLicdn(srcset) {
  let best = null;
  let bestScore = -1;
  for (const part of srcset.split(',')) {
    const bits = part.trim().split(/\s+/);
    if (!bits[0] || !isLicdnMediaUrl(bits[0])) continue;
    const score = descriptorScore(bits[1]);
    if (score >= bestScore) {
      best = bits[0];
      bestScore = score;
    }
  }
  return best;
}

function descriptorScore(descriptor) {
  if (!descriptor) return 1;
  if (descriptor.endsWith('w')) return Number.parseFloat(descriptor) || 0;
  if (descriptor.endsWith('x')) return (Number.parseFloat(descriptor) || 0) * 10000;
  return 0;
}

function readText(node) {
  const clone = node.cloneNode(true);
  clone.querySelectorAll('button, script, style, svg, .visually-hidden, .see-more').forEach((el) => el.remove());
  return tidyPost(walkText(clone));
}

function walkText(node) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  if (node.tagName === 'BR') return '\n';
  let out = '';
  if (BLOCK_TAGS.has(node.tagName)) out += '\n';
  for (const child of node.childNodes) out += walkText(child);
  if (BLOCK_TAGS.has(node.tagName)) out += '\n';
  return out;
}

function tidyPost(text) {
  return text
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]*…[ \t]*see more[ \t]*/gi, ' ')
    .replace(/[ \t]*\.\.\.[ \t]*see more[ \t]*/gi, ' ')
    .replace(/[ \t]*…[ \t]*more[ \t]*/gi, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function tidyInline(text) {
  return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

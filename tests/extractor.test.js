// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import {
  expandSeeMore,
  extractAuthor,
  extractImages,
  extractPost,
  extractText,
  findActionBar,
  findInsertionPoint,
  findPostRoots,
  getActivityUrn,
  postUrl,
  publishedAtFromId,
  readPostLink,
} from '../extension/extractor.js';

const TEXT_URN = 'urn:li:activity:7372632879018717184';
const IMAGE_URN = 'urn:li:activity:7268833360417337345';

const fixtureDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');

function load(name) {
  const html = readFileSync(join(fixtureDir, name), 'utf8');
  return new DOMParser().parseFromString(html, 'text/html');
}

function onlyRoot(doc) {
  const roots = findPostRoots(doc);
  expect(roots).toHaveLength(1);
  return roots[0];
}

describe('a text post with see more', () => {
  const doc = load('text-post.html');
  const root = onlyRoot(doc);

  it('ignores comments and reads the activity urn', () => {
    expect(getActivityUrn(root)).toBe(TEXT_URN);
    expect(postUrl(TEXT_URN)).toBe(`https://www.linkedin.com/feed/update/${TEXT_URN}/`);
  });

  it('keeps the post text and drops the see-more control and hashtag url', () => {
    expect(extractText(root)).toBe(
      'Boundary values catch off-by-one mistakes.\n\nUse a decision table when rules collide.\n#ISTQB',
    );
  });

  it('clicks the collapsed see-more control', () => {
    const button = root.querySelector('button.see-more');
    let clicked = false;
    button.addEventListener('click', () => {
      clicked = true;
    });
    expect(expandSeeMore(root)).toBe(true);
    expect(clicked).toBe(true);
  });

  it('reads one author name, a normalised profile, and the avatar', () => {
    expect(extractAuthor(root)).toEqual({
      name: 'Ahmed Ali',
      title: 'QA Lead at Acme',
      profile_url: 'https://www.linkedin.com/in/ahmed-ali/',
      avatar_url: 'https://media.licdn.com/dms/image/v2/D4D03AQAvatar/profile-displayphoto-shrink_100_100/0/1?e=1&v=beta&t=a',
    });
  });

  it('has no post images', () => {
    expect(extractImages(root)).toEqual([]);
  });

  it('finds the social action bar', () => {
    const bar = findActionBar(root);
    expect(bar.classList.contains('feed-shared-social-action-bar')).toBe(true);
    expect(bar.querySelector('[aria-label="Comment"]')).not.toBeNull();
  });

  it('combines the post and the snowflake time', () => {
    expect(extractPost(root)).toMatchObject({
      urn: TEXT_URN,
      source_url: postUrl(TEXT_URN),
      published_at: '2025-09-13T14:10:55.253Z',
      content_text: expect.stringContaining('#ISTQB'),
    });
  });
});

describe('a post with several images', () => {
  const root = onlyRoot(load('images-post.html'));

  it('uses the outer update when the urn is repeated on the wrapper', () => {
    expect(getActivityUrn(root)).toBe(IMAGE_URN);
    expect(root.classList.contains('occludable-update')).toBe(true);
    expect(extractAuthor(root).name).toBe('Sara Hassan');
  });

  it('keeps ten licdn images, the largest srcset candidate, and drops avatars, reactions, and other hosts', () => {
    const images = extractImages(root);
    expect(images).toHaveLength(10);
    expect(images[0]).toBe('https://media.licdn.com/dms/image/v2/AAA/feedshare-shrink_1280/0/1280.jpg?e=1');
    expect(images[1]).toBe('https://media-exp1.licdn.com/dms/image/ok.jpg?e=1');
    expect(images).toContain('https://media.licdn.com/dms/image/v2/keep-10.jpg');
    expect(images).not.toContain('https://media.licdn.com/dms/image/v2/keep-11.jpg');
    expect(images.some((url) => url.includes('example.com') || url.includes('reaction') || url.includes('avatar') || url.startsWith('http://'))).toBe(false);
  });
});

describe('a company reshare', () => {
  const doc = load('company-reshare.html');
  const root = onlyRoot(doc);

  it('sends the outer company post, not the nested author', () => {
    expect(getActivityUrn(root)).toBe(IMAGE_URN);
    expect(extractAuthor(root)).toMatchObject({
      name: 'Acme Testing',
      title: '12,480 followers',
      profile_url: 'https://www.linkedin.com/company/acme-testing/',
      avatar_url: 'https://media.licdn.com/dms/image/v2/company-logo.png',
    });
  });

  it('reads the nested urn on its own element and keeps its image with both texts', () => {
    const nested = doc.querySelector('.feed-shared-update-v2--nested');
    expect(getActivityUrn(nested)).toBe('urn:li:ugcPost:7268833360417337999');
    expect(postUrl(getActivityUrn(nested))).toBe(
      'https://www.linkedin.com/feed/update/urn:li:ugcPost:7268833360417337999/',
    );
    expect(extractText(root)).toBe('Sharing this checklist.\n\nDecision tables for exam design.');
    expect(extractImages(root)).toEqual(['https://media.licdn.com/dms/image/v2/nested-checklist.jpg']);
  });

  it('puts the button on the outer action bar', () => {
    const bar = findActionBar(root);
    expect(bar.querySelector('[aria-label="Comment"]')).not.toBeNull();
    expect(bar.closest('.feed-shared-update-v2--nested')).toBeNull();
  });
});

describe('the 2026 feed card', () => {
  const doc = load('feed-2026.html');
  const root = onlyRoot(doc);

  it('reads the activity id from the post permalink when the card has no data-urn', () => {
    expect(root.getAttribute('data-view-name')).toBe('feed-full-update');
    expect(root.hasAttribute('data-urn')).toBe(false);
    expect(getActivityUrn(root)).toBe(TEXT_URN);
    expect(postUrl(getActivityUrn(root))).toBe(`https://www.linkedin.com/feed/update/${TEXT_URN}/`);
  });

  it('puts the button on the row of comment and repost, not the comments link', () => {
    const bar = findActionBar(root);
    expect(bar.querySelector('[aria-label="Comment"]')).not.toBeNull();
    expect(bar.querySelector('[aria-label="Repost"]')).not.toBeNull();
    expect(bar.textContent).not.toContain('See 10 more comments');
    expect(bar.classList.contains('feed-shared-social-action-bar')).toBe(false);
  });

  it('reads the author, the text, and skips the actor photo', () => {
    expect(extractAuthor(root)).toMatchObject({
      name: 'Sample Author',
      title: 'Software & Data Solutions Architect',
      profile_url: 'https://www.linkedin.com/in/sample-author/',
      avatar_url: 'https://media.licdn.com/dms/image/v2/author.jpg',
    });
    expect(extractText(root)).toContain('Quality Assurance');
    expect(extractImages(root)).toEqual(['https://media.licdn.com/dms/image/v2/job.png']);
  });
});

describe('a component key that still carries the urn', () => {
  it('accepts the urn embedded in componentkey', () => {
    const doc = new DOMParser().parseFromString(
      '<div data-view-name="feed-full-update" componentkey="expanded-urn:li:share:7268833360417337111-FeedType"></div>',
      'text/html',
    );
    expect(getActivityUrn(onlyRoot(doc))).toBe('urn:li:share:7268833360417337111');
  });
});

describe('urns and snowflake times', () => {
  it.each([
    'urn:li:activity:7372632879018717184',
    'urn:li:share:7268833360417337111',
    'urn:li:ugcPost:7268833360417337999',
  ])('accepts %s', (urn) => {
    const doc = new DOMParser().parseFromString(
      `<div class="feed-shared-update-v2" data-urn="${urn}"></div>`,
      'text/html',
    );
    const root = onlyRoot(doc);
    expect(getActivityUrn(root)).toBe(urn);
    expect(postUrl(urn)).toBe(`https://www.linkedin.com/feed/update/${urn}/`);
  });

  it.each(['urn:li:comment:99', 'urn:li:activity:abc', ''])('rejects %s', (urn) => {
    expect(postUrl(urn)).toBeNull();
  });

  it.each([
    ['7372632879018717184', '2025-09-13T14:10:55.253Z'],
    ['7268833360417337345', '2024-12-01T03:48:41.516Z'],
  ])('shifts snowflake %s to %s', (id, iso) => {
    expect(publishedAtFromId(id)).toBe(iso);
  });

  it.each(['nope', '', '0', '12.5'])('rejects an id that is not a whole snowflake (%s)', (id) => {
    expect(publishedAtFromId(id)).toBeNull();
  });
});

describe('missing markup', () => {
  it('returns empty values instead of throwing', () => {
    const doc = new DOMParser().parseFromString('<p>No posts</p>', 'text/html');
    const orphan = doc.body;
    expect(findPostRoots(doc)).toEqual([]);
    expect(getActivityUrn(orphan)).toBeNull();
    expect(extractText(orphan)).toBe('');
    expect(extractImages(orphan)).toEqual([]);
    expect(findActionBar(orphan)).toBeNull();
    expect(expandSeeMore(orphan)).toBe(false);
    expect(extractAuthor(orphan)).toEqual({ name: '', title: '', profile_url: null, avatar_url: null });
  });

  it('does not click a control that already says see less', () => {
    const doc = new DOMParser().parseFromString(
      '<div class="feed-shared-update-v2" data-urn="urn:li:activity:7372632879018717184"><button class="see-more" aria-expanded="true">see less</button></div>',
      'text/html',
    );
    const root = onlyRoot(doc);
    let clicked = false;
    root.querySelector('button').addEventListener('click', () => {
      clicked = true;
    });
    expect(expandSeeMore(root)).toBe(false);
    expect(clicked).toBe(false);
  });

  it('drops a ghost avatar that is not on a media host', () => {
    const doc = new DOMParser().parseFromString(
      `<div class="feed-shared-update-v2" data-urn="urn:li:activity:10">
        <div class="update-components-actor">
          <a href="https://www.linkedin.com/in/ghost/"><span class="update-components-actor__name"><span aria-hidden="true">Ghost</span></span></a>
          <img src="https://static.licdn.com/aero-v1/sc/h/ghost-person">
        </div>
      </div>`,
      'text/html',
    );
    expect(extractAuthor(onlyRoot(doc)).avatar_url).toBeNull();
  });
});


describe('a feed card without a post id in its markup', () => {
  const card = () => onlyRoot(load('feed-card.html'));

  /** Behaves like LinkedIn: the ⋯ button toggles a menu rendered outside the card. */
  function wireMenu(root, urn) {
    const doc = root.ownerDocument;
    const toggle = root.querySelector('[aria-label^="Open control menu"]');
    toggle.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') === 'true') {
        doc.querySelector('[data-own]').remove();
        toggle.setAttribute('aria-expanded', 'false');
        return;
      }
      const link = urn ? `<a href="https://www.linkedin.com/preload/embed-modal/?targetUrn=${encodeURIComponent(urn)}">Embed this post</a>` : '';
      doc.body.insertAdjacentHTML('beforeend', `<div role="menu" data-own>${link}</div>`);
      toggle.setAttribute('aria-expanded', 'true');
    });
    return toggle;
  }

  it('is found, and its id is not guessed from a link inside the text', () => {
    const root = card();
    expect(getActivityUrn(root)).toBeNull();
    expect(findActionBar(root).className).toBe('action-row');
    expect(findInsertionPoint(findActionBar(root)).getAttribute('aria-label')).toBe('Send');
  });

  it('reads the author, text and images of the post only', () => {
    const root = card();
    expect(extractAuthor(root)).toEqual({
      name: 'Nour Author',
      title: 'QA Lead at Example Co',
      profile_url: 'https://www.linkedin.com/in/nour-author/',
      avatar_url: 'https://media.licdn.com/dms/image/v2/B/profile-displayphoto-scale_100/x',
    });
    expect(extractText(root)).toBe('Boundary values first.\n\nThen partitions, see this.');
    expect(extractImages(root)).toEqual(['https://media.licdn.com/dms/image/v2/C/feedshare-shrink_800/x']);
  });

  it('takes the id from the embed link in its own menu and closes the menu', async () => {
    const root = card();
    const doc = root.ownerDocument;
    doc.body.insertAdjacentHTML('beforeend', '<div role="menu"><a href="/preload/embed-modal/?targetUrn=urn%3Ali%3Ashare%3A999">another post</a></div>');
    const toggle = wireMenu(root, 'urn:li:share:7372632879018717184');
    const { urn, url } = await readPostLink(root, { timeout: 100, interval: 5 });
    expect(urn).toBe('urn:li:share:7372632879018717184');
    expect(url).toBe('https://www.linkedin.com/feed/update/urn:li:share:7372632879018717184/');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(extractPost(root, urn).source_url).toBe('https://www.linkedin.com/feed/update/urn:li:share:7372632879018717184/');
  });

  /** Search results: no embed link, only "Copy link to post", then LinkedIn's message with the link. */
  function wireCopyMenu(root, target) {
    const doc = root.ownerDocument;
    const toggle = root.querySelector('svg[id^="ellipses-horizontal"]').closest('button');
    const menu = doc.createElement('div');
    menu.setAttribute('role', 'menu');
    menu.innerHTML = '<div role="menuitem"><svg id="link-outline-medium"></svg>Copy link to post</div>';
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'true');
      doc.body.append(menu);
    });
    menu.firstElementChild.addEventListener('click', () => {
      menu.remove();
      toggle.setAttribute('aria-expanded', 'false');
      doc.body.insertAdjacentHTML('beforeend', `<div role="alert" class="new">Link copied. <a href="/safety/go/?url=${encodeURIComponent(target)}">View post</a><button><svg id="xmark-outline-small"></svg></button></div>`);
      const notice = doc.querySelector('.new');
      notice.querySelector('button').addEventListener('click', () => notice.remove());
    });
    return toggle;
  }

  it('takes the copied link where there is no embed link, and closes the notice', async () => {
    const root = card();
    const doc = root.ownerDocument;
    doc.body.insertAdjacentHTML('beforeend', '<div role="alert"><a href="/safety/go/?url=https%3A%2F%2Flnkd.in%2Fp%2Folder">View post</a></div>');
    wireCopyMenu(root, 'https://lnkd.in/p/sampleID?utm_source=share');
    const link = await readPostLink(root, { timeout: 100, interval: 5 });
    expect(link).toEqual({ urn: null, url: 'https://lnkd.in/p/sampleID' });
    await vi.waitFor(() => expect(doc.querySelectorAll('[role="alert"]')).toHaveLength(1), { timeout: 2000 });
  });

  it('refuses a notice link that is not one post', async () => {
    const root = card();
    wireCopyMenu(root, 'https://example.com/p/abc');
    expect(await readPostLink(root, { timeout: 30, interval: 5 })).toBeNull();
  });

  it('returns null when the post cannot be embedded', async () => {
    const root = card();
    const toggle = wireMenu(root, null);
    expect(await readPostLink(root, { timeout: 30, interval: 5 })).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});

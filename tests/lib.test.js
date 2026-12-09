import { describe, expect, it } from 'vitest';
import {
  buildCaptureBody,
  communityPostHref,
  deviceName,
  isLicdnMediaUrl,
  linkedInPostUrl,
  mapCaptureResponse,
  badgeLabel,
  mapCheckResponse,
  messageFromApiBody,
  normalizeLinkedInProfileUrl,
  readLogin,
  sessionRecord,
  singlePostUrl,
  avatarLink,
  canProxyAvatar,
  siteOriginFromApiBase,
  suggestPageUrl,
  uninstallUrl,
  compareVersions,
  readReleaseInfo,
  updateStatus,
  updateToast,
} from '../extension/lib.js';

const ORIGIN = 'https://istqb.top';
const POST = 'https://www.linkedin.com/feed/update/urn:li:activity:7372632879018717184/';
const TOKEN = '1|abcdefghijklmnopqrstuvwxyz123456';
const KEY = 'uninstall-key-0123456789abcdef';

describe('API base and site origin', () => {
  it.each([
    ['https://istqb.top/laravel-backend/public/api', 'https://istqb.top'],
    ['https://istqb.top/api', 'https://istqb.top'],
    ['http://127.0.0.1:8000/laravel-backend/public/api', 'http://127.0.0.1:8000'],
    ['https://example.com/custom/api', 'https://example.com/custom'],
  ])('derives the site origin from %s', (apiBase, origin) => {
    expect(siteOriginFromApiBase(apiBase)).toBe(origin);
  });

  it('builds the suggest page and the uninstall URL from the API base', () => {
    expect(suggestPageUrl('https://istqb.top/laravel-backend/public/api', POST)).toBe(
      `${ORIGIN}/community/suggest?url=${encodeURIComponent(POST)}`,
    );
    expect(uninstallUrl('https://istqb.top/api', 'a+b/c=')).toBe(
      'https://istqb.top/api/community/extension/uninstalled?k=a%2Bb%2Fc%3D',
    );
    expect(communityPostHref(ORIGIN, 42)).toBe(`${ORIGIN}/community?post=42`);
    expect(communityPostHref(ORIGIN, 'nope')).toBeNull();
  });
});

describe('device name', () => {
  it('stays within 60 characters', () => {
    expect(deviceName('')).toBe('Chrome on Unknown');
    expect(deviceName('x'.repeat(50))).toHaveLength(60);
    expect(deviceName('x'.repeat(51))).toBe(`Chrome on ${'x'.repeat(50)}`);
  });
});

describe('LinkedIn URLs the API will accept', () => {
  it.each([
    [POST, true],
    ['https://www.linkedin.com/posts/ahmed-ali_testing-activity-7268833360417337345-x9Qb', true],
    ['https://lnkd.in/abc', true],
    ['https://cdn.example.com/secret.png', false],
    ['http://www.linkedin.com/feed/update/urn:li:activity:7268833360417337345/', false],
  ])('post url %s → %s', (url, accepted) => {
    expect(linkedInPostUrl(url)).toBe(accepted);
  });

  it.each([
    ['https://media.licdn.com/dms/image/v2/post.png', true],
    ['https://media-exp1.licdn.com/dms/image/ok.jpg', true],
    ['https://static.licdn.com/aero-v1/sc/h/ghost', false],
    ['https://dms.licdn.com/secret.png', false],
    ['http://media.licdn.com/big.jpg', false],
    ['https://user:pass@media.licdn.com/x.png', false],
    ['https://media.licdn.com.evil.com/x.png', false],
  ])('media url %s → %s', (url, accepted) => {
    expect(isLicdnMediaUrl(url)).toBe(accepted);
  });

  it.each([
    ['https://eg.linkedin.com/in/Ahmed-Ali/?trk=x', 'https://www.linkedin.com/in/Ahmed-Ali/'],
    ['https://www.linkedin.com/company/acme-testing/posts/?feedView=all', 'https://www.linkedin.com/company/acme-testing/'],
    ['https://www.linkedin.com/in/ahmed-ali/recent-activity/', 'https://www.linkedin.com/in/ahmed-ali/'],
    ['http://www.linkedin.com/in/ahmed-ali/', null],
    ['https://www.linkedin.com/school/acme/', null],
  ])('normalises %s', (input, expected) => {
    expect(normalizeLinkedInProfileUrl(input)).toBe(expected);
  });
});

describe('avatarLink', () => {
  it.each([
    ['https://istqb.top/storage/avatars/a.jpg', 'https://istqb.top/storage/avatars/a.jpg'],
    ['http://istqb.top/a.jpg', ''],
    ['data:image/png;base64,AAAA', ''],
    ['javascript:alert(1)', ''],
    [null, ''],
  ])('%s → %s', (input, expected) => {
    expect(avatarLink(input)).toBe(expected);
  });
});

describe('canProxyAvatar', () => {
  it('allows the Google photo hosts the popup cannot load directly', () => {
    expect(canProxyAvatar('https://lh3.googleusercontent.com/a/photo')).toBe(true);
    expect(canProxyAvatar('https://istqb.top/storage/avatars/a.jpg')).toBe(true);
    expect(canProxyAvatar('https://media.licdn.com/dms/image/v2/face.jpg')).toBe(false);
    expect(canProxyAvatar('http://lh3.googleusercontent.com/a/photo')).toBe(false);
  });
});

describe('singlePostUrl', () => {
  it.each([
    ['https://www.linkedin.com/posts/nada_istqb-activity-7268833360417337345-x9Qb', true],
    ['https://www.linkedin.com/feed/update/urn:li:activity:7268833360417337345/', true],
    ['https://lnkd.in/dAbc123', true],
    ['https://www.linkedin.com/feed/', false],
    ['https://www.linkedin.com/feed/foryou/', false],
    ['https://www.linkedin.com/in/nada/', false],
    ['https://example.com/posts/x', false],
    ['', false],
  ])('%s → %s', (input, expected) => {
    expect(singlePostUrl(input)).toBe(expected);
  });
});

describe('login and session', () => {
  it('keeps the token fields and drops a password the response must not store', () => {
    const login = readLogin(200, {
      token: TOKEN,
      uninstall_key: KEY,
      user: { name: 'Nada Hassan', avatar_url: 'https://istqb.top/storage/avatars/nada.jpg' },
      password: 'Secret1!',
    });
    expect(login).toEqual({
      token: TOKEN,
      uninstallKey: KEY,
      userName: 'Nada Hassan',
      avatarUrl: 'https://istqb.top/storage/avatars/nada.jpg',
    });
    const record = sessionRecord({ ...login, password: 'Secret1!' }, { name: 'Nada Hassan', canCapture: false });
    expect(record).toEqual({
      token: TOKEN,
      userName: 'Nada Hassan',
      uninstallKey: KEY,
      canCapture: false,
      avatarUrl: 'https://istqb.top/storage/avatars/nada.jpg',
    });
    expect(JSON.stringify(record)).not.toContain('Secret');
  });

  it.each([
    [422, { status: 'error', message: 'Invalid email or password.' }, 'Invalid email or password.'],
    [429, { message: 'Too Many Attempts.' }, 'Too many attempts. Try again in a minute.'],
    [401, { message: 'Unauthenticated.' }, 'signed out'],
  ])('login status %s says %s', (status, body, error) => {
    expect(readLogin(status, body).error).toBe(error);
  });
});

describe('capture and check responses', () => {
  it('links an already published post and does not trust a url in the body', () => {
    const mapped = mapCaptureResponse(409, {
      message: 'This post already exists in the community!',
      data: { post_id: 42, post_title: 'Existing post', state: 'post_exists', url: 'javascript:alert(1)' },
    }, ORIGIN);
    expect(mapped.toast).toEqual({
      kind: 'exists',
      message: 'Already on Test Genius',
      detail: 'البوست ده موجود على الموقع.',
      href: `${ORIGIN}/community?post=42`,
      linkLabel: 'Existing post',
    });
    expect(mapped.badge).toBe('on_site');
    expect(mapped.signedOut).toBe(false);
  });

  it.each([
    [201, { status: 'pending', submission_id: 9 }, 'sent', 'Sent to review', 'pending', false],
    [409, { message: 'This post was already suggested and is pending review.', data: { state: 'pending' } }, 'pending', 'Already pending review', 'pending', false],
    [409, { message: 'This post was already suggested and approved.', data: { state: 'approved' } }, 'info', 'This post was already suggested and approved.', null, false],
    [422, { message: 'Please send a LinkedIn post link.', errors: { source_url: ['Please send a LinkedIn post link.'] } }, 'error', 'Please send a LinkedIn post link.', null, false],
    [401, { message: 'Unauthenticated.' }, 'error', 'signed out', null, true],
    [403, { message: 'This token cannot be used for the extension.' }, 'error', 'signed out', null, true],
    [429, { message: 'Too Many Attempts.' }, 'error', 'Too many attempts. Try again in a minute.', null, false],
  ])('capture %s → %s', (status, body, kind, message, badge, signedOut) => {
    const mapped = mapCaptureResponse(status, body, ORIGIN);
    expect(mapped.toast.kind).toBe(kind);
    expect(mapped.toast.message).toBe(message);
    expect(mapped.badge).toBe(badge);
    expect(mapped.signedOut).toBe(signedOut);
  });

  it.each([
    [200, { status: 'success', data: { state: 'new', post: null } }, null, null],
    [200, { status: 'success', data: { state: 'pending', post: null } }, 'pending', 'Pending on'],
    [200, { status: 'success', data: { state: 'post_exists', post: { id: 7, title: 'Existing post' } } }, 'on_site', 'On'],
  ])('check %s state becomes badge %s', (status, body, badge, label) => {
    const mapped = mapCheckResponse(status, body, ORIGIN);
    expect(mapped.ok).toBe(true);
    expect(mapped.badge).toBe(badge);
    expect(mapped.label).toBe(label);
    if (badge === 'on_site') expect(mapped.href).toBe(`${ORIGIN}/community?post=7`);
  });

  it('prefers the first validation error', () => {
    expect(messageFromApiBody({
      message: 'The given data was invalid.',
      errors: { content_text: ['The content text field is required.'] },
    })).toBe('The content text field is required.');
  });
});

describe('capture body', () => {
  it('drops fields the API would reject and keeps a safe author and image', () => {
    const body = buildCaptureBody({
      source_url: POST,
      content_text: '  Boundary values.  ',
      author: {
        name: 'Ahmed Ali',
        title: 'QA Lead',
        profile_url: 'https://www.linkedin.com/in/ahmed-ali?miniProfileUrn=1',
        avatar_url: 'https://cdn.example.com/secret.png',
      },
      image_urls: [
        'https://media.licdn.com/dms/image/v2/post.png',
        'https://cdn.example.com/secret.png',
        'https://media.licdn.com/dms/image/v2/post.png',
      ],
      published_at: '2025-09-13T14:10:55.253Z',
    });
    expect(body).toEqual({
      source_url: POST,
      content_text: 'Boundary values.',
      author: {
        name: 'Ahmed Ali',
        title: 'QA Lead',
        profile_url: 'https://www.linkedin.com/in/ahmed-ali/',
      },
      image_urls: ['https://media.licdn.com/dms/image/v2/post.png'],
      published_at: '2025-09-13T14:10:55.253Z',
    });
  });

  it('keeps 20000 characters and the first 10 images', () => {
    const text = '🙂'.repeat(20001);
    const images = Array.from({ length: 11 }, (_, index) => `https://media.licdn.com/dms/image/v2/${index}.jpg`);
    const body = buildCaptureBody({ source_url: POST, content_text: text, image_urls: images });
    expect(Array.from(body.content_text)).toHaveLength(20000);
    expect(body.image_urls).toHaveLength(10);
    expect(body.image_urls[9]).toBe('https://media.licdn.com/dms/image/v2/9.jpg');
    expect(body.image_urls).not.toContain('https://media.licdn.com/dms/image/v2/10.jpg');
  });
});

describe('what a stored capture tells the sender', () => {
  const similar = { flag: 'copied', percent: 100, post_id: 7, post_title: 'Original' };

  it('says an automatic rejection instead of "sent"', () => {
    const mapped = mapCaptureResponse(201, { status: 'rejected', similar }, ORIGIN);
    expect(mapped.badge).toBe('copied');
    expect(badgeLabel(mapped.badge)).toBe('Rejected by');
    expect(mapped.toast).toMatchObject({ kind: 'copied', href: `${ORIGIN}/community?post=7`, linkLabel: 'Original' });
  });

  it('warns about a lookalike that is still waiting for review', () => {
    const mapped = mapCaptureResponse(201, { status: 'pending', similar: { ...similar, flag: 'similar', percent: 72 } }, ORIGIN);
    expect(mapped.badge).toBe('pending');
    expect(mapped.toast.message).toBe('Sent to review. It is 72% similar to another post');
  });

  it('links nowhere when the lookalike is not published', () => {
    const mapped = mapCaptureResponse(201, { status: 'pending', similar: { flag: 'similar', percent: 72, post_id: null } }, ORIGIN);
    expect(mapped.toast.href).toBeNull();
  });
});

describe('where a capture asks for support', () => {
  const page = `${ORIGIN}/support`;

  it.each([
    [201, { status: 'pending' }, page],
    [201, { status: 'pending', similar: { post_id: 7, percent: 72 } }, page],
    [201, { status: 'rejected', similar: { post_id: 7 } }, undefined],
    [409, { data: { state: 'post_exists', post_id: 7 } }, undefined],
    [409, { data: { state: 'pending' } }, undefined],
    [500, null, undefined],
  ])('%s %j', (status, body, support) => {
    expect(mapCaptureResponse(status, body, ORIGIN).toast.support).toBe(support);
  });
});

describe('which update the installed version needs', () => {
  const release = (latest, min_supported = '1.0.0') =>
    readReleaseInfo(200, { latest, min_supported, download_url: 'https://example.test/get' });

  it('compares release numbers as numbers', () => {
    expect(compareVersions('1.9.0', '1.10.0')).toBeLessThan(0);
    expect(compareVersions('1.1', '1.1.0')).toBe(0);
    expect(compareVersions('2.0.0', '1.99.99')).toBeGreaterThan(0);
  });

  it.each([
    ['1.1.0', release('1.1.0'), 'none'],
    ['1.2.0', release('1.1.0'), 'none'],
    ['1.1.0', release('1.2.0'), 'available'],
    ['1.1.0', release('1.3.0', '1.2.0'), 'required'],
    ['1.1.0', release('1.2.0', '9.0.0'), 'available'],
    ['1.1.0', release('1.2.0', 'soon'), 'available'],
    ['1.1.0', null, 'none'],
  ])('%s with %j is %s', (current, info, state) => {
    expect(updateStatus(info, current).state).toBe(state);
  });

  it.each([
    [500, { latest: '1.2.0', download_url: 'https://example.test/get' }],
    [200, { latest: 'v2', download_url: 'https://example.test/get' }],
    [200, { latest: '1.2.0', download_url: 'javascript:alert(1)' }],
    [200, { latest: '1.2.0' }],
    [200, null],
  ])('trusts nothing from %s %j', (status, body) => {
    expect(readReleaseInfo(status, body)).toBeNull();
  });

  it('keeps the github zip and the optional-update state when no channel is passed', () => {
    const info = readReleaseInfo(200, {
      latest: '1.2.0',
      min_supported: '1.0.0',
      download_url: 'https://example.test/get',
      notes_url: 'https://example.test/notes',
    });
    expect(info).toEqual({
      latest: '1.2.0',
      minSupported: '1.0.0',
      downloadUrl: 'https://example.test/get',
      notesUrl: 'https://example.test/notes',
    });
    expect(updateStatus(info, '1.1.0')).toMatchObject({
      state: 'available',
      downloadUrl: 'https://example.test/get',
      notesUrl: 'https://example.test/notes',
    });
    expect(updateToast(updateStatus(info, '1.0.0'))).toEqual({
      kind: 'update',
      message: 'Update the extension to keep sending.',
      detail: 'حدّث إضافة Test Genius عشان تقدر تبعت',
      href: 'https://example.test/get',
      linkLabel: 'نزّل التحديث',
    });
  });
});

describe('the store build', () => {
  const store = { channel: 'store', storeUrl: 'https://example.test/store' };
  const body = {
    latest: '1.3.0',
    min_supported: '1.2.0',
    download_url: 'https://github.example/get.zip',
    notes_url: 'https://github.example/notes',
  };

  it('does not need a download url and does not keep the github zip', () => {
    expect(readReleaseInfo(200, { latest: '1.2.0' }, store)).toMatchObject({ latest: '1.2.0', downloadUrl: store.storeUrl });
    const info = readReleaseInfo(200, { ...body, download_url: 'javascript:alert(1)' }, store);
    expect(info).toMatchObject({ latest: '1.3.0', minSupported: '1.2.0', downloadUrl: store.storeUrl });
    expect(info.downloadUrl).not.toContain('github.example');
    expect(readReleaseInfo(200, { latest: 'soon' }, store)).toBeNull();
    expect(readReleaseInfo(500, body, store)).toBeNull();
  });

  it('ignores an optional update and points a required one at the store', () => {
    const optional = readReleaseInfo(200, { ...body, latest: '1.2.0', min_supported: '1.0.0' }, store);
    expect(updateStatus(optional, '1.1.0', store)).toEqual({ state: 'none', current: '1.1.0' });
    // A minimum above the latest release is still a server mistake, so the store build blocks nobody.
    const mistaken = readReleaseInfo(200, { ...body, latest: '1.2.0', min_supported: '9.0.0' }, store);
    expect(updateStatus(mistaken, '1.1.0', store).state).toBe('none');

    const forced = readReleaseInfo(200, body, store);
    expect(updateStatus(forced, '1.1.0', store)).toEqual({
      state: 'required',
      current: '1.1.0',
      latest: '1.3.0',
      downloadUrl: 'https://example.test/store',
      notesUrl: '',
    });
  });

  it('tells the user to open the store', () => {
    const status = updateStatus(readReleaseInfo(200, body, store), '1.1.0', store);
    expect(updateToast(status, store)).toEqual({
      kind: 'update',
      message: 'Update the extension from the store to keep sending.',
      detail: 'حدّث إضافة Test Genius من المتجر عشان تقدر تبعت',
      href: 'https://example.test/store',
      linkLabel: 'افتح المتجر',
    });
  });
});

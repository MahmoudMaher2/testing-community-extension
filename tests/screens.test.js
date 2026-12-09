import { describe, expect, it } from 'vitest';
import { mapCaptureResponse, networkToast } from '../extension/lib.js';
import { SCREENS, loginProblem, outcomeFor, pageOptionVisible, updateNote } from '../extension/screens.js';

const ORIGIN = 'https://istqb.top';
const answer = (status, body) => outcomeFor({ toast: mapCaptureResponse(status, body, ORIGIN).toast });

describe('the popup screen for a pasted link', () => {
  it.each([
    [201, { status: 'pending' }, 'sent'],
    [201, { status: 'rejected', similar: { post_id: 7 } }, 'copied'],
    [201, { status: 'pending', similar: { post_id: 7, percent: 72 } }, 'similar'],
    [409, { data: { state: 'post_exists', post_id: 7 } }, 'exists'],
    [409, { data: { state: 'pending' } }, 'pending'],
    [500, null, 'error'],
  ])('%s %j → %s', (status, body, key) => {
    expect(answer(status, body).key).toBe(key);
  });

  it('says how similar it is and links to the other post', () => {
    expect(answer(201, { status: 'pending', similar: { post_id: 7, percent: 72 } })).toMatchObject({
      text: 'اتبعت، بس 72% منه شبه بوست موجود.',
      href: `${ORIGIN}/community?post=7`,
    });
  });

  it('keeps the reason the server gave for a refusal', () => {
    expect(answer(422, { message: 'Please send a LinkedIn post link.' }).text).toBe('Please send a LinkedIn post link.');
  });

  it('explains a network failure, and a missing answer', () => {
    expect(outcomeFor({ toast: networkToast() }).text).toBe('ما وصلناش للموقع. اتأكد من النت');
    expect(outcomeFor(null)).toEqual({ key: 'error', text: SCREENS.error.text, href: null });
  });

  it('puts the sign-in failures in Arabic', () => {
    expect(loginProblem('Invalid email or password.')).toBe('الإيميل أو الباسورد غلط.');
    expect(loginProblem('signed out')).toBe('خرجت من الحساب. ادخل تاني.');
    expect(loginProblem('')).toBe('');
  });
});

describe('the update note', () => {
  it('uses the store sentence only when the installed version is too old', () => {
    expect(updateNote({ state: 'required', current: '1.0.0', latest: '1.2.0' }, 'store'))
      .toBe('النسخة 1.0.0 ما بقتش مدعومة. حدّث الإضافة من المتجر عشان تقدر تبعت.');
    expect(updateNote({ state: 'available', current: '1.0.0', latest: '1.2.0' }, 'store'))
      .toBe('عندك 1.0.0 والجديدة 1.2.0.');
  });

  it('keeps the download wording on the github build', () => {
    expect(updateNote({ state: 'required', current: '1.0.0', latest: '1.2.0' }))
      .toBe('النسخة 1.0.0 ما بقتش مدعومة. حدّث عشان تقدر تبعت.');
  });
});

describe('the LinkedIn button toggle', () => {
  it.each([
    [false, 'login', false],
    [false, 'badpass', false],
    [false, 'home', false],
    [true, 'home', true],
    [true, 'off', true],
    [true, 'rules', false],
    [true, 'sent', false],
  ])('visible when signedIn is %s on %s → %s', (signedIn, key, visible) => {
    expect(pageOptionVisible(signedIn, key)).toBe(visible);
  });
});

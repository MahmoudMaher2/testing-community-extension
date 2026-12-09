# Changelog

All notable changes to this extension are listed here.

## [Unreleased]

- Microsoft Edge Add-ons package: `scripts/package-store.sh` builds `dist/test-genius-extension-edge-v<version>.zip` with `manifest.json` at the zip root. The store build is named "Test Genius – Community Sender", hides the GitHub update chip and download link (the store updates the extension), and sends an out-of-date version to the store listing.
- Privacy policy page (`docs/privacy.html`, Arabic and English) and the store listing material in `store/edge/`.

## [1.1.0] - 2026-12-08

- A **ادعم الموقع** (support the site) card at the bottom of every popup screen. It opens the site's Support us page in a new tab.
- The same link on the LinkedIn message after a post is sent for review, including when it is similar to another one.
- Update notice: the extension asks istqb.top at most once a day. A newer version puts **↑** on the toolbar icon and a chip in the popup that leads to the download and the steps. A version below the supported minimum is asked to update before it can send. No new permissions.

## [1.0.1] - 2026-12-08

- Sending needs a sign-in. Signed out, LinkedIn posts show no button and the popup hides its switch; signing out or a revoked session removes the buttons at once, and signing in brings them back.
- Removed: a signed-out press no longer opens the suggest page on the site.

## [1.0.0] - 2026-12-08

First public release.

- A **Send to Test Genius** button on LinkedIn posts: feed, single post page and search results.
- Sign in with your Test Genius account; the extension keeps a token limited to the extension, never the password.
- Send a post by pasting its link into the popup.
- Button states: Send to, Pending on, On, Rejected by.
- An on-page message after sending, with a link to the existing or similar post when there is one.
- A switch to hide the button and leave LinkedIn pages untouched.
- Arabic popup.

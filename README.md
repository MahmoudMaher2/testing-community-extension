<p align="center">
  <img src="docs/images/banner.png" alt="Test Genius for LinkedIn: send a testing post to the community review queue" width="100%">
</p>

<p align="center">
  <a href="https://github.com/MahmoudMaher2/testing-community-extension/releases/latest"><img alt="Version" src="https://img.shields.io/github/v/release/MahmoudMaher2/testing-community-extension?label=version&color=0f2947"></a>
  <a href="LICENSE"><img alt="License: all rights reserved" src="https://img.shields.io/badge/license-all%20rights%20reserved-44566b"></a>
  <img alt="Chrome, Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-46c6e6?logo=googlechrome&logoColor=white">
</p>

<p align="center">
  <a href="https://github.com/MahmoudMaher2/testing-community-extension/releases/latest"><b>Download the latest release</b></a>
  &nbsp;|&nbsp; <a href="https://mahmoudmaher2.github.io/testing-community-extension/"><b>Website</b></a>
  &nbsp;|&nbsp; <a href="README.ar.md"><b>اقرأ بالعربي</b></a>
</p>

# Test Genius for LinkedIn

A Chrome extension for software testers. When you see a useful testing post on LinkedIn, press **Send to Test Genius** under it. The post goes to the review queue of the community on [istqb.top](https://istqb.top), a free ISTQB practice site. It appears there only after a reviewer approves it.

The popup is in Arabic. The button on LinkedIn is in English.

- [Features](#features)
- [Install](#install)
- [Sign in](#sign-in)
- [Use it](#use-it)
- [Privacy](#privacy)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Contributing](#contributing)

## Features

- A button under posts in the LinkedIn feed, on a post's own page and in search results.
- The button shows where a post stands: not sent, waiting, already on the site, or rejected.
- Send a post by pasting its link into the popup.
- You are told when a post is already there, still waiting, similar to another one, or a copy.
- A switch hides the button; the extension then neither reads nor changes the LinkedIn page.
- A link to support the site, in the popup and on the message after a post is sent. Giving is optional.
- Tells you when a newer version is out, and how to install it.
- No build step: the code you read is the code that runs.

## Install

The extension is not in the Chrome Web Store yet, so you load it yourself. You need Google Chrome on a computer.

### 1. Download and unzip

From the [latest release](https://github.com/MahmoudMaher2/testing-community-extension/releases/latest), download `test-genius-extension-vX.Y.Z.zip` (not "Source code") and unzip it. You get a folder named `test-genius-extension`.

Keep that folder somewhere permanent. Chrome runs the extension from it, so deleting or moving it removes the extension.

### 2. Open the extensions page and turn on Developer mode

Type `chrome://extensions` in the address bar, then switch on **Developer mode** at the top right.

<img src="docs/images/step-2-developer-mode.png" alt="The Developer mode switch on chrome://extensions" width="720">

### 3. Load unpacked

Click **Load unpacked**.

<img src="docs/images/step-3-load-unpacked.png" alt="The Load unpacked button" width="720">

Choose the `test-genius-extension` folder, the one with `manifest.json` directly inside it.

<img src="docs/images/step-3-pick-folder.png" alt="Drawing of the folder picker with test-genius-extension selected" width="620">

The extension now appears in the list.

<img src="docs/images/step-4-loaded.png" alt="Test Genius LinkedIn 1.0.0 loaded in Chrome" width="720">

### 4. Pin it to the toolbar

<img src="docs/images/step-5-pin.png" alt="Drawing of the Extensions menu: click the puzzle icon, then the pin" width="620">

### Update to a new version

Unpacked extensions do not update by themselves, so from 1.1.0 the extension tells you. It asks istqb.top at most once a day, and when there is a newer version the toolbar icon shows **↑** and the popup shows **فيه تحديث جديد** (new update).

1. Download the new zip and unzip it over the same `test-genius-extension` folder.
2. Press the reload arrow on the extension's card in `chrome://extensions`, then refresh open LinkedIn tabs.

| New version, signed in | New version, signed out |
| :---: | :---: |
| <img src="docs/images/popup-update-chip.png" alt="Signed in, with the new update chip" width="240"> | <img src="docs/images/popup-update-chip-signed-out.png" alt="Sign-in form with the new update chip" width="240"> |

| After pressing the chip | Update required |
| :---: | :---: |
| <img src="docs/images/popup-update.png" alt="The update screen with download and steps" width="240"> | <img src="docs/images/popup-update-required.png" alt="The screen that asks for an update before sending" width="240"> |

The **نزّل النسخة** button (download the version) downloads the new zip at once. If that file is not published yet, it opens the releases page on GitHub instead. The **إيه الجديد؟** link (what's new) opens the [changelog](CHANGELOG.md) on GitHub:

<img src="docs/images/whats-new.png" alt="The changelog page on GitHub" width="480">

If your version is too old to keep working, the icon shows **!**, the popup shows only the update screen, and the button on LinkedIn reads **Update**:

<img src="docs/images/linkedin-update.png" alt="Drawing of the three toolbar icon states, with the Update button and its message" width="480">

Versions before 1.1.0 cannot tell you: update them once by hand. You can also use **Watch → Custom → Releases** on this page.

## Sign in

Click the TG icon and sign in with the email and password of your [Test Genius](https://istqb.top) account. Refresh any LinkedIn tab that was already open before you installed.

| Signed out | Wrong email or password | Signed in |
| :---: | :---: | :---: |
| <img src="docs/images/popup-signed-out.png" alt="Sign-in form" width="240"> | <img src="docs/images/popup-wrong-password.png" alt="Sign-in error" width="240"> | <img src="docs/images/popup-signed-in.png" alt="Signed in, ready to send" width="240"> |

You stay signed in until one of these happens:

- you press **تسجيل خروج** (sign out) in the popup;
- you remove the extension from Chrome;
- you change your account password;
- the session is revoked from your [profile](https://istqb.top/profile), or by a site administrator.

When you are signed out, the button disappears from LinkedIn posts.

## Use it

### From the button on a post

Press **Send to** under the post. A message at the top of the page says what happened.

> The screenshots below use sample content, not real LinkedIn posts.

<img src="docs/images/linkedin-button-states.png" alt="Button states: Send to, sending, Pending on, On, Rejected by" width="720">

On much of LinkedIn a post's link is only known after you click, so the button starts as **Send to** even for a post that was sent before. Press it and you are told.

To get that link, the extension opens the post's **⋯** menu for you and closes it again. In search results it has to press **Copy link to post**, which **replaces what is in your clipboard**.

The messages, in Arabic, from top to bottom: sent for review; sent, but similar to an existing post; already on the site; still waiting for review; rejected as a copy; you were signed out; too many attempts; the site cannot be reached; the post's link could not be read.

<img src="docs/images/linkedin-messages.png" alt="The nine on-page messages" width="480">

### From the popup

Copy the post's link (**⋯ → Copy link to post**), paste it in the popup and press **ابعت** (send). On a post's own page the link is filled in for you.

| Sent | Already there | Still waiting |
| :---: | :---: | :---: |
| <img src="docs/images/popup-sent.png" alt="Sent for review" width="240"> | <img src="docs/images/popup-exists.png" alt="Already in the community" width="240"> | <img src="docs/images/popup-pending.png" alt="Waiting for review" width="240"> |

| Rejected as a copy | Not sent | Sending rules |
| :---: | :---: | :---: |
| <img src="docs/images/popup-rejected.png" alt="Rejected as a copy" width="240"> | <img src="docs/images/popup-error.png" alt="Could not send" width="240"> | <img src="docs/images/popup-rules.png" alt="Sending rules" width="240"> |

### Hide the button

Switch off **الزرار على لينكدإن**. You can still send by pasting a link.

<img src="docs/images/popup-button-off.png" alt="Button switched off, showing where to copy a post link" width="240">

### Support the site

The **ادعم الموقع** card (support the site) at the bottom of the popup opens [istqb.top/support](https://istqb.top/support) in a new tab. The same link follows the TG logo on the message after a post is sent for review. Giving is optional, and nothing in the extension depends on it.

## Privacy

The extension talks to `istqb.top`. It has the `storage` permission and access to `www.linkedin.com` and `istqb.top`, and nothing else is asked for.

**What is sent, and when**

| When | What goes to Test Genius |
| --- | --- |
| You sign in | Email, password and a device name such as "Chrome on macOS" |
| You press the button on a post | The post's link, and what the page shows of that post: text, author name, headline, profile link and photo link, image links, date |
| You paste a link in the popup | The link only |
| A page shows a post whose link is already in its markup, while you are signed in and the button is on | That link, to ask whether it is already on the site |
| You remove the extension | A random key that revokes its token |
| At most once a day, to look for a new version | A request with no account or token; the server sees what any web request shows, such as your IP address |

For a normal account, the site stores **only the link** of what you send, not the text, author or images. For accounts allowed to publish community posts (editors and admins), the button also stores that content for review.

**What is kept on your computer:** the token, your name and photo link, the removal key, whether your account is an editor, and the button switch. **The password is never stored.**

**The token** works only for the extension's own actions (ability `community:extension`). It is not your website session.

**No scraping.** The extension does not browse, crawl or collect posts on its own. It works on the LinkedIn page you have open, and sends a post's content only when you press the button.

Sending needs a sign-in. While you are signed out, LinkedIn posts show no button and the popup hides the switch for it. They come back when you sign in. If your account photo is hosted by Google, the extension loads it from Google to show it in the popup.

## Troubleshooting

| Problem | What to do |
| --- | --- |
| "Manifest file is missing or unreadable" | You picked the wrong folder. Pick the one with `manifest.json` directly inside it |
| No button on LinkedIn | Refresh the tab, check the popup switch is on, and check you are on `www.linkedin.com` |
| The button disappeared after a LinkedIn redesign | Send by pasting the link, and [open an issue](https://github.com/MahmoudMaher2/testing-community-extension/issues) |
| "The post's link could not be read" | Use **⋯ → Copy link to post** and paste it in the popup |
| Signed out unexpectedly | Sign in again. A password change or a revoked session does this |
| "Too many attempts" | Wait a minute |
| "Cannot reach the site" | Check your connection and that [istqb.top](https://istqb.top) opens |
| The extension vanished from Chrome | The folder was moved or deleted. Unzip again and load it |

## FAQ

**Is it free?** Yes.

**Does my post appear immediately?** No. Every post is reviewed first.

**I joined Test Genius with Google. Which password?** The one the site asked you to set when you registered.

**Can I send the same post twice?** No. You are told it is already there or waiting.

**Why does Chrome warn me about developer mode extensions?** Chrome shows this for any extension loaded outside the Web Store.

**Does it work in Edge or Brave?** Yes. It works in Chrome, Edge and Brave, and has been tested in all three.

**Is it made by LinkedIn?** No. It is not affiliated with or endorsed by LinkedIn.

## Contributing

Bug reports and ideas are welcome in [Issues](https://github.com/MahmoudMaher2/testing-community-extension/issues). Code changes go through a pull request and need the owner's approval. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [changelog](CHANGELOG.md).

Tests (Node.js 20+):

```bash
npm ci
```

```bash
npm test
```

Repository layout: `extension/` is what Chrome loads, `tests/` holds the tests.

## License

Copyright © 2026 Mahmoud Maher. All rights reserved: you may read the code and install the extension, but not redistribute it. See [LICENSE](LICENSE). The Cairo font is under the [SIL Open Font License](extension/fonts/LICENSE.txt).

# Notes for certification (Partner Center → Properties → "Notes for certification")

Paste the block below into the **Notes for certification** field. The test account is created and typed into Partner Center by the owner. **Never commit credentials to this repo.**

```
Test Genius – Community Sender is a free extension that adds a "Send to" button under LinkedIn posts. Pressing it sends the post to the review queue of the Test Genius community on istqb.top. It sends nothing until the button is pressed.

TEST ACCOUNT (a normal, non-admin account created for review)
Email: <OWNER: type the test account email here in Partner Center, not in the repo>
Password: <OWNER: type the test account password here in Partner Center, not in the repo>

HOW TO TEST
1. Install the extension. A "TG" icon appears in the toolbar (pin it from the Extensions menu if needed).
2. Click the TG icon. A sign-in form opens. Enter the test account email and password and press the sign-in button. The popup then shows the signed-in screen with a link field.
3. Open https://www.linkedin.com/feed/ (a LinkedIn login is needed to see posts; any LinkedIn account works, or open any public post link such as a https://www.linkedin.com/posts/... page).
4. Under a post, next to Like / Comment / Repost / Send, a "Send to" button with the TG logo appears.
5. Press "Send to". A short message appears at the top of the page, for example "Sent to review" (shown in Arabic: "اتبعت للمراجعة"). The button changes to "Pending on". If the same post was already sent, the message says it already exists and the button shows "On".
6. Alternative without the LinkedIn button: paste any LinkedIn post link into the popup's link field and press the send button in the popup.
7. To sign out: open the popup and press the sign-out button (تسجيل خروج). The button disappears from LinkedIn until you sign in again.

WHAT TO EXPECT
- The popup and messages are in Arabic because the community is Arabic-speaking. The button label is English ("Send to", "Pending on", "On").
- Permissions: storage, https://www.linkedin.com/*, https://istqb.top/*. The extension talks only to istqb.top. No analytics, no tracking, no remote code.
- Submitted posts are reviewed by a human before they appear on the site, so a sent post will not be publicly visible during testing.
- Privacy policy: https://mahmoudmaher2.github.io/testing-community-extension/privacy.html
- Source code: https://github.com/MahmoudMaher2/testing-community-extension
```

## Before submitting (owner checklist)
- Create a normal (non-admin) Test Genius account used only for review, with a password you do not use anywhere else.
- Type its email and password into the field in Partner Center. Do not save them in this repository, a screenshot or a chat.
- After certification, change that account's password or delete the account.

# Take the two-minute tour

[Open the interactive demo](https://amit-dommeti.github.io/relationship-copilot/) · [Back to the project](../README.md)

Use fictional details. The public demo starts fresh on reload. It runs in one tab with no login, model call, inbox connection or contact upload.

## 0:00 · Catch a mistake before copying

[Open Maya’s draft](https://amit-dommeti.github.io/relationship-copilot/?tour=1) or choose **Try draft checks** at the top of the public demo. The sample is ready to edit.

> Hi Ari, are you free for coffee [day]?

Change Ari to Maya. The greeting warning disappears and the placeholder warning remains. Choose **Apply sample fix** to see the complete correction.

> Hi Maya, are you free for coffee Thursday?

Choose **Show original** to compare, or **Back to demo** to close the example. The sample uses the same checks as the regular composer. Its edits never enter the autosave queue or change any existing draft.

![The regular composer catches the same two mistakes](images/draft-review.jpg)

## 0:30 · Why is Ari ahead of Jordan?

On **Today**, select the question mark beside **This week’s small hellos**. Jordan last spoke with you 123 days ago. Ari last spoke with you 76 days ago. Each person has a different contact rhythm. Check how the order changes once the app considers saved context and close connections.

![Timing-only ranks compared with the current three picks](images/suggestions.jpg)

Choose **Got it**. Open **Circles** and find **Square crew**. Maya and Ari now work at different companies. Their shared history still belongs to that team.

## 1:00 · Write your own version

Return to **Today**, choose **Say hello** beside Maya and try a more personal opening.

> Hi Maya, I was thinking about our Friday demos at Square. How’s the new role going?

**Copy message** copies the text. **I sent it** records a simulated send in the demo and removes Maya from the immediate shortlist. No message is delivered.

## 1:15 · See what happens after the first message

Open **Inbox** and select Sam. The fictional reply asks about coffee. Set a reminder in **Conversation**, then reopen Sam to confirm the time. The personal app can also export a calendar file for use outside the browser.

![A separate queue for conversations that need attention](../assets/screenshots/v2/05-inbox.png)

## 1:40 · Import twice

Open **Connections**, choose **Preview sample** and import the two example rows. Repeat the preview. Expect two matches and zero new people on the second pass. The [personal edition](LINKEDIN_ACCESS.md) supports actual export files. This public version supplies its own fictional sample.

Reload to restore the original sample. For a persistent local demo, run `npm ci` and `npm run dev` in the repository, then open [localhost](http://localhost:4173/?demo=1). The local demo stores its changes in the browser and offers the regular file preview. Use synthetic records there as well.

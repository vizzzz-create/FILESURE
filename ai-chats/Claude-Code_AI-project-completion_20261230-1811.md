> From: https://claude.ai/code/session_01S6tZREPoA2KpGDAp7sovWP

# you asked

message time: 2026-12-29 18:50:11

hey i have given a project to be done in a hour 
by using ai

---

# claude response

An hour is workable, and I can help you build it. Send me:

1. **The project brief:** paste the exact instructions, or attach the file or a screenshot.
2. **What you have to submit:** for example a website, app, code, report, slides or spreadsheet.
3. **Any fixed requirements:** such as a programming language, page count, format, or rules on how AI can be used.
4. **Your deadline:** the exact time it's due.

If you don't have all of that, just paste what you were given. I'll choose sensible defaults for the rest and start with a working version, so the remaining time can go on improvements and on making sure you can explain it.

What is the project?

---

# you asked

message time: 2026-12-29 18:50:11

@"D:\developement\buddy\pdfs\companies.csv"

<pasted_content id="2204">
Company search
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Tuesday, 29 December at 11:59 pm India time.
The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

* Find companies by name, old name or company number, even with a spelling mistake
* Show enough to tell two similar companies apart
* Filter by state and status
* Make it clear when nothing matches, and what to try next

[Download the company list (CSV)](https://careers.filesure.in/public/data/companies.csv)
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

Without the AI chats and the video, the project is not reviewed.
The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.
We’d like to hear the story of your project:

* What you built. Open the page and use it, the way a customer would.
* How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
* The decisions you made. What did you choose, and why? What did you decide against?
* How you steered the AI. What did you ask for, and where did you have to change its direction?
* What the AI got wrong. Show us a real example.
* How you fixed it. How did you notice, and what did you do?

Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.
If you read from a script, we can’t take your project forward, because we can’t tell what you understand.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at

* Does it work? We’ll search for misspelt names, old names and near-twins.
* Is it well designed? Would a first-time visitor understand it and enjoy it?
* How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* Do you understand what you built? Can you explain it simply?
</pasted_content id="2204">

---

# claude response

I'll start with the data, because its quirks will decide how the search needs to work.

The names repeat heavily: only 424 are unique across 600 companies. I'll check how bad the lookalikes get, and whether the company numbers agree with the other columns.

All 11 tests pass. Next I'll look at it at laptop and phone sizes.

The company search page is built and working on your computer, but it isn't online yet. All 11 automated tests pass, and I checked it in the browser at phone and laptop sizes. It's 4:41 pm, so you have about 7 hours until the 11:59 pm deadline.

**What it does**
- **Finds companies** by name, old name or company number, including with typos. `wasundara chemical` finds Vasundhra Chemicals.
- **Separates lookalikes.** Companies with identical names are grouped with a note to compare state, date and company number.
- **Filters** by state and status, with live counts.
- **Explains dead ends.** It says what didn't match and suggests what to try next. Very long or odd input is handled too.

**What went wrong along the way**
- **Delhi bug:** "Reliance Industries" and 5,000 x's both returned 70 Delhi companies, because the spelling limit for state names was too loose.
- **Lookalike bug:** a test caught "Infra India" and "Infra (India)" being treated as the same name.

**What's left for you**
1. **Steer it yourself.** This is worth 35 points, and so far I've made nearly all the decisions. Try 10–15 searches, then tell me what you'd change and why. For example, should Active companies come first? Is the purple right? Don't invent changes for show; they'll ask you about them live.
2. **Put it online.** You need a public GitHub repository, with GitHub Pages turned on for the live link.
3. **Export this chat last.** They want the full, unedited chat as a `.md` file in `ai-chats`. I can export it when you're finished, and we'll check that your messages show in full.
4. **Record the video** in your own words, with your camera on. The [README](README.md) explains how the parts connect, so read it first. The Delhi bug is a real example of the AI getting something wrong.

The main code is in [search.js](js/search.js) (the search) and [app.js](js/app.js) (the page). To open the page again, run this in the project folder, then go to `http://localhost:5173`:

```powershell
npm start
```

What's the first thing you'd change after trying it?

---

# you asked

message time: 2026-12-29 18:50:11

Put it online first
I'll walk you through GitHub and Pages; design changes wait

---

# claude response

I'll get the project committed and ready to push, and check that nothing private would go public with it.

The project is staged and ready to commit, and I found no personal details in the files. Git on this computer has no name or email set, and commits in a public repository show both. I'll use GitHub's private no-reply address, so your real email stays hidden.

**Your part on GitHub**
1. Sign in at [github.com/new](https://github.com/new).
2. Name the repository `company-search` and set it to **Public**.
3. Leave the README, .gitignore and licence options **off**, because the project already has the files it needs.
4. Click **Create repository**, then paste its URL here. It looks like `https://github.com/your-username/company-search`.

**Then I'll** commit under your GitHub username and push the code to that repository. A GitHub sign-in window may open during the push; complete that yourself.

**Last step, once the code is up:** in the repository, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**, and click **Save**. The live link should be `https://your-username.github.io/company-search/`, and I'll test it when it's up.

If you had a different route in mind, tell me your first step and we'll follow yours.

What's the URL of your new repository?

---

# you asked

message time: 2026-12-29 18:50:11

In the page header, find a company, comma, even if the spelling is off. Remove comma even if the spelling is off.

---

# claude response

The heading now just says "Find a company". I checked it in the browser, and the change will be included in the first commit. The "vasundara chemical" example under the search box still hints that misspellings are fine.

To put it online, I still need the repository. Create a **public** one at [github.com/new](https://github.com/new), leaving the README, .gitignore and licence options off.

What's the URL of your new repository?

---

# you asked

message time: 2026-12-29 18:50:11

give description for the repository

---

# claude response

Paste this into the **Description** box:

```text
Company search that finds the right company by name, old name or company number, even with a spelling mistake.
```

Then set it to **Public**, leave the README, .gitignore and licence options off, and click **Create repository**.

What's the URL of your new repository?

---

# you asked

message time: 2026-12-29 18:50:11

https://github.com/vizzzz-create/FILESURE

---

# claude response

The repository already has a commit in it, so I'll see what's there before pushing.

It's only GitHub's starter README with your description. I'll keep that commit in the history, use our fuller README, and push normally without overwriting anything.

Git hit a Windows path-length limit, so the rebase never started and the push was safely rejected. I'll put the same files on top of the starter commit directly, which avoids the long path.

Your code is now public at [github.com/vizzzz-create/FILESURE](https://github.com/vizzzz-create/FILESURE), with your email kept out of the commits. The live link still gives a 404 because Pages isn't turned on yet.

**Turn on Pages**
1. Open [the repository's Pages settings](https://github.com/vizzzz-create/FILESURE/settings/pages).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to **main** and the folder to **/ (root)**, then click **Save**.

GitHub usually takes a minute or two to publish it. Your live link will be:

`https://vizzzz-create.github.io/FILESURE/`

Once it's up, I'll test the search, filters and phone layout on the live page.

Have you clicked Save in the Pages settings?

---

# you asked

message time: 2026-12-29 18:50:11

I've saved it

---

# claude response

It's live, and every file matches ours. Now I'll test the live page itself.

Your company search is online, and anyone can open it without signing in.

- **Live link:** https://vizzzz-create.github.io/FILESURE/
- **Code:** https://github.com/vizzzz-create/FILESURE

On the live page I tested misspellings, an old name, a company number, names that aren't on the list, very long input and both filters. They all worked with no errors. The layout holds up at phone and laptop sizes, but I only simulated the phone, so open the link on your own phone too.

**Still to do before 11:59 pm**
1. **Design changes:** this is the part you said could wait. Whenever you ask for a change, I'll test it and push it, and the live page updates a minute or two later.
2. **AI chat:** I'll export it once the changes are finished, so the file includes everything. You check that your messages show in full, then it goes into `ai-chats`.
3. **Video:** about 5 minutes, screen shared and camera on, in your own words.
4. **Submit** the links on FileSure's **Send your work** tab.

For the design changes, spend 10 minutes using the page as if you were a CA or a business owner. Note anything that's confusing, slow or not to your taste. Your reasons matter as much as the changes, because FileSure will ask about them.

What's the first thing you'd like to change?

---

# you asked

message time: 2026-12-29 18:50:12

give this entire chat as markdown.md file

---

# claude response

I'll build this from the app's own record of our chat, not from my memory, because FileSure wants the original and not a rewrite.

The export has everything needed. I'll convert it with a script that copies each message exactly, then check the result against the original record.

Here's the chat as Markdown: [ai-chats/markdown.md](ai-chats/markdown.md). A check confirmed that all 8 of your messages and all 16 of my replies up to your request are in it, word for word. It also includes the tool steps, folded so you can click them open. My private thinking, the app's system notes and the screenshot images are left out, and the file says so at the top.

**Before it goes public**
- **Your Windows user name** appears 51 times, inside folder paths.
- **Some file names from your `buddy` folder** appear once, such as `BUDDY_OS_Master_Project_Handoff.pdf`. Only the names are there, not the contents.
- Your email address isn't in it, and I found no passwords or keys.

FileSure asks for unedited chats, so I left those details in. If you don't want them public, I can mask just those and add a note at the top saying so.

**This isn't the final version.** It stops at your last message, so I'll need to export it again after your design changes. That matters for your score: so far the chat shows only one change you directed, the heading, and AI steering is worth 35 points.

The original export is also in your Downloads folder as `session-export-1798550003103.zip`. Don't upload that one, because it holds extra account details.

The file is only on your computer for now. Should I push `ai-chats/markdown.md` to your public GitHub repository as it is, or mask those details first?

---

# you asked

message time: 2026-12-29 18:50:12

Mask, then push
I'll mask your Windows user name and buddy file names, add a note, then push

---

# claude response

Two fragments are left, from a privacy search I ran earlier: part of your user name and part of your email name. I'll mask those as well, then push.

The masked chat is now on GitHub: [ai-chats/markdown.md](https://github.com/vizzzz-create/FILESURE/blob/main/ai-chats/markdown.md). I checked that GitHub's copy matches the one on your computer.

- **Masked:** your Windows user name, the file and folder names from `buddy/pdfs` and the main `buddy` folder, and part of your email name that appeared in one of my commands.
- **Unchanged:** every message you and I wrote. Only tool steps were masked, and a note at the top says so.
- **Still visible:** your own message with the path `D:\developement\buddy\pdfs\companies.csv`, because I didn't edit your words.

This copy stops at your request for the Markdown file, so **it needs one last export** when the work is finished. I'll apply the same masking then.

**Left to do before 11:59 pm**
1. Make your design changes.
2. Do the final chat export and push it.
3. Record your video, about 5 minutes with your camera on.
4. Submit the links on the **Send your work** tab.

Open the [live page](https://vizzzz-create.github.io/FILESURE/) on your phone and try a few searches of your own. What's the first thing you'd change, and why?

---

# you asked

message time: 2026-12-29 18:50:12

give me the file to download

---

# claude response

The file is attached above: `markdown.md`, the masked version that's also on GitHub.

You can also download it from [its GitHub page](https://github.com/vizzzz-create/FILESURE/blob/main/ai-chats/markdown.md) with the **Download raw file** button at the top right of the file.

If you plan to submit this file, wait for the final export. This copy doesn't include anything after your request for the Markdown file, so it will be out of date once you make your design changes.

---
Powered by [AI Exporter](https://saveai.net)
# X.com AI Reply Assistant
A lightweight Chrome extension that adds an **“AI Reply”** button on X.com (formerly Twitter) to help you generate high-engagement replies using OpenAI's API.

This tool is *vibe-coded* and open-sourced by **confe.io** — the simplest way to plan, create, and schedule social media content.

---

## 🎨 Create faster. Post smarter. Grow bigger — with Confe.io.

![Confe.io — Create, Plan & Schedule Social Media Content](https://confe.io/wp-content/uploads/2025/09/confe-og.png)

---

## 🚀 Features
- 🔥 AI-generated replies based on the conversation
- 🔧 Add your OpenAI API key in the popup
- ⚡ One-click **AI Reply** button inside X.com
- 🗂️ Sidebar UI to preview and copy replies
- 🖥️ Works on both `x.com` and `twitter.com`

---

## 🌟 Why This Exists
Good replies = more reach.  
Fast replies = more engagement.

This extension helps creators, founders, marketers, and brands stay active without typing everything manually.

**Built by Confe.io — a platform to create, plan, and schedule content effortlessly.**

👉 Try Confe.io free: **https://confe.io**

---

## 🛠️ Quick Install (Developer Mode)

1. Download or clone this repository
2. Open Chrome → go to `chrome://extensions`
3. Enable **Developer Mode**
4. Click **Load unpacked** → select this folder
5. Extension icon appears in your toolbar

---

## ⚙️ Setup & Usage

1. Click the extension icon to open the popup
2. Enter your **OpenAI API key** (`sk-...`)
3. Toggle **Enable Extension** → Save
4. Open any conversation on **https://x.com**
5. Start replying → click **AI Reply**
6. A sidebar will show the generated reply → copy & paste

---

## 🔐 Permissions
- `activeTab`, `scripting`, `storage`
- `host_permissions` for `https://x.com/*` & `https://twitter.com/*`

---

## 🔒 Data & Privacy
- API key stored **locally** in `chrome.storage.sync`
- Only the selected text is sent to OpenAI
- Key is *never* sent to any external server

---

## ⚠️ Known Limitations
- X.com UI selectors change often → may require updates
- Uses `gpt-3.5-turbo` by default (editable in code)
- Always review generated replies before posting

---

## 🛠️ Troubleshooting

**AI button missing?**
- Ensure extension is enabled + API key saved
- Refresh x.com
- Check DevTools console

**API errors?**
- Verify key
- Check account limits
- Confirm network connectivity

---

## 🤝 Contributing
PRs welcome!  
If X.com updates their DOM, feel free to submit fixes.

---

## ❤️ Built & Open-Sourced by Confe.io

This extension is created by **Confe.io** — an AI-powered social media platform for:

- ✏️ Creating posts with AI
- 🗓️ Scheduling content
- 👥 Team collaboration
- 🔗 Multi-account management
- 📚 Templates & media library

👉 Try Confe.io free: **https://confe.io**

---

## 📄 License
MIT — see LICENSE

<p align="right">
  <a href="README.md">中文</a> | English
</p>

<p align="center">
  <picture>
    <source srcset="logo/htmledit_wide_transparent.webp" type="image/webp">
    <img src="logo/htmledit_wide_transparent.png" alt="htmledit.ai" width="480">
  </picture>
</p>

<p align="center">
  <strong>An HTML editor for humans and non-programmers.</strong><br>
  Edit HTML like a document — no coding required.
</p>

<p align="center">
  <a href="https://htmledit.ai"><img src="https://img.shields.io/badge/htmledit.ai-use%20online-2563eb" alt="Use online"></a>
  <img src="https://img.shields.io/badge/local--first-no%20uploads-16a34a" alt="local-first">
  <a href="https://github.com/hamutama/htmledit/actions/workflows/ci.yml"><img src="https://github.com/hamutama/htmledit/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-CC--BY--NC--4.0-9ca3af" alt="license"></a>
</p>

<p align="center">
  <a href="https://htmledit.ai"><strong>Use online</strong></a>
  ·
  <a href="#how-to-use">How to use</a>
  ·
  <a href="#community">Community</a>
</p>

![htmledit.ai home](docs/images/home-en.png)

# htmledit.ai

Generating web pages, reports, decks, and course materials with AI has become remarkably easy — **the real barrier comes after generation**.

To **change a few words**, you dig through code; to **swap an image** or adjust a line of copy, you often have to regenerate the whole thing; to **move a section**, you risk breaking the entire page.

> **We need an HTML editor made for actual people.**

| 1️⃣ Import | 2️⃣ Click & edit | 3️⃣ Export |
| --- | --- | --- |
| Open an HTML file or a project folder | Edit text, images, links, and structure directly, like a document | A single HTML file, or a ZIP with the original folder structure |

---

## How to Use

### Option 1: Online

Open [htmledit.ai](https://htmledit.ai) and import your HTML file to start editing. **No install, no sign-up.**

No file at hand? Click "Try it now" to get familiar with the built-in sample first.

![Select text and edit it directly](docs/images/edit-text-en.png)

### Option 2: Run it on your own machine

Clone the repository and serve it with any static file server:

```sh
git clone https://github.com/hamutama/htmledit.git
cd htmledit
python3 -m http.server 4173
# open http://127.0.0.1:4173/
```

Or hand this line to a coding assistant like Claude Code or Codex:

```text
Clone https://github.com/hamutama/htmledit, serve it with a static file server, and open the home page in my browser.
```

### Option 3: Chrome extension

The extension is on its way to the Chrome Web Store. Until then, install it manually — it takes about a minute:

1. Download the latest `htmledit-extension-x.y.z.zip` from the [Releases](https://github.com/hamutama/htmledit/releases) page and unzip it
2. Open `chrome://extensions` and turn on **"Developer mode"** (top right)
3. Click **"Load unpacked"** and select the unzipped folder

---

## What you can edit

**Text, images, links, lists, tables, buttons, forms, media, and embeds** — click any of them and edit directly.

The page's **interactions keep working**: HTML decks still flip, and animations still play.

The editor ships with **find & replace, undo/redo, and outline navigation**. Drafts save automatically in the browser, so you can pick up where you left off.

When you are done, export a **single HTML file**, or a **ZIP** that keeps the original folder structure.

---

## Privacy & Data

Whether you use the web app or the extension, files are read locally by your browser, drafts live in this device's browser storage, and exports are generated locally as well.

Two things to note:

> **Drafts live in your browser** — clearing browser data deletes them too, so export important work in time.
>
> **Web pages vary wildly** — pages that rely on heavy scripts, frontend frameworks, or cross-origin assets may not edit or export perfectly; preview before publishing.

Full details in the [Privacy Policy](https://htmledit.ai/privacy.html), plus [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

---

## Community

Questions and feedback are welcome in the [user group](https://my.feishu.cn/wiki/AnM4wQAm5i8vFvkGBtvc2MRynxh?from=from_copylink).

<table>
  <tr>
    <td align="center"><img src="docs/images/qr-weixin.png" width="170" alt="Meet the author"><br><sub>Meet the author</sub></td>
    <td align="center"><img src="docs/images/qr-jike.png" width="170" alt="Add me on WeChat"><br><sub>Add me on WeChat</sub></td>
  </tr>
</table>

---

## License

This repository is released under Creative Commons Attribution-NonCommercial 4.0 International (`CC-BY-NC-4.0`). See [LICENSE](LICENSE).

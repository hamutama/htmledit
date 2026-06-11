<p align="right">
  中文 | <a href="README.en.md">English</a>
</p>

<p align="center">
  <picture>
    <source srcset="logo/htmledit_wide_transparent.webp" type="image/webp">
    <img src="logo/htmledit_wide_transparent.png" alt="htmledit.ai" width="480">
  </picture>
</p>

<p align="center">
  <strong>给人类与非程序员的 HTML 编辑器。</strong><br>
  无需代码基础，像编辑飞书文档一样编辑 HTML。
</p>

<p align="center">
  <a href="https://htmledit.ai"><img src="https://img.shields.io/badge/htmledit.ai-在线使用-2563eb" alt="在线使用"></a>
  <img src="https://img.shields.io/badge/local--first-本地保存%20·%20无上传-16a34a" alt="local-first">
  <a href="https://github.com/hamutama/htmledit/actions/workflows/ci.yml"><img src="https://github.com/hamutama/htmledit/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-CC--BY--NC--4.0-9ca3af" alt="license"></a>
</p>

<p align="center">
  <a href="https://htmledit.ai"><strong>在线使用</strong></a>
  ·
  <a href="#使用方式">使用方式</a>
  ·
  <a href="#交流与反馈">交流反馈</a>
</p>

![htmledit.ai 主页](docs/images/home-zh.png)

# htmledit.ai

用 AI 生成网页、报告、演示文稿和课程材料已经非常容易，**真正的门槛出现在生成之后**。

想**改几个字**，需要在代码里反复查找；想**换一张图片**、调整一句文案，往往只能回去重新生成；想**移动一个段落**，又担心把整个页面改坏。

> **我们需要一个给活人使用的 HTML 编辑器。**

| 1️⃣ 导入 | 2️⃣ 点选修改 | 3️⃣ 导出 |
| --- | --- | --- |
| 打开 HTML 文件或项目文件夹 | 像编辑文档一样直接修改文字、图片、链接和结构 | 单个 HTML 文件，或保留目录结构的 ZIP |

---

## 使用方式

### 方式一：在线使用

打开 [htmledit.ai](https://htmledit.ai)，导入你的 HTML 文件即可开始编辑。**不需要安装，也不需要注册。**

手边没有合适的文件，可以点击「立即试试看」，用内置示例先熟悉操作。

![选中文字进行修改](docs/images/edit-text-zh.png)

### 方式二：在自己的电脑上运行

克隆仓库后用任意静态服务器即可启动：

```sh
git clone https://github.com/hamutama/htmledit.git
cd htmledit
python3 -m http.server 4173
# 打开 http://127.0.0.1:4173/
```

也可以把下面这句话直接交给 Claude Code 或 Codex 这类编程助手，由它代劳：

```text
把 https://github.com/hamutama/htmledit 克隆到本地，用静态服务器跑起来，然后在浏览器里打开首页。
```

### 方式三：Chrome 扩展

扩展版本正在准备上架 Chrome Web Store。在此之前，可以手动安装，大约需要一分钟：

1. 在 [Releases](https://github.com/hamutama/htmledit/releases) 页面下载最新的 `htmledit-extension-x.y.z.zip` 并解压
2. 打开 `chrome://extensions`，开启右上角的**「开发者模式」**
3. 点击**「加载已解压的扩展程序」**，选择解压后的文件夹

---

## 能编辑什么

页面里的**文字、图片、链接、列表、表格、按钮、表单、媒体和嵌入内容**，都可以在点选之后直接修改。

页面原有的**交互效果会照常运行**：HTML 演示文稿仍然可以翻页，动画也会正常播放。

编辑器内置**查找替换、撤销重做和大纲导航**。草稿会自动保存在浏览器中，下次打开可以接着编辑。

完成后，可以导出为**单个 HTML 文件**，或导出保留原目录结构的 **ZIP**。

---

## 隐私与数据

无论使用网页版还是扩展，文件都由浏览器在本地读取，草稿保存在你这台设备的浏览器存储中，导出同样在本地完成。

有两点需要说明：

> **草稿依附于浏览器**，清除浏览器数据时会被一并删除，重要的修改请及时导出保存。
>
> **网页的实现方式千差万别**，依赖复杂脚本、前端框架或跨域资源的页面，可能无法被完整地编辑或导出，建议在正式发布前先预览确认。

完整说明见[隐私政策](https://htmledit.ai/privacy.html)，以及 [PRIVACY.md](PRIVACY.md) 与 [SECURITY.md](SECURITY.md)。

---

## 交流与反馈

使用中的问题欢迎到[用户交流群](https://my.feishu.cn/wiki/AnM4wQAm5i8vFvkGBtvc2MRynxh?from=from_copylink)讨论。

<table>
  <tr>
    <td align="center"><img src="docs/images/qr-weixin.png" width="170" alt="认识作者"><br><sub>认识作者</sub></td>
    <td align="center"><img src="docs/images/qr-jike.png" width="170" alt="加我微信"><br><sub>加我微信</sub></td>
  </tr>
</table>

---

## License

本仓库以 Creative Commons Attribution-NonCommercial 4.0 International（`CC-BY-NC-4.0`）发布，详见 [LICENSE](LICENSE)。

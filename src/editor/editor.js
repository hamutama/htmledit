const {
  EXPORT_MODES,
  MESSAGE_TYPES,
  STORAGE_KEYS,
  filename,
  suffixedFilename,
  parseSrcsetCandidates,
  serializeSrcsetCandidates,
  absolutizeDocumentUrls,
  ensureUtf8CharsetMeta
} = window.HtmlEditorShared || globalThis.HtmlEditorShared;
const projectPersistence = window.HtmlEditorPersistence.createProjectPersistence({
  runtime: window.HtmlEditorRuntime,
  chrome,
  messageTypes: MESSAGE_TYPES
});
const state = window.HtmlEditorState.createInitialState(location);

const historyStore = window.HtmlEditorHistory.createHistoryStore({ state });

const selectionHelpers = window.HtmlEditorSelection.createSelectionHelpers({
  state,
  t
});

function uiRoot() {
  return state.uiRoot || document;
}

function uiQuery(selector) {
  return uiRoot().querySelector(selector);
}

function uiQueryAll(selector) {
  return uiRoot().querySelectorAll(selector);
}

const $ = (selector) => uiQuery(selector);
const PASTE_ALLOWED_TAGS = new Set([
  "a",
  "aside",
  "blockquote",
  "br",
  "code",
  "div",
  "em",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "img",
  "li",
  "ol",
  "p",
  "pre",
  "s",
  "strong",
  "sub",
  "sup",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "u",
  "ul"
]);
const PASTE_TAG_ALIASES = {
  b: "strong",
  i: "em"
};
const CALLOUT_STYLES = {
  note: { background: "#f0f9ff", border: "#bae6fd", accent: "#0284c7" },
  tip: { background: "#f0fdf4", border: "#bbf7d0", accent: "#16a34a" },
  warning: { background: "#fffbeb", border: "#fde68a", accent: "#d97706" },
  important: { background: "#faf5ff", border: "#e9d5ff", accent: "#9333ea" },
  caution: { background: "#fef2f2", border: "#fecaca", accent: "#dc2626" }
};
const PASTE_DROP_TAGS = new Set(["script", "style", "template", "noscript", "meta", "link", "object", "embed", "iframe"]);
const TEXT_INPUT_TYPES = new Set(["text", "email", "tel", "url", "number", "password", "search", "date"]);
const TEXT_BLOCK_TYPES = new Set(["p", "h1", "h2", "h3"]);
const TEXT_BLOCK_SHORTCUT_TYPES = {
  0: "p",
  1: "h1",
  2: "h2",
  3: "h3"
};
const EMBED_REFERRER_POLICIES = new Set([
  "no-referrer",
  "no-referrer-when-downgrade",
  "origin",
  "origin-when-cross-origin",
  "same-origin",
  "strict-origin",
  "strict-origin-when-cross-origin",
  "unsafe-url"
]);
const EMBED_LOADING_VALUES = new Set(["lazy", "eager"]);
const IMAGE_LOADING_VALUES = new Set(["lazy", "eager"]);
const IMAGE_DECODING_VALUES = new Set(["async", "sync", "auto"]);
const IMAGE_FETCH_PRIORITY_VALUES = new Set(["high", "low", "auto"]);
const FONT_SIZE_STEPS = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72, 96];
const INLINE_ASSET_FETCH_TIMEOUT_MS = 12000;
const MAX_INLINE_ASSET_BYTES = 12 * 1024 * 1024;
const MAX_INLINE_EXPORT_ASSET_BYTES = 32 * 1024 * 1024;

const I18N = {
  zh: {
    editorTitle: "htmledit.ai 项目",
    projectCopy: "本地草稿",
    projectNameLabel: "项目名称",
    projectHome: "返回首页",
    projectHomeShort: "返回首页",
    openNewProject: "打开新项目",
    returningHome: "正在返回首页...",
    openingNewProject: "正在打开新项目...",
    openNewProjectBlocked: "浏览器阻止了新标签页。请允许弹窗后重试。",
    openNewProjectFailed: "无法打开新项目",
    untitledProject: "未命名项目",
    untitledPage: "未命名页面",
    loadingProject: "正在加载项目...",
    outline: "大纲",
    outlineSearch: "搜索大纲",
    outlineSearchPlaceholder: "搜索区块",
    outlineResultCount: (count) => `${count} 个匹配`,
    inspector: "属性",
    editorTips: "编辑提示",
    switchLanguage: "切换语言",
    undo: "撤销",
    redo: "重做",
    bold: "加粗",
    italic: "斜体",
    underline: "下划线",
    strikethrough: "删除线",
    inlineCode: "行内代码",
    undoAction: "撤销",
    more: "更多",
    preview: "预览",
    exportHtml: "另存为",
    formatToolbar: "格式工具栏",
    floatingTextToolbar: "文字格式工具栏",
    blockActionToolbar: "区块操作工具栏",
    findInDocument: "查找",
    findPlaceholder: "查找画布文字",
    replacePlaceholder: "替换为",
    replaceCurrent: "替换当前",
    replaceAll: "全部替换",
    matchCase: "区分大小写",
    wholeWord: "整词匹配",
    textReplaced: "已替换文字",
    textReplacedAll: (count) => `已替换 ${count} 处`,
    selectedTextStats: (words, chars) => `已选 ${words} 个字词，${chars} 个字符`,
    previousResult: "上一条",
    nextResult: "下一条",
    clearFind: "清空查找",
    closeFind: "关闭查找",
    findNoResults: "无匹配",
    findResultCount: (index, total) => `${index} / ${total}`,
    slashCommandMenu: "快捷插入",
    editorCanvas: "可编辑项目画布",
    readerCanvas: "阅读项目画布",
    canvasModeControl: "画布模式",
    editMode: "编辑",
    readMode: "阅读",
    editModeEnabled: "已切换到编辑模式",
    readModeEnabled: "已切换到阅读模式",
    openingLinkedPage: "正在打开页面...",
    linkedPageOpened: (name) => `已打开页面：${name}`,
    linkedPageOpenFailed: "无法在编辑器中打开这个页面",
    linkedPagePreview: "正在预览链接页面，更改不会保存",
    linkedPagePreviewOpened: (name) => `正在预览：${name}（只读）`,
    linkedPagePreviewOnly: "链接页面仅供预览。返回项目页面后可继续编辑。",
    liveSessionEnded: "页面已跳转，实时编辑已结束",
    liveSessionEndedToast: "页面已跳转，本次实时编辑已结束，更早的修改已保存为草稿。刷新页面可重新开始编辑。",
    exitLiveEdit: "退出页面编辑",
    exitLiveEditShort: "退出编辑",
    liveExitFailed: "退出失败：草稿尚未保存，请重试",
    exportPermissionTitle: "完整内嵌跨域资源",
    exportPermissionDesc: "授权访问网站后，导出可以抓取并内嵌其它站点的图片等资源。",
    grantSiteAccess: "允许访问网站",
    siteAccessGranted: "已授权，导出时将完整内嵌跨域资源",
    siteAccessDenied: "未授权，跨域资源将保留原始链接",
    saveConflictPaused: "项目已在其他标签页被修改，自动保存已暂停",
    saveConflictToast: "这个项目已在其他标签页或窗口被修改。为避免互相覆盖，本页已停止保存，请确认内容后刷新本页。",
    text: "文字",
    fontSizeControl: "字号",
    decreaseFontSize: "字号减小",
    increaseFontSize: "字号增大",
    customFontSize: "自定义字号 px",
    size: "字号",
    small: "小",
    normal: "常规",
    large: "大",
    huge: "超大",
    color: "颜色",
    textColor: "文字",
    fillColor: "底色",
    align: "对齐",
    left: "左对齐",
    center: "居中",
    right: "右对齐",
    insert: "插入",
    textTools: "工具",
    link: "链接",
    unlink: "取消链接",
    linkDialogTitle: "添加链接",
    linkDialogDesc: "为当前选择的文字添加链接。",
    linkUrlPlaceholder: "https://example.com 或 /contact",
    linkUrlRequired: "请输入链接地址。",
    linkUrlInvalid: "请输入完整链接或相对路径，例如 https://example.com 或 /contact。",
    imageSourceInvalid: "请输入完整图片地址或相对路径，或清空以移除图片地址。",
    applyLink: "应用链接",
    linkApplied: "链接已应用",
    linkRemoved: "链接已移除",
    linkUpdated: "链接已更新",
    textBlockUpdated: "文本块已更新",
    imageUpdated: "图片已更新",
    blockStyleUpdated: "区块样式已更新",
    embedUpdated: "嵌入内容已更新",
    mediaUpdated: "媒体已更新",
    fieldUpdated: "字段已更新",
    taskItemToggled: "任务状态已更新",
    disclosureUpdated: "折叠内容已更新",
    controlUpdated: "控件已更新",
    tableUpdated: "表格已更新",
    clear: "清除格式",
    formatCleared: "格式已清除",
    fontSizeApplied: "字号已更新",
    refresh: "刷新",
    sourcePage: "来源",
    sourceUntouched: "直接编辑原页面",
    selectTextOrBlock: "选择文字或区块",
    emptyInspectorDesc: "像编辑文档一样使用画布。选中文字会出现浮动工具栏，选中区块会出现就近操作。",
    textSelection: "文字选择",
    textInspectorDesc: "使用浮动工具栏调整文字。",
    block: "区块",
    blockType: "类型",
    contentPreview: "内容预览",
    textBlockSettings: "文本块",
    textBlockType: "块类型",
    textBlockContent: "文字内容",
    textBlockColor: "文字色",
    textBlockFontSize: "字号 px",
    textBlockSpacing: "段后距 px",
    textBlockAlignment: "文字对齐",
    linkSettings: "按钮/链接",
    buttonText: "显示文字",
    accessibilityLabel: "辅助标签",
    linkTitle: "提示文本",
    linkHref: "链接地址",
    openInNewTab: "新标签打开",
    linkDownload: "下载文件名",
    linkRel: "链接关系",
    linkDisabled: "禁用按钮",
    linkTextColor: "文字色",
    linkBackgroundColor: "背景色",
    linkPadding: "内边距 px",
    linkRadius: "圆角 px",
    imageSettings: "图片",
    imageSource: "图片地址",
    chooseImageFile: "选择图片",
    altText: "替代文本",
    imageCaption: "说明文字",
    imageWidth: "宽度 px",
    imageHeight: "高度 px",
    imageFit: "适配",
    imageFitAuto: "默认",
    imageFitContain: "完整显示",
    imageFitCover: "填满裁切",
    imageFitFill: "拉伸填满",
    imageFitNone: "原始大小",
    resizeImage: "调整媒体大小",
    imageLoading: "加载方式",
    imageLoadingDefault: "默认",
    imageLoadingLazy: "延迟加载",
    imageLoadingEager: "立即加载",
    imageDecoding: "解码方式",
    imageDecodingDefault: "默认",
    imageFetchPriority: "加载优先级",
    imageFetchPriorityDefault: "默认",
    imageFetchPriorityHigh: "高",
    imageFetchPriorityLow: "低",
    imageFetchPriorityAuto: "自动",
    imageRadius: "圆角 px",
    blockStyleSettings: "区块样式",
    calloutKind: "提示类型",
    calloutKindNote: "提示",
    calloutKindTip: "技巧",
    calloutKindWarning: "警告",
    calloutKindImportant: "重要",
    calloutKindCaution: "注意",
    blockBackground: "背景色",
    blockPadding: "内边距 px",
    blockMaxWidth: "最大宽度 px",
    blockRadius: "圆角 px",
    blockBorderWidth: "边框 px",
    blockBorderColor: "边框色",
    blockAlignment: "区块对齐",
    blockAlignAuto: "默认",
    blockAlignLeft: "左对齐",
    blockAlignCenter: "居中",
    blockAlignRight: "右对齐",
    embedSettings: "嵌入内容",
    embedTitle: "标题",
    embedSource: "嵌入地址",
    embedWidth: "宽度 px",
    embedHeight: "高度 px",
    embedFullscreen: "允许全屏",
    embedAllowPolicy: "允许权限",
    embedLoading: "加载方式",
    embedLoadingDefault: "默认",
    embedLoadingLazy: "延迟加载",
    embedLoadingEager: "立即加载",
    embedSandbox: "沙盒权限",
    embedReferrerPolicy: "引用来源策略",
    embedReferrerPolicyDefault: "默认",
    embedSourceInvalid: "请输入完整嵌入地址或相对路径，或清空以保留内嵌内容。",
    mediaSettings: "媒体",
    mediaTitle: "标题",
    mediaSource: "媒体地址",
    mediaPoster: "封面图片",
    mediaWidth: "宽度 px",
    mediaHeight: "高度 px",
    mediaControls: "显示控制条",
    mediaMuted: "静音",
    mediaLoop: "循环播放",
    mediaAutoplay: "自动播放",
    mediaPlaysInline: "移动端内联播放",
    mediaSourceInvalid: "请输入完整媒体地址或相对路径，或清空以保留现有来源。",
    fieldSettings: "表单字段",
    fieldLabel: "标签文字",
    fieldName: "字段名称",
    fieldAutocomplete: "自动填充",
    fieldType: "字段类型",
    fieldTypeText: "文本",
    fieldTypeEmail: "邮箱",
    fieldTypeTel: "电话",
    fieldTypeUrl: "网址",
    fieldTypeNumber: "数字",
    fieldTypePassword: "密码",
    fieldTypeSearch: "搜索",
    fieldTypeDate: "日期",
    fieldValue: "字段内容",
    selectedOption: "选中选项",
    fieldOptions: "选项",
    fieldOptionsPlaceholder: "显示文字 | 值",
    fieldPlaceholder: "占位文本",
    fieldPattern: "校验规则",
    fieldMinLength: "最少字符",
    fieldMaxLength: "最多字符",
    fieldMin: "最小值",
    fieldMax: "最大值",
    fieldStep: "步进",
    checked: "已勾选",
    fieldRequired: "必填",
    fieldReadonly: "只读",
    fieldDisabled: "禁用",
    disclosureSettings: "折叠内容",
    disclosureOpen: "默认展开",
    controlSettings: "控件",
    controlText: "显示文字",
    controlState: "状态",
    controlExpanded: "展开状态",
    controlDisabled: "禁用状态",
    exportDialogTitle: "另存为 HTML",
    exportDialogDesc: "将当前页面另存为一个新的 HTML 文件。",
    exportFormat: "导出格式",
    exportIncludesTitle: "会包含",
    exportIncludesDom: "当前编辑后的 HTML 结构和内联样式",
    exportIncludesBase: "可读取的图片、视频、音频会内联为 base64",
    exportIncludesZipFolder: "当前编辑后的入口 HTML，以及导入文件夹中的原始文件结构和资源",
    exportIncludesZipSingle: "当前编辑后的入口 HTML，打包为一个 ZIP 文件",
    exportLimitsTitle: "需要注意",
    exportLimitAssets: "跨域或浏览器禁止读取的资源会保留原 URL",
    exportLimitDynamic: "跨域 iframe、canvas、视频状态为尽力保留",
    exportLimitZipAssets: "ZIP 不会把资源再转成 base64；项目文件夹会保留原资源文件",
    exportLimitZipSingle: "单 HTML 项目导出 ZIP 时只包含这个 HTML 文件",
    exportDiagnosticsTitle: "导出诊断",
    exportDiagnosticFormatHtml: "格式: Inline HTML, 会尽量把可读取资源写进单文件。",
    exportDiagnosticFormatZip: "格式: ZIP, 会保留项目文件结构并替换入口 HTML。",
    exportDiagnosticSource: (type) => `来源: ${type}`,
    exportDiagnosticResourceCount: (count) => `当前页面资源引用: ${count} 个`,
    exportDiagnosticZipFolder: "ZIP 会包含导入文件夹中的原始文件。",
    exportDiagnosticZipSingle: "单 HTML 项目导出 ZIP 时会包含一个 HTML 文件。",
    exportDiagnosticNoUpload: "导出在当前浏览器内完成, 不上传服务器。",
    exportDiagnosticImportReport: (rewritten, stylesheets) => `导入处理: 已重写 ${rewritten} 个资源, 内联 ${stylesheets} 个样式表。`,
    exportDiagnosticMissingAssets: (count) => `导入警告: ${count} 个本地资源未找到, 已保留原路径。`,
    exportDiagnosticLargeAssets: (count) => `导入提示: ${count} 个大资源未内联预览, 建议使用 ZIP 导出。`,
    exportLastReportHtml: (size, inlined, skipped) => `上次导出: HTML ${size}, 内联 ${inlined} 个资源, 跳过 ${skipped} 个资源。`,
    exportLastReportZip: (size, count, entryPath) => `上次导出: ZIP ${size}, ${count} 个文件, 入口 ${entryPath}。`,
    exportingHtml: "正在导出 HTML...",
    exportFailed: "无法导出 HTML",
    cancel: "取消",
    confirmExport: "另存为",
    close: "关闭",
    moveUp: "上移",
    moveDown: "下移",
    insertGroupText: "文本",
    insertGroupList: "列表",
    insertGroupMedia: "媒体",
    insertGroupStructure: "结构",
    insertGroupInteractive: "交互",
    insertHeading: "标题",
    insertParagraph: "段落",
    insertButton: "按钮",
    insertQuote: "引用",
    insertCallout: "提示框",
    insertCodeBlock: "代码块",
    insertDivider: "分隔线",
    insertBulletedList: "无序列表",
    insertNumberedList: "有序列表",
    insertTaskList: "待办列表",
    insertImage: "图片",
    insertEmbed: "嵌入网页",
    insertMedia: "视频/音频",
    insertDisclosure: "折叠内容",
    insertFormField: "表单控件",
    insertTable: "表格",
    dragToReorder: "拖拽排序",
    duplicate: "复制",
    delete: "删除",
    saved: "已保存到此浏览器",
    unsaved: "有未保存更改",
    saving: "正在保存...",
    renaming: "正在重命名...",
    missingProjectId: "缺少编辑目标。请从扩展弹窗重新打开编辑器。",
    loadProjectFailed: "无法加载项目",
    editorInitFailed: "无法打开项目编辑器。请从扩展弹窗重新打开项目。",
    savedAt: (time) => `已保存到此浏览器 ${time}`,
    saveFailed: "保存失败",
    linkUrl: "链接地址",
    textSelected: "已选择文字",
    nothingSelected: "未选择内容",
    noBlocks: "未找到结构化区块。",
    noMatchingBlocks: "没有匹配的区块。清除搜索即可查看全部大纲。",
    heading: "标题",
    headingOne: "一级标题",
    headingTwo: "二级标题",
    headingThree: "三级标题",
    paragraph: "段落",
    quote: "引用",
    callout: "提示块",
    codeBlock: "代码块",
    inlineCodeApplied: "已应用行内代码",
    divider: "分割线",
    buttonLink: "按钮/链接",
    controlBlock: "控件",
    image: "图片",
    embed: "嵌入内容",
    mediaBlock: "媒体",
    form: "表单",
    formField: "表单字段",
    table: "表格",
    tableRow: "表格行",
    tableCell: "表格单元格",
    tableSettings: "表格",
    tableCaption: "表格标题",
    tableRows: "行数",
    tableColumns: "列数",
    addTableRow: "行+",
    addTableColumn: "列+",
    deleteTableRow: "行-",
    deleteTableColumn: "列-",
    list: "列表",
    listItem: "列表项",
    figure: "图文",
    figureCaption: "图注",
    disclosure: "折叠内容",
    disclosureSummary: "摘要",
    section: "区段",
    header: "页眉",
    footer: "页脚",
    container: "容器",
    emptyBlock: "空区块",
    project: "项目",
    restored: (name) => `已恢复 ${name}`,
    blockMovedUp: "区块已上移",
    blockMovedDown: "区块已下移",
    blockReordered: "区块已重新排序",
    dragSameParentOnly: "当前版本仅支持同一层级内排序",
    newHeadingText: "新标题",
    newParagraphText: "新段落",
    newButtonText: "新按钮",
    newQuoteText: "新引用",
    newCalloutText: "重要提示",
    newCodeText: "const value = 1;",
    newImageAlt: "新图片",
    newEmbedTitle: "新嵌入内容",
    newMediaTitle: "新媒体",
    newDisclosureSummary: "新折叠标题",
    newDisclosureBody: "折叠内容",
    newFieldLabel: "字段标签",
    newFieldPlaceholder: "输入内容",
    newListItemText: "新列表项",
    newTableCellText: "单元格",
    headingInserted: "已插入新标题",
    paragraphInserted: "已插入新段落",
    buttonInserted: "已插入新按钮",
    quoteInserted: "已插入引用",
    calloutInserted: "已插入提示框",
    codeBlockInserted: "已插入代码块",
    dividerInserted: "已插入分隔线",
    bulletedListInserted: "已插入无序列表",
    numberedListInserted: "已插入有序列表",
    taskListInserted: "已插入待办列表",
    imageInserted: "已插入图片",
    embedInserted: "已插入嵌入网页",
    mediaInserted: "已插入视频/音频",
    disclosureInserted: "已插入折叠内容",
    formFieldInserted: "已插入表单控件",
    listItemInserted: "已插入列表项",
    tableInserted: "已插入表格",
    tableRowAdded: "已添加表格行",
    tableColumnAdded: "已添加表格列",
    tableRowDeleted: "已删除表格行",
    tableColumnDeleted: "已删除表格列",
    listIndented: "列表已缩进",
    listOutdented: "列表已减少缩进",
    textBlockMerged: "文本块已合并",
    imageFileApplied: "已替换图片",
    imageFileInvalid: "请选择图片文件",
    mediaFileInvalid: "请选择视频或音频文件",
    blockDuplicated: "区块已复制",
    blockDeleted: "区块已删除",
    blockCopied: "区块已复制到剪贴板",
    blockCut: "区块已剪切",
    blockPasted: "区块已粘贴",
    exportStarted: "HTML 导出已开始",
    exportStartedWithSkippedAssets: (count) => `HTML 导出已开始，${count} 个资源无法内嵌，保留原始链接`,
    previewOpened: "预览已打开",
    previewing: "正在打开预览...",
    pastedContent: "已粘贴并清理内容",
    previewFailed: "无法打开预览"
  },
  en: {
    editorTitle: "htmledit.ai Project",
    projectCopy: "Local draft",
    projectNameLabel: "Project name",
    projectHome: "Back home",
    projectHomeShort: "Back home",
    openNewProject: "Open new project",
    returningHome: "Returning home...",
    openingNewProject: "Opening new project...",
    openNewProjectBlocked: "The browser blocked the new tab. Allow pop-ups and try again.",
    openNewProjectFailed: "Could not open new project",
    untitledProject: "Untitled project",
    untitledPage: "Untitled page",
    loadingProject: "Loading project...",
    outline: "Outline",
    outlineSearch: "Search outline",
    outlineSearchPlaceholder: "Search blocks",
    outlineResultCount: (count) => `${count} ${count === 1 ? "match" : "matches"}`,
    inspector: "Properties",
    editorTips: "Editing tips",
    switchLanguage: "Switch language",
    undo: "Undo",
    redo: "Redo",
    bold: "Bold",
    italic: "Italic",
    underline: "Underline",
    strikethrough: "Strikethrough",
    inlineCode: "Inline code",
    undoAction: "Undo",
    more: "More",
    preview: "Preview",
    exportHtml: "Save as",
    formatToolbar: "Formatting toolbar",
    floatingTextToolbar: "Text formatting toolbar",
    blockActionToolbar: "Block actions toolbar",
    findInDocument: "Find",
    findPlaceholder: "Find canvas text",
    replacePlaceholder: "Replace with",
    replaceCurrent: "Replace current",
    replaceAll: "Replace all",
    matchCase: "Match case",
    wholeWord: "Whole word",
    textReplaced: "Text replaced",
    textReplacedAll: (count) => `Replaced ${count} ${count === 1 ? "match" : "matches"}`,
    selectedTextStats: (words, chars) => `${words} ${words === 1 ? "word" : "words"}, ${chars} ${chars === 1 ? "char" : "chars"} selected`,
    previousResult: "Previous result",
    nextResult: "Next result",
    clearFind: "Clear find",
    closeFind: "Close find",
    findNoResults: "No matches",
    findResultCount: (index, total) => `${index} / ${total}`,
    slashCommandMenu: "Quick insert",
    editorCanvas: "Editable project canvas",
    readerCanvas: "Readable project canvas",
    canvasModeControl: "Canvas mode",
    editMode: "Edit",
    readMode: "Read",
    editModeEnabled: "Switched to edit mode",
    readModeEnabled: "Switched to read mode",
    openingLinkedPage: "Opening page...",
    linkedPageOpened: (name) => `Opened page: ${name}`,
    linkedPageOpenFailed: "Could not open this page in the editor",
    linkedPagePreview: "Previewing a linked page — changes are not saved",
    linkedPagePreviewOpened: (name) => `Previewing: ${name} (read-only)`,
    linkedPagePreviewOnly: "Linked pages are preview-only. Go back to the project page to keep editing.",
    liveSessionEnded: "The page navigated away — live editing ended",
    liveSessionEndedToast: "This page navigated away, so live editing ended. Earlier changes are saved in your draft. Reload the page to edit again.",
    exitLiveEdit: "Exit page editing",
    exitLiveEditShort: "Exit",
    liveExitFailed: "Could not exit — the draft is not saved yet, please retry",
    exportPermissionTitle: "Fully embed cross-origin assets",
    exportPermissionDesc: "Granting site access lets exports fetch and embed images and other assets from other sites.",
    grantSiteAccess: "Allow site access",
    siteAccessGranted: "Granted — exports will fully embed cross-origin assets",
    siteAccessDenied: "Not granted — cross-origin assets keep their original links",
    saveConflictPaused: "Project changed in another tab — autosave paused",
    saveConflictToast: "This project was modified in another tab or window. Saving here is paused to avoid overwriting it — review your content and reload this page.",
    text: "Text",
    fontSizeControl: "Font size",
    decreaseFontSize: "Decrease font size",
    increaseFontSize: "Increase font size",
    customFontSize: "Custom font size px",
    size: "Size",
    small: "Small",
    normal: "Normal",
    large: "Large",
    huge: "Huge",
    color: "Color",
    textColor: "Text",
    fillColor: "Fill",
    align: "Align",
    left: "Left",
    center: "Center",
    right: "Right",
    insert: "Insert",
    textTools: "Tools",
    link: "Link",
    unlink: "Unlink",
    linkDialogTitle: "Add link",
    linkDialogDesc: "Add a link to the selected text.",
    linkUrlPlaceholder: "https://example.com or /contact",
    linkUrlRequired: "Enter a link URL.",
    linkUrlInvalid: "Enter a full URL or relative path, such as https://example.com or /contact.",
    imageSourceInvalid: "Enter a full image URL or relative path, or clear it to remove the image source.",
    applyLink: "Apply link",
    linkApplied: "Link applied",
    linkRemoved: "Link removed",
    linkUpdated: "Link updated",
    textBlockUpdated: "Text block updated",
    imageUpdated: "Image updated",
    blockStyleUpdated: "Block style updated",
    embedUpdated: "Embed updated",
    mediaUpdated: "Media updated",
    fieldUpdated: "Field updated",
    taskItemToggled: "Task status updated",
    disclosureUpdated: "Disclosure updated",
    controlUpdated: "Control updated",
    tableUpdated: "Table updated",
    clear: "Clear formatting",
    formatCleared: "Formatting cleared",
    fontSizeApplied: "Font size updated",
    refresh: "Refresh",
    sourcePage: "Source",
    sourceUntouched: "Editing the original page directly",
    selectTextOrBlock: "Select text or a block",
    emptyInspectorDesc: "Edit on the canvas like a document. Selecting text opens a floating toolbar; selecting a block opens nearby actions.",
    textSelection: "Text selection",
    textInspectorDesc: "Use the floating toolbar to adjust text.",
    block: "Block",
    blockType: "Type",
    contentPreview: "Content preview",
    textBlockSettings: "Text block",
    textBlockType: "Block type",
    textBlockContent: "Text content",
    textBlockColor: "Text color",
    textBlockFontSize: "Font size px",
    textBlockSpacing: "Spacing after px",
    textBlockAlignment: "Text alignment",
    linkSettings: "Button / Link",
    buttonText: "Display text",
    accessibilityLabel: "Accessibility label",
    linkTitle: "Tooltip",
    linkHref: "Link URL",
    openInNewTab: "Open in new tab",
    linkDownload: "Download filename",
    linkRel: "Rel",
    linkDisabled: "Disabled",
    linkTextColor: "Text color",
    linkBackgroundColor: "Background",
    linkPadding: "Padding px",
    linkRadius: "Radius px",
    imageSettings: "Image",
    imageSource: "Image source",
    chooseImageFile: "Choose image",
    altText: "Alt text",
    imageCaption: "Caption",
    imageWidth: "Width px",
    imageHeight: "Height px",
    imageFit: "Fit",
    imageFitAuto: "Default",
    imageFitContain: "Contain",
    imageFitCover: "Cover",
    imageFitFill: "Stretch",
    imageFitNone: "Original size",
    resizeImage: "Resize media",
    imageLoading: "Loading",
    imageLoadingDefault: "Default",
    imageLoadingLazy: "Lazy",
    imageLoadingEager: "Eager",
    imageDecoding: "Decoding",
    imageDecodingDefault: "Default",
    imageFetchPriority: "Fetch priority",
    imageFetchPriorityDefault: "Default",
    imageFetchPriorityHigh: "High",
    imageFetchPriorityLow: "Low",
    imageFetchPriorityAuto: "Auto",
    imageRadius: "Radius px",
    blockStyleSettings: "Block style",
    calloutKind: "Callout type",
    calloutKindNote: "Note",
    calloutKindTip: "Tip",
    calloutKindWarning: "Warning",
    calloutKindImportant: "Important",
    calloutKindCaution: "Caution",
    blockBackground: "Background",
    blockPadding: "Padding px",
    blockMaxWidth: "Max width px",
    blockRadius: "Radius px",
    blockBorderWidth: "Border px",
    blockBorderColor: "Border color",
    blockAlignment: "Block alignment",
    blockAlignAuto: "Default",
    blockAlignLeft: "Left",
    blockAlignCenter: "Center",
    blockAlignRight: "Right",
    embedSettings: "Embed",
    embedTitle: "Title",
    embedSource: "Embed URL",
    embedWidth: "Width px",
    embedHeight: "Height px",
    embedFullscreen: "Allow fullscreen",
    embedAllowPolicy: "Allow policy",
    embedLoading: "Loading",
    embedLoadingDefault: "Default",
    embedLoadingLazy: "Lazy",
    embedLoadingEager: "Eager",
    embedSandbox: "Sandbox permissions",
    embedReferrerPolicy: "Referrer policy",
    embedReferrerPolicyDefault: "Default",
    embedSourceInvalid: "Enter a full embed URL or relative path, or clear it to keep inline content.",
    mediaSettings: "Media",
    mediaTitle: "Title",
    mediaSource: "Media URL",
    mediaPoster: "Poster image",
    mediaWidth: "Width px",
    mediaHeight: "Height px",
    mediaControls: "Show controls",
    mediaMuted: "Muted",
    mediaLoop: "Loop",
    mediaAutoplay: "Autoplay",
    mediaPlaysInline: "Inline on mobile",
    mediaSourceInvalid: "Enter a full media URL or relative path, or clear it to keep existing sources.",
    fieldSettings: "Form field",
    fieldLabel: "Label text",
    fieldName: "Field name",
    fieldAutocomplete: "Autocomplete",
    fieldType: "Field type",
    fieldTypeText: "Text",
    fieldTypeEmail: "Email",
    fieldTypeTel: "Phone",
    fieldTypeUrl: "URL",
    fieldTypeNumber: "Number",
    fieldTypePassword: "Password",
    fieldTypeSearch: "Search",
    fieldTypeDate: "Date",
    fieldValue: "Field value",
    selectedOption: "Selected option",
    fieldOptions: "Options",
    fieldOptionsPlaceholder: "Label | value",
    fieldPlaceholder: "Placeholder",
    fieldPattern: "Pattern",
    fieldMinLength: "Min characters",
    fieldMaxLength: "Max characters",
    fieldMin: "Minimum",
    fieldMax: "Maximum",
    fieldStep: "Step",
    checked: "Checked",
    fieldRequired: "Required",
    fieldReadonly: "Read only",
    fieldDisabled: "Disabled",
    disclosureSettings: "Disclosure",
    disclosureOpen: "Open by default",
    controlSettings: "Control",
    controlText: "Visible text",
    controlState: "State",
    controlExpanded: "Expanded state",
    controlDisabled: "Disabled state",
    exportDialogTitle: "Save as HTML",
    exportDialogDesc: "Save the current page as a new HTML file.",
    exportFormat: "Export format",
    exportIncludesTitle: "Included",
    exportIncludesDom: "Current edited HTML structure and inline styles",
    exportIncludesBase: "Readable images, video, and audio are inlined as base64",
    exportIncludesZipFolder: "The edited entry HTML plus the original folder structure and assets",
    exportIncludesZipSingle: "The edited entry HTML packaged as a ZIP file",
    exportLimitsTitle: "Limitations",
    exportLimitAssets: "Cross-origin or browser-blocked assets remain linked by URL",
    exportLimitDynamic: "Cross-origin iframes, canvas, and video state are best-effort",
    exportLimitZipAssets: "ZIP does not convert assets to base64; folder projects keep the original asset files",
    exportLimitZipSingle: "Single HTML projects export as a ZIP containing only that HTML file",
    exportDiagnosticsTitle: "Export diagnostics",
    exportDiagnosticFormatHtml: "Format: Inline HTML; readable resources are packed into one file when possible.",
    exportDiagnosticFormatZip: "Format: ZIP; the project file structure is preserved and the entry HTML is replaced.",
    exportDiagnosticSource: (type) => `Source: ${type}`,
    exportDiagnosticResourceCount: (count) => `Current page resource references: ${count}`,
    exportDiagnosticZipFolder: "ZIP includes the original files from the imported folder.",
    exportDiagnosticZipSingle: "Single HTML projects export as a ZIP containing one HTML file.",
    exportDiagnosticNoUpload: "Export runs inside this browser and does not upload files to the server.",
    exportDiagnosticImportReport: (rewritten, stylesheets) => `Import processing: ${rewritten} resources rewritten, ${stylesheets} stylesheets inlined.`,
    exportDiagnosticMissingAssets: (count) => `Import warning: ${count} local resources were not found and remain linked by path.`,
    exportDiagnosticLargeAssets: (count) => `Import note: ${count} large resources were not inlined for preview; ZIP export is recommended.`,
    exportLastReportHtml: (size, inlined, skipped) => `Last export: HTML ${size}, ${inlined} resources inlined, ${skipped} resources skipped.`,
    exportLastReportZip: (size, count, entryPath) => `Last export: ZIP ${size}, ${count} files, entry ${entryPath}.`,
    exportingHtml: "Exporting HTML...",
    exportFailed: "Could not export HTML",
    cancel: "Cancel",
    confirmExport: "Save as",
    close: "Close",
    moveUp: "Move up",
    moveDown: "Move down",
    insertGroupText: "Text",
    insertGroupList: "Lists",
    insertGroupMedia: "Media",
    insertGroupStructure: "Structure",
    insertGroupInteractive: "Interactive",
    insertHeading: "Heading",
    insertParagraph: "Paragraph",
    insertButton: "Button",
    insertQuote: "Quote",
    insertCallout: "Callout",
    insertCodeBlock: "Code block",
    insertDivider: "Divider",
    insertBulletedList: "Unordered list",
    insertNumberedList: "Ordered list",
    insertTaskList: "To-do list",
    insertImage: "Image",
    insertEmbed: "Embed web page",
    insertMedia: "Video/audio",
    insertDisclosure: "Disclosure",
    insertFormField: "Form control",
    insertTable: "Table",
    dragToReorder: "Drag to reorder",
    duplicate: "Duplicate",
    delete: "Delete",
    saved: "Saved to this browser",
    unsaved: "Unsaved changes",
    saving: "Saving...",
    renaming: "Renaming...",
    missingProjectId: "Missing editing target. Reopen the editor from the extension popup.",
    loadProjectFailed: "Could not load project",
    editorInitFailed: "Could not open the project editor. Reopen the project from the extension popup.",
    savedAt: (time) => `Saved to this browser ${time}`,
    saveFailed: "Save failed",
    linkUrl: "Link URL",
    textSelected: "Text selected",
    nothingSelected: "Nothing selected",
    noBlocks: "No structured blocks found.",
    noMatchingBlocks: "No matching blocks. Clear search to see the full outline.",
    heading: "Heading",
    headingOne: "Heading 1",
    headingTwo: "Heading 2",
    headingThree: "Heading 3",
    paragraph: "Paragraph",
    quote: "Quote",
    callout: "Callout",
    codeBlock: "Code block",
    inlineCodeApplied: "Inline code applied",
    divider: "Divider",
    buttonLink: "Button / Link",
    controlBlock: "Control",
    image: "Image",
    embed: "Embed",
    mediaBlock: "Media",
    form: "Form",
    formField: "Form field",
    table: "Table",
    tableRow: "Table row",
    tableCell: "Table cell",
    tableSettings: "Table",
    tableCaption: "Table caption",
    tableRows: "Rows",
    tableColumns: "Columns",
    addTableRow: "Row+",
    addTableColumn: "Col+",
    deleteTableRow: "Row-",
    deleteTableColumn: "Col-",
    list: "List",
    listItem: "List item",
    figure: "Figure",
    figureCaption: "Caption",
    disclosure: "Disclosure",
    disclosureSummary: "Summary",
    section: "Section",
    header: "Header",
    footer: "Footer",
    container: "Container",
    emptyBlock: "Empty block",
    project: "Project",
    restored: (name) => `Restored ${name}`,
    blockMovedUp: "Block moved up",
    blockMovedDown: "Block moved down",
    blockReordered: "Block reordered",
    dragSameParentOnly: "Only reorders blocks at the same level",
    newHeadingText: "New heading",
    newParagraphText: "New paragraph",
    newButtonText: "New button",
    newQuoteText: "New quote",
    newCalloutText: "Important note",
    newCodeText: "const value = 1;",
    newImageAlt: "New image",
    newEmbedTitle: "New embed",
    newMediaTitle: "New media",
    newDisclosureSummary: "New disclosure title",
    newDisclosureBody: "Disclosure content",
    newFieldLabel: "Field label",
    newFieldPlaceholder: "Enter value",
    newListItemText: "New list item",
    newTableCellText: "Cell",
    headingInserted: "Heading inserted",
    paragraphInserted: "Paragraph inserted",
    buttonInserted: "Button inserted",
    quoteInserted: "Quote inserted",
    calloutInserted: "Callout inserted",
    codeBlockInserted: "Code block inserted",
    dividerInserted: "Divider inserted",
    bulletedListInserted: "Unordered list inserted",
    numberedListInserted: "Ordered list inserted",
    taskListInserted: "Task list inserted",
    imageInserted: "Image inserted",
    embedInserted: "Web page embed inserted",
    mediaInserted: "Video/audio inserted",
    disclosureInserted: "Disclosure inserted",
    formFieldInserted: "Form control inserted",
    listItemInserted: "List item inserted",
    tableInserted: "Table inserted",
    tableRowAdded: "Table row added",
    tableColumnAdded: "Table column added",
    tableRowDeleted: "Table row deleted",
    tableColumnDeleted: "Table column deleted",
    listIndented: "List indented",
    listOutdented: "List outdented",
    textBlockMerged: "Text blocks merged",
    imageFileApplied: "Image replaced",
    imageFileInvalid: "Choose an image file",
    mediaFileInvalid: "Choose a video or audio file",
    blockDuplicated: "Block duplicated",
    blockDeleted: "Block deleted",
    blockCopied: "Block copied",
    blockCut: "Block cut",
    blockPasted: "Block pasted",
    exportStarted: "HTML export started",
    exportStartedWithSkippedAssets: (count) => `HTML export started; ${count} assets could not be embedded and keep their original links`,
    previewOpened: "Preview opened",
    previewing: "Opening preview...",
    pastedContent: "Pasted and cleaned content",
    previewFailed: "Could not open preview"
  }
};

function t(key, ...args) {
  const value = I18N[state.locale][key];
  return typeof value === "function" ? value(...args) : value;
}

function localeCode() {
  return state.locale === "zh" ? "zh-CN" : "en-US";
}

function formatDateTime(value) {
  return new Date(value).toLocaleString(localeCode());
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString(localeCode());
}

async function init() {
  return window.HtmlEditorStandaloneSession.init(createStandaloneSessionContext());
}

async function startLiveEditor({ locale = null, uiRoot: root = null, uiHost: host = null } = {}) {
  return window.HtmlEditorLiveSession.start(createLiveSessionContext(), { locale, uiRoot: root, uiHost: host });
}

function createStandaloneSessionContext() {
  return {
    $,
    applyLocale,
    bindChrome,
    chrome,
    loadCanvas,
    messageTypes: MESSAGE_TYPES,
    renderEditorDocumentTitle,
    renderSourceLabel,
    renderSourceMeta,
    setLocalizedStatus,
    state,
    storageKeys: STORAGE_KEYS,
    t,
    updateHistoryControls
  };
}

function createLiveSessionContext() {
  return {
    $,
    applyLocale,
    bindChrome,
    bindLiveCanvas,
    chrome,
    document,
    location,
    positionActiveToolbars,
    renderEditorDocumentTitle,
    renderSourceLabel,
    renderSourceMeta,
    setLocalizedStatus,
    state,
    storageKeys: STORAGE_KEYS,
    t,
    updateHistoryControls,
    window
  };
}

function bindLiveCanvas(doc, { resetSnapshot = false } = {}) {
  clearLiveCanvasBindings();
  state.frameDoc = doc;
  state.uiHost?.setAttribute("contenteditable", "false");
  captureLiveBodyContentEditableState(doc);
  addLiveCanvasListener(doc, "selectionchange", onSelectionChange);
  addLiveCanvasListener(doc, "mousedown", onCanvasMouseDown, true);
  addLiveCanvasListener(doc, "mouseup", onCanvasMouseUp);
  addLiveCanvasListener(doc.defaultView, "pointerup", onCanvasPointerSelectionEnd, true);
  addLiveCanvasListener(doc.defaultView, "mouseup", onCanvasPointerSelectionEnd, true);
  addLiveCanvasListener(doc.defaultView, "blur", onCanvasPointerSelectionCancel);
  addLiveCanvasListener(doc, "keyup", onSelectionChange);
  addLiveCanvasListener(doc, "keydown", onCanvasActivationKeydown, true);
  addLiveCanvasListener(doc, "beforeinput", onCanvasBeforeInput);
  addLiveCanvasListener(doc, "input", onTextInput);
  addLiveCanvasListener(doc, "paste", onCanvasPaste);
  addLiveCanvasListener(doc, "pointerdown", onCanvasLinkPointerDown, true);
  addLiveCanvasListener(doc, "mousedown", onCanvasLinkPointerDown, true);
  addLiveCanvasListener(doc, "click", onCanvasClick, true);
  addLiveCanvasListener(doc, "auxclick", onCanvasAuxClick, true);
  addLiveCanvasListener(doc, "change", onCanvasChange);
  addLiveCanvasListener(doc, "scroll", positionActiveToolbars, true);
  // SPA navigation keeps the document (and this session) alive while the page
  // content changes underneath it; detect it and end the session instead of
  // letting autosave overwrite the draft with the new page.
  addLiveCanvasListener(doc.defaultView, "popstate", onLivePageNavigation);
  if (doc.defaultView?.navigation?.addEventListener) {
    addLiveCanvasListener(doc.defaultView.navigation, "currententrychange", onLivePageNavigation);
  }
  applyCanvasInteractionMode();
  renderOutline();
  if (resetSnapshot || !state.liveInitialHtml) {
    state.liveInitialHtml = serializeCanvas();
    state.project.currentHtml = state.liveInitialHtml;
    state.lastSavedHtml = state.liveInitialHtml;
  }
}

function addLiveCanvasListener(target, type, handler, options) {
  if (!target) return;
  target.addEventListener(type, handler, options);
  state.liveCanvasCleanup.push(() => target.removeEventListener(type, handler, options));
}

function clearLiveCanvasBindings() {
  state.liveCanvasCleanup.splice(0).forEach((cleanup) => cleanup());
}

function captureLiveBodyContentEditableState(doc) {
  if (!state.liveMode || state.liveOriginalBodyContentEditable || !doc?.body) return;
  state.liveOriginalBodyContentEditable = {
    hadAttribute: doc.body.hasAttribute("contenteditable"),
    value: doc.body.getAttribute("contenteditable") || ""
  };
}

function bindChrome() {
  const root = uiRoot();
  if (state.chromeBoundRoot === root) return;
  state.chromeBindingCleanup?.();
  const bindings = window.HtmlEditorUiBindings.createBindingScope(root);
  state.chromeBindingCleanup = bindings.cleanup;
  state.chromeBoundRoot = root;
  bindings.capture(bindChromeControls);
}

function bindChromeControls() {
  $("#languageToggle").addEventListener("click", toggleLocale);
  uiQuery("#projectHome")?.addEventListener("click", goProjectHome);
  uiQuery("#exitLiveEditor")?.addEventListener("click", exitLiveMode);
  uiQuery("#openNewProject")?.addEventListener("click", () => runTopMoreAction(openNewProject));
  $("#projectName").addEventListener("input", onProjectNameInput);
  $("#projectName").addEventListener("keydown", onProjectNameKeydown);
  $("#projectName").addEventListener("blur", normalizeProjectNameInput);
  if (!state.chromeGlobalBound) {
    state.chromeGlobalBound = true;
    document.addEventListener("keydown", onEditorShortcut);
    window.addEventListener("resize", () => {
      if (state.liveExited) return;
      positionActiveToolbars();
      positionInsertMenu();
      positionTopMoreMenu();
      positionSlashMenu();
    });
    window.addEventListener("beforeunload", warnBeforeUnsavedExit);
  }
  bindTopMoreShell();
  bindInsertMenuShell();
  $("#undo").addEventListener("click", undo);
  $("#redo").addEventListener("click", redo);
  $("#editMode").addEventListener("click", () => setEditorMode("edit"));
  $("#readMode").addEventListener("click", () => setEditorMode("read"));
  $("#preview").addEventListener("click", () => runTopMoreAction(previewProject));
  $("#exportHtml").addEventListener("click", openExportDialog);
  $("#confirmExport").addEventListener("click", exportProject);
  $("#cancelExport").addEventListener("click", closeExportDialog);
  $("#closeExportDialog").addEventListener("click", closeExportDialog);
  uiQuery("#grantEmbedPermission")?.addEventListener("click", requestEmbedPermission);
  $("#exportDialog").addEventListener("click", (event) => {
    if (event.target.id === "exportDialog") closeExportDialog();
  });
  $("#exportDialog").addEventListener("keydown", trapExportDialogFocus);
  uiQueryAll("input[name='webExportFormat']").forEach((input) => {
    input.addEventListener("change", () => {
      renderExportSummary();
      renderExportDiagnostics();
    });
  });
  $("#confirmLink").addEventListener("click", applyLinkDialog);
  $("#cancelLink").addEventListener("click", closeLinkDialog);
  $("#closeLinkDialog").addEventListener("click", closeLinkDialog);
  $("#linkDialog").addEventListener("click", (event) => {
    if (event.target.id === "linkDialog") closeLinkDialog();
  });
  $("#linkDialog").addEventListener("keydown", trapLinkDialogFocus);
  $("#linkUrlInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyLinkDialog();
    }
  });
  $("#linkUrlInput").addEventListener("input", clearLinkDialogError);
  bindToolbarKeyboardNavigation(".formatbar");
  bindToolbarKeyboardNavigation("#floatingToolbar");
  bindToolbarKeyboardNavigation("#blockToolbar");
  bindSlashMenu();
  bindBlockInsertMenu();
  $("#toggleOutline").addEventListener("click", () => runTopMoreAction(() => toggleViewPanel("outline")));
  $("#toggleInspector").addEventListener("click", () => runTopMoreAction(() => toggleViewPanel("inspector")));
  $("#openFind").addEventListener("click", () => runTopMoreAction(openFindBar));
  $("#findInput").addEventListener("input", updateFindMatches);
  $("#findMatchCase").addEventListener("change", updateFindMatches);
  $("#findWholeWord").addEventListener("change", updateFindMatches);
  $("#findInput").addEventListener("keydown", onFindInputKeydown);
  $("#clearFind").addEventListener("click", clearFindQuery);
  $("#replaceInput").addEventListener("keydown", onReplaceInputKeydown);
  $("#replaceCurrent").addEventListener("click", replaceCurrentFindMatch);
  $("#replaceAll").addEventListener("click", replaceAllFindMatches);
  $("#findPrevious").addEventListener("click", () => moveFindSelection(-1));
  $("#findNext").addEventListener("click", () => moveFindSelection(1));
  $("#closeFind").addEventListener("click", closeFindBar);
  $("#outlineSearch").addEventListener("input", () => {
    state.outlineQuery = $("#outlineSearch").value.trim().toLowerCase();
    renderOutline();
  });
  $("#outlineSearch").addEventListener("keydown", onOutlineSearchKeydown);
  $("#refreshOutline").addEventListener("click", renderOutline);
  $("#insertHeadingTop").addEventListener("click", () => runInsertAction(insertHeadingAfterBlock));
  $("#insertParagraphTop").addEventListener("click", () => runInsertAction(insertParagraphAfterBlock));
  $("#insertButtonTop").addEventListener("click", () => runInsertAction(insertButtonAfterBlock));
  $("#insertQuoteTop").addEventListener("click", () => runInsertAction(insertQuoteAfterBlock));
  $("#insertCalloutTop").addEventListener("click", () => runInsertAction(insertCalloutAfterBlock));
  $("#insertCodeBlockTop").addEventListener("click", () => runInsertAction(insertCodeBlockAfterBlock));
  $("#insertDividerTop").addEventListener("click", () => runInsertAction(insertDividerAfterBlock));
  $("#insertBulletedListTop").addEventListener("click", () => runInsertAction(insertBulletedListAfterBlock));
  $("#insertNumberedListTop").addEventListener("click", () => runInsertAction(insertNumberedListAfterBlock));
  $("#insertTaskListTop").addEventListener("click", () => runInsertAction(insertTaskListAfterBlock));
  $("#insertImageTop").addEventListener("click", () => runInsertAction(insertImageAfterBlock));
  $("#insertEmbedTop").addEventListener("click", () => runInsertAction(insertEmbedAfterBlock));
  $("#insertMediaTop").addEventListener("click", () => runInsertAction(insertMediaAfterBlock));
  $("#insertDisclosureTop").addEventListener("click", () => runInsertAction(insertDisclosureAfterBlock));
  $("#insertTableTop").addEventListener("click", () => runInsertAction(insertTableAfterBlock));
  $("#insertFormFieldTop").addEventListener("click", () => runInsertAction(insertFormFieldAfterBlock));
  $("#insertImageFileInput").addEventListener("change", onInsertImageFileSelected);
  $("#insertMediaFileInput").addEventListener("change", onInsertMediaFileSelected);
  $("#moveBlockUp").addEventListener("click", () => moveBlock("up"));
  $("#moveBlockDown").addEventListener("click", () => moveBlock("down"));
  $("#insertHeadingBlock").addEventListener("click", insertHeadingAfterBlock);
  $("#insertParagraphBlock").addEventListener("click", insertParagraphAfterBlock);
  $("#duplicateBlock").addEventListener("click", duplicateBlock);
  $("#deleteBlock").addEventListener("click", deleteBlock);
  $("#blockToolbarMoveUp").addEventListener("click", () => moveBlock("up"));
  $("#blockToolbarMoveDown").addEventListener("click", () => moveBlock("down"));
  $("#blockToolbarDragHandle").addEventListener("pointerdown", startBlockToolbarDrag);
  $("#blockAffordanceInsert").addEventListener("pointerdown", openBlockInsertMenuFromAffordance);
  $("#blockAffordanceInsert").addEventListener("click", onBlockAffordanceInsertClick);
  $("#blockAffordanceDrag").addEventListener("pointerdown", startBlockAffordanceDrag);
  uiQueryAll("[data-resize-corner]").forEach((handle) => {
    handle.addEventListener("pointerdown", startImageResize);
  });
  $("#blockToolbarInsertHeading").addEventListener("click", insertHeadingAfterBlock);
  $("#blockToolbarInsertParagraph").addEventListener("click", insertParagraphAfterBlock);
  $("#blockToolbarDuplicate").addEventListener("click", duplicateBlock);
  $("#blockToolbarDelete").addEventListener("click", deleteBlock);
  $("#addTableRow").addEventListener("click", addTableRowAfterSelection);
  $("#addTableColumn").addEventListener("click", addTableColumnAfterSelection);
  $("#deleteTableRow").addEventListener("click", deleteSelectedTableRow);
  $("#deleteTableColumn").addEventListener("click", deleteSelectedTableColumn);
  bindInspectorControl("#tableCaption", updateSelectedTableCaption);
  bindInspectorControl("#linkText", updateSelectedLink);
  bindInspectorControl("#linkLabel", updateSelectedLink);
  bindInspectorControl("#linkTitle", updateSelectedLink);
  bindInspectorControl("#linkHref", updateSelectedLink);
  bindInspectorControl("#linkNewTab", updateSelectedLink);
  bindInspectorControl("#linkDownload", updateSelectedLink);
  bindInspectorControl("#linkRel", updateSelectedLink);
  bindInspectorControl("#linkDisabled", updateSelectedLink);
  bindInspectorControl("#linkTextColor", updateSelectedLink);
  bindInspectorControl("#linkBackgroundColor", updateSelectedLink);
  bindInspectorControl("#linkPadding", updateSelectedLink);
  bindInspectorControl("#linkRadius", updateSelectedLink);
  bindInspectorControl("#textBlockType", updateSelectedTextBlock);
  bindInspectorControl("#textBlockContent", updateSelectedTextBlock);
  bindInspectorControl("#textBlockColor", updateSelectedTextBlock);
  bindInspectorControl("#textBlockFontSize", updateSelectedTextBlock);
  bindInspectorControl("#textBlockSpacing", updateSelectedTextBlock);
  bindInspectorControl("#textBlockAlignment", updateSelectedTextBlock);
  bindInspectorControl("#blockBackgroundColor", updateSelectedBlockStyle);
  bindInspectorControl("#blockCalloutKind", updateSelectedBlockStyle);
  bindInspectorControl("#blockPadding", updateSelectedBlockStyle);
  bindInspectorControl("#blockMaxWidth", updateSelectedBlockStyle);
  bindInspectorControl("#blockRadius", updateSelectedBlockStyle);
  bindInspectorControl("#blockBorderWidth", updateSelectedBlockStyle);
  bindInspectorControl("#blockBorderColor", updateSelectedBlockStyle);
  bindInspectorControl("#blockAlignment", updateSelectedBlockStyle);
  bindInspectorControl("#imageSource", updateSelectedImage);
  bindInspectorControl("#imageAlt", updateSelectedImage);
  bindInspectorControl("#imageCaption", updateSelectedImage);
  bindInspectorControl("#imageWidth", updateSelectedImage);
  bindInspectorControl("#imageHeight", updateSelectedImage);
  bindInspectorControl("#imageFit", updateSelectedImage);
  bindInspectorControl("#imageLoading", updateSelectedImage);
  bindInspectorControl("#imageDecoding", updateSelectedImage);
  bindInspectorControl("#imageFetchPriority", updateSelectedImage);
  bindInspectorControl("#imageRadius", updateSelectedImage);
  $("#chooseImageFile").addEventListener("click", () => $("#imageFileInput").click());
  $("#imageFileInput").addEventListener("change", onImageFileSelected);
  bindInspectorControl("#embedTitle", updateSelectedEmbed);
  bindInspectorControl("#embedSource", updateSelectedEmbed);
  bindInspectorControl("#embedWidth", updateSelectedEmbed);
  bindInspectorControl("#embedHeight", updateSelectedEmbed);
  bindInspectorControl("#embedFullscreen", updateSelectedEmbed);
  bindInspectorControl("#embedAllowPolicy", updateSelectedEmbed);
  bindInspectorControl("#embedLoading", updateSelectedEmbed);
  bindInspectorControl("#embedSandbox", updateSelectedEmbed);
  bindInspectorControl("#embedReferrerPolicy", updateSelectedEmbed);
  bindInspectorControl("#mediaTitle", updateSelectedMedia);
  bindInspectorControl("#mediaSource", updateSelectedMedia);
  bindInspectorControl("#mediaPoster", updateSelectedMedia);
  bindInspectorControl("#mediaWidth", updateSelectedMedia);
  bindInspectorControl("#mediaHeight", updateSelectedMedia);
  bindInspectorControl("#mediaControls", updateSelectedMedia);
  bindInspectorControl("#mediaMuted", updateSelectedMedia);
  bindInspectorControl("#mediaLoop", updateSelectedMedia);
  bindInspectorControl("#mediaAutoplay", updateSelectedMedia);
  bindInspectorControl("#mediaPlaysInline", updateSelectedMedia);
  bindInspectorControl("#fieldLabel", updateSelectedFormField);
  bindInspectorControl("#fieldName", updateSelectedFormField);
  bindInspectorControl("#fieldAutocomplete", updateSelectedFormField);
  bindInspectorControl("#fieldType", updateSelectedFormField);
  bindInspectorControl("#fieldValue", updateSelectedFormField);
  bindInspectorControl("#fieldSelectValue", updateSelectedFormField);
  bindInspectorControl("#fieldOptions", updateSelectedFormField);
  bindInspectorControl("#fieldPlaceholder", updateSelectedFormField);
  bindInspectorControl("#fieldPattern", updateSelectedFormField);
  bindInspectorControl("#fieldMinLength", updateSelectedFormField);
  bindInspectorControl("#fieldMaxLength", updateSelectedFormField);
  bindInspectorControl("#fieldMin", updateSelectedFormField);
  bindInspectorControl("#fieldMax", updateSelectedFormField);
  bindInspectorControl("#fieldStep", updateSelectedFormField);
  bindInspectorControl("#fieldChecked", updateSelectedFormField);
  bindInspectorControl("#fieldRequired", updateSelectedFormField);
  bindInspectorControl("#fieldReadonly", updateSelectedFormField);
  bindInspectorControl("#fieldDisabled", updateSelectedFormField);
  bindInspectorControl("#detailsOpen", updateSelectedDetails);
  bindInspectorControl("#controlText", updateSelectedControl);
  bindInspectorControl("#controlLabel", updateSelectedControl);
  bindInspectorControl("#controlState", updateSelectedControl);
  bindInspectorControl("#controlExpanded", updateSelectedControl);
  bindInspectorControl("#controlDisabled", updateSelectedControl);
  $("#createLink").addEventListener("click", createLink);
  $("#floatLink").addEventListener("click", createLink);
  $("#unlinkText").addEventListener("click", removeLinkFormatting);
  $("#floatUnlink").addEventListener("click", removeLinkFormatting);
  $("#clearFormat").addEventListener("click", clearFormatting);
  $("#floatClearFormat").addEventListener("click", clearFormatting);
  $("#inlineCode").addEventListener("click", applyInlineCodeFormatting);
  $("#floatInlineCode").addEventListener("click", applyInlineCodeFormatting);
  $("#fontSizeDown").addEventListener("click", () => applySteppedFontSize(-1));
  $("#fontSizeUp").addEventListener("click", () => applySteppedFontSize(1));
  $("#floatFontSizeDown").addEventListener("click", () => applySteppedFontSize(-1));
  $("#floatFontSizeUp").addEventListener("click", () => applySteppedFontSize(1));
  bindFontSizePxControl("#fontSizePx");
  bindFontSizePxControl("#floatFontSizePx");
  bindColorControl("#textColor", "foreColor");
  bindColorControl("#highlightColor", "hiliteColor");
  bindColorControl("#floatColor", "foreColor");
  bindColorControl("#floatHighlightColor", "hiliteColor");
  uiQueryAll("[data-command]").forEach((button) => {
    button.addEventListener("click", () => exec(button.dataset.command));
  });
}

function bindTopMoreShell() {
  const topMore = uiQuery(".top-more");
  if (!topMore) return;
  const root = uiRoot();
  if (state.topMoreShellBoundRoot === root) return;
  state.topMoreShellBoundRoot = root;
  if (!state.topMoreGlobalBound) {
    state.topMoreGlobalBound = true;
    document.addEventListener("click", closeTopMoreFromOutside);
  }
  topMore.addEventListener("toggle", onTopMoreToggle);
  uiQuery(".top-more-menu")?.addEventListener("keydown", onTopMoreMenuKeydown);
}

function bindToolbarKeyboardNavigation(selector) {
  const toolbar = $(selector);
  toolbar.addEventListener("keydown", onToolbarKeydown);
}

function onToolbarKeydown(event) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const controls = Array.from(event.currentTarget.querySelectorAll("button, input, select"))
    .filter((control) => !control.disabled && control.offsetParent !== null);
  const currentIndex = controls.indexOf(activeUiElement());
  if (currentIndex === -1 || !controls.length) return;
  event.preventDefault();
  const lastIndex = controls.length - 1;
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? lastIndex
      : event.key === "ArrowRight"
        ? (currentIndex + 1) % controls.length
        : (currentIndex - 1 + controls.length) % controls.length;
  controls[nextIndex].focus();
}

async function toggleLocale() {
  state.locale = state.locale === "zh" ? "en" : "zh";
  try {
    if (window.HtmlEditorRuntime?.setLocale) {
      await window.HtmlEditorRuntime.setLocale(state.locale);
    } else {
      // Live mode runs as a content script without a runtime module; persist
      // straight to the extension's storage like the popup reads it.
      await chrome.storage.local.set({ [STORAGE_KEYS.LOCALE]: state.locale });
    }
  } catch {
    // Persisting the locale is best-effort; the UI still switches this session.
  }
  applyLocale();
  renderOutline();
  if (state.selectedBlock) {
    const linkHrefErrorKey = state.linkHrefErrorKey;
    const imageSourceErrorKey = state.imageSourceErrorKey;
    const embedSourceErrorKey = state.embedSourceErrorKey;
    const mediaSourceErrorKey = state.mediaSourceErrorKey;
    selectBlock(state.selectedBlock);
    state.linkHrefErrorKey = linkHrefErrorKey;
    state.imageSourceErrorKey = imageSourceErrorKey;
    state.embedSourceErrorKey = embedSourceErrorKey;
    state.mediaSourceErrorKey = mediaSourceErrorKey;
    renderContextFieldErrors({ force: true });
  }
  else {
    renderInspectorHeader(hasActiveTextSelection() ? "text" : "empty");
    $("#breadcrumb").hidden = true;
    $("#breadcrumb").textContent = t("project");
    setSourceMetaVisibility(false);
    updateStatusbarVisibility();
    $("#blockToolbarLabel").textContent = t("block");
  }
}

function applyLocale() {
  const lang = state.locale === "zh" ? "zh-CN" : "en";
  if (state.liveMode) state.uiHost?.setAttribute("lang", lang);
  else document.documentElement.lang = lang;
  uiQueryAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  uiQueryAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  if (!state.project) {
    uiQueryAll("[data-i18n-value]").forEach((node) => {
      node.value = t(node.dataset.i18nValue);
    });
  }
  uiQueryAll("[data-i18n-title]").forEach((node) => {
    node.title = t(node.dataset.i18nTitle);
  });
  uiQueryAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  });
  $("#languageToggle").textContent = state.locale === "zh" ? "EN" : "中文";
  renderProjectHomeControls();
  renderLinkDialogError();
  renderContextFieldErrors();
  renderStatus();
  renderSourceLabel();
  renderSourceMeta();
  updateViewToggles();
  renderFindCount();
  renderInspectorHeader();
  renderEditorDocumentTitle();
  renderEditorModeControls();
}

function currentProjectName() {
  return $("#projectName")?.value?.trim() || state.project?.name?.trim() || t("untitledProject");
}

function renderEditorDocumentTitle() {
  if (state.liveMode) return;
  const name = currentProjectName();
  document.title = name ? `${name} - ${t("editorTitle")}` : t("editorTitle");
}

function isEditingMode() {
  return state.editorMode === "edit";
}

function setEditorMode(mode) {
  const nextMode = mode === "read" ? "read" : "edit";
  if (nextMode === "edit" && state.viewingLinkedPage) {
    showToast(t("linkedPagePreviewOnly"));
    return;
  }
  if (nextMode === "edit" && state.liveMode && state.liveNavigated) {
    showToast(t("liveSessionEndedToast"));
    return;
  }
  if (state.editorMode === nextMode) return;
  state.editorMode = nextMode;
  applyCanvasInteractionMode();
  showToast(t(isEditingMode() ? "editModeEnabled" : "readModeEnabled"));
}

function applyCanvasInteractionMode() {
  const editing = isEditingMode();
  const app = uiQuery(".app");
  app.classList.toggle("mode-edit", editing);
  app.classList.toggle("mode-read", !editing);
  if (!editing) {
    clearEditingContext();
  }
  if (state.frameDoc?.body) {
    state.frameDoc.designMode = state.liveMode ? "off" : editing ? "on" : "off";
    if (editing) {
      state.frameDoc.body.setAttribute("contenteditable", "true");
      state.frameDoc.body.setAttribute("data-html-editor-project-owned-contenteditable", "true");
    } else {
      restoreBodyContentEditableAttribute(state.frameDoc.body);
      state.frameDoc.body.removeAttribute("data-html-editor-project-owned-contenteditable");
    }
  }
  renderEditorModeControls();
}

function restoreBodyContentEditableAttribute(body) {
  if (!state.liveMode || !state.liveOriginalBodyContentEditable) {
    body.removeAttribute("contenteditable");
    return;
  }
  if (state.liveOriginalBodyContentEditable.hadAttribute) {
    body.setAttribute("contenteditable", state.liveOriginalBodyContentEditable.value);
  } else {
    body.removeAttribute("contenteditable");
  }
}

function renderEditorModeControls() {
  const editing = isEditingMode();
  $("#editMode")?.setAttribute("aria-pressed", String(editing));
  $("#readMode")?.setAttribute("aria-pressed", String(!editing));
  if ($("#editMode")) $("#editMode").disabled = state.startupFailed || state.viewingLinkedPage;
  if ($("#readMode")) $("#readMode").disabled = state.startupFailed;
  $("#canvas")?.setAttribute("title", t(editing ? "editorCanvas" : "readerCanvas"));
  updateEditingModeControls();
}

function canvasViewportRect() {
  if (!state.liveMode) {
    const canvas = $("#canvas");
    if (canvas) return canvas.getBoundingClientRect();
  }
  return {
    left: 0,
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
    width: window.innerWidth,
    height: window.innerHeight
  };
}

function updateEditingModeControls() {
  const disabled = state.startupFailed || !isEditingMode();
  const insertMenu = uiQuery(".insert-menu");
  const insertSummary = insertMenu?.querySelector("summary");
  insertMenu?.toggleAttribute("data-disabled", disabled);
  insertSummary?.setAttribute("aria-disabled", String(disabled));
  if (insertSummary) insertSummary.tabIndex = disabled ? -1 : 0;
  uiQueryAll([
    ".formatbar button",
    ".formatbar input",
    ".formatbar select",
    "#floatingToolbar button",
    "#floatingToolbar input",
    "#floatingToolbar select",
    "#blockToolbar button",
    "#blockAffordance button",
    "#blockInsertMenu button",
    "#blockInspector button",
    "#blockInspector input",
    "#blockInspector select",
    "#blockInspector textarea"
  ].join(", ")).forEach((control) => {
    control.disabled = disabled;
  });
  if (disabled) {
    closeInsertMenu();
    closeSlashMenu();
    $("#floatingToolbar").hidden = true;
    $("#blockToolbar").hidden = true;
    hideBlockAffordance();
    closeBlockInsertMenu();
    $("#imageResizeOverlay").hidden = true;
    uiQuery(".app").classList.remove("show-formatbar");
  }
  updateHistoryControls();
  updateFindControls();
}

function openFindBar() {
  uiQuery(".top-more")?.removeAttribute("open");
  if ($("#findBar").hidden) {
    const active = activeUiElement();
    state.findBarReturnFocus = active instanceof HTMLElement ? active : null;
  }
  seedFindInputFromSelection();
  $("#findBar").hidden = false;
  updateFindMatches();
  requestAnimationFrame(() => {
    $("#findInput").focus();
    $("#findInput").select();
  });
}

function seedFindInputFromSelection() {
  const selection = state.frameDoc?.getSelection();
  const selectedText = currentCanvasSelectionRange(selection) ? selection.toString().trim().replace(/\s+/g, " ") : "";
  if (!selectedText || selectedText.length > 120) return;
  $("#findInput").value = selectedText;
}

function closeFindBar() {
  $("#findBar").hidden = true;
  state.findMatches = [];
  state.findIndex = -1;
  renderFindCount();
  const returnFocus = state.findBarReturnFocus;
  state.findBarReturnFocus = null;
  if (returnFocus?.isConnected) returnFocus.focus();
}

function clearFindQuery() {
  $("#findInput").value = "";
  updateFindMatches();
  $("#findInput").focus();
}

function onFindInputKeydown(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    event.stopPropagation();
    moveFindSelection(event.shiftKey ? -1 : 1);
  }
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    closeFindBar();
  }
}

function onReplaceInputKeydown(event) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  event.stopPropagation();
  if (event.metaKey || event.ctrlKey) {
    replaceAllFindMatches();
    return;
  }
  replaceCurrentFindMatch();
}

function updateFindMatches() {
  const query = $("#findInput").value.trim();
  state.findMatches = collectFindMatches(query);
  state.findIndex = state.findMatches.length ? 0 : -1;
  selectFindMatch(state.findIndex);
  renderFindCount();
}

function refreshFindMatchesAfterCanvasEdit() {
  if ($("#findBar").hidden) return;
  const query = $("#findInput").value.trim();
  state.findMatches = collectFindMatches(query);
  if (!state.findMatches.length) state.findIndex = -1;
  else if (state.findIndex < 0 || state.findIndex >= state.findMatches.length) state.findIndex = 0;
  renderFindCount();
}

function findMatchIsValid(match) {
  return Boolean(
    match?.node?.isConnected &&
    Number.isInteger(match.start) &&
    Number.isInteger(match.end) &&
    match.start >= 0 &&
    match.start <= match.end &&
    match.end <= match.node.nodeValue.length
  );
}

function collectFindMatches(query) {
  if (!query || !state.frameDoc?.body) return [];
  const matches = [];
  const matchCase = $("#findMatchCase")?.checked === true;
  const wholeWord = $("#findWholeWord")?.checked === true;
  const needle = matchCase ? query : query.toLowerCase();
  const filter = state.frameDoc.defaultView.NodeFilter;
  const walker = state.frameDoc.createTreeWalker(state.frameDoc.body, filter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || parent.closest("script, style, textarea, select, option")) return filter.FILTER_REJECT;
      return node.nodeValue.trim() ? filter.FILTER_ACCEPT : filter.FILTER_REJECT;
    }
  });
  let node = walker.nextNode();
  while (node) {
    const text = node.nodeValue;
    const haystack = matchCase ? text : text.toLowerCase();
    let index = haystack.indexOf(needle);
    while (index !== -1) {
      const end = index + query.length;
      if (!wholeWord || isWholeWordMatch(text, index, end)) matches.push({ node, start: index, end });
      index = haystack.indexOf(needle, index + query.length);
    }
    node = walker.nextNode();
  }
  return matches;
}

function isWholeWordMatch(text, start, end) {
  return !isFindWordCharacter(text[start - 1]) && !isFindWordCharacter(text[end]);
}

function isFindWordCharacter(character) {
  return Boolean(character && /[\p{L}\p{N}_]/u.test(character));
}

function moveFindSelection(direction) {
  if (!state.findMatches.length) {
    renderFindCount();
    return;
  }
  state.findIndex = (state.findIndex + direction + state.findMatches.length) % state.findMatches.length;
  selectFindMatch(state.findIndex);
  renderFindCount();
}

function selectFindMatch(index) {
  const match = state.findMatches[index];
  if (!match?.node) return;
  if (!findMatchIsValid(match)) {
    updateFindMatches();
    return;
  }
  const range = state.frameDoc.createRange();
  range.setStart(match.node, match.start);
  range.setEnd(match.node, match.end);
  const selection = state.frameDoc.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  match.node.parentElement?.scrollIntoView({ block: "center", inline: "nearest" });
}

function replaceCurrentFindMatch() {
  if (!isEditingMode()) return;
  const match = state.findMatches[state.findIndex];
  if (!match?.node) return;
  if (!findMatchIsValid(match)) {
    updateFindMatches();
    return;
  }
  const replacement = $("#replaceInput").value;
  pushHistory();
  const text = match.node.nodeValue;
  match.node.nodeValue = `${text.slice(0, match.start)}${replacement}${text.slice(match.end)}`;
  scheduleSave("saving");
  renderOutline();
  updateFindMatches();
  showUndoToast(t("textReplaced"));
}

function replaceAllFindMatches() {
  if (!isEditingMode()) return;
  const matches = state.findMatches.filter(findMatchIsValid);
  if (!matches.length) return;
  const replacement = $("#replaceInput").value;
  pushHistory();
  const matchesByNode = new Map();
  matches.forEach((match) => {
    if (!matchesByNode.has(match.node)) matchesByNode.set(match.node, []);
    matchesByNode.get(match.node).push(match);
  });
  matchesByNode.forEach((nodeMatches, node) => {
    let text = node.nodeValue;
    [...nodeMatches]
      .sort((left, right) => right.start - left.start)
      .forEach((match) => {
        text = `${text.slice(0, match.start)}${replacement}${text.slice(match.end)}`;
      });
    node.nodeValue = text;
  });
  scheduleSave("saving");
  renderOutline();
  updateFindMatches();
  showUndoToast(t("textReplacedAll", matches.length));
}

function renderFindCount() {
  const count = $("#findCount");
  updateFindControls();
  if (!state.findMatches.length) {
    count.textContent = $("#findInput").value.trim() ? t("findNoResults") : t("findResultCount", 0, 0);
    return;
  }
  count.textContent = t("findResultCount", state.findIndex + 1, state.findMatches.length);
}

function updateFindControls() {
  const hasMatches = state.findMatches.length > 0;
  $("#clearFind").disabled = !$("#findInput").value;
  $("#findPrevious").disabled = !hasMatches;
  $("#findNext").disabled = !hasMatches;
  $("#replaceCurrent").disabled = !hasMatches || !isEditingMode();
  $("#replaceAll").disabled = !hasMatches || !isEditingMode();
}

function renderSourceLabel() {
  const source = $("#sourceLabel");
  source.textContent = t("projectCopy");
  const sourceTitle = state.project?.sourceTitle ? `${state.project.sourceTitle} · ${t("sourceUntouched")}` : t("sourceUntouched");
  source.title = sourceTitle;
}

function renderSourceMeta() {
  const source = $("#sourceUrl");
  const sourceProject = state.project ? { ...state.project, sourceUrl: state.currentPageUrl || state.project.sourceUrl } : null;
  const text = sourceDisplayText(state.project);
  const currentText = sourceDisplayText(sourceProject);
  source.textContent = currentText || text;
  source.title = state.project?.sourceUrl || text;
  if (state.currentPageUrl) source.title = state.currentPageUrl;
  setSourceMetaVisibility(false);
}

function setSourceMetaVisibility(visible) {
  const source = $("#sourceUrl");
  source.hidden = !(visible && source.textContent);
  updateStatusbarVisibility();
}

function updateStatusbarVisibility() {
  $("#statusbar").hidden = $("#breadcrumb").hidden && $("#sourceUrl").hidden;
}

function sourceDisplayText(project) {
  if (!project?.sourceUrl) return "";
  if (project.sourceType === "folder") {
    return state.locale === "zh"
      ? `本地文件夹 ${project.entryPath || project.sourceUrl}`
      : `Local folder ${project.entryPath || project.sourceUrl}`;
  }
  if (project.sourceType === "single-html") {
    return state.locale === "zh"
      ? `本地文件 ${project.entryPath || project.sourceUrl}`
      : `Local file ${project.entryPath || project.sourceUrl}`;
  }
  try {
    const host = new URL(project.sourceUrl).hostname.replace(/^www\./, "");
    return host ? `${t("sourcePage")} ${host}` : "";
  } catch {
    return project.sourceTitle ? `${t("sourcePage")} ${project.sourceTitle}` : "";
  }
}

function toggleViewPanel(panel) {
  const app = uiQuery(".app");
  app.classList.toggle(panel === "outline" ? "show-outline" : "show-inspector");
  updateViewToggles();
}

function updateViewToggles() {
  const app = uiQuery(".app");
  setMenuToggleState($("#toggleOutline"), app.classList.contains("show-outline"));
  setMenuToggleState($("#toggleInspector"), app.classList.contains("show-inspector"));
}

function setMenuToggleState(button, active) {
  button.setAttribute("aria-pressed", String(active));
  button.setAttribute("aria-checked", String(active));
}

function runTopMoreAction(action) {
  const result = action();
  if (result && typeof result.finally === "function") {
    result.finally(() => closeTopMore({ restoreFocus: true }));
  } else {
    closeTopMore({ restoreFocus: true });
  }
}

function renderProjectHomeControls() {
  const hidden = Boolean(state.liveMode);
  [uiQuery("#projectHome"), uiQuery("#openNewProject")].forEach((control) => {
    if (control) control.hidden = hidden;
  });
  const exit = uiQuery("#exitLiveEditor");
  if (exit) exit.hidden = !state.liveMode || state.liveExited;
}

function bindInsertMenuShell() {
  const insertMenu = uiQuery(".insert-menu");
  if (!insertMenu) return;
  const root = uiRoot();
  if (state.insertMenuShellBoundRoot === root) return;
  state.insertMenuShellBoundRoot = root;
  if (!state.insertMenuGlobalBound) {
    state.insertMenuGlobalBound = true;
    document.addEventListener("click", closeInsertMenuFromOutside);
  }
  insertMenu.addEventListener("toggle", onInsertMenuToggle);
  insertMenu.querySelector(".insert-menu-list")?.addEventListener("keydown", onInsertMenuKeydown);
}

function runInsertAction(action) {
  if (!isEditingMode()) return;
  action();
  closeInsertMenu({ restoreFocus: true });
}

function closeInsertMenu({ restoreFocus = false } = {}) {
  const menu = uiQuery(".insert-menu");
  if (!menu) return;
  menu.open = false;
  if (restoreFocus) menu.querySelector("summary")?.focus();
}

function closeInsertMenuFromOutside(event) {
  if (state.liveExited) return;
  const menu = uiQuery(".insert-menu");
  if (menu?.open && !eventPathIncludes(event, menu)) closeInsertMenu();
}

function positionInsertMenu() {
  const menu = uiQuery(".insert-menu");
  if (!menu?.open) return;
  const summary = menu.querySelector("summary");
  const rect = summary.getBoundingClientRect();
  const safeMargin = 10;
  const menuWidth = Math.min(360, window.innerWidth - safeMargin * 2);
  const left = Math.min(Math.max(safeMargin, Math.round(rect.left)), Math.max(safeMargin, window.innerWidth - menuWidth - safeMargin));
  menu.style.setProperty("--insert-menu-top", `${Math.round(rect.bottom + 8)}px`);
  menu.style.setProperty("--insert-menu-left", `${left}px`);
}

function onInsertMenuToggle(event) {
  const menu = event.currentTarget;
  menu.querySelector("summary")?.setAttribute("aria-expanded", String(menu.open));
  positionInsertMenu();
}

function onInsertMenuKeydown(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End", "Escape"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Escape") {
    closeInsertMenu({ restoreFocus: true });
    return;
  }
  const items = Array.from(event.currentTarget.querySelectorAll("[role='menuitem']"))
    .filter((item) => !item.disabled && item.offsetParent !== null);
  if (!items.length) return;
  const currentIndex = items.indexOf(activeUiElement());
  const lastIndex = items.length - 1;
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? lastIndex
      : event.key === "ArrowDown"
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length;
  items[nextIndex].focus();
}

function bindSlashMenu() {
  uiQueryAll("[data-slash-command]").forEach((button) => {
    button.addEventListener("mousedown", (event) => event.preventDefault());
    button.addEventListener("click", () => executeSlashCommand(button.dataset.slashCommand));
  });
  renderSlashMenuState();
}

function bindBlockInsertMenu() {
  if (!state.blockInsertMenuGlobalBound) {
    state.blockInsertMenuGlobalBound = true;
    document.addEventListener("click", closeBlockInsertMenuFromOutside);
  }
  $("#blockInsertMenu")?.addEventListener("keydown", onBlockInsertMenuKeydown);
  uiQueryAll("[data-block-insert-command]").forEach((button) => {
    button.addEventListener("click", () => executeBlockInsertCommand(button.dataset.blockInsertCommand));
  });
}

function slashMenuItems() {
  return Array.from(uiQueryAll("[data-slash-command]"));
}

function visibleSlashMenuItems() {
  return slashMenuItems().filter((item) => !item.hidden);
}

function isSlashMenuOpen() {
  return !$("#slashMenu").hidden;
}

function openSlashMenuAtCaret() {
  const range = slashTriggerRangeFromSelection();
  if (!range) return;
  clearSelectedBlock();
  state.slashTriggerRange = range;
  state.slashAnchorBlock = closestInsertionBlock(rangeContainerElement(range));
  state.slashQuery = "";
  state.slashActiveIndex = 0;
  $("#floatingToolbar").hidden = true;
  $("#slashMenu").hidden = false;
  renderSlashMenuState();
  positionSlashMenu();
}

function closeSlashMenu() {
  $("#slashMenu").hidden = true;
  state.slashTriggerRange = null;
  state.slashAnchorBlock = null;
  state.slashQuery = "";
  state.slashActiveIndex = 0;
  slashMenuItems().forEach((item) => {
    item.hidden = false;
  });
}

function slashTriggerRangeFromSelection() {
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return null;
  const node = selection.anchorNode;
  const offset = selection.anchorOffset;
  if (node?.nodeType !== Node.TEXT_NODE || offset < 1) return null;
  if ((node.textContent || "").charAt(offset - 1) !== "/") return null;
  const range = state.frameDoc.createRange();
  range.setStart(node, offset - 1);
  range.setEnd(node, offset);
  return range;
}

function positionSlashMenu() {
  const menu = $("#slashMenu");
  if (menu.hidden || !state.slashTriggerRange) return;
  const rect = state.slashTriggerRange.getBoundingClientRect();
  const frameRect = canvasViewportRect();
  const safeMargin = 12;
  const fallbackTop = frameRect.top + 96;
  const fallbackLeft = frameRect.left + 24;
  const top = Math.min(
    window.innerHeight - menu.offsetHeight - safeMargin,
    Math.max(safeMargin, (rect.bottom ? frameRect.top + rect.bottom : fallbackTop) + 8)
  );
  const left = Math.min(
    window.innerWidth - menu.offsetWidth - safeMargin,
    Math.max(safeMargin, rect.left ? frameRect.left + rect.left : fallbackLeft)
  );
  menu.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}

function renderSlashMenuState() {
  const query = state.slashQuery.trim().toLowerCase();
  slashMenuItems().forEach((item) => {
    const searchTokens = slashCommandSearchText(item).toLowerCase().split(/\s+/).filter(Boolean);
    item.hidden = Boolean(query) && !searchTokens.some((token) => token.startsWith(query));
  });
  const items = visibleSlashMenuItems();
  if (state.slashActiveIndex >= items.length) state.slashActiveIndex = 0;
  items.forEach((item, index) => {
    const active = index === state.slashActiveIndex;
    item.classList.toggle("active", active);
    item.setAttribute("aria-selected", String(active));
  });
  slashMenuItems().filter((item) => item.hidden).forEach((item) => {
    item.classList.remove("active");
    item.setAttribute("aria-selected", "false");
  });
}

function slashCommandSearchText(item) {
  const command = item.dataset.slashCommand || "";
  const keywords = {
    heading: "heading h title 标题 biaoti bt",
    paragraph: "paragraph p text 段落 duanluo dl",
    button: "button link a cta 按钮 链接 anniu lj",
    quote: "quote blockquote q 引用 yinyong yy",
    callout: "callout note alert tip info 提示 注意 tishi ts",
    codeBlock: "code block pre snippet 代码 daima dm",
    divider: "divider line rule 分割线 fenge fg",
    bulletedList: "bullet bulleted list ul unordered dash 无序列表 项目列表 无序 列表 liebiao lb",
    numberedList: "number numbered list ol ordered 1 有序列表 编号列表 有序 列表 liebiao lb",
    taskList: "task todo checkbox checklist 待办 清单 任务 renwu rw",
    image: "image img picture photo media 图片 tupian tp",
    embed: "embed iframe web page url link 嵌入 网页 qianru qr",
    media: "media video audio movie player 视频 音频 媒体 shipin sp",
    disclosure: "disclosure details summary toggle fold collapse 折叠 展开 摘要 zhedie zd",
    formField: "form field input text email phone 表单 字段 输入 shuru bd",
    table: "table grid 表格 biaoge bg"
  };
  return `${command} ${item.textContent || ""} ${keywords[command] || ""}`;
}

function updateSlashMenuQueryFromSelection() {
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount || !state.slashTriggerRange) return false;
  const startNode = state.slashTriggerRange.startContainer;
  if (startNode !== selection.anchorNode || startNode.nodeType !== Node.TEXT_NODE) return false;
  const startOffset = state.slashTriggerRange.startOffset;
  const endOffset = selection.anchorOffset;
  if (endOffset < startOffset + 1) return false;
  const text = startNode.textContent || "";
  const triggerText = text.slice(startOffset, endOffset).replace(/\u00a0/g, " ");
  if (!triggerText.startsWith("/") || /\s/.test(triggerText.slice(1))) return false;
  state.slashTriggerRange.setEnd(startNode, endOffset);
  state.slashQuery = triggerText.slice(1);
  state.slashActiveIndex = 0;
  renderSlashMenuState();
  positionSlashMenu();
  return true;
}

function handleSlashMenuKeydown(event) {
  if (!isSlashMenuOpen()) return false;
  if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", "Escape"].includes(event.key)) return false;
  event.preventDefault();
  event.stopPropagation();
  const items = visibleSlashMenuItems();
  if (!items.length) {
    closeSlashMenu();
    return true;
  }
  if (event.key === "Escape") {
    closeSlashMenu();
    return true;
  }
  if (event.key === "Enter") {
    executeSlashCommand(items[state.slashActiveIndex]?.dataset.slashCommand);
    return true;
  }
  const lastIndex = items.length - 1;
  state.slashActiveIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? lastIndex
      : event.key === "ArrowDown"
        ? (state.slashActiveIndex + 1) % items.length
        : (state.slashActiveIndex - 1 + items.length) % items.length;
  renderSlashMenuState();
  items[state.slashActiveIndex]?.scrollIntoView({ block: "nearest" });
  return true;
}

function executeSlashCommand(command) {
  const actions = {
    heading: insertHeadingAfterBlock,
    paragraph: insertParagraphAfterBlock,
    button: insertButtonAfterBlock,
    quote: insertQuoteAfterBlock,
    callout: insertCalloutAfterBlock,
    codeBlock: insertCodeBlockAfterBlock,
    divider: insertDividerAfterBlock,
    bulletedList: insertBulletedListAfterBlock,
    numberedList: insertNumberedListAfterBlock,
    taskList: insertTaskListAfterBlock,
    image: insertImageAfterBlock,
    embed: insertEmbedAfterBlock,
    media: insertMediaAfterBlock,
    disclosure: insertDisclosureAfterBlock,
    formField: insertFormFieldAfterBlock,
    table: insertTableAfterBlock
  };
  const action = actions[command];
  if (!action) return;
  const replacementBlock = slashReplacementBlock();
  const fileInsertAnchor = slashFileInsertAnchor(replacementBlock);
  finishTextInputGroup();
  removeSlashTriggerText();
  closeSlashMenu();
  action(fileInsertAnchor);
  if (replacementBlock?.isConnected && slashReplacementBlockIsEmpty(replacementBlock)) replacementBlock.remove();
}

function slashFileInsertAnchor(replacementBlock) {
  if (!replacementBlock) return null;
  const previous = replacementBlock.previousElementSibling;
  if (previous) return { anchor: previous, prepend: false };
  return { anchor: replacementBlock.parentElement || null, prepend: true };
}

function slashReplacementBlock() {
  const block = state.slashAnchorBlock;
  if (!block || !isTextBlockElement(block)) return null;
  const normalizedText = (block.textContent || "").replace(/\u00a0/g, " ");
  return normalizedText === `/${state.slashQuery}` ? block : null;
}

function slashReplacementBlockIsEmpty(block) {
  return (block.textContent || "").replace(/\u00a0/g, " ").trim() === "";
}

function removeSlashTriggerText() {
  if (!state.slashTriggerRange || !state.frameDoc) return;
  const range = state.slashTriggerRange;
  const selection = state.frameDoc.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  range.deleteContents();
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
  state.savedRange = range.cloneRange();
}

function closeTopMore({ restoreFocus = false } = {}) {
  const menu = uiQuery(".top-more");
  if (!menu) return;
  menu.open = false;
  if (restoreFocus) menu.querySelector("summary")?.focus();
}

function closeTopMoreFromOutside(event) {
  if (state.liveExited) return;
  const menu = uiQuery(".top-more");
  if (menu?.open && !eventPathIncludes(event, menu)) closeTopMore();
}

function positionTopMoreMenu() {
  const menu = uiQuery(".top-more");
  if (!menu?.open) return;
  const summary = menu.querySelector("summary");
  const rect = summary.getBoundingClientRect();
  const safeMargin = 10;
  menu.style.setProperty("--top-more-menu-top", `${Math.round(rect.bottom + 8)}px`);
  menu.style.setProperty("--top-more-menu-right", `${Math.max(safeMargin, Math.round(window.innerWidth - rect.right))}px`);
}

function onTopMoreToggle(event) {
  const menu = event.currentTarget;
  menu.querySelector("summary")?.setAttribute("aria-expanded", String(menu.open));
  positionTopMoreMenu();
}

function onTopMoreMenuKeydown(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End", "Escape"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Escape") {
    closeTopMore({ restoreFocus: true });
    return;
  }
  const items = Array.from(event.currentTarget.querySelectorAll("[role='menuitem'], [role='menuitemcheckbox']"))
    .filter((item) => !item.disabled && item.offsetParent !== null);
  if (!items.length) return;
  const currentIndex = items.indexOf(activeUiElement());
  const lastIndex = items.length - 1;
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? lastIndex
      : event.key === "ArrowDown"
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length;
  items[nextIndex].focus();
}

async function loadCanvas(html, { resetSavedBaseline = true } = {}) {
  const frame = $("#canvas");
  frame.srcdoc = normalizeCanvasHtml(html);
  await new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
  state.nextCanvasBaseUrl = "";
  state.frameDoc = frame.contentDocument;
  state.frameDoc.designMode = "on";
  state.frameDoc.body.setAttribute("contenteditable", "true");
  state.frameDoc.body.setAttribute("data-html-editor-project-owned-contenteditable", "true");
  state.pendingInputSnapshot = null;
  clearTimeout(state.inputGroupTimer);
  state.inputGroupTimer = null;
  state.frameDoc.addEventListener("selectionchange", onSelectionChange);
  state.frameDoc.addEventListener("mousedown", onCanvasMouseDown, true);
  state.frameDoc.addEventListener("mouseup", onCanvasMouseUp);
  state.frameDoc.defaultView?.addEventListener("pointerup", onCanvasPointerSelectionEnd, true);
  state.frameDoc.defaultView?.addEventListener("mouseup", onCanvasPointerSelectionEnd, true);
  state.frameDoc.defaultView?.addEventListener("blur", onCanvasPointerSelectionCancel);
  state.frameDoc.addEventListener("keyup", onSelectionChange);
  state.frameDoc.addEventListener("keydown", onCanvasActivationKeydown, true);
  state.frameDoc.addEventListener("keydown", onEditorShortcut);
  state.frameDoc.addEventListener("beforeinput", onCanvasBeforeInput);
  state.frameDoc.addEventListener("input", onTextInput);
  state.frameDoc.addEventListener("paste", onCanvasPaste);
  state.frameDoc.addEventListener("pointerdown", onCanvasLinkPointerDown, true);
  state.frameDoc.addEventListener("mousedown", onCanvasLinkPointerDown, true);
  state.frameDoc.addEventListener("click", onCanvasClick, true);
  state.frameDoc.addEventListener("auxclick", onCanvasAuxClick, true);
  state.frameDoc.addEventListener("change", onCanvasChange);
  state.frameDoc.addEventListener("scroll", positionActiveToolbars, true);
  applyCanvasInteractionMode();
  renderOutline();
  if (resetSavedBaseline) state.lastSavedHtml = serializeCanvas();
  updateHistoryControls();
}

function normalizeCanvasHtml(html) {
  const source = String(html || "<!DOCTYPE html><html><body></body></html>");
  try {
    const doc = new DOMParser().parseFromString(source, "text/html");
    if (!doc.body) return source;
    const baseUrl = state.nextCanvasBaseUrl || state.currentPageUrl || state.project?.sourceUrl || "";
    if (baseUrl && isAbsoluteUrl(baseUrl) && !doc.querySelector("head base")) {
      const base = doc.createElement("base");
      base.href = baseUrl;
      base.setAttribute("data-html-editor-base", "true");
      doc.head?.prepend(base);
    }
    recordCanvasStyleOverride(doc.body, ["width", "minHeight", "height", "overflow"]);
    recordCanvasStyleOverride(doc.documentElement, ["minHeight"]);
    doc.body.style.width = "100%";
    doc.body.style.minHeight = "100%";
    doc.body.style.height = "auto";
    doc.body.style.overflow = "auto";
    doc.documentElement.style.minHeight = "100%";
    return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
  } catch {
    return source;
  }
}

function isAbsoluteUrl(value) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function recordCanvasStyleOverride(element, properties) {
  if (!element || element.hasAttribute("data-html-editor-prev-style")) return;
  const previous = {};
  properties.forEach((property) => {
    previous[property] = element.style[property] || "";
  });
  element.setAttribute("data-html-editor-prev-style", JSON.stringify(previous));
}

function serializeCanvas({ restoreScripts = true } = {}) {
  const doc = state.frameDoc;
  const clone = doc.documentElement.cloneNode(true);
  removeProjectEditorArtifacts(clone, { restoreScripts });
  syncSerializedProjectTitle(clone);
  const doctype = doc.doctype ? `<!DOCTYPE ${doc.doctype.name}>\n` : "<!DOCTYPE html>\n";
  return `${doctype}${clone.outerHTML}`;
}

function syncSerializedProjectTitle(root) {
  const name = currentProjectName();
  if (!name) return;
  // The document <title> is the user's content (SEO, browser tab); only fill
  // it in when the page never had one — renaming the project must not rewrite it.
  if (root.querySelector("head title")?.textContent.trim()) return;
  let head = root.querySelector("head");
  if (!head) {
    head = root.ownerDocument.createElement("head");
    root.insertBefore(head, root.firstChild);
  }
  let title = head.querySelector("title");
  if (!title) {
    title = root.ownerDocument.createElement("title");
    head.prepend(title);
  }
  title.textContent = name;
}

function removeProjectEditorArtifacts(root, { restoreScripts = true } = {}) {
  root.querySelectorAll("script[data-html-editor-inert-script]").forEach((script) => {
    if (restoreScripts) {
      if (script.hasAttribute("data-html-editor-original-type")) {
        script.setAttribute("type", script.getAttribute("data-html-editor-original-type"));
      } else {
        script.removeAttribute("type");
      }
    }
    script.removeAttribute("data-html-editor-inert-script");
    script.removeAttribute("data-html-editor-original-type");
  });
  root.querySelectorAll("[data-html-editor-ui]").forEach((node) => node.remove());
  root.querySelectorAll("base[data-html-editor-base]").forEach((node) => node.remove());
  root.querySelectorAll("[data-html-editor-prev-style]").forEach((node) => {
    let previous = null;
    try {
      previous = JSON.parse(node.getAttribute("data-html-editor-prev-style"));
    } catch {
      previous = null;
    }
    if (previous && typeof previous === "object") {
      Object.entries(previous).forEach(([property, value]) => {
        node.style[property] = value || "";
      });
    }
    node.removeAttribute("data-html-editor-prev-style");
    if (!node.getAttribute("style")) node.removeAttribute("style");
  });
  root.querySelectorAll("[data-html-editor-project-selected]").forEach((node) => {
    node.style.outline = node.dataset.previousOutline || "";
    node.removeAttribute("data-html-editor-project-selected");
    node.removeAttribute("data-previous-outline");
  });
  root.querySelectorAll("[data-html-editor-project-drop-placement]").forEach((node) => {
    node.style.boxShadow = node.dataset.previousDropBoxShadow || "";
    node.removeAttribute("data-html-editor-project-drop-placement");
    node.removeAttribute("data-previous-drop-box-shadow");
  });
  root.querySelectorAll("[data-previous-outline]").forEach((node) => {
    node.style.outline = node.dataset.previousOutline || "";
    node.removeAttribute("data-previous-outline");
  });
  root.querySelectorAll("[data-previous-drop-box-shadow]").forEach((node) => {
    node.style.boxShadow = node.dataset.previousDropBoxShadow || "";
    node.removeAttribute("data-previous-drop-box-shadow");
  });
  root.querySelectorAll("[data-html-editor-auto-figure]").forEach((node) => {
    node.removeAttribute("data-html-editor-auto-figure");
  });
  // data-html-editor-original-href is intentionally kept in saved drafts: ZIP
  // export needs it to restore <link rel="stylesheet"> references across
  // sessions. It is stripped in finalizeExportClone for file exports.
  root.querySelectorAll("[data-html-editor-project-owned-contenteditable]").forEach((node) => {
    if (node.matches("body")) restoreBodyContentEditableAttribute(node);
    else node.removeAttribute("contenteditable");
    node.removeAttribute("data-html-editor-project-owned-contenteditable");
  });
  const body = root.querySelector("body[contenteditable='true']");
  if (body && !(state.liveMode && state.liveOriginalBodyContentEditable?.hadAttribute)) {
    body.removeAttribute("contenteditable");
  }
}

function scheduleSave(statusKey = "saving") {
  if (state.startupFailed || !state.project || state.saveConflict) return;
  if (state.liveMode && liveNavigationOccurred()) {
    endLiveSessionAfterNavigation();
    return;
  }
  setLocalizedStatus(statusKey, "saving");
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(saveProject, 450);
}

function hasUnsavedChanges() {
  if (!state.frameDoc || state.startupFailed) return false;
  if (state.viewingLinkedPage || (state.liveMode && !isEditingMode())) {
    return Boolean(state.saveTimer || state.saveState === "saving" || state.saveState === "failed");
  }
  return Boolean(state.saveTimer || state.saveState === "saving" || state.saveState === "failed" || serializeCanvas() !== state.lastSavedHtml);
}

function warnBeforeUnsavedExit(event) {
  if (state.navigatingHome) return;
  if (!hasUnsavedChanges()) return;
  event.preventDefault();
  event.returnValue = "";
}

async function goProjectHome() {
  if (state.liveMode || state.navigatingHome) return;
  state.navigatingHome = true;
  try {
    setLocalizedStatus("returningHome", "saving");
    const saved = await saveProject();
    if (!saved) {
      state.navigatingHome = false;
      return;
    }
    window.location.href = projectHomeUrl();
  } catch {
    state.navigatingHome = false;
    setLocalizedStatus("saveFailed", "failed");
    showToast(t("saveFailed"));
  }
}

async function openNewProject() {
  if (state.liveMode || state.openingNewProject) return;
  const newProjectWindow = window.open("about:blank", "_blank");
  if (!newProjectWindow) {
    showToast(t("openNewProjectBlocked"));
    return;
  }
  state.openingNewProject = true;
  try {
    setLocalizedStatus("openingNewProject", "saving");
    const saved = await saveProject();
    if (!saved) {
      newProjectWindow.close();
      state.openingNewProject = false;
      return;
    }
    newProjectWindow.location.href = projectHomeUrl({ action: "open-new" });
    try {
      newProjectWindow.opener = null;
    } catch {
      // Some browsers keep opener readonly for newly opened tabs.
    }
  } catch {
    newProjectWindow.close();
    setLocalizedStatus("openNewProjectFailed", "failed");
    showToast(t("openNewProjectFailed"));
  } finally {
    state.openingNewProject = false;
  }
}

function projectHomeUrl({ action = "" } = {}) {
  const url = new URL("../../index.html", window.location.href);
  if (action) url.searchParams.set("action", action);
  return url.href;
}

function onProjectNameInput() {
  renderEditorDocumentTitle();
  scheduleSave("renaming");
}

function onProjectNameKeydown(event) {
  if (!["Enter", "Escape"].includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  if (event.key === "Escape") {
    event.currentTarget.value = state.project?.name || t("project");
    renderEditorDocumentTitle();
    event.currentTarget.blur();
    return;
  }
  normalizeProjectNameInput();
  event.currentTarget.blur();
  saveProject();
}

function normalizeProjectNameInput() {
  const input = $("#projectName");
  const name = input.value.trim();
  input.value = name || state.project?.name || t("project");
  renderEditorDocumentTitle();
}

async function saveProject() {
  clearTimeout(state.saveTimer);
  state.saveTimer = null;
  if (state.startupFailed || !state.project || state.saveConflict) return false;
  if (state.liveMode && liveNavigationOccurred()) {
    endLiveSessionAfterNavigation();
    return false;
  }
  // Saves must run one at a time: a save sent while another is in flight would
  // carry the pre-flight updatedAt and trip the conflict check against itself.
  while (state.saveInFlight) {
    await state.saveInFlight.catch(() => {});
  }
  if (state.startupFailed || !state.project || state.saveConflict) return false;
  if (state.liveMode && liveNavigationOccurred()) {
    endLiveSessionAfterNavigation();
    return false;
  }
  const run = performSave();
  state.saveInFlight = run;
  try {
    return await run;
  } finally {
    if (state.saveInFlight === run) state.saveInFlight = null;
  }
}

async function performSave() {
  const requestId = ++state.saveRequestId;
  if (state.viewingLinkedPage) return saveProjectNameOnly(requestId);
  const html = state.frameDoc ? serializeCanvas() : state.project.currentHtml;
  const name = $("#projectName").value.trim() || state.project.name;
  if (state.liveMode && !state.project?.id) {
    if (state.liveCreatePromise) {
      // A create is already in flight (a cold service worker can outlast the
      // 450ms debounce); wait for it, then fall through to the update path so
      // a second project record is never created.
      await state.liveCreatePromise.catch(() => {});
      if (requestId !== state.saveRequestId) return false;
      if (!state.project?.id) return false;
    } else {
      try {
        state.liveCreatePromise = saveLiveProjectRecord(html, name);
        const response = await state.liveCreatePromise;
        if (requestId !== state.saveRequestId || !response) return false;
        state.lastSavedHtml = html;
        setLocalizedStatus("savedAt", "saved", formatTime(state.project.updatedAt));
        renderEditorDocumentTitle();
        return true;
      } catch {
        if (requestId !== state.saveRequestId) return false;
        setLocalizedStatus("saveFailed", "failed");
        showToast(t("saveFailed"));
        return false;
      } finally {
        state.liveCreatePromise = null;
      }
    }
  }
  try {
    const response = await projectPersistence.updateProject({
      projectId: state.project.id,
      name,
      html,
      sourceUrl: state.currentPageUrl || state.project.sourceUrl,
      sourceTitle: state.project.sourceTitle,
      expectedUpdatedAt: state.project.updatedAt
    });
    if (requestId !== state.saveRequestId) return false;
    if (response.ok) {
      state.project = response.project;
      const projectNameInput = $("#projectName");
      if (activeUiElement() !== projectNameInput || !projectNameInput.value.trim()) {
        projectNameInput.value = state.project.name;
      }
      renderEditorDocumentTitle();
      state.lastSavedHtml = html;
      setLocalizedStatus("savedAt", "saved", formatTime(state.project.updatedAt));
      return true;
    } else if (response.code === "conflict") {
      enterSaveConflictState();
      return false;
    } else {
      setResponseStatus(response, "saveFailed");
      showToast(t("saveFailed"));
      return false;
    }
  } catch (error) {
    if (requestId !== state.saveRequestId) return false;
    setLocalizedStatus("saveFailed", "failed");
    showToast(t("saveFailed"));
    return false;
  }
}

async function saveProjectNameOnly(requestId) {
  // While previewing a linked page the canvas holds another page's HTML; only
  // the project name may be persisted, never the canvas or source metadata.
  const name = $("#projectName").value.trim() || state.project.name;
  if (!state.project?.id || name === state.project.name) {
    setLocalizedStatus("linkedPagePreview", "neutral");
    return true;
  }
  try {
    const response = await projectPersistence.updateProject({
      projectId: state.project.id,
      name,
      expectedUpdatedAt: state.project.updatedAt
    });
    if (requestId !== state.saveRequestId) return false;
    if (response.ok) {
      state.project = response.project;
      renderEditorDocumentTitle();
      setLocalizedStatus("linkedPagePreview", "neutral");
      return true;
    }
    if (response.code === "conflict") {
      enterSaveConflictState();
      return false;
    }
    setResponseStatus(response, "saveFailed");
    return false;
  } catch {
    if (requestId === state.saveRequestId) setLocalizedStatus("saveFailed", "failed");
    return false;
  }
}

function enterSaveConflictState() {
  state.saveConflict = true;
  clearTimeout(state.saveTimer);
  state.saveTimer = null;
  setLocalizedStatus("saveConflictPaused", "failed");
  showToast(t("saveConflictToast"));
}

function normalizedPageUrl(value) {
  try {
    const url = new URL(value);
    url.hash = "";
    return url.href;
  } catch {
    return String(value || "");
  }
}

function liveNavigationOccurred() {
  if (!state.liveMode) return false;
  if (state.liveNavigated) return true;
  if (!state.currentPageUrl) return false;
  if (normalizedPageUrl(location.href) !== normalizedPageUrl(state.currentPageUrl)) return true;
  // Hash changes are usually in-page anchors and must not end the session,
  // except router-style hashes (#/route, #!route) which are real navigations.
  const previousHash = pageUrlHash(state.currentPageUrl);
  const currentHash = location.hash || "";
  if (previousHash === currentHash) return false;
  return isRouteLikeHash(previousHash) || isRouteLikeHash(currentHash);
}

function pageUrlHash(value) {
  try {
    return new URL(value).hash || "";
  } catch {
    return "";
  }
}

function isRouteLikeHash(hash) {
  return hash.startsWith("#/") || hash.startsWith("#!");
}

function endLiveSessionAfterNavigation() {
  if (state.liveNavigated) return;
  state.liveNavigated = true;
  state.liveSessionEpoch += 1;
  clearTimeout(state.saveTimer);
  state.saveTimer = null;
  state.saveRequestId += 1;
  state.history = [];
  state.future = [];
  state.pendingInputSnapshot = null;
  clearTimeout(state.inputGroupTimer);
  state.inputGroupTimer = null;
  if (isEditingMode()) setEditorMode("read");
  updateHistoryControls();
  setLocalizedStatus("liveSessionEnded", "neutral");
  showToast(t("liveSessionEndedToast"));
}

function onLivePageNavigation() {
  if (!state.liveMode || state.liveNavigated) return;
  if (liveNavigationOccurred()) endLiveSessionAfterNavigation();
}

async function exitLiveMode() {
  if (!state.liveMode || state.liveExited || state.exitingLiveEditor) return;
  state.exitingLiveEditor = true;
  try {
    // A conflicted session must still be exitable: the authoritative copy
    // lives in the other tab by definition, so there is nothing to flush.
    if (!state.liveNavigated && !state.saveConflict && hasUnsavedChanges()) {
      const saved = await saveProject();
      if (!saved) {
        showToast(t("liveExitFailed"));
        return;
      }
    }
    // Clear editor markers from the page DOM while frameDoc is still set.
    clearSelectedBlock();
    state.frameDoc?.querySelectorAll("[data-html-editor-project-drop-placement]").forEach((node) => {
      node.style.boxShadow = node.dataset.previousDropBoxShadow || "";
      node.removeAttribute("data-html-editor-project-drop-placement");
      node.removeAttribute("data-previous-drop-box-shadow");
    });
    state.liveExited = true;
    state.saveConflict = false;
    state.liveSessionEpoch += 1;
    state.saveRequestId += 1;
    clearTimeout(state.saveTimer);
    state.saveTimer = null;
    clearTimeout(state.inputGroupTimer);
    state.inputGroupTimer = null;
    clearTimeout(state.findRefreshTimer);
    state.findRefreshTimer = null;
    if (state.selectionRefreshFrame) cancelAnimationFrame(state.selectionRefreshFrame);
    state.selectionRefreshFrame = null;
    state.pendingInputSnapshot = null;
    if (state.frameDoc?.body) {
      restoreBodyContentEditableAttribute(state.frameDoc.body);
      state.frameDoc.body.removeAttribute("data-html-editor-project-owned-contenteditable");
    }
    clearLiveCanvasBindings();
    state.chromeBindingCleanup?.();
    state.chromeBindingCleanup = null;
    state.chromeBoundRoot = null;
    state.history = [];
    state.future = [];
    state.selectedBlock = null;
    state.savedRange = null;
    state.project = null;
    state.frameDoc = null;
    state.lastSavedHtml = "";
    state.liveInitialHtml = "";
    state.liveNavigated = false;
    state.liveOriginalBodyContentEditable = null;
    // liveInitialized=false sends the next start() through the cold-init
    // branch, rebuilding the session from scratch for a clean re-entry.
    state.liveInitialized = false;
    state.liveMode = false;
    window.HtmlEditorPageInset?.removeLiveEditorPageInset?.();
    window.HtmlEditorLiveUiHost?.removeLiveEditorUi?.();
    state.uiRoot = document;
    state.uiHost = null;
  } finally {
    state.exitingLiveEditor = false;
  }
}

async function saveLiveProjectRecord(html, name = currentProjectName()) {
  const epoch = state.liveSessionEpoch;
  const projectName = name || state.project?.name || document.title || t("untitledProject");
  const response = state.project?.id
    ? await projectPersistence.updateProject({
        projectId: state.project.id,
        name: projectName,
        html,
        sourceUrl: state.currentPageUrl || state.project.sourceUrl,
        sourceTitle: state.project.sourceTitle,
        expectedUpdatedAt: state.project.updatedAt
      })
    : await projectPersistence.createProject({
        locale: state.locale,
        name: projectName,
        url: state.currentPageUrl || location.href,
        title: state.project?.sourceTitle || document.title,
        html,
        initialHtml: state.liveInitialHtml || state.lastSavedHtml || html,
        openEditor: false
      });
  if (!response?.ok) {
    throw new Error(response?.error || "Could not save live project.");
  }
  if (epoch !== state.liveSessionEpoch) {
    // The live session ended or restarted while this request was in flight;
    // adopting the response would attach the new session to the old record.
    return null;
  }
  state.project = response.project;
  const projectNameInput = $("#projectName");
  if (activeUiElement() !== projectNameInput || !projectNameInput.value.trim()) {
    projectNameInput.value = state.project.name;
  }
  return response;
}

function renderStatus() {
  const status = $("#saveStatus");
  const text = state.statusKey ? t(state.statusKey, ...state.statusArgs) : state.statusText;
  status.textContent = text || "";
  status.dataset.state = state.saveState;
}

function setStatus(text, stateName = "neutral") {
  state.statusKey = null;
  state.statusArgs = [];
  state.statusText = text || "";
  state.saveState = stateName;
  renderStatus();
}

function setLocalizedStatus(key, stateName = "neutral", ...args) {
  state.statusKey = key;
  state.statusArgs = args;
  state.statusText = "";
  state.saveState = stateName;
  renderStatus();
}

function setResponseStatus(response, fallbackKey) {
  setLocalizedStatus(fallbackKey, "failed");
}

function exec(command, value = null) {
  finishTextInputGroup();
  if (!isEditingMode()) return;
  state.frameDoc?.defaultView.focus();
  restoreSavedRange();
  if (!currentCanvasSelectionRange()) return false;
  pushHistory();
  state.frameDoc.execCommand(command, false, value);
  scheduleSave();
  onSelectionChange();
  updateTextCommandStates();
  return true;
}

function onCanvasBeforeInput(event) {
  if (!isEditingMode()) return;
  if (isEditorUiEvent(event)) return;
  if (handleSoftLineBreak(event)) return;
  if (handleEmptyListItemEnter(event)) return;
  if (handleListItemEnterAtEnd(event)) return;
  if (handleHeadingEnterAtEnd(event)) return;
  if (handleEmptyTextBlockBackspace(event)) return;
  if (handleListItemBoundaryMerge(event)) return;
  if (handleTextBlockStartBackspace(event)) return;
  if (handleTextBlockEndDelete(event)) return;
  recordTextInputSnapshot();
}

function bindColorControl(selector, command) {
  $(selector).addEventListener("input", (event) => applyColorCommand(command, event.target.value));
  $(selector).addEventListener("change", finishColorCommand);
}

function bindFontSizePxControl(selector) {
  const input = $(selector);
  input.addEventListener("change", () => applyFontSizePxFromInput(input));
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyFontSizePxFromInput(input);
  });
}

function recordTextInputSnapshot() {
  if (state.pendingInputSnapshot) return;
  state.pendingInputSnapshot = serializeCanvas();
  pushHistory(state.pendingInputSnapshot);
}

function onTextInput(event) {
  if (!isEditingMode()) return;
  if (isEditorUiEvent(event)) return;
  clearTimeout(state.inputGroupTimer);
  state.inputGroupTimer = setTimeout(finishTextInputGroup, 1200);
  if (!$("#findBar").hidden) {
    clearTimeout(state.findRefreshTimer);
    state.findRefreshTimer = setTimeout(refreshFindMatchesAfterCanvasEdit, 300);
  }
  scheduleSave("saving");
  renderOutline();
  if (applyMarkdownShortcut()) return;
  if (event?.inputType === "insertText" && event.data === "/") {
    openSlashMenuAtCaret();
  } else if (isSlashMenuOpen()) {
    if (!updateSlashMenuQueryFromSelection()) closeSlashMenu();
  }
}

function applyMarkdownShortcut() {
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const element = rangeContainerElement(selection.getRangeAt(0));
  const item = element?.closest?.("li");
  if (item?.ownerDocument === state.frameDoc && applyMarkdownTaskListItemShortcut(item)) return true;
  const block = element?.closest?.("p");
  if (!block || block.ownerDocument !== state.frameDoc) return false;
  const token = (block.textContent || "").replace(/\u00a0/g, " ");
  const headingMatch = token.match(/^(#{1,3}) $/);
  if (headingMatch) {
    transformMarkdownParagraph(block, `h${headingMatch[1].length}`, t("newHeadingText"));
    return true;
  }
  const taskListMatch = token.match(/^[-*+] \[([ xX])\] $/);
  if (taskListMatch) {
    transformMarkdownParagraphToTaskList(block, taskListMatch[1].toLowerCase() === "x");
    return true;
  }
  if (/^[-*+] $/.test(token)) {
    transformMarkdownParagraphToList(block, "ul");
    return true;
  }
  const orderedListMatch = token.match(/^(\d+)[.)] $/);
  if (orderedListMatch) {
    transformMarkdownParagraphToList(block, "ol", Number.parseInt(orderedListMatch[1], 10));
    return true;
  }
  if (/^! $/.test(token)) {
    transformMarkdownCallout(block, "note");
    return true;
  }
  if (/^> $/.test(token)) {
    transformMarkdownParagraph(block, "blockquote", t("newQuoteText"), styleQuoteBlock);
    return true;
  }
  if (token === "```" || /^``` $/.test(token)) {
    transformMarkdownCodeBlock(block);
    return true;
  }
  if (plainTextIsMarkdownDivider(token)) {
    transformMarkdownDivider(block);
    return true;
  }
  return false;
}

function handleSoftLineBreak(event) {
  if (event?.inputType !== "insertLineBreak") return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.rangeCount) return false;
  const range = selection.getRangeAt(0);
  const block = rangeContainerElement(range)?.closest?.("p, h1, h2, h3, h4, h5, h6, blockquote, aside, li, td, th, figcaption, summary");
  if (!block || block.ownerDocument !== state.frameDoc || !isTextBlockElement(block)) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  range.deleteContents();
  const breakNode = state.frameDoc.createElement("br");
  range.insertNode(breakNode);
  range.setStartAfter(breakNode);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
  state.savedRange = range.cloneRange();
  scheduleSave("saving");
  renderOutline();
  updateTextCommandStates();
  return true;
}

function handleEmptyListItemEnter(event) {
  if (event?.inputType !== "insertParagraph") return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const item = emptyListItemFromSelection(selection);
  if (!item) return false;
  const list = item.parentElement;
  if (!list || !["ul", "ol"].includes(list.tagName.toLowerCase())) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  const paragraph = createEmptyParagraph();
  list.insertAdjacentElement("afterend", paragraph);
  item.remove();
  if (!list.children.length) list.remove();
  selectElementEnd(paragraph);
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("paragraphInserted"));
  return true;
}

function emptyListItemFromSelection(selection) {
  const item = rangeContainerElement(selection.getRangeAt(0))?.closest?.("li");
  if (!item || item.ownerDocument !== state.frameDoc) return null;
  if ((item.textContent || "").replace(/\u00a0/g, " ").trim()) return null;
  const hasMeaningfulChild = Array.from(item.children).some((child) => child.tagName.toLowerCase() !== "br" && !isTaskListCheckbox(child));
  return hasMeaningfulChild ? null : item;
}

function handleListItemEnterAtEnd(event) {
  if (event?.inputType !== "insertParagraph") return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const range = selection.getRangeAt(0);
  const item = nonEmptyListItemFromSelection(selection);
  if (!item || !caretIsAtTextBlockEnd(item, range)) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  const nextItem = taskListCheckbox(item)
    ? createTaskListItem(false, t("newListItemText"))
    : state.frameDoc.createElement("li");
  if (!nextItem.childNodes.length) nextItem.appendChild(state.frameDoc.createElement("br"));
  item.insertAdjacentElement("afterend", nextItem);
  if (taskListCheckbox(nextItem)) selectTaskListItemText(nextItem);
  else selectElementEnd(nextItem);
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("listItemInserted"));
  return true;
}

function nonEmptyListItemFromSelection(selection) {
  const item = rangeContainerElement(selection.getRangeAt(0))?.closest?.("li");
  if (!item || item.ownerDocument !== state.frameDoc) return null;
  return (item.textContent || "").replace(/\u00a0/g, " ").trim() ? item : null;
}

function handleHeadingEnterAtEnd(event) {
  if (event?.inputType !== "insertParagraph") return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const range = selection.getRangeAt(0);
  const heading = rangeContainerElement(range)?.closest?.("h1, h2, h3, h4, h5, h6");
  if (!heading || heading.ownerDocument !== state.frameDoc || !caretIsAtTextBlockEnd(heading, range)) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  const paragraph = createEmptyParagraph();
  heading.insertAdjacentElement("afterend", paragraph);
  selectElementEnd(paragraph);
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("paragraphInserted"));
  return true;
}

function caretIsAtTextBlockEnd(block, range) {
  return characterOffsetWithin(block, range.startContainer, range.startOffset) >= (block.textContent || "").length;
}

function createEmptyParagraph() {
  const paragraph = state.frameDoc.createElement("p");
  paragraph.appendChild(state.frameDoc.createElement("br"));
  return paragraph;
}

function handleEmptyTextBlockBackspace(event) {
  if (event?.inputType !== "deleteContentBackward") return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const block = emptyBackspaceTextBlock(rangeContainerElement(selection.getRangeAt(0)));
  if (!block) return false;
  const previous = previousTextBlockForBackspace(block);
  if (!previous) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  const parentList = block.parentElement;
  block.remove();
  if (parentList && ["ul", "ol"].includes(parentList.tagName.toLowerCase()) && !parentList.children.length) {
    parentList.remove();
  }
  selectElementEnd(previous);
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("blockDeleted"));
  return true;
}

function emptyBackspaceTextBlock(element) {
  const block = element?.closest?.("p, h1, h2, h3, h4, h5, h6, blockquote, aside, li");
  if (!block || block.ownerDocument !== state.frameDoc || !isTextBlockElement(block)) return null;
  if ((block.textContent || "").replace(/\u00a0/g, " ").trim()) return null;
  const hasMeaningfulChild = Array.from(block.children).some((child) => child.tagName.toLowerCase() !== "br");
  return hasMeaningfulChild ? null : block;
}

function previousTextBlockForBackspace(block) {
  let candidate = block.previousElementSibling;
  while (candidate) {
    if (isTextBlockElement(candidate)) return candidate;
    const nested = Array.from(candidate.querySelectorAll("p, h1, h2, h3, h4, h5, h6, blockquote, aside, li")).filter(isTextBlockElement).at(-1);
    if (nested) return nested;
    candidate = candidate.previousElementSibling;
  }
  const blocks = Array.from(state.frameDoc.body.querySelectorAll("p, h1, h2, h3, h4, h5, h6, blockquote, aside, li")).filter(isTextBlockElement);
  return blocks.slice(0, blocks.indexOf(block)).at(-1) || null;
}

function handleListItemBoundaryMerge(event) {
  if (!["deleteContentBackward", "deleteContentForward"].includes(event?.inputType)) return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const range = selection.getRangeAt(0);
  const item = nonEmptyListItemFromSelection(selection);
  if (!item) return false;
  if (event.inputType === "deleteContentBackward") {
    if (!caretIsAtTextBlockStart(item, range)) return false;
    const previous = siblingListItemForMerge(item, "previous");
    if (!previous) return false;
    event.preventDefault();
    finishTextInputGroup();
    pushHistory();
    const caretOffset = (previous.textContent || "").length;
    removePlaceholderBreaks(previous);
    while (item.firstChild) previous.appendChild(item.firstChild);
    item.remove();
    restoreTextSelectionState(previous, { start: caretOffset, end: caretOffset, collapsed: true });
  } else {
    if (!caretIsAtTextBlockEnd(item, range)) return false;
    const next = siblingListItemForMerge(item, "next");
    if (!next) return false;
    event.preventDefault();
    finishTextInputGroup();
    pushHistory();
    const caretOffset = (item.textContent || "").length;
    removePlaceholderBreaks(item);
    while (next.firstChild) item.appendChild(next.firstChild);
    next.remove();
    restoreTextSelectionState(item, { start: caretOffset, end: caretOffset, collapsed: true });
  }
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("textBlockMerged"));
  return true;
}

function siblingListItemForMerge(item, direction) {
  const sibling = direction === "previous" ? item.previousElementSibling : item.nextElementSibling;
  return sibling?.tagName?.toLowerCase?.() === "li" ? sibling : null;
}

function handleTextBlockStartBackspace(event) {
  if (event?.inputType !== "deleteContentBackward") return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const range = selection.getRangeAt(0);
  const block = startBackspaceTextBlock(rangeContainerElement(range));
  if (!block || !caretIsAtTextBlockStart(block, range)) return false;
  const previous = previousSiblingTextBlockForMerge(block);
  if (!previous) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  const caretOffset = (previous.textContent || "").length;
  removePlaceholderBreaks(previous);
  while (block.firstChild) previous.appendChild(block.firstChild);
  block.remove();
  restoreTextSelectionState(previous, { start: caretOffset, end: caretOffset, collapsed: true });
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("textBlockMerged"));
  return true;
}

function handleTextBlockEndDelete(event) {
  if (event?.inputType !== "deleteContentForward") return false;
  const selection = state.frameDoc?.getSelection();
  if (!selection?.isCollapsed || !selection.rangeCount) return false;
  const range = selection.getRangeAt(0);
  const block = mergeableTextBlock(rangeContainerElement(range));
  if (!block || !caretIsAtTextBlockEnd(block, range)) return false;
  const next = nextSiblingTextBlockForMerge(block);
  if (!next) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  const caretOffset = (block.textContent || "").length;
  removePlaceholderBreaks(block);
  while (next.firstChild) block.appendChild(next.firstChild);
  next.remove();
  restoreTextSelectionState(block, { start: caretOffset, end: caretOffset, collapsed: true });
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("textBlockMerged"));
  return true;
}

function startBackspaceTextBlock(element) {
  return mergeableTextBlock(element);
}

function mergeableTextBlock(element) {
  const block = element?.closest?.("p, h1, h2, h3, h4, h5, h6, blockquote");
  if (!block || block.ownerDocument !== state.frameDoc || !isTextBlockElement(block)) return null;
  return (block.textContent || "").replace(/\u00a0/g, " ").trim() ? block : null;
}

function caretIsAtTextBlockStart(block, range) {
  return characterOffsetWithin(block, range.startContainer, range.startOffset) <= 0;
}

function previousSiblingTextBlockForMerge(block) {
  const previous = block.previousElementSibling;
  return previous && isTextBlockElement(previous) ? previous : null;
}

function nextSiblingTextBlockForMerge(block) {
  const next = block.nextElementSibling;
  return next && isTextBlockElement(next) ? next : null;
}

function removePlaceholderBreaks(element) {
  if ((element.textContent || "").replace(/\u00a0/g, " ").trim()) return;
  Array.from(element.children).forEach((child) => {
    if (child.tagName.toLowerCase() === "br") child.remove();
  });
}

function transformMarkdownParagraph(block, tagName, text, prepare = null) {
  const replacement = state.frameDoc.createElement(tagName);
  replacement.textContent = text;
  prepare?.(replacement);
  block.replaceWith(replacement);
  finishTextInputGroup();
  scheduleSave("saving");
  renderOutline();
  selectElementText(replacement);
}

function transformMarkdownCodeBlock(block) {
  const pre = state.frameDoc.createElement("pre");
  const code = state.frameDoc.createElement("code");
  code.textContent = t("newCodeText");
  pre.appendChild(code);
  styleCodeBlock(pre);
  block.replaceWith(pre);
  finishTextInputGroup();
  scheduleSave("saving");
  renderOutline();
  selectElementText(code);
}

function transformMarkdownCallout(block, kind = "note") {
  transformMarkdownParagraph(block, "aside", t("newCalloutText"), (callout) => {
    callout.dataset.htmlEditorCallout = "true";
    styleCalloutBlock(callout, kind);
  });
}

function transformMarkdownParagraphToList(block, tagName, start = 1) {
  const list = state.frameDoc.createElement(tagName);
  if (tagName === "ol" && start > 1) list.setAttribute("start", String(start));
  const item = state.frameDoc.createElement("li");
  item.textContent = t("newListItemText");
  list.appendChild(item);
  block.replaceWith(list);
  finishTextInputGroup();
  scheduleSave("saving");
  renderOutline();
  selectElementText(item);
}

function transformMarkdownParagraphToTaskList(block, checked) {
  const list = state.frameDoc.createElement("ul");
  const item = createTaskListItem(checked, t("newListItemText"));
  list.appendChild(item);
  block.replaceWith(list);
  finishTextInputGroup();
  scheduleSave("saving");
  renderOutline();
  selectTaskListItemText(item);
}

function applyMarkdownTaskListItemShortcut(item) {
  if (taskListCheckbox(item)) return false;
  const token = (item.textContent || "").replace(/\u00a0/g, " ");
  const match = token.match(/^\[([ xX])\] $/);
  if (!match) return false;
  const checked = match[1].toLowerCase() === "x";
  item.textContent = "";
  const replacement = createTaskListItem(checked, t("newListItemText"));
  while (replacement.firstChild) item.appendChild(replacement.firstChild);
  finishTextInputGroup();
  scheduleSave("saving");
  renderOutline();
  selectTaskListItemText(item);
  return true;
}

function createTaskListItem(checked, text) {
  const item = state.frameDoc.createElement("li");
  const checkbox = state.frameDoc.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = Boolean(checked);
  if (checked) checkbox.setAttribute("checked", "");
  item.appendChild(checkbox);
  item.appendChild(state.frameDoc.createTextNode(" "));
  item.appendChild(state.frameDoc.createTextNode(text || ""));
  return item;
}

function taskListCheckbox(item) {
  return isCheckboxInput(item?.firstElementChild) ? item.firstElementChild : null;
}

function isTaskListCheckbox(element) {
  return isCheckboxInput(element) && element.closest?.("li")?.firstElementChild === element;
}

function isCheckboxInput(element) {
  return element?.tagName?.toLowerCase?.() === "input" && element.type === "checkbox";
}

function selectTaskListItemText(item) {
  const textLength = (item.textContent || "").length;
  restoreTextSelectionState(item, { start: Math.min(1, textLength), end: textLength, collapsed: false });
}

function handleListShortcut(event) {
  if (!isEditingMode()) return false;
  if (!event.shiftKey || event.altKey) return false;
  const tagName = listShortcutTagName(event);
  if (!tagName) return false;
  const target = activeListShortcutTarget();
  if (!target) return false;
  event.preventDefault();
  finishTextInputGroup();
  pushHistory();
  const result = transformTargetToList(target, tagName);
  if (!result) return true;
  scheduleSave("saving");
  renderOutline();
  selectElementText(result.item || result.list.querySelector("li") || result.list);
  showUndoToast(t(tagName === "ol" ? "numberedListInserted" : "bulletedListInserted"));
  return true;
}

function listShortcutTagName(event) {
  if (event.key === "7" || event.code === "Digit7") return "ol";
  if (event.key === "8" || event.code === "Digit8") return "ul";
  return null;
}

function activeListShortcutTarget() {
  if (state.selectedBlock?.isConnected && listShortcutElement(state.selectedBlock)) return state.selectedBlock;
  const range = currentCanvasSelectionRange();
  if (!range) return null;
  return rangeContainerElement(range)?.closest?.("ul, ol, li, p, h1, h2, h3, h4, h5, h6, blockquote") || null;
}

function listShortcutElement(element) {
  const tag = element?.tagName?.toLowerCase?.();
  return ["ul", "ol", "li", "p", "blockquote"].includes(tag) || /^h[1-6]$/.test(tag);
}

function transformTargetToList(target, tagName) {
  const tag = target.tagName.toLowerCase();
  if (tag === "ul" || tag === "ol") return replaceListElementType(target, tagName);
  if (tag === "li") return replaceListElementType(target.parentElement, tagName, target);
  if (!listShortcutElement(target)) return null;
  const list = state.frameDoc.createElement(tagName);
  const item = state.frameDoc.createElement("li");
  while (target.firstChild) item.appendChild(target.firstChild);
  if (!item.childNodes.length) item.appendChild(state.frameDoc.createElement("br"));
  list.appendChild(item);
  target.replaceWith(list);
  return { list, item };
}

function replaceListElementType(list, tagName, preferredItem = null) {
  if (!list || !["ul", "ol"].includes(list.tagName.toLowerCase())) return null;
  if (list.tagName.toLowerCase() === tagName) return { list, item: preferredItem || list.querySelector("li") };
  const replacement = state.frameDoc.createElement(tagName);
  Array.from(list.attributes).forEach((attribute) => {
    if (isEditorRuntimeAttribute(attribute.name)) return;
    replacement.setAttribute(attribute.name, attribute.value);
  });
  while (list.firstChild) replacement.appendChild(list.firstChild);
  list.replaceWith(replacement);
  const item = preferredItem?.isConnected ? preferredItem : replacement.querySelector("li");
  return { list: replacement, item };
}

function transformMarkdownDivider(block) {
  const divider = state.frameDoc.createElement("hr");
  styleDividerBlock(divider);
  block.replaceWith(divider);
  finishTextInputGroup();
  scheduleSave("saving");
  renderOutline();
  selectBlock(divider);
}

function finishTextInputGroup() {
  clearTimeout(state.inputGroupTimer);
  state.pendingInputSnapshot = null;
  state.inputGroupTimer = null;
}

function onCanvasPaste(event) {
  if (!isEditingMode()) return;
  if (isEditorUiEvent(event)) return;
  const paste = clipboardPastePayload(event.clipboardData);
  if (!paste.html) return;
  event.preventDefault();
  finishTextInputGroup();
  clearSelectedBlock();
  pushHistory();
  state.frameDoc?.defaultView.focus();
  if (paste.insertAsBlocks) insertPastedBlocks(paste.html);
  else state.frameDoc.execCommand("insertHTML", false, paste.html);
  scheduleSave("saving");
  renderOutline();
  onSelectionChange();
  updateTextCommandStates();
  showToast(t("pastedContent"));
}

function clipboardPastePayload(clipboardData) {
  if (!clipboardData) return { html: "", insertAsBlocks: false };
  const richHtml = clipboardData.getData("text/html");
  if (richHtml) return { html: sanitizePastedHtml(richHtml), insertAsBlocks: false };
  const text = clipboardData.getData("text/plain");
  return text ? { html: plainTextToHtml(text), insertAsBlocks: plainTextRequiresBlockInsert(text) } : { html: "", insertAsBlocks: false };
}

function plainTextRequiresBlockInsert(text) {
  const normalizedText = String(text).replace(/\r\n?/g, "\n");
  return /\n\s*\n/.test(normalizedText)
    || Boolean(plainTextMarkdownBlockKind(normalizedText))
    || Boolean(parsePlainTextSeparatedTable(normalizedText))
    || Boolean(plainTextTaskListKind(normalizedText))
    || Boolean(plainTextListKind(normalizedText))
    || plainTextContainsMarkdownImage(normalizedText)
    || plainTextContainsMarkdownInlineCode(normalizedText)
    || plainTextContainsMarkdownInlineStyle(normalizedText)
    || plainTextContainsMarkdownLink(normalizedText)
    || plainTextContainsMarkdownReferenceLink(normalizedText)
    || plainTextContainsAutoLink(normalizedText);
}

function insertPastedBlocks(html) {
  const selection = state.frameDoc.getSelection();
  if (!selection?.rangeCount) return state.frameDoc.execCommand("insertHTML", false, html);
  const range = selection.getRangeAt(0);
  const container = state.frameDoc.createElement("div");
  container.innerHTML = html;
  const nodes = Array.from(container.childNodes);
  if (!nodes.length) return;
  const block = rangeContainerElement(range)?.closest?.("p, h1, h2, h3, h4, h5, h6, blockquote, pre, aside, li, td, th, figcaption, summary");
  const last = nodes.at(-1);
  if (block && isTextBlockElement(block) && !nodes.some(isPastedBlockNode)) {
    range.deleteContents();
    const fragment = state.frameDoc.createDocumentFragment();
    nodes.forEach((node) => fragment.appendChild(node));
    range.insertNode(fragment);
    selectElementEnd(block);
    return;
  }
  if (block && isTextBlockElement(block)) {
    if (block.textContent.trim()) {
      block.after(...nodes);
    } else {
      block.replaceWith(...nodes);
    }
  } else {
    range.deleteContents();
    const fragment = state.frameDoc.createDocumentFragment();
    nodes.forEach((node) => fragment.appendChild(node));
    range.insertNode(fragment);
  }
  selectElementEnd(last);
}

function isPastedBlockNode(node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return false;
  return ["p", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "aside", "pre", "ul", "ol", "li", "table", "hr"].includes(node.tagName.toLowerCase());
}

function sanitizePastedHtml(html) {
  const source = new DOMParser().parseFromString(html, "text/html");
  const fragment = state.frameDoc.createDocumentFragment();
  source.body.childNodes.forEach((node) => appendSanitizedPasteNode(fragment, node));
  const container = state.frameDoc.createElement("div");
  container.appendChild(fragment);
  return container.innerHTML;
}

function appendSanitizedPasteNode(parent, sourceNode) {
  if (sourceNode.nodeType === Node.TEXT_NODE) {
    parent.appendChild(state.frameDoc.createTextNode(sourceNode.textContent || ""));
    return;
  }
  if (sourceNode.nodeType !== Node.ELEMENT_NODE) return;
  const sourceTag = sourceNode.tagName.toLowerCase();
  if (PASTE_DROP_TAGS.has(sourceTag)) return;
  const tag = PASTE_TAG_ALIASES[sourceTag] || sourceTag;
  if (!PASTE_ALLOWED_TAGS.has(tag)) {
    sourceNode.childNodes.forEach((child) => appendSanitizedPasteNode(parent, child));
    return;
  }
  const element = state.frameDoc.createElement(tag);
  copySafePasteAttributes(sourceNode, element, tag);
  sourceNode.childNodes.forEach((child) => appendSanitizedPasteNode(element, child));
  if (tag === "img" && !element.getAttribute("src")) return;
  parent.appendChild(element);
}

function copySafePasteAttributes(source, target, tag) {
  if (tag === "aside" && source.getAttribute("data-html-editor-callout") === "true") {
    target.dataset.htmlEditorCallout = "true";
    styleCalloutBlock(target, source.getAttribute("data-html-editor-callout-kind") || "note");
  }
  if (tag === "a") {
    const href = source.getAttribute("href") || "";
    if (href && validLinkUrl(href)) target.setAttribute("href", href);
    const title = source.getAttribute("title") || "";
    if (title) target.setAttribute("title", title);
  }
  if (tag === "img") {
    const sourceUrl = source.getAttribute("src") || "";
    if (sourceUrl && validImageSourceUrl(sourceUrl)) target.setAttribute("src", sourceUrl);
    ["alt", "title"].forEach((name) => {
      const value = source.getAttribute(name) || "";
      if (value) target.setAttribute(name, value);
    });
    ["width", "height"].forEach((name) => {
      const value = source.getAttribute(name) || "";
      if (/^\d{1,4}$/.test(value)) target.setAttribute(name, value);
    });
  }
  if (["td", "th"].includes(tag)) {
    ["colspan", "rowspan"].forEach((name) => {
      const value = source.getAttribute(name) || "";
      if (/^(?:[1-9]|1\d|20)$/.test(value)) target.setAttribute(name, value);
    });
  }
}

function plainTextToHtml(text) {
  const normalizedText = String(text).replace(/\r\n?/g, "\n");
  const referenceDefinitions = parsePlainTextMarkdownReferenceDefinitions(normalizedText);
  const conversionText = referenceDefinitions.size ? stripPlainTextMarkdownReferenceDefinitions(normalizedText) : normalizedText;
  const container = state.frameDoc.createElement("div");
  state.plainTextReferenceDefinitions = referenceDefinitions;
  try {
    const paragraphs = /\n\s*\n/.test(conversionText) ? conversionText.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()) : [conversionText];
    paragraphs.forEach((paragraph, paragraphIndex) => {
      if (appendPlainTextSeparatedTable(container, paragraph)) return;
      if (appendPlainTextMarkdownBlock(container, paragraph)) return;
      if (appendPlainTextTaskList(container, paragraph)) return;
      if (appendPlainTextList(container, paragraph)) return;
      const target = paragraphs.length > 1 ? state.frameDoc.createElement("p") : container;
      appendPlainTextLines(target, paragraph);
      if (paragraphs.length > 1) container.appendChild(target);
      if (paragraphs.length === 1 && paragraphIndex > 0) container.appendChild(state.frameDoc.createElement("br"));
    });
    return container.innerHTML;
  } finally {
    state.plainTextReferenceDefinitions = null;
  }
}

function appendPlainTextMarkdownBlock(parent, text) {
  const kind = plainTextMarkdownBlockKind(text);
  if (!kind) return false;
  const value = String(text).trim();
  if (kind === "table") {
    const tableData = parsePlainTextMarkdownTable(value);
    if (!tableData) return false;
    appendPlainTextTable(parent, tableData);
    return true;
  }
  if (kind === "setext-h1" || kind === "setext-h2") {
    const headingData = plainTextMarkdownSetextHeading(value);
    if (!headingData) return false;
    const heading = state.frameDoc.createElement(headingData.tagName);
    appendPlainTextLineContent(heading, headingData.text);
    parent.appendChild(heading);
    return true;
  }
  if (kind.startsWith("h")) {
    const [, , headingText] = value.match(/^(#{1,3})\s+(.+)$/) || [];
    const heading = state.frameDoc.createElement(kind);
    appendPlainTextLineContent(heading, headingText || "");
    parent.appendChild(heading);
    return true;
  }
  if (kind === "blockquote") {
    const quote = state.frameDoc.createElement("blockquote");
    styleQuoteBlock(quote);
    value.split("\n").forEach((line, index) => {
      if (index > 0) quote.appendChild(state.frameDoc.createElement("br"));
      appendPlainTextLineContent(quote, line.trim().replace(/^>\s*/, ""));
    });
    parent.appendChild(quote);
    return true;
  }
  if (kind === "callout") {
    const callout = state.frameDoc.createElement("aside");
    callout.dataset.htmlEditorCallout = "true";
    styleCalloutBlock(callout, plainTextMarkdownCalloutKind(value));
    const calloutLines = plainTextMarkdownCalloutLines(value);
    (calloutLines.length ? calloutLines : [t("newCalloutText")]).forEach((line, index) => {
      if (index > 0) callout.appendChild(state.frameDoc.createElement("br"));
      appendPlainTextLineContent(callout, line);
    });
    parent.appendChild(callout);
    return true;
  }
  if (kind === "pre") {
    const pre = state.frameDoc.createElement("pre");
    const code = state.frameDoc.createElement("code");
    code.textContent = plainTextMarkdownCodeBlockText(text);
    pre.appendChild(code);
    styleCodeBlock(pre);
    parent.appendChild(pre);
    return true;
  }
  if (kind === "indented-pre") {
    const pre = state.frameDoc.createElement("pre");
    const code = state.frameDoc.createElement("code");
    code.textContent = plainTextMarkdownIndentedCodeBlockText(text);
    pre.appendChild(code);
    styleCodeBlock(pre);
    parent.appendChild(pre);
    return true;
  }
  const divider = state.frameDoc.createElement("hr");
  styleDividerBlock(divider);
  parent.appendChild(divider);
  return true;
}

function plainTextMarkdownBlockKind(text) {
  const value = String(text).trim();
  if (plainTextContainsMarkdownCodeBlock(value)) return "pre";
  if (plainTextContainsMarkdownIndentedCodeBlock(text)) return "indented-pre";
  if (parsePlainTextMarkdownTable(value)) return "table";
  if (/^(#{1,3})\s+\S/.test(value) && !value.includes("\n")) {
    return `h${value.match(/^(#{1,3})/)?.[1].length || 1}`;
  }
  const setextHeading = plainTextMarkdownSetextHeading(value);
  if (setextHeading) return `setext-${setextHeading.tagName}`;
  if (plainTextIsMarkdownCallout(value)) return "callout";
  const lines = value.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length && lines.every((line) => /^>\s*\S/.test(line))) return "blockquote";
  if (plainTextIsMarkdownDivider(value)) return "hr";
  return "";
}

function plainTextIsMarkdownDivider(text) {
  const value = String(text).trim();
  return /^([-*_])\1{2,}$/.test(value) || /^([-*_])(?:[ \t]+\1){2,}$/.test(value);
}

function plainTextMarkdownSetextHeading(text) {
  const lines = String(text).trim().split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length !== 2 || !lines[0] || /^[-*_#>`]/.test(lines[0])) return null;
  if (/^={3,}$/.test(lines[1])) return { tagName: "h1", text: lines[0] };
  if (/^-{3,}$/.test(lines[1])) return { tagName: "h2", text: lines[0] };
  return null;
}

function plainTextContainsMarkdownCodeBlock(text) {
  return /^```[^\n]*\n[\s\S]*\n```$/.test(String(text).trim());
}

function plainTextMarkdownCodeBlockText(text) {
  return String(text).trim().replace(/^```[^\n]*\n/, "").replace(/\n```$/, "");
}

function plainTextContainsMarkdownIndentedCodeBlock(text) {
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n");
  const nonBlankLines = lines.filter((line) => line.trim());
  return nonBlankLines.length > 0 && nonBlankLines.every((line) => /^(?: {4}|\t)/.test(line));
}

function plainTextMarkdownIndentedCodeBlockText(text) {
  return String(text)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => {
      if (!line.trim()) return "";
      return line.replace(/^(?: {4}|\t)/, "");
    })
    .join("\n")
    .replace(/^\n+|\n+$/g, "");
}

function appendPlainTextSeparatedTable(parent, text) {
  const tableData = parsePlainTextSeparatedTable(text);
  if (!tableData) return false;
  appendPlainTextTable(parent, tableData);
  return true;
}

function appendPlainTextTable(parent, tableData) {
  const table = state.frameDoc.createElement("table");
  table.style.borderCollapse = "collapse";
  table.style.margin = "12px 0";
  table.style.width = "100%";
  const columnCount = tableData.columnCount || tableData.headers?.length || 0;
  if (tableData.headers?.length) {
    const head = state.frameDoc.createElement("thead");
    const headRow = state.frameDoc.createElement("tr");
    tableData.headers.forEach((header, index) => {
      headRow.appendChild(createPlainTextTableCell("th", header, tableData.alignments, index));
    });
    head.appendChild(headRow);
    table.appendChild(head);
  }
  const body = state.frameDoc.createElement("tbody");
  tableData.rows.forEach((rowData) => {
    const row = state.frameDoc.createElement("tr");
    for (let index = 0; index < columnCount; index += 1) {
      row.appendChild(createPlainTextTableCell("td", rowData[index] || "", tableData.alignments, index));
    }
    body.appendChild(row);
  });
  table.appendChild(body);
  parent.appendChild(table);
}

function createPlainTextTableCell(tagName, text, alignments = [], index) {
  const cell = state.frameDoc.createElement(tagName);
  cell.style.border = "1px solid #cbd5e1";
  cell.style.padding = "8px 10px";
  if (alignments[index]) cell.style.textAlign = alignments[index];
  appendPlainTextLineContent(cell, text);
  return cell;
}

function parsePlainTextSeparatedTable(text) {
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n").filter((line) => line.length);
  if (lines.length < 2) return null;
  let rows = null;
  if (lines.every((line) => line.includes("\t"))) {
    rows = lines.map((line) => line.split("\t").map((cell) => cell.trim()));
  } else if (lines.every((line) => line.includes(","))) {
    rows = lines.map(parsePlainTextCsvRow);
    if (rows.some((row) => !row)) return null;
  }
  if (!rows) return null;
  const columnCount = Math.max(...rows.map((row) => row.length));
  if (columnCount < 2 || rows.some((row) => row.length !== columnCount)) return null;
  if (rows[0].filter(Boolean).length < 2) return null;
  return { columnCount, alignments: [], rows };
}

function parsePlainTextCsvRow(line) {
  const cells = [];
  let cell = "";
  let quoted = false;
  let sawQuote = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (quoted) {
      if (character === "\"" && line[index + 1] === "\"") {
        cell += "\"";
        index += 1;
      } else if (character === "\"") {
        quoted = false;
      } else {
        cell += character;
      }
      continue;
    }
    if (character === "," && !quoted) {
      cells.push(sawQuote ? cell : cell.trim());
      cell = "";
      sawQuote = false;
      continue;
    }
    if (character === "\"" && !cell.trim()) {
      quoted = true;
      sawQuote = true;
      cell = "";
      continue;
    }
    cell += character;
  }
  if (quoted) return null;
  cells.push(sawQuote ? cell : cell.trim());
  return cells;
}

function parsePlainTextMarkdownTable(text) {
  const lines = String(text).trim().split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) return null;
  const headers = parsePlainTextMarkdownTableRow(lines[0]);
  const separators = parsePlainTextMarkdownTableRow(lines[1]);
  if (!headers?.length || !separators?.length || headers.length !== separators.length) return null;
  if (!separators.every((cell) => /^:?-{3,}:?$/.test(cell.trim()))) return null;
  const alignments = separators.map(markdownTableColumnAlignment);
  const rows = [];
  for (const line of lines.slice(2)) {
    const row = parsePlainTextMarkdownTableRow(line);
    if (!row) return null;
    rows.push(row);
  }
  return { headers, alignments, rows };
}

function markdownTableColumnAlignment(value) {
  const marker = String(value).trim();
  if (/^:-{3,}:$/.test(marker)) return "center";
  if (/^-{3,}:$/.test(marker)) return "right";
  if (/^:-{3,}$/.test(marker)) return "left";
  return "";
}

function parsePlainTextMarkdownTableRow(line) {
  let value = String(line).trim();
  if (!value.includes("|")) return null;
  if (value.startsWith("|")) value = value.slice(1);
  if (value.endsWith("|")) value = value.slice(0, -1);
  const cells = splitPlainTextMarkdownTableCells(value).map((cell) => cell.trim().replace(/\\\|/g, "|"));
  return cells.length > 1 ? cells : null;
}

function splitPlainTextMarkdownTableCells(value) {
  const cells = [];
  let cell = "";
  let escaped = false;
  for (const character of String(value)) {
    if (escaped) {
      cell += character;
      escaped = false;
      continue;
    }
    if (character === "\\") {
      cell += character;
      escaped = true;
      continue;
    }
    if (character === "|") {
      cells.push(cell);
      cell = "";
      continue;
    }
    cell += character;
  }
  cells.push(cell);
  return cells;
}

function plainTextIsMarkdownCallout(text) {
  return Boolean(plainTextMarkdownCalloutKind(text));
}

function plainTextMarkdownCalloutKind(text) {
  const firstLine = String(text).trim().split("\n").map((line) => line.trim()).filter(Boolean)[0] || "";
  const match = firstLine.match(/^>\s*\[!(note|tip|warning|important|caution)\]\s*$/i);
  return match ? normalizedCalloutKind(match[1]) : "";
}

function plainTextMarkdownCalloutLines(text) {
  const lines = String(text).trim().split("\n").map((line) => line.trim()).filter(Boolean);
  if (!plainTextIsMarkdownCallout(text)) return [];
  return lines.slice(1)
    .filter((line) => /^>\s*/.test(line))
    .map((line) => line.replace(/^>\s?/, "").trim())
    .filter(Boolean);
}

function appendPlainTextTaskList(parent, text) {
  if (!plainTextTaskListKind(text)) return false;
  const list = state.frameDoc.createElement("ul");
  const parsedItems = parsePlainTextTaskListItems(text);
  if (parsedItems.some((item) => item.depth > 0)) {
    appendPlainTextNestedTaskListItems(list, parsedItems);
    parent.appendChild(list);
    return true;
  }
  parsedItems.forEach((parsedItem) => {
    list.appendChild(createPlainTextTaskListItem(parsedItem));
  });
  parent.appendChild(list);
  return true;
}

function plainTextTaskListKind(text) {
  const lines = String(text).split("\n").map((line) => line.trim()).filter(Boolean);
  return lines.length && lines.every((line) => plainTextTaskListItemKind(line)) ? "task" : "";
}

function plainTextTaskListItemKind(line) {
  const value = String(line).trim();
  if (/^[-*+]\s+\[[ xX]\]\s+\S/.test(value)) return "markdown";
  if (/^[☐☑☒]\s+\S/.test(value)) return "symbol";
  return "";
}

function plainTextTaskListItemChecked(line) {
  const value = String(line).trim();
  return /^[-*+]\s+\[[xX]\]\s+/.test(value) || /^[☑☒]\s+/.test(value);
}

function plainTextTaskListItemText(line) {
  return String(line).trim()
    .replace(/^[-*+]\s+\[[ xX]\]\s+/, "")
    .replace(/^[☐☑☒]\s+/, "");
}

function parsePlainTextTaskListItems(text) {
  return String(text).split("\n").filter((line) => line.trim()).map((line) => {
    const trimmed = line.trim();
    const indent = line.match(/^\s*/)?.[0] || "";
    return {
      depth: Math.floor(indent.replace(/\t/g, "  ").length / 2),
      line: trimmed,
      text: plainTextTaskListItemText(trimmed),
      checked: plainTextTaskListItemChecked(trimmed)
    };
  });
}

function appendPlainTextNestedTaskListItems(rootList, items) {
  const stack = [{ depth: 0, list: rootList, item: null }];
  items.forEach((parsedItem) => {
    let depth = parsedItem.depth;
    while (stack.length > 1 && depth < stack.at(-1).depth) stack.pop();
    if (depth > stack.at(-1).depth) {
      const parentItem = stack.at(-1).item || stack.at(-1).list.lastElementChild;
      if (parentItem) {
        const nestedList = state.frameDoc.createElement("ul");
        parentItem.appendChild(nestedList);
        stack.push({ depth: stack.at(-1).depth + 1, list: nestedList, item: null });
      }
      depth = stack.at(-1).depth;
    }
    while (stack.length > 1 && depth < stack.at(-1).depth) stack.pop();
    const item = createPlainTextTaskListItem(parsedItem);
    stack.at(-1).list.appendChild(item);
    stack.at(-1).item = item;
  });
}

function createPlainTextTaskListItem(parsedItem) {
  const item = state.frameDoc.createElement("li");
  const checkbox = state.frameDoc.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = parsedItem.checked;
  if (parsedItem.checked) checkbox.setAttribute("checked", "");
  item.appendChild(checkbox);
  item.appendChild(state.frameDoc.createTextNode(" "));
  appendPlainTextLineContent(item, parsedItem.text);
  return item;
}

function appendPlainTextList(parent, text) {
  const tagName = plainTextListKind(text);
  if (!tagName) return false;
  const parsedItems = parsePlainTextListItems(text);
  const list = state.frameDoc.createElement(tagName);
  const lines = parsedItems.map((item) => item.line);
  const orderedStart = tagName === "ol" ? plainTextOrderedListStart(lines[0]) : 0;
  if (orderedStart > 1) list.setAttribute("start", String(orderedStart));
  if (parsedItems.some((item) => item.depth > 0)) {
    appendPlainTextNestedListItems(list, parsedItems, tagName);
    parent.appendChild(list);
    return true;
  }
  parsedItems.forEach((parsedItem) => {
    list.appendChild(createPlainTextListItem(parsedItem));
  });
  parent.appendChild(list);
  return true;
}

function plainTextListKind(text) {
  const parsedItems = parsePlainTextListItems(text);
  if (!parsedItems.length || parsedItems.some((item) => !item.tagName)) return "";
  const rootItems = parsedItems.filter((item) => item.depth === 0);
  if (!rootItems.length) return "";
  const rootTagName = rootItems[0].tagName;
  return rootItems.every((item) => item.tagName === rootTagName) ? rootTagName : "";
}

function plainTextOrderedListStart(line) {
  const match = String(line).trim().match(/^(\d+)[.)]\s+/);
  return match ? Number.parseInt(match[1], 10) || 1 : 1;
}

function parsePlainTextListItems(text) {
  return String(text).split("\n").filter((line) => line.trim()).map((line) => {
    const trimmed = line.trim();
    const indent = line.match(/^\s*/)?.[0] || "";
    const tagName = plainTextListLineKind(trimmed);
    return {
      depth: Math.floor(indent.replace(/\t/g, "  ").length / 2),
      tagName,
      line: trimmed,
      text: plainTextListItemText(trimmed, tagName)
    };
  });
}

function plainTextListLineKind(line) {
  const value = String(line).trim();
  if (/^(?:[-*+]|\u2022)\s+\S/.test(value)) return "ul";
  if (/^\d+[.)]\s+\S/.test(value)) return "ol";
  return "";
}

function appendPlainTextNestedListItems(rootList, items, rootTagName) {
  const stack = [{ depth: 0, tagName: rootTagName, list: rootList, item: null }];
  items.forEach((parsedItem) => {
    let depth = parsedItem.depth;
    while (stack.length > 1 && depth < stack.at(-1).depth) stack.pop();
    if (depth > stack.at(-1).depth) {
      const parentItem = stack.at(-1).item || stack.at(-1).list.lastElementChild;
      if (parentItem) {
        const nestedList = state.frameDoc.createElement(parsedItem.tagName);
        const orderedStart = parsedItem.tagName === "ol" ? plainTextOrderedListStart(parsedItem.line) : 0;
        if (orderedStart > 1) nestedList.setAttribute("start", String(orderedStart));
        parentItem.appendChild(nestedList);
        stack.push({ depth: stack.at(-1).depth + 1, tagName: parsedItem.tagName, list: nestedList, item: null });
      }
      depth = stack.at(-1).depth;
    }
    while (stack.length > 1 && depth < stack.at(-1).depth) stack.pop();
    if (depth > 0 && stack.at(-1).tagName !== parsedItem.tagName) {
      stack.pop();
      const parentItem = stack.at(-1).item || stack.at(-1).list.lastElementChild;
      if (parentItem) {
        const nestedList = state.frameDoc.createElement(parsedItem.tagName);
        const orderedStart = parsedItem.tagName === "ol" ? plainTextOrderedListStart(parsedItem.line) : 0;
        if (orderedStart > 1) nestedList.setAttribute("start", String(orderedStart));
        parentItem.appendChild(nestedList);
        stack.push({ depth, tagName: parsedItem.tagName, list: nestedList, item: null });
      }
    }
    const item = createPlainTextListItem(parsedItem);
    stack.at(-1).list.appendChild(item);
    stack.at(-1).item = item;
  });
}

function createPlainTextListItem(parsedItem) {
  const item = state.frameDoc.createElement("li");
  appendPlainTextLineContent(item, parsedItem.text);
  return item;
}

function plainTextContainsAutoLink(text) {
  return /\b(?:https?:\/\/|www\.)[^\s<>"']+|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(String(text));
}

function plainTextContainsMarkdownLink(text) {
  return /\[[^\]\n]+\]\([^()\s<>"']+(?:\s+(?:"[^"\n]*"|'[^'\n]*'|\([^)\n]*\)))?\)/.test(String(text));
}

function plainTextContainsMarkdownReferenceLink(text) {
  const value = String(text);
  return /\[[^\]\n]+\]\[[^\]\n]*\]/.test(value) && parsePlainTextMarkdownReferenceDefinitions(value).size > 0;
}

function parsePlainTextMarkdownReferenceDefinitions(text) {
  const definitions = new Map();
  String(text).replace(/\r\n?/g, "\n").split("\n").forEach((line) => {
    const match = line.trim().match(/^\[([^\]\n]+)\]:\s+(?:<([^<>\s]+)>|([^()\s<>"']+))(?:\s+(?:"([^"\n]*)"|'([^'\n]*)'|\(([^)\n]*)\)))?\s*$/);
    if (!match) return;
    const [, id, bracketedHref = "", bareHref = "", doubleTitle = "", singleTitle = "", parentheticalTitle = ""] = match;
    const href = bracketedHref || bareHref;
    definitions.set(plainTextMarkdownReferenceId(id), { href, title: doubleTitle || singleTitle || parentheticalTitle });
  });
  return definitions;
}

function stripPlainTextMarkdownReferenceDefinitions(text) {
  return String(text).replace(/\r\n?/g, "\n").split("\n").filter((line) => {
    return !/^\s*\[[^\]\n]+\]:\s+(?:<[^<>\s]+>|[^()\s<>"']+)(?:\s+(?:"[^"\n]*"|'[^'\n]*'|\([^)\n]*\)))?\s*$/.test(line);
  }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function plainTextMarkdownReferenceId(value) {
  return String(value).trim().replace(/\s+/g, " ").toLowerCase();
}

function plainTextContainsMarkdownImage(text) {
  const value = String(text);
  return /!\[[^\]\n]*\]\([^()\s<>"']+(?:\s+(?:"[^"\n]*"|'[^'\n]*'|\([^)\n]*\)))?\)/.test(value)
    || (/!\[[^\]\n]*\]\[[^\]\n]*\]/.test(value) && parsePlainTextMarkdownReferenceDefinitions(value).size > 0);
}

function plainTextContainsMarkdownInlineCode(text) {
  return /`[^`\n]+`/.test(String(text));
}

function plainTextContainsMarkdownInlineStyle(text) {
  return /(\*\*|__)(\S[\s\S]*?\S)\1|(^|[\s(])\*(?!\*)(\S[^*\n]*?\S)\*(?!\*)(?=$|[\s).,!?;:])|(^|[\s(])_(?!_)(\S[^_\n]*?\S)_(?!_)(?=$|[\s).,!?;:])|~~(\S[\s\S]*?\S)~~/m.test(String(text));
}

function plainTextListItemText(line, tagName) {
  const pattern = tagName === "ol" ? /^\d+[.)]\s+/ : /^(?:[-*+]|\u2022)\s+/;
  return String(line).replace(pattern, "");
}

function appendPlainTextLines(parent, text) {
  String(text).split("\n").forEach((line, index) => {
    if (index > 0) parent.appendChild(state.frameDoc.createElement("br"));
    appendPlainTextLineContent(parent, line);
  });
}

function appendPlainTextLineContent(parent, text) {
  const value = String(text);
  const autoLinkPattern = /<(?<markdownAutoLink>https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})>|!\[(?<imageAlt>[^\]\n]*)\]\((?<imageSrc>[^()\s<>"']+)(?:\s+(?:"(?<imageTitle>[^"\n]*)"|'(?<imageSingleTitle>[^'\n]*)'|\((?<imageParenTitle>[^)\n]*)\)))?\)|!\[(?<referenceImageAlt>[^\]\n]*)\]\[(?<referenceImageId>[^\]\n]*)\]|\[(?<linkLabel>[^\]\n]+)\]\((?<linkHref>[^()\s<>"']+)(?:\s+(?:"(?<linkTitle>[^"\n]*)"|'(?<linkSingleTitle>[^'\n]*)'|\((?<linkParenTitle>[^)\n]*)\)))?\)|(?<!!)\[(?<referenceLabel>[^\]\n]+)\]\[(?<referenceId>[^\]\n]*)\]|(?<strongMarker>\*\*|__)(?<strongText>\S[\s\S]*?\S)\k<strongMarker>|(?<starPrefix>^|[\s(])\*(?!\*)(?<starText>\S[^*\n]*?\S)\*(?!\*)(?=$|[\s).,!?;:])|(?<underscorePrefix>^|[\s(])_(?!_)(?<underscoreText>\S[^_\n]*?\S)_(?!_)(?=$|[\s).,!?;:])|`(?<codeText>[^`\n]+)`|~~(?<strikeText>\S[\s\S]*?\S)~~|\b(?:https?:\/\/|www\.)[^\s<>"']+|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
  let offset = 0;
  for (const match of value.matchAll(autoLinkPattern)) {
    const raw = match[0];
    const start = match.index || 0;
    const groups = match.groups || {};
    if (start > offset) parent.appendChild(state.frameDoc.createTextNode(value.slice(offset, start)));
    if (groups.markdownAutoLink) {
      appendPlainTextAutoLink(parent, groups.markdownAutoLink);
      offset = start + raw.length;
      continue;
    }
    if (groups.imageSrc !== undefined) {
      appendPlainTextMarkdownImage(parent, groups.imageAlt || "", groups.imageSrc, raw, groups.imageTitle || groups.imageSingleTitle || groups.imageParenTitle || "");
      offset = start + raw.length;
      continue;
    }
    if (groups.referenceImageAlt !== undefined) {
      appendPlainTextMarkdownReferenceImage(parent, groups.referenceImageAlt || "", groups.referenceImageId || groups.referenceImageAlt, raw);
      offset = start + raw.length;
      continue;
    }
    if (groups.linkLabel && groups.linkHref) {
      appendPlainTextMarkdownLink(parent, groups.linkLabel, groups.linkHref, raw, groups.linkTitle || groups.linkSingleTitle || groups.linkParenTitle || "");
      offset = start + raw.length;
      continue;
    }
    if (groups.referenceLabel !== undefined) {
      appendPlainTextMarkdownReferenceLink(parent, groups.referenceLabel, groups.referenceId || groups.referenceLabel, raw);
      offset = start + raw.length;
      continue;
    }
    if (groups.strongText) {
      appendPlainTextMarkdownInlineStyle(parent, "strong", groups.strongText);
      offset = start + raw.length;
      continue;
    }
    if (groups.starText) {
      if (groups.starPrefix) parent.appendChild(state.frameDoc.createTextNode(groups.starPrefix));
      appendPlainTextMarkdownInlineStyle(parent, "em", groups.starText);
      offset = start + raw.length;
      continue;
    }
    if (groups.underscoreText) {
      if (groups.underscorePrefix) parent.appendChild(state.frameDoc.createTextNode(groups.underscorePrefix));
      appendPlainTextMarkdownInlineStyle(parent, "em", groups.underscoreText);
      offset = start + raw.length;
      continue;
    }
    if (groups.codeText) {
      appendPlainTextMarkdownInlineCode(parent, groups.codeText);
      offset = start + raw.length;
      continue;
    }
    if (groups.strikeText) {
      appendPlainTextMarkdownInlineStyle(parent, "s", groups.strikeText);
      offset = start + raw.length;
      continue;
    }
    const { url, trailing } = splitPlainTextUrlTrailingPunctuation(raw);
    appendPlainTextAutoLink(parent, url);
    if (trailing) parent.appendChild(state.frameDoc.createTextNode(trailing));
    offset = start + raw.length;
  }
  if (offset < value.length) parent.appendChild(state.frameDoc.createTextNode(value.slice(offset)));
}

function appendPlainTextAutoLink(parent, url) {
  const href = plainTextAutoLinkHref(url);
  if (validLinkUrl(href)) {
    const link = state.frameDoc.createElement("a");
    link.href = href;
    link.textContent = url;
    parent.appendChild(link);
    return;
  }
  parent.appendChild(state.frameDoc.createTextNode(url));
}

function appendPlainTextMarkdownLink(parent, label, href, fallbackText, title = "") {
  if (!validLinkUrl(href)) {
    parent.appendChild(state.frameDoc.createTextNode(fallbackText));
    return;
  }
  const link = state.frameDoc.createElement("a");
  link.setAttribute("href", href);
  if (title) link.setAttribute("title", title);
  link.textContent = label;
  parent.appendChild(link);
}

function appendPlainTextMarkdownReferenceLink(parent, label, referenceId, fallbackText) {
  const definition = state.plainTextReferenceDefinitions?.get(plainTextMarkdownReferenceId(referenceId));
  if (!definition || !validLinkUrl(definition.href)) {
    parent.appendChild(state.frameDoc.createTextNode(fallbackText));
    return;
  }
  const link = state.frameDoc.createElement("a");
  link.setAttribute("href", definition.href);
  if (definition.title) link.setAttribute("title", definition.title);
  link.textContent = label;
  parent.appendChild(link);
}

function appendPlainTextMarkdownReferenceImage(parent, alt, referenceId, fallbackText) {
  const definition = state.plainTextReferenceDefinitions?.get(plainTextMarkdownReferenceId(referenceId));
  if (!definition || !validImageSourceUrl(definition.href)) {
    parent.appendChild(state.frameDoc.createTextNode(fallbackText));
    return;
  }
  const image = state.frameDoc.createElement("img");
  image.setAttribute("src", definition.href);
  if (alt) image.setAttribute("alt", alt);
  if (definition.title) image.setAttribute("title", definition.title);
  parent.appendChild(image);
}

function appendPlainTextMarkdownImage(parent, alt, src, fallbackText, title = "") {
  if (!validImageSourceUrl(src)) {
    parent.appendChild(state.frameDoc.createTextNode(fallbackText));
    return;
  }
  const image = state.frameDoc.createElement("img");
  image.setAttribute("src", src);
  if (alt) image.setAttribute("alt", alt);
  if (title) image.setAttribute("title", title);
  parent.appendChild(image);
}

function appendPlainTextMarkdownInlineStyle(parent, tagName, text) {
  const element = state.frameDoc.createElement(tagName);
  appendPlainTextLineContent(element, text);
  parent.appendChild(element);
}

function appendPlainTextMarkdownInlineCode(parent, text) {
  const code = state.frameDoc.createElement("code");
  code.textContent = text;
  styleInlineCode(code);
  parent.appendChild(code);
}

function plainTextAutoLinkHref(url) {
  const value = String(url);
  if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) return `mailto:${value}`;
  return /^www\./i.test(value) ? `https://${value}` : value;
}

function splitPlainTextUrlTrailingPunctuation(value) {
  let url = String(value);
  let trailing = "";
  while (/[.,!?;:]$/.test(url)) {
    trailing = url.at(-1) + trailing;
    url = url.slice(0, -1);
  }
  return { url, trailing };
}

function applyColorCommand(command, value) {
  finishTextInputGroup();
  state.frameDoc?.defaultView.focus();
  restoreSavedRange();
  if (!currentCanvasSelectionRange()) return;
  if (!state.pendingColorSnapshot) {
    state.pendingColorSnapshot = serializeCanvas();
    pushHistory(state.pendingColorSnapshot);
  }
  state.frameDoc.execCommand(command, false, value);
  scheduleSave();
  onSelectionChange();
  updateTextCommandStates();
}

function finishColorCommand() {
  state.pendingColorSnapshot = null;
}

function bindInspectorControl(selector, handler) {
  const control = $(selector);
  control.addEventListener("input", handler);
  control.addEventListener("change", finishInspectorEdit);
  control.addEventListener("blur", finishInspectorEdit);
}

function recordInspectorEditSnapshot() {
  if (!state.selectedBlock || state.pendingInspectorSnapshot) return;
  state.pendingInspectorSnapshot = serializeCanvas();
  pushHistory(state.pendingInspectorSnapshot);
}

function finishInspectorEdit() {
  if (state.pendingInspectorSnapshot && state.selectedBlock) {
    showUndoToast(t(inspectorUpdateMessageKey(state.selectedBlock)));
  }
  state.pendingInspectorSnapshot = null;
}

function inspectorUpdateMessageKey(element) {
  const tag = element.tagName.toLowerCase();
  if (isImageLikeElement(element)) return "imageUpdated";
  if (tag === "iframe") return "embedUpdated";
  if (isMediaElement(element)) return "mediaUpdated";
  if (isFormFieldElement(element)) return "fieldUpdated";
  if (tag === "details") return "disclosureUpdated";
  if (isTableEditElement(element)) return "tableUpdated";
  if (isStatefulControlElement(element)) return "controlUpdated";
  if (isTextBlockElement(element)) return "textBlockUpdated";
  if (isBlockStyleElement(element)) return "blockStyleUpdated";
  return "linkUpdated";
}

function createLink() {
  if (!isEditingMode()) return;
  openLinkDialog();
}

function removeLinkFormatting() {
  if (!isEditingMode()) return;
  if (exec("unlink")) showUndoToast(t("linkRemoved"));
}

function clearFormatting() {
  if (!isEditingMode()) return;
  finishTextInputGroup();
  state.frameDoc?.defaultView.focus();
  restoreSavedRange();
  const range = currentCanvasSelectionRange();
  if (!range) return;
  pushHistory();
  state.frameDoc.execCommand("removeFormat", false, null);
  const activeSelection = state.frameDoc?.getSelection();
  const activeRange = currentCanvasSelectionRange(activeSelection) || range;
  clearInlineCodeFormattingInSelection(activeRange);
  scheduleSave();
  onSelectionChange();
  updateTextCommandStates();
  showUndoToast(t("formatCleared"));
}

function applyInlineCodeFormatting() {
  if (!isEditingMode()) return false;
  finishTextInputGroup();
  state.frameDoc?.defaultView.focus();
  restoreSavedRange();
  const selection = state.frameDoc?.getSelection();
  const range = currentCanvasSelectionRange(selection);
  if (!range || selection.isCollapsed) return false;
  const selectedCode = selectedInlineCodeElement(range);
  pushHistory();
  if (selectedCode && selection.toString() === selectedCode.textContent) {
    unwrapInlineCode(selectedCode);
  } else {
    const code = state.frameDoc.createElement("code");
    styleInlineCode(code);
    code.appendChild(range.extractContents());
    range.insertNode(code);
    selectElementText(code);
  }
  scheduleSave();
  onSelectionChange();
  updateTextCommandStates();
  showUndoToast(t("inlineCodeApplied"));
  return true;
}

function selectedInlineCodeElement(range) {
  const startElement = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
  const endElement = range.endContainer.nodeType === Node.ELEMENT_NODE ? range.endContainer : range.endContainer.parentElement;
  const startCode = startElement?.closest?.("code");
  const endCode = endElement?.closest?.("code");
  return startCode && startCode === endCode ? startCode : null;
}

function unwrapInlineCode(code) {
  const parent = code.parentNode;
  const children = Array.from(code.childNodes);
  children.forEach((child) => parent.insertBefore(child, code));
  code.remove();
  if (!children.length) return;
  const range = state.frameDoc.createRange();
  range.setStartBefore(children[0]);
  range.setEndAfter(children.at(-1));
  const selection = state.frameDoc.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  state.savedRange = range.cloneRange();
}

function clearInlineCodeFormattingInSelection(range) {
  inlineCodeElementsInRange(range).forEach(unwrapInlineCode);
}

function inlineCodeElementsInRange(range) {
  const root = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
    ? range.commonAncestorContainer
    : range.commonAncestorContainer.parentElement;
  const candidates = new Set();
  const selectedCode = selectedInlineCodeElement(range);
  if (selectedCode) candidates.add(selectedCode);
  const closestCode = root?.closest?.("code");
  if (closestCode) candidates.add(closestCode);
  root?.querySelectorAll?.("code").forEach((code) => {
    try {
      if (range.intersectsNode(code)) candidates.add(code);
    } catch {
      // Ignore detached or otherwise non-intersectable nodes.
    }
  });
  return Array.from(candidates).filter((code) => code.isConnected);
}

function styleInlineCode(code) {
  code.style.backgroundColor = "#f1f5f9";
  code.style.borderRadius = "4px";
  code.style.fontFamily = "monospace";
  code.style.padding = "1px 4px";
}

function applySteppedFontSize(direction) {
  const current = currentSelectionFontSizePx() || 16;
  const next = nextFontSizeStep(current, direction);
  applyFontSizePx(next);
}

function nextFontSizeStep(current, direction) {
  const size = Math.max(1, Number(current) || 16);
  if (direction > 0) return FONT_SIZE_STEPS.find((step) => step > size) || Math.min(300, Math.ceil(size + 8));
  return [...FONT_SIZE_STEPS].reverse().find((step) => step < size) || Math.max(1, Math.floor(size - 2));
}

function applyFontSizePxFromInput(input) {
  const size = normalizedFontSizePx(input.value);
  if (!size) {
    input.value = "";
    return;
  }
  applyFontSizePx(size);
}

function normalizedFontSizePx(value) {
  const size = Math.round(Number(value));
  if (!Number.isFinite(size) || size < 1) return null;
  return Math.min(size, 300);
}

function applyFontSizePx(size) {
  if (!isEditingMode()) return false;
  const fontSize = normalizedFontSizePx(size);
  if (!fontSize) return false;
  finishTextInputGroup();
  state.frameDoc?.defaultView.focus();
  restoreSavedRange();
  const selection = state.frameDoc?.getSelection();
  const range = currentCanvasSelectionRange(selection);
  if (!range || selection.isCollapsed) return false;
  pushHistory();
  const span = state.frameDoc.createElement("span");
  span.style.fontSize = `${fontSize}px`;
  span.appendChild(range.extractContents());
  range.insertNode(span);
  selectElementText(span);
  syncFontSizePxControls(fontSize);
  scheduleSave();
  onSelectionChange();
  updateTextCommandStates();
  showUndoToast(t("fontSizeApplied"));
  return true;
}

function currentSelectionFontSizePx() {
  const selection = state.frameDoc?.getSelection();
  const range = currentCanvasSelectionRange(selection) || (isCanvasRange(state.savedRange) ? state.savedRange : null);
  const element = range ? rangeContainerElement(range) : null;
  if (!element) return null;
  const size = Number.parseFloat(state.frameDoc.defaultView.getComputedStyle(element).fontSize);
  return Number.isFinite(size) ? Math.round(size) : null;
}

function syncFontSizePxControls(size = currentSelectionFontSizePx()) {
  const normalized = normalizedFontSizePx(size);
  ["#fontSizePx", "#floatFontSizePx"].forEach((selector) => {
    const input = uiQuery(selector);
    if (!input) return;
    input.value = normalized ? String(normalized) : "";
  });
}

function onSelectionChange() {
  if (state.pointerSelectingText) {
    const selection = state.frameDoc?.getSelection();
    if (selection?.rangeCount) {
      const range = selection.getRangeAt(0);
      if (isCanvasRange(range)) state.savedRange = range.cloneRange();
    }
    return;
  }
  if (!isEditingMode()) {
    $("#floatingToolbar").hidden = true;
    $("#textInspector").hidden = true;
    uiQuery(".app").classList.remove("show-formatbar");
    hideBlockAffordance();
    if (!state.selectedBlock) {
      $("#emptyInspector").hidden = false;
      renderInspectorHeader("empty");
    }
    return;
  }
  const selection = state.frameDoc.getSelection();
  const hasText = selectionHelpers.hasTextRange(selection);
  if (selection?.rangeCount) {
    const range = selection.getRangeAt(0);
    if (isCanvasRange(range)) state.savedRange = range.cloneRange();
  }
  if (hasText) {
    const range = selection.getRangeAt(0);
    if (!isCanvasRange(range)) {
      hideTextSelectionChrome();
      updateTextCommandStates();
      return;
    }
    state.savedRange = range.cloneRange();
    clearSelectedBlock();
  }
  $("#textInspector").hidden = !hasText;
  $("#emptyInspector").hidden = hasText || Boolean(state.selectedBlock);
  if (hasText) {
    renderInspectorHeader("text");
    positionFloatingToolbar(selection);
    updateTextCommandStates();
  } else {
    $("#floatingToolbar").hidden = true;
    uiQuery(".app").classList.remove("show-formatbar");
    updateTextCommandStates();
    if (!state.selectedBlock) renderInspectorHeader("empty");
  }
  syncBlockAffordance();
}

function hideTextSelectionChrome() {
  $("#floatingToolbar").hidden = true;
  $("#textInspector").hidden = true;
  uiQuery(".app").classList.remove("show-formatbar");
}

function onCanvasMouseDown(event) {
  state.pointerSelectingText = false;
  cancelSelectionRefresh();
  if (!isEditingMode() || isEditorUiEvent(event) || (event.button || 0) !== 0) return;
  const target = editableTextSelectionTarget(event.target);
  if (!target) return;
  const block = closestInsertionBlock(target);
  if (block && block !== state.frameDoc.body) showBlockAffordance(block);
  state.pointerSelectingText = true;
  $("#floatingToolbar").hidden = true;
  uiQuery(".app").classList.remove("show-formatbar");
}

function onCanvasMouseUp() {
  finishPointerTextSelection({ force: true });
}

function onCanvasPointerSelectionEnd() {
  finishPointerTextSelection({ force: true });
}

function onCanvasPointerSelectionCancel() {
  finishPointerTextSelection({ force: false });
}

function finishPointerTextSelection({ force = false } = {}) {
  if (!state.pointerSelectingText && !force) return;
  state.pointerSelectingText = false;
  scheduleSelectionRefresh();
}

function scheduleSelectionRefresh() {
  cancelSelectionRefresh();
  const view = state.frameDoc?.defaultView || window;
  state.selectionRefreshFrame = view.requestAnimationFrame(() => {
    state.selectionRefreshFrame = null;
    onSelectionChange();
  });
}

function cancelSelectionRefresh() {
  if (!state.selectionRefreshFrame) return;
  const view = state.frameDoc?.defaultView || window;
  view.cancelAnimationFrame(state.selectionRefreshFrame);
  state.selectionRefreshFrame = null;
}

function editableTextSelectionTarget(target) {
  if (target?.nodeType !== 1) return null;
  if (target.closest?.("[data-html-editor-ui]")) return null;
  const object = target.closest?.("a, button, [role='button'], [role='link'], [role='menuitem'], [role='tab'], [role='switch'], [role='checkbox'], [role='option'], img, iframe, video, audio, input, textarea, select");
  if (object && isObjectSelectionElement(object)) return null;
  return target.closest?.("p, h1, h2, h3, h4, h5, h6, li, td, th, summary, figcaption, blockquote, label, span, strong, em, b, i, u, s, code, small, div");
}

function renderInspectorHeader(mode = null) {
  const currentMode = mode || (state.selectedBlock ? "block" : hasActiveTextSelection() ? "text" : "empty");
  const selectionType = $("#selectionType");
  if (currentMode === "block" && state.selectedBlock) {
    $("#inspectorTitle").textContent = t("inspector");
    selectionType.hidden = false;
    selectionType.textContent = blockLabel(state.selectedBlock);
    return;
  }
  if (currentMode === "text") {
    $("#inspectorTitle").textContent = t("textSelection");
    selectionType.hidden = false;
    selectionType.textContent = selectionHelpers.textSelectionStatsLabel();
    return;
  }
  $("#inspectorTitle").textContent = t("editorTips");
  selectionType.hidden = true;
  selectionType.textContent = "";
}

function updateTextCommandStates() {
  syncFontSizePxControls();
  const canvasRange = currentCanvasSelectionRange();
  ["bold", "italic", "underline", "strikeThrough", "justifyLeft", "justifyCenter", "justifyRight"].forEach((command) => {
    let active = false;
    try {
      active = Boolean(canvasRange && state.frameDoc?.queryCommandState(command));
    } catch {
      active = false;
    }
    uiQueryAll(`[data-command="${command}"]`).forEach((button) => {
      button.setAttribute("aria-pressed", String(active));
    });
  });
  let inlineCodeActive = false;
  if (canvasRange) {
    inlineCodeActive = Boolean(selectedInlineCodeElement(canvasRange));
  }
  ["#inlineCode", "#floatInlineCode"].forEach((selector) => {
    uiQuery(selector)?.setAttribute("aria-pressed", String(inlineCodeActive));
  });
}

function clearSelectedBlock() {
  if (!state.frameDoc) return;
  state.frameDoc.querySelectorAll("[data-html-editor-project-selected]").forEach((node) => {
    node.removeAttribute("data-html-editor-project-selected");
    node.style.outline = node.dataset.previousOutline || "";
    delete node.dataset.previousOutline;
  });
  state.selectedBlock = null;
  $("#blockToolbar").hidden = true;
  $("#blockInspector").hidden = true;
  $("#blockStyleInspector").hidden = true;
  $("#linkInspector").hidden = true;
  $("#imageInspector").hidden = true;
  $("#embedInspector").hidden = true;
  $("#mediaInspector").hidden = true;
  $("#formInspector").hidden = true;
  $("#detailsInspector").hidden = true;
  $("#tableInspector").hidden = true;
  $("#controlInspector").hidden = true;
  $("#imageResizeOverlay").hidden = true;
  setSourceMetaVisibility(false);
  renderOutline(null);
  hideBlockAffordance();
}

function clearTextSelection() {
  const selection = state.frameDoc?.getSelection();
  selection?.removeAllRanges();
  state.savedRange = null;
  $("#floatingToolbar").hidden = true;
  $("#textInspector").hidden = true;
  uiQuery(".app").classList.remove("show-formatbar");
  hideBlockAffordance();
}

function clearEditingContext() {
  finishTextInputGroup();
  closeSlashMenu();
  closeInsertMenu();
  closeBlockInsertMenu();
  closeTopMore();
  clearTextSelection();
  clearSelectedBlock();
  $("#emptyInspector").hidden = false;
  renderInspectorHeader("empty");
  $("#breadcrumb").hidden = true;
  $("#breadcrumb").textContent = t("project");
  setSourceMetaVisibility(false);
  updateStatusbarVisibility();
  hideBlockAffordance();
}

function restoreSavedRange() {
  if (!isCanvasRange(state.savedRange) || !state.frameDoc) {
    state.savedRange = null;
    return;
  }
  const selection = state.frameDoc.getSelection();
  try {
    selection.removeAllRanges();
    selection.addRange(state.savedRange);
  } catch {
    state.savedRange = null;
  }
}

function positionFloatingToolbar(selection) {
  if (!selectionHelpers.hasTextRange(selection)) {
    $("#floatingToolbar").hidden = true;
    uiQuery(".app").classList.remove("show-formatbar");
    return;
  }
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  const frameRect = canvasViewportRect();
  const toolbar = $("#floatingToolbar");
  toolbar.hidden = false;
  const top = Math.max(82, frameRect.top + rect.top - toolbar.offsetHeight - 10);
  const left = clampToolbarLeft(frameRect.left + rect.left, toolbar);
  toolbar.style.transform = `translate(${left}px, ${top}px)`;
}

function clampToolbarLeft(left, toolbar) {
  const safeMargin = 12;
  const maxLeft = Math.max(safeMargin, window.innerWidth - toolbar.offsetWidth - safeMargin);
  return Math.min(maxLeft, Math.max(safeMargin, left));
}

function positionActiveToolbars() {
  if (!state.frameDoc) return;
  const floatingToolbar = $("#floatingToolbar");
  if (!floatingToolbar.hidden) {
    const selection = state.frameDoc.getSelection();
    if (selection && !selection.isCollapsed && selection.rangeCount) {
      positionFloatingToolbar(selection);
    } else {
      floatingToolbar.hidden = true;
    }
  }
  if (state.selectedBlock && !$("#blockToolbar").hidden) positionBlockToolbar();
  positionBlockAffordance();
  positionBlockInsertMenu();
  updateImageResizeOverlay();
  positionSlashMenu();
}

function onCanvasClick(event) {
  if (isEditorUiEvent(event)) return;
  if (handleSlideDeckNavigationClick(event)) return;
  if (!isEditingMode()) {
    handleReadModeCanvasClick(event);
    return;
  }
  const linkedAnchor = sameProjectHtmlAnchorFromEvent(event);
  if (linkedAnchor) {
    if (shouldEditTextInsideLinkedAnchor(event, linkedAnchor)) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    selectBlock(linkedAnchor);
    return;
  }
  if (isTaskListCheckbox(event.target)) {
    event.stopPropagation();
    if (state.selectedBlock) {
      clearSelectedBlock();
      $("#emptyInspector").hidden = false;
      renderInspectorHeader("empty");
    }
    return;
  }
  const target = event.target.closest("details, summary, figure, figcaption, section, article, header, footer, main, form, table, tr, th, td, ul, ol, li, label, blockquote, aside, h1, h2, h3, p, hr, button, a, [role='button'], [role='link'], [role='menuitem'], [role='tab'], [role='switch'], [role='checkbox'], [role='option'], img, iframe, video, audio, input, textarea, select, div");
  if (hasActiveTextSelection()) {
    if (!target || !shouldSelectBlockFromClick(target, event) || selectionHelpers.intersectsNode(target)) return;
    if (isNativeActivationTarget(target)) {
      event.preventDefault();
      event.stopPropagation();
    }
    selectBlock(target);
    return;
  }
  if (!target || target === state.frameDoc.body || target === state.frameDoc.documentElement) {
    hideBlockAffordance();
    return;
  }
  if (!shouldSelectBlockFromClick(target, event)) {
    if (shouldClearBlockForTextClick(target)) {
      if (state.selectedBlock) {
        clearSelectedBlock();
        $("#emptyInspector").hidden = false;
        renderInspectorHeader("empty");
      }
      const textBlock = closestInsertionBlock(target);
      if (textBlock && textBlock !== state.frameDoc.body) showBlockAffordance(textBlock);
    }
    return;
  }
  if (isNativeActivationTarget(target)) {
    event.preventDefault();
    event.stopPropagation();
  }
  selectBlock(target);
}

function handleSlideDeckNavigationClick(event) {
  const target = event.target?.nodeType === Node.ELEMENT_NODE ? event.target : event.target?.parentElement;
  const navButton = target?.closest?.(".nav button");
  if (!navButton || navButton.ownerDocument !== state.frameDoc) return false;
  const slides = Array.from(state.frameDoc?.querySelectorAll?.(".slide") || []);
  if (!slides.length) return false;
  const buttons = Array.from(navButton.parentElement?.querySelectorAll?.("button") || []);
  const index = buttons.indexOf(navButton);
  if (index < 0) return false;
  return true;
}

function onCanvasLinkPointerDown(event) {
  if (isEditorUiEvent(event) || (state.liveMode && !isEditingMode())) return;
  const linkedAnchor = sameProjectHtmlAnchorFromEvent(event);
  if (!linkedAnchor) return;
  if (shouldEditTextInsideLinkedAnchor(event, linkedAnchor)) return;
  event.preventDefault();
  event.stopPropagation();
  if (!isEditingMode() && (event.button || 0) === 0) {
    openLinkedProjectPage(linkedProjectPageUrl(linkedAnchor));
  }
}

function onCanvasAuxClick(event) {
  if (isEditorUiEvent(event) || (state.liveMode && !isEditingMode())) return;
  const linkedAnchor = sameProjectHtmlAnchorFromEvent(event);
  if (!linkedAnchor) return;
  event.preventDefault();
  event.stopPropagation();
  if (isEditingMode()) selectBlock(linkedAnchor);
  else openLinkedProjectPage(linkedProjectPageUrl(linkedAnchor));
}

function sameProjectHtmlAnchorFromEvent(event) {
  const anchor = event.target?.closest?.("a[href]");
  return anchor && linkedProjectPageUrl(anchor) ? anchor : null;
}

function shouldEditTextInsideLinkedAnchor(event, anchor) {
  if (!isEditingMode() || (event.button || 0) !== 0 || event.altKey || event.metaKey) return false;
  const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
  if (!target) return false;
  const object = target.closest?.("button, [role='button'], [role='menuitem'], [role='tab'], [role='switch'], [role='checkbox'], [role='option'], img, iframe, video, audio, input, textarea, select");
  if (object && anchor.contains(object)) return false;
  const textTarget = target.closest?.("p, h1, h2, h3, h4, h5, h6, li, td, th, summary, figcaption, blockquote, label, span, strong, em, b, i, u, s, code, small, div");
  if (!textTarget || !anchor.contains(textTarget)) return false;
  return true;
}

function onCanvasChange(event) {
  if (!isEditingMode()) return;
  if (isEditorUiEvent(event)) return;
  if (!isTaskListCheckbox(event.target)) return;
  const checkbox = event.target;
  const checked = checkbox.checked;
  checkbox.checked = !checked;
  checkbox.toggleAttribute("checked", checkbox.checked);
  pushHistory();
  checkbox.checked = checked;
  checkbox.toggleAttribute("checked", checked);
  scheduleSave("saving");
  renderOutline();
  showUndoToast(t("taskItemToggled"));
}

function onCanvasActivationKeydown(event) {
  if (!isEditingMode()) {
    handleReadModeActivationKeydown(event);
    return;
  }
  // A focused form control or contenteditable island consumes Enter/Space
  // natively; swallowing them here made page inputs untypable in live mode.
  if (isNativeInputTarget(event.target)) return;
  if (!["Enter", " "].includes(event.key)) return;
  if (hasActiveTextSelection()) return;
  const target = event.target.closest("a, button, [role='button'], [role='link'], [role='menuitem'], [role='tab'], [role='switch'], [role='checkbox'], [role='option'], img, iframe, video, audio, input, textarea, select");
  if (!target || target === state.frameDoc.body || target === state.frameDoc.documentElement) return;
  if (isTaskListCheckbox(target)) return;
  event.preventDefault();
  event.stopPropagation();
  selectBlock(target);
}

function handleReadModeActivationKeydown(event) {
  if (state.liveMode) return;
  if (!["Enter", " "].includes(event.key)) return;
  const anchor = event.target?.closest?.("a[href]");
  if (!anchor) return;
  handleReadModeLinkActivation(event, anchor);
}

function handleReadModeCanvasClick(event) {
  if (state.liveMode) return;
  const anchor = event.target?.closest?.("a[href]");
  if (!anchor) return;
  handleReadModeLinkActivation(event, anchor);
}

function handleReadModeLinkActivation(event, anchor) {
  const targetUrl = linkedProjectPageUrl(anchor);
  if (targetUrl) {
    event.preventDefault();
    event.stopPropagation();
    openLinkedProjectPage(targetUrl);
    return;
  }
  if (state.liveMode) return;
  const rawHref = (anchor.getAttribute("href") || "").trim();
  if (!rawHref || rawHref.startsWith("#")) return;
  if (/^(mailto|tel|sms):/i.test(rawHref)) return;
  // The standalone canvas is a srcdoc iframe; default navigation would replace
  // the user's document and detach state.frameDoc. Absolute links open in a new
  // tab, anything else stays put.
  event.preventDefault();
  event.stopPropagation();
  if (!/^(https?:)?\/\//i.test(rawHref)) return;
  try {
    const url = new URL(rawHref, window.location.href);
    if (["http:", "https:"].includes(url.protocol)) window.open(url.href, "_blank", "noopener");
  } catch {
    // Unparseable href: navigation is already prevented.
  }
}

function linkedProjectPageUrl(anchor) {
  if (!anchor || anchor.hasAttribute("download")) return null;
  const rawHref = anchor.getAttribute("href") || "";
  if (!rawHref || rawHref.startsWith("#")) return null;
  if (/^(mailto|tel|sms|javascript):/i.test(rawHref.trim())) return null;
  let url;
  try {
    url = new URL(rawHref, canvasNavigationBaseUrl());
  } catch {
    return null;
  }
  return isProjectHtmlPageUrl(url) ? url : null;
}

function canvasNavigationBaseUrl() {
  const frameBase = state.frameDoc?.baseURI || "";
  if (frameBase && !frameBase.startsWith("about:")) return frameBase;
  return state.currentPageUrl || state.project?.sourceUrl || window.location.href;
}

function isProjectHtmlPageUrl(url) {
  const sourceRoot = projectSourceDirectoryUrl();
  if (!sourceRoot) return false;
  if (!["http:", "https:", "file:"].includes(url.protocol)) return false;
  const path = url.pathname.toLowerCase();
  if (!(path.endsWith(".html") || path.endsWith(".htm") || path.endsWith("/"))) return false;
  if (url.protocol !== sourceRoot.protocol) return false;
  if (url.protocol !== "file:" && url.origin !== sourceRoot.origin) return false;
  return url.pathname.startsWith(sourceRoot.pathname);
}

function projectSourceDirectoryUrl() {
  const sourceUrl = state.currentPageUrl || state.project?.sourceUrl;
  if (!sourceUrl) return null;
  try {
    const url = new URL(sourceUrl);
    url.hash = "";
    url.search = "";
    if (!url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf("/") + 1);
    }
    return url;
  } catch {
    return null;
  }
}

async function openLinkedProjectPage(url) {
  if (state.openingLinkedPage) return;
  state.openingLinkedPage = true;
  showToast(t("openingLinkedPage"));
  try {
    // The project record holds exactly one page. Leaving the project page must
    // never overwrite that record with another page's HTML, so the draft is
    // saved before navigating and linked pages are opened as read-only previews.
    if (!state.viewingLinkedPage && hasUnsavedChanges()) {
      const saved = await saveProject();
      if (!saved) return;
    }
    if (isProjectOwnPageUrl(url)) {
      // Flush a pending (name-only) save while the canvas still shows the
      // preview, and keep viewingLinkedPage set until the draft is actually
      // back in the canvas — a save firing mid-swap must never serialize the
      // linked page into the project.
      if (state.viewingLinkedPage && state.saveTimer) {
        await saveProject();
      }
      state.currentPageUrl = state.project?.sourceUrl || url.href;
      state.nextCanvasBaseUrl = state.currentPageUrl;
      clearEditingContext();
      await loadCanvas(state.project?.currentHtml || "", { resetSavedBaseline: true });
      state.viewingLinkedPage = false;
      renderEditorModeControls();
      renderSourceMeta();
      setLocalizedStatus("saved", "saved");
      showToast(t("linkedPageOpened", linkedPageName(url)));
      return;
    }
    const response = await fetch(url.href, { credentials: "include" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();
    state.currentPageUrl = url.href;
    state.nextCanvasBaseUrl = url.href;
    state.viewingLinkedPage = true;
    clearEditingContext();
    await loadCanvas(html, { resetSavedBaseline: false });
    renderSourceMeta();
    setLocalizedStatus("linkedPagePreview", "neutral");
    showToast(t("linkedPagePreviewOpened", linkedPageName(url)));
  } catch (error) {
    showToast(t("linkedPageOpenFailed"));
  } finally {
    state.openingLinkedPage = false;
  }
}

function isProjectOwnPageUrl(url) {
  const sourceUrl = state.project?.sourceUrl;
  if (!sourceUrl) return false;
  try {
    const own = new URL(sourceUrl);
    const target = new URL(url.href);
    own.hash = "";
    target.hash = "";
    return own.href === target.href;
  } catch {
    return false;
  }
}

function linkedPageName(url) {
  const path = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "");
  return path || url.hostname || url.href;
}

function hasActiveTextSelection() {
  const selection = state.frameDoc?.getSelection();
  return selectionHelpers.hasTextRange(selection) && Boolean(currentCanvasSelectionRange(selection));
}

function shouldSelectBlockFromClick(target, event) {
  const tag = target.tagName.toLowerCase();
  if (isObjectSelectionElement(target)) return true;
  if (event.altKey || event.metaKey) return true;
  if (/^h[1-6]$/.test(tag) || tag === "p") return false;
  const clickedContainerSurface = event.target === target;
  const text = (target.innerText || target.textContent || "").trim();
  return clickedContainerSurface && text.length === 0;
}

function shouldClearBlockForTextClick(target) {
  const tag = target.tagName.toLowerCase();
  return /^h[1-6]$/.test(tag) || ["p", "td", "th", "li", "summary", "figcaption"].includes(tag);
}

function isNativeActivationTarget(target) {
  return isObjectSelectionElement(target);
}

function isObjectSelectionElement(element) {
  if (!element) return false;
  const tag = element.tagName.toLowerCase();
  return ["a", "button", "hr", "img", "iframe", "video", "audio", "input", "textarea", "select"].includes(tag)
    || isInteractiveRoleElement(element)
    || isBackgroundImageElement(element);
}

function isInteractiveRoleElement(element) {
  const role = element?.getAttribute?.("role")?.toLowerCase() || "";
  return ["button", "link", "menuitem", "tab", "switch", "checkbox", "option"].includes(role);
}

function isNavigationRoleElement(element) {
  const role = element?.getAttribute?.("role")?.toLowerCase() || "";
  return ["button", "link", "menuitem", "tab"].includes(role);
}

function isStatefulControlElement(element) {
  return Boolean(element && (hasSelectableControlState(element) || element.hasAttribute("aria-expanded") || element.hasAttribute("aria-disabled")));
}

function hasSelectableControlState(element) {
  const role = element?.getAttribute?.("role")?.toLowerCase() || "";
  return ["switch", "checkbox", "option"].includes(role)
    || element.hasAttribute("aria-checked")
    || element.hasAttribute("aria-pressed")
    || element.hasAttribute("aria-selected");
}

function controlStateAttribute(element) {
  const role = element?.getAttribute?.("role")?.toLowerCase() || "";
  if (role === "option" || element.hasAttribute("aria-selected")) return "aria-selected";
  if (element.hasAttribute("aria-pressed")) return "aria-pressed";
  return "aria-checked";
}

function controlStateValue(element) {
  return element.getAttribute(controlStateAttribute(element)) === "true";
}

function selectBlock(element) {
  finishTextInputGroup();
  clearTextSelection();
  clearSelectedBlock();
  state.selectedBlock = element;
  updateViewToggles();
  element.dataset.previousOutline = element.style.outline || "";
  element.dataset.htmlEditorProjectSelected = "true";
  element.style.outline = "2px solid #2a6fd6";
  $("#blockInspector").hidden = false;
  $("#emptyInspector").hidden = true;
  $("#textInspector").hidden = true;
  uiQuery(".app").classList.remove("show-formatbar");
  renderInspectorHeader("block");
  $("#blockLabel").value = blockLabel(element);
  $("#blockSummary").value = blockText(element);
  $("#blockToolbarLabel").textContent = blockLabel(element);
  $("#breadcrumb").hidden = true;
  $("#breadcrumb").textContent = t("project");
  setSourceMetaVisibility(false);
  updateStatusbarVisibility();
  renderContextInspector(element);
  positionBlockToolbar();
  $("#blockToolbar").hidden = false;
  showBlockAffordance(element);
  updateImageResizeOverlay();
  renderOutline(element);
}

function renderContextInspector(element) {
  const tag = element.tagName.toLowerCase();
  $("#textBlockInspector").hidden = !isTextBlockElement(element);
  $("#blockStyleInspector").hidden = !isBlockStyleElement(element);
  $("#linkInspector").hidden = !isLinkLikeElement(element);
  $("#imageInspector").hidden = !isImageLikeElement(element);
  $("#embedInspector").hidden = tag !== "iframe";
  $("#mediaInspector").hidden = !isMediaElement(element);
  $("#formInspector").hidden = !isFormFieldElement(element);
  $("#detailsInspector").hidden = tag !== "details";
  $("#tableInspector").hidden = !isTableEditElement(element);
  $("#controlInspector").hidden = !isStatefulControlElement(element);
  clearContextFieldErrors();
  if (isTextBlockElement(element)) renderTextBlockInspector(element);
  if (isBlockStyleElement(element)) renderBlockStyleInspector(element);
  if (isLinkLikeElement(element)) {
    $("#linkText").value = (element.innerText || element.textContent || "").trim();
    $("#linkLabel").value = accessibleLabelValue(element);
    $("#linkTitle").value = element.getAttribute("title") || "";
    $("#linkHref").value = linkHrefValue(element);
    $("#linkNewTab").checked = linkOpensInNewTab(element);
    $("#linkDownloadLabel").hidden = element.tagName.toLowerCase() !== "a";
    $("#linkDownload").value = element.getAttribute("download") || "";
    $("#linkRelLabel").hidden = element.tagName.toLowerCase() !== "a";
    $("#linkRel").value = element.getAttribute("rel") || "";
    $("#linkDisabledLabel").hidden = element.tagName.toLowerCase() !== "button";
    $("#linkDisabled").checked = element.tagName.toLowerCase() === "button" && element.disabled;
    $("#linkTextColor").value = colorToHex(element.style.color) || "#111827";
    $("#linkBackgroundColor").value = colorToHex(element.style.backgroundColor) || "#ffffff";
    $("#linkPadding").value = pixelStyleValue(element, "padding");
    $("#linkRadius").value = pixelStyleValue(element, "border-radius");
  }
  if (isImageLikeElement(element)) {
    const imageTarget = imageEditTarget(element);
    $("#imageSource").value = imageSourceValue(imageTarget);
    $("#imageAlt").value = imageAltValue(imageTarget);
    $("#imageCaptionLabel").hidden = imageTarget?.tagName.toLowerCase() !== "img";
    $("#imageCaption").value = imageCaptionValue(imageTarget);
    $("#imageWidth").value = imageDimensionValue(imageTarget, "width");
    $("#imageHeight").value = imageDimensionValue(imageTarget, "height");
    $("#imageFit").value = imageFitValue(imageTarget);
    renderImageLoadingInspector(imageTarget);
    $("#imageRadius").value = imageRadiusValue(imageTarget);
  }
  if (tag === "iframe") {
    $("#embedTitle").value = element.getAttribute("title") || element.getAttribute("aria-label") || "";
    $("#embedSource").value = element.getAttribute("src") || "";
    $("#embedWidth").value = elementDimensionValue(element, "width");
    $("#embedHeight").value = elementDimensionValue(element, "height");
    $("#embedFullscreen").checked = element.hasAttribute("allowfullscreen") || element.allowFullscreen === true;
    $("#embedAllowPolicy").value = element.getAttribute("allow") || "";
    $("#embedLoading").value = normalizedEmbedLoading(element.getAttribute("loading"));
    $("#embedSandbox").value = element.getAttribute("sandbox") || "";
    $("#embedReferrerPolicy").value = normalizedEmbedReferrerPolicy(element.getAttribute("referrerpolicy"));
  }
  if (isMediaElement(element)) {
    $("#mediaTitle").value = element.getAttribute("title") || element.getAttribute("aria-label") || "";
    $("#mediaSource").value = mediaSourceValue(element);
    $("#mediaPoster").value = element.getAttribute("poster") || "";
    $("#mediaWidth").value = elementDimensionValue(element, "width");
    $("#mediaHeight").value = elementDimensionValue(element, "height");
    $("#mediaPosterLabel").hidden = tag !== "video";
    $("#mediaPlaysInlineLabel").hidden = tag !== "video";
    $("#mediaControls").checked = mediaBooleanValue(element, "controls");
    $("#mediaMuted").checked = mediaBooleanValue(element, "muted");
    $("#mediaLoop").checked = mediaBooleanValue(element, "loop");
    $("#mediaAutoplay").checked = mediaBooleanValue(element, "autoplay");
    $("#mediaPlaysInline").checked = mediaBooleanValue(element, "playsinline");
  }
  if (isFormFieldElement(element)) renderFormFieldInspector(element);
  if (tag === "details") $("#detailsOpen").checked = Boolean(element.open);
  if (isTableEditElement(element)) renderTableInspector(element);
  if (isStatefulControlElement(element)) renderControlInspector(element);
}

function isTextBlockElement(element) {
  if (!element) return false;
  const tag = element.tagName.toLowerCase();
  return /^h[1-6]$/.test(tag) || ["p", "blockquote", "pre", "li", "td", "th", "figcaption", "summary"].includes(tag) || (tag === "aside" && element.dataset.htmlEditorCallout === "true");
}

function isConvertibleTextBlockElement(element) {
  return TEXT_BLOCK_TYPES.has(element?.tagName?.toLowerCase?.());
}

function renderTextBlockInspector(element) {
  $("#textBlockTypeLabel").hidden = !isConvertibleTextBlockElement(element);
  $("#textBlockType").value = isConvertibleTextBlockElement(element) ? element.tagName.toLowerCase() : "p";
  $("#textBlockContent").value = (element.innerText || element.textContent || "").trim();
  $("#textBlockColor").value = colorToHex(element.style.color) || "#111827";
  $("#textBlockFontSize").value = pixelStyleValue(element, "font-size");
  $("#textBlockSpacing").value = pixelStyleValue(element, "margin-bottom");
  $("#textBlockAlignment").value = textBlockAlignmentValue(element);
}

function updateSelectedTextBlock(event) {
  if (!isTextBlockElement(state.selectedBlock)) return;
  const targetId = event?.target?.id || "";
  recordInspectorEditSnapshot();
  if ((!event || targetId === "textBlockType") && isConvertibleTextBlockElement(state.selectedBlock)) {
    convertSelectedTextBlockType($("#textBlockType").value);
  }
  if (!event || targetId === "textBlockContent") {
    state.selectedBlock.textContent = $("#textBlockContent").value;
  }
  if (!event || targetId === "textBlockColor") state.selectedBlock.style.color = $("#textBlockColor").value;
  if (!event || targetId === "textBlockFontSize") updatePixelStyle(state.selectedBlock, "font-size", $("#textBlockFontSize").value);
  if (!event || targetId === "textBlockSpacing") updatePixelStyle(state.selectedBlock, "margin-bottom", $("#textBlockSpacing").value, { allowZero: true });
  if (!event || targetId === "textBlockAlignment") updateTextBlockAlignment(state.selectedBlock, $("#textBlockAlignment").value);
  $("#blockLabel").value = blockLabel(state.selectedBlock);
  $("#blockSummary").value = blockText(state.selectedBlock);
  $("#blockToolbarLabel").textContent = blockLabel(state.selectedBlock);
  scheduleSave();
  renderOutline();
  positionBlockToolbar();
}

function convertSelectedTextBlockType(tagName) {
  const current = state.selectedBlock;
  const nextTag = String(tagName || "").toLowerCase();
  const replacement = convertTextBlockElementType(current, nextTag);
  if (!replacement) return;
  state.selectedBlock = null;
  selectBlock(replacement);
}

function convertTextBlockElementType(current, nextTag) {
  if (!current || !TEXT_BLOCK_TYPES.has(nextTag) || current.tagName.toLowerCase() === nextTag) return null;
  const previousOutline = current.dataset.previousOutline || "";
  current.style.outline = previousOutline;
  current.style.boxShadow = current.dataset.previousDropBoxShadow || "";
  const replacement = state.frameDoc.createElement(nextTag);
  Array.from(current.attributes).forEach((attribute) => {
    if (isEditorRuntimeAttribute(attribute.name)) return;
    replacement.setAttribute(attribute.name, attribute.value);
  });
  Array.from(current.childNodes).forEach((child) => replacement.appendChild(child));
  current.replaceWith(replacement);
  return replacement;
}

function renderControlInspector(element) {
  const hasState = hasSelectableControlState(element);
  $("#controlText").value = (element.innerText || element.textContent || "").trim();
  $("#controlLabel").value = accessibleLabelValue(element);
  $("#controlLabelField").hidden = isLinkLikeElement(element);
  $("#controlStateLabel").hidden = !hasState;
  $("#controlExpandedLabel").hidden = !element.hasAttribute("aria-expanded");
  $("#controlDisabledLabel").hidden = !element.hasAttribute("aria-disabled");
  $("#controlState").checked = hasState && controlStateValue(element);
  $("#controlExpanded").checked = element.getAttribute("aria-expanded") === "true";
  $("#controlDisabled").checked = element.getAttribute("aria-disabled") === "true";
}

function isBlockStyleElement(element) {
  if (!element) return false;
  return ["main", "section", "article", "header", "footer", "div", "aside", "nav", "form", "figure"].includes(element.tagName.toLowerCase());
}

function renderBlockStyleInspector(element) {
  const isCallout = isCalloutBlock(element);
  $("#blockCalloutKindLabel").hidden = !isCallout;
  $("#blockCalloutKind").value = isCallout ? normalizedCalloutKind(element.dataset.htmlEditorCalloutKind) : "note";
  $("#blockBackgroundColor").value = colorToHex(element.style.backgroundColor) || "#ffffff";
  $("#blockPadding").value = pixelStyleValue(element, "padding");
  $("#blockMaxWidth").value = pixelStyleValue(element, "max-width");
  $("#blockRadius").value = pixelStyleValue(element, "border-radius");
  $("#blockBorderWidth").value = pixelStyleValue(element, "border-width");
  $("#blockBorderColor").value = colorToHex(element.style.borderColor) || "#e2e8f0";
  $("#blockAlignment").value = blockAlignmentValue(element);
}

function updateSelectedBlockStyle(event) {
  if (!isBlockStyleElement(state.selectedBlock)) return;
  const targetId = event?.target?.id || "";
  recordInspectorEditSnapshot();
  if (targetId === "blockCalloutKind" && isCalloutBlock(state.selectedBlock)) {
    styleCalloutBlock(state.selectedBlock, $("#blockCalloutKind").value);
    renderBlockStyleInspector(state.selectedBlock);
    scheduleSave();
    renderOutline();
    return;
  }
  if (!event || targetId === "blockBackgroundColor") {
    state.selectedBlock.style.backgroundColor = $("#blockBackgroundColor").value;
  }
  if (!event || targetId === "blockPadding") updatePixelStyle(state.selectedBlock, "padding", $("#blockPadding").value, { allowZero: true });
  if (!event || targetId === "blockMaxWidth") updatePixelStyle(state.selectedBlock, "max-width", $("#blockMaxWidth").value);
  if (!event || targetId === "blockRadius") updatePixelStyle(state.selectedBlock, "border-radius", $("#blockRadius").value, { allowZero: true });
  if (!event || targetId === "blockBorderWidth") updateBlockBorderWidth(state.selectedBlock, $("#blockBorderWidth").value);
  if (!event || targetId === "blockBorderColor") updateBlockBorderColor(state.selectedBlock, $("#blockBorderColor").value);
  if (!event || targetId === "blockAlignment") updateBlockAlignment(state.selectedBlock, $("#blockAlignment").value);
  scheduleSave();
  renderOutline();
}

function isCalloutBlock(element) {
  return element?.tagName?.toLowerCase?.() === "aside" && element.dataset.htmlEditorCallout === "true";
}

function updateBlockBorderWidth(element, value) {
  const trimmed = value.trim();
  if (!trimmed) {
    element.style.removeProperty("border-width");
    element.style.removeProperty("border-style");
    return;
  }
  const size = Number(trimmed);
  if (!Number.isFinite(size) || size < 0) return;
  element.style.borderWidth = `${Math.round(size)}px`;
  if (size > 0) element.style.borderStyle = "solid";
}

function updateBlockBorderColor(element, value) {
  element.style.borderColor = value;
  const width = parseFloat(element.style.borderWidth);
  if (Number.isFinite(width) && width > 0 && !element.style.borderStyle) {
    element.style.borderStyle = "solid";
  }
}

function blockAlignmentValue(element) {
  const marginLeft = element.style.marginLeft;
  const marginRight = element.style.marginRight;
  if (marginLeft === "auto" && marginRight === "auto") return "center";
  if (marginLeft === "auto") return "right";
  if (marginRight === "auto") return "left";
  return "";
}

function updateBlockAlignment(element, value) {
  if (!["", "left", "center", "right"].includes(value)) return;
  element.style.removeProperty("margin-left");
  element.style.removeProperty("margin-right");
  if (value === "left") {
    element.style.marginLeft = "0px";
    element.style.marginRight = "auto";
  } else if (value === "center") {
    element.style.marginLeft = "auto";
    element.style.marginRight = "auto";
  } else if (value === "right") {
    element.style.marginLeft = "auto";
    element.style.marginRight = "0px";
  }
}

function textBlockAlignmentValue(element) {
  const value = element.style.textAlign;
  return ["left", "center", "right"].includes(value) ? value : "";
}

function updateTextBlockAlignment(element, value) {
  if (!["", "left", "center", "right"].includes(value)) return;
  if (value) element.style.textAlign = value;
  else element.style.removeProperty("text-align");
}

function isTableEditElement(element) {
  return Boolean(element?.closest?.("table") && ["table", "tr", "td", "th"].includes(element.tagName.toLowerCase()));
}

function tableForSelection(element = state.selectedBlock) {
  if (!element) return null;
  const tag = element.tagName.toLowerCase();
  return tag === "table" ? element : element.closest("table");
}

function tableRows(table) {
  return table ? Array.from(table.rows) : [];
}

function tableColumnCount(table) {
  return tableRows(table).reduce((count, row) => Math.max(count, row.cells.length), 0);
}

function selectedTableRow(element = state.selectedBlock) {
  if (!element) return null;
  const tag = element.tagName.toLowerCase();
  if (tag === "tr") return element;
  if (tag === "td" || tag === "th") return element.closest("tr");
  return null;
}

function selectedTableCell(element = state.selectedBlock) {
  if (!element) return null;
  const tag = element.tagName.toLowerCase();
  return tag === "td" || tag === "th" ? element : null;
}

function renderTableInspector(element) {
  const table = tableForSelection(element);
  const rows = tableRows(table);
  const columns = tableColumnCount(table);
  $("#tableCaption").value = tableCaptionValue(table);
  $("#tableRowCount").value = String(rows.length);
  $("#tableColumnCount").value = String(columns);
  $("#deleteTableRow").disabled = !selectedTableRow(element) || rows.length <= 1;
  $("#deleteTableColumn").disabled = !selectedTableCell(element) || columns <= 1;
}

function tableCaptionValue(table) {
  return table?.querySelector(":scope > caption")?.textContent?.trim() || "";
}

function updateSelectedTableCaption() {
  const table = tableForSelection();
  if (!table) return;
  recordInspectorEditSnapshot();
  const value = $("#tableCaption").value.trim();
  let caption = table.querySelector(":scope > caption");
  if (!value) {
    caption?.remove();
  } else {
    if (!caption) {
      caption = table.ownerDocument.createElement("caption");
      table.insertBefore(caption, table.firstChild);
    }
    caption.textContent = value;
  }
  $("#blockSummary").value = blockText(state.selectedBlock);
  scheduleSave();
  renderOutline();
}

function addTableRowAfterSelection() {
  const table = tableForSelection();
  if (!table) return;
  const rows = tableRows(table);
  const anchorRow = selectedTableRow() || rows[rows.length - 1] || null;
  const row = appendTableRowAfter(anchorRow, table);
  finishTableStructureEdit(row.cells[0] || row, "tableRowAdded");
}

function addTableColumnAfterSelection() {
  const table = tableForSelection();
  if (!table) return;
  const rows = tableRows(table);
  if (!rows.length) return;
  const selectedCell = selectedTableCell();
  const columnIndex = selectedCell ? selectedCell.cellIndex + 1 : tableColumnCount(table);
  pushHistory();
  let nextSelection = null;
  rows.forEach((row) => {
    const reference = row.cells[Math.min(Math.max(columnIndex - 1, 0), row.cells.length - 1)] || table.querySelector("td, th");
    const cell = createTableCellFromReference(reference);
    if (columnIndex >= row.cells.length) row.appendChild(cell);
    else row.insertBefore(cell, row.cells[columnIndex]);
    if (!nextSelection && (!selectedCell || row === selectedCell.closest("tr"))) nextSelection = cell;
  });
  finishTableStructureEdit(nextSelection || table, "tableColumnAdded");
}

function deleteSelectedTableRow() {
  const table = tableForSelection();
  const row = selectedTableRow();
  const rows = tableRows(table);
  if (!table || !row || rows.length <= 1) return;
  const rowIndex = rows.indexOf(row);
  const cellIndex = selectedTableCell()?.cellIndex || 0;
  const nextRow = rows[rowIndex + 1] || rows[rowIndex - 1] || null;
  const nextSelection = nextRow?.cells[Math.min(cellIndex, nextRow.cells.length - 1)] || nextRow || table;
  pushHistory();
  row.remove();
  finishTableStructureEdit(nextSelection, "tableRowDeleted");
}

function deleteSelectedTableColumn() {
  const table = tableForSelection();
  const cell = selectedTableCell();
  const columns = tableColumnCount(table);
  if (!table || !cell || columns <= 1) return;
  const columnIndex = cell.cellIndex;
  const selectedRow = cell.closest("tr");
  let nextSelection = null;
  pushHistory();
  tableRows(table).forEach((row) => {
    const target = row.cells[columnIndex];
    const fallback = row.cells[columnIndex + 1] || row.cells[columnIndex - 1] || null;
    if (row === selectedRow) nextSelection = fallback;
    target?.remove();
  });
  finishTableStructureEdit(nextSelection || table, "tableColumnDeleted");
}

function createTableCellFromReference(reference) {
  const tagName = reference?.tagName?.toLowerCase?.() === "th" ? "th" : "td";
  const cell = reference ? reference.cloneNode(false) : state.frameDoc.createElement(tagName);
  cell.removeAttribute("id");
  cell.removeAttribute("colspan");
  cell.removeAttribute("rowspan");
  clearRuntimeSelectionMarker(cell);
  if (!cell.style.border) cell.style.border = "1px solid #cbd5e1";
  if (!cell.style.padding) cell.style.padding = "8px 10px";
  cell.textContent = t("newTableCellText");
  return cell;
}

function finishTableStructureEdit(selection, messageKey) {
  selectBlock(selection || tableForSelection());
  scheduleSave();
  renderOutline(state.selectedBlock);
  showUndoToast(t(messageKey));
}

function pixelStyleValue(element, property) {
  const value = parseFloat(element.style.getPropertyValue(property));
  return Number.isFinite(value) && value >= 0 ? String(Math.round(value)) : "";
}

function updatePixelStyle(element, property, value, { allowZero = false } = {}) {
  const trimmed = value.trim();
  if (!trimmed) {
    element.style.removeProperty(property);
    return;
  }
  const size = Number(trimmed);
  if (!Number.isFinite(size) || size < 0 || (!allowZero && size === 0)) return;
  element.style.setProperty(property, `${Math.round(size)}px`);
}

function colorToHex(value) {
  if (!value) return "";
  if (/^#[0-9a-f]{6}$/i.test(value.trim())) return value.trim();
  const match = value.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return "";
  return [match[1], match[2], match[3]]
    .map((part) => Math.max(0, Math.min(255, Number(part))).toString(16).padStart(2, "0"))
    .join("")
    .replace(/^/, "#");
}

function updateSelectedLink(event) {
  if (!state.selectedBlock) return;
  const tag = state.selectedBlock.tagName.toLowerCase();
  if (!isLinkLikeElement(state.selectedBlock)) return;
  const targetId = event?.target?.id || "";
  const href = $("#linkHref").value.trim();
  const hrefChanged = !event || targetId === "linkHref" || targetId === "linkNewTab";
  if (hrefChanged && href && !validLinkUrl(href)) {
    showContextFieldError("linkHref", "linkUrlInvalid");
    return;
  }
  if (hrefChanged) clearContextFieldError("linkHref");
  recordInspectorEditSnapshot();
  const newTab = $("#linkNewTab").checked;
  if (!event || targetId === "linkText") state.selectedBlock.textContent = $("#linkText").value;
  if (!event || targetId === "linkLabel") updateAccessibleLabel(state.selectedBlock, $("#linkLabel").value);
  if (!event || targetId === "linkTitle") updateOptionalAttribute(state.selectedBlock, "title", $("#linkTitle").value);
  if ((!event || targetId === "linkDownload") && tag === "a") updateOptionalAttribute(state.selectedBlock, "download", $("#linkDownload").value);
  if ((!event || targetId === "linkRel") && tag === "a") {
    updateOptionalAttribute(state.selectedBlock, "rel", $("#linkRel").value);
    if ($("#linkNewTab").checked && linkHrefValue(state.selectedBlock)) updateLinkTarget(state.selectedBlock, true);
  }
  if ((!event || targetId === "linkDisabled") && tag === "button") {
    state.selectedBlock.disabled = $("#linkDisabled").checked;
  }
  if (!event || targetId === "linkHref" || targetId === "linkNewTab") {
    if (tag === "a") {
      if (href) state.selectedBlock.setAttribute("href", href);
      else state.selectedBlock.removeAttribute("href");
      updateLinkTarget(state.selectedBlock, Boolean(href && newTab));
    } else {
      setButtonNavigation(state.selectedBlock, href, newTab);
    }
  }
  if (!event || targetId === "linkTextColor") state.selectedBlock.style.color = $("#linkTextColor").value;
  if (!event || targetId === "linkBackgroundColor") state.selectedBlock.style.backgroundColor = $("#linkBackgroundColor").value;
  if (!event || targetId === "linkPadding") updatePixelStyle(state.selectedBlock, "padding", $("#linkPadding").value, { allowZero: true });
  if (!event || targetId === "linkRadius") updatePixelStyle(state.selectedBlock, "border-radius", $("#linkRadius").value, { allowZero: true });
  $("#blockToolbarLabel").textContent = blockLabel(state.selectedBlock);
  $("#blockSummary").value = blockText(state.selectedBlock);
  scheduleSave();
  renderOutline();
}

function accessibleLabelValue(element) {
  return element.getAttribute("aria-label") || "";
}

function updateAccessibleLabel(element, value) {
  const label = value.trim();
  if (label) element.setAttribute("aria-label", label);
  else element.removeAttribute("aria-label");
}

function updateOptionalAttribute(element, attribute, value) {
  const text = value.trim();
  if (text) element.setAttribute(attribute, text);
  else element.removeAttribute(attribute);
}

function setButtonNavigation(button, href, newTab = false) {
  const tag = button.tagName.toLowerCase();
  if (href) {
    button.dataset.href = href;
    if (tag === "button") button.removeAttribute("href");
    else button.setAttribute("href", href);
    updateLinkTarget(button, newTab);
    button.setAttribute("onclick", newTab
      ? "if (this.dataset.href) window.open(this.dataset.href, '_blank', 'noopener,noreferrer');"
      : "if (this.dataset.href) window.location.href = this.dataset.href;");
  } else {
    delete button.dataset.href;
    button.removeAttribute("href");
    updateLinkTarget(button, false);
    button.removeAttribute("onclick");
  }
}

function isLinkLikeElement(element) {
  if (!element) return false;
  const tag = element.tagName.toLowerCase();
  return tag === "a" || tag === "button" || isNavigationRoleElement(element);
}

function linkHrefValue(element) {
  if (element.tagName.toLowerCase() === "a") return element.getAttribute("href") || "";
  return element.dataset.href || element.getAttribute("href") || "";
}

function linkOpensInNewTab(element) {
  return element.getAttribute("target") === "_blank"
    || /window\.open\(/.test(element.getAttribute("onclick") || "");
}

function updateLinkTarget(element, newTab) {
  if (newTab) {
    element.setAttribute("target", "_blank");
    element.setAttribute("rel", mergeRelTokens(element.getAttribute("rel"), ["noopener", "noreferrer"]));
    return;
  }
  element.removeAttribute("target");
  const rel = mergeRelTokens(element.getAttribute("rel"), [], ["noopener", "noreferrer"]);
  if (rel) element.setAttribute("rel", rel);
  else element.removeAttribute("rel");
}

function mergeRelTokens(value, add = [], remove = []) {
  const tokens = new Set((value || "").split(/\s+/).map((token) => token.trim()).filter(Boolean));
  remove.forEach((token) => tokens.delete(token));
  add.forEach((token) => tokens.add(token));
  return Array.from(tokens).join(" ");
}

function updateSelectedImage(event) {
  if (!isImageLikeElement(state.selectedBlock)) return;
  const imageTarget = imageEditTarget(state.selectedBlock);
  if (!imageTarget) return;
  const tag = imageTarget.tagName.toLowerCase();
  const targetId = event?.target?.id || "";
  const source = $("#imageSource").value.trim();
  if ((!event || targetId === "imageSource") && source && !validImageSourceUrl(source)) {
    showContextFieldError("imageSource", "imageSourceInvalid");
    return;
  }
  if (!event || targetId === "imageSource") clearContextFieldError("imageSource");
  recordInspectorEditSnapshot();
  const alt = $("#imageAlt").value.trim();
  if (tag === "img") {
    if (!event || targetId === "imageSource") updateImgSource(imageTarget, source);
    if (!event || targetId === "imageAlt") {
      if (alt) imageTarget.setAttribute("alt", alt);
      else imageTarget.removeAttribute("alt");
    }
    if (!event || targetId === "imageCaption") updateImageCaption(imageTarget, $("#imageCaption").value);
  } else {
    if (!event || targetId === "imageSource") setBackgroundImageSource(imageTarget, source);
    if (!event || targetId === "imageAlt") {
      if (alt) imageTarget.setAttribute("aria-label", alt);
      else imageTarget.removeAttribute("aria-label");
    }
  }
  if (!event || targetId === "imageWidth") updateImageDimension(imageTarget, "width", $("#imageWidth").value);
  if (!event || targetId === "imageHeight") updateImageDimension(imageTarget, "height", $("#imageHeight").value);
  if (!event || targetId === "imageFit") updateImageFit(imageTarget, $("#imageFit").value);
  if (tag === "img") {
    if (!event || targetId === "imageLoading") updateOptionalSetAttribute(imageTarget, "loading", $("#imageLoading").value, IMAGE_LOADING_VALUES);
    if (!event || targetId === "imageDecoding") updateOptionalSetAttribute(imageTarget, "decoding", $("#imageDecoding").value, IMAGE_DECODING_VALUES);
    if (!event || targetId === "imageFetchPriority") updateOptionalSetAttribute(imageTarget, "fetchpriority", $("#imageFetchPriority").value, IMAGE_FETCH_PRIORITY_VALUES);
  }
  if (!event || targetId === "imageRadius") updateImageRadius(imageTarget, $("#imageRadius").value);
  $("#blockSummary").value = blockText(state.selectedBlock);
  scheduleSave();
  renderOutline();
}

function updateImgSource(image, source) {
  if (source) image.setAttribute("src", source);
  else image.removeAttribute("src");
  clearResponsiveImageCandidates(image);
}

function renderImageLoadingInspector(image) {
  const isImage = image?.tagName?.toLowerCase?.() === "img";
  $("#imageLoadingLabel").hidden = !isImage;
  $("#imageDecodingLabel").hidden = !isImage;
  $("#imageFetchPriorityLabel").hidden = !isImage;
  $("#imageLoading").value = isImage ? normalizedSetAttributeValue(image.getAttribute("loading"), IMAGE_LOADING_VALUES) : "";
  $("#imageDecoding").value = isImage ? normalizedSetAttributeValue(image.getAttribute("decoding"), IMAGE_DECODING_VALUES) : "";
  $("#imageFetchPriority").value = isImage ? normalizedSetAttributeValue(image.getAttribute("fetchpriority"), IMAGE_FETCH_PRIORITY_VALUES) : "";
}

function normalizedSetAttributeValue(value, allowed) {
  const normalized = String(value || "").trim();
  return allowed.has(normalized) ? normalized : "";
}

function updateOptionalSetAttribute(element, attribute, value, allowed) {
  const normalized = normalizedSetAttributeValue(value, allowed);
  if (normalized) element.setAttribute(attribute, normalized);
  else element.removeAttribute(attribute);
}

async function onImageFileSelected(event) {
  const input = event.currentTarget;
  const file = input.files?.[0] || null;
  const element = state.selectedBlock;
  input.value = "";
  if (!file || !isImageLikeElement(element)) return;
  if (!file.type.startsWith("image/")) {
    showToast(t("imageFileInvalid"));
    return;
  }
  let dataUrl = "";
  try {
    dataUrl = await readFileAsDataUrl(file);
  } catch {
    showToast(t("imageFileInvalid"));
    return;
  }
  if (!isEditingMode() || element !== state.selectedBlock || !isCurrentCanvasNode(element)) return;
  pushHistory();
  applyImageSource(imageEditTarget(element) || element, dataUrl);
  clearContextFieldError("imageSource");
  $("#imageSource").value = dataUrl;
  $("#blockSummary").value = blockText(element);
  scheduleSave();
  renderOutline();
  showUndoToast(t("imageFileApplied"));
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result || "")));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

function applyImageSource(element, source) {
  if (element.tagName.toLowerCase() === "img") updateImgSource(element, source);
  else setBackgroundImageSource(element, source);
}

function clearResponsiveImageCandidates(image) {
  image.removeAttribute("srcset");
  image.removeAttribute("sizes");
  const picture = image.closest("picture");
  if (!picture) return;
  picture.querySelectorAll("source").forEach((source) => source.remove());
}

function isImageLikeElement(element) {
  const target = imageEditTarget(element);
  return Boolean(target && (target.tagName.toLowerCase() === "img" || isBackgroundImageElement(target)));
}

function imageEditTarget(element) {
  if (!element) return null;
  if (element.tagName.toLowerCase() === "figure") return element.querySelector("img");
  return element;
}

function isBackgroundImageElement(element) {
  if (!element || element.tagName.toLowerCase() === "img") return false;
  return Boolean(backgroundImageSource(element));
}

function imageSourceValue(element) {
  const target = imageEditTarget(element);
  if (target?.tagName.toLowerCase() === "img") return target.getAttribute("src") || "";
  return target ? backgroundImageSource(target) : "";
}

function imageAltValue(element) {
  const target = imageEditTarget(element);
  if (target?.tagName.toLowerCase() === "img") return target.getAttribute("alt") || "";
  return target ? target.getAttribute("aria-label") || target.getAttribute("title") || "" : "";
}

function imageCaptionValue(element) {
  const target = imageEditTarget(element);
  if (target?.tagName?.toLowerCase() !== "img") return "";
  return target.closest("figure")?.querySelector("figcaption")?.textContent?.trim() || target.getAttribute("title") || "";
}

function updateImageCaption(image, value) {
  if (image?.tagName?.toLowerCase() !== "img") return;
  const captionText = value.trim();
  let figure = image.closest("figure");
  if (!figure && !captionText) {
    image.removeAttribute("title");
    return;
  }
  if (!figure && captionText) {
    const wrapper = image.closest("picture") || image;
    figure = image.ownerDocument.createElement("figure");
    figure.dataset.htmlEditorAutoFigure = "true";
    wrapper.insertAdjacentElement("beforebegin", figure);
    figure.appendChild(wrapper);
  }
  if (!figure) return;
  let caption = figure.querySelector("figcaption");
  if (!captionText) {
    caption?.remove();
    if (figure.dataset.htmlEditorAutoFigure === "true") unwrapAutoImageFigure(figure);
    return;
  }
  if (!caption) {
    caption = image.ownerDocument.createElement("figcaption");
    caption.style.color = "#64748b";
    caption.style.fontSize = "13px";
    caption.style.marginTop = "6px";
    figure.appendChild(caption);
  }
  caption.textContent = captionText;
}

function unwrapAutoImageFigure(figure) {
  if (!figure.parentNode || figure.querySelector("figcaption")) return;
  while (figure.firstChild) {
    figure.parentNode.insertBefore(figure.firstChild, figure);
  }
  figure.remove();
}

function imageDimensionValue(element, dimension) {
  return elementDimensionValue(element, dimension);
}

function elementDimensionValue(element, dimension) {
  const inline = parseFloat(element.style.getPropertyValue(dimension));
  if (Number.isFinite(inline) && inline > 0) return String(Math.round(inline));
  const attr = ["img", "iframe", "video", "audio"].includes(element.tagName.toLowerCase())
    ? parseFloat(element.getAttribute(dimension))
    : NaN;
  if (Number.isFinite(attr) && attr > 0) return String(Math.round(attr));
  const rect = element.getBoundingClientRect();
  const value = rect?.[dimension];
  return Number.isFinite(value) && value > 0 ? String(Math.round(value)) : "";
}

function updateImageDimension(element, dimension, value) {
  updateElementDimension(element, dimension, value);
  updateImageResizeOverlay();
}

function updateElementDimension(element, dimension, value) {
  const trimmed = value.trim();
  if (!trimmed) {
    element.style.removeProperty(dimension);
    if (["img", "iframe", "video", "audio"].includes(element.tagName.toLowerCase())) element.removeAttribute(dimension);
    return;
  }
  const size = Number(trimmed);
  if (!Number.isFinite(size) || size <= 0) return;
  const px = `${Math.round(size)}px`;
  element.style.setProperty(dimension, px);
  if (["img", "iframe", "video", "audio"].includes(element.tagName.toLowerCase())) element.removeAttribute(dimension);
}

function imageFitValue(element) {
  const tag = element.tagName.toLowerCase();
  const value = tag === "img"
    ? element.style.objectFit
    : backgroundSizeFitValue(element.style.backgroundSize);
  return ["contain", "cover", "fill", "none"].includes(value) ? value : "";
}

function updateImageFit(element, value) {
  if (!["", "contain", "cover", "fill", "none"].includes(value)) return;
  if (element.tagName.toLowerCase() === "img") {
    if (value) element.style.objectFit = value;
    else element.style.removeProperty("object-fit");
    return;
  }
  if (!value) {
    element.style.removeProperty("background-size");
    return;
  }
  element.style.backgroundSize = value === "fill" ? "100% 100%" : value === "none" ? "auto" : value;
}

function backgroundSizeFitValue(value) {
  const normalized = (value || "").trim().toLowerCase();
  if (normalized === "100% 100%") return "fill";
  if (normalized === "auto") return "none";
  return normalized;
}

function imageRadiusValue(element) {
  const value = parseFloat(element.style.borderRadius);
  return Number.isFinite(value) && value >= 0 ? String(Math.round(value)) : "";
}

function updateImageRadius(element, value) {
  const trimmed = value.trim();
  if (!trimmed) {
    element.style.removeProperty("border-radius");
    return;
  }
  const radius = Number(trimmed);
  if (!Number.isFinite(radius) || radius < 0) return;
  element.style.borderRadius = `${Math.round(radius)}px`;
}

function backgroundImageSource(element) {
  const image = element.style.backgroundImage
    || element.ownerDocument?.defaultView?.getComputedStyle(element)?.backgroundImage
    || "";
  const match = image.match(/^url\((['"]?)(.*)\1\)$/);
  return match?.[2] || "";
}

function setBackgroundImageSource(element, source) {
  if (!source) {
    element.style.removeProperty("background-image");
    return;
  }
  const escaped = source.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  element.style.backgroundImage = `url("${escaped}")`;
}

function updateSelectedEmbed(event) {
  if (!state.selectedBlock || state.selectedBlock.tagName.toLowerCase() !== "iframe") return;
  const source = $("#embedSource").value.trim();
  const targetId = event?.target?.id || "";
  const sourceChanged = !event || targetId === "embedSource";
  if (sourceChanged && source && !validEmbedSourceUrl(source)) {
    showContextFieldError("embedSource", "embedSourceInvalid");
    return;
  }
  if (sourceChanged) clearContextFieldError("embedSource");
  recordInspectorEditSnapshot();
  const title = $("#embedTitle").value.trim();
  if (!event || targetId === "embedTitle") {
    if (title) state.selectedBlock.setAttribute("title", title);
    else state.selectedBlock.removeAttribute("title");
  }
  if (!event || targetId === "embedSource") {
    if (source) {
      state.selectedBlock.setAttribute("src", source);
      state.selectedBlock.removeAttribute("srcdoc");
    } else {
      state.selectedBlock.removeAttribute("src");
    }
  }
  if (!event || targetId === "embedWidth") updateElementDimension(state.selectedBlock, "width", $("#embedWidth").value);
  if (!event || targetId === "embedHeight") updateElementDimension(state.selectedBlock, "height", $("#embedHeight").value);
  if (!event || targetId === "embedFullscreen") updateEmbedBooleanAttribute(state.selectedBlock, "allowfullscreen", $("#embedFullscreen").checked);
  if (!event || targetId === "embedAllowPolicy") updateOptionalAttribute(state.selectedBlock, "allow", $("#embedAllowPolicy").value);
  if (!event || targetId === "embedLoading") updateEmbedLoading(state.selectedBlock, $("#embedLoading").value);
  if (!event || targetId === "embedSandbox") updateOptionalAttribute(state.selectedBlock, "sandbox", $("#embedSandbox").value);
  if (!event || targetId === "embedReferrerPolicy") updateEmbedReferrerPolicy(state.selectedBlock, $("#embedReferrerPolicy").value);
  $("#blockSummary").value = blockText(state.selectedBlock);
  scheduleSave();
  renderOutline();
}

function normalizedEmbedReferrerPolicy(value) {
  const policy = String(value || "").trim();
  return EMBED_REFERRER_POLICIES.has(policy) ? policy : "";
}

function normalizedEmbedLoading(value) {
  const loading = String(value || "").trim();
  return EMBED_LOADING_VALUES.has(loading) ? loading : "";
}

function updateEmbedLoading(embed, value) {
  const loading = normalizedEmbedLoading(value);
  if (loading) embed.setAttribute("loading", loading);
  else embed.removeAttribute("loading");
}

function updateEmbedReferrerPolicy(embed, value) {
  const policy = normalizedEmbedReferrerPolicy(value);
  if (policy) embed.setAttribute("referrerpolicy", policy);
  else embed.removeAttribute("referrerpolicy");
}

function updateEmbedBooleanAttribute(embed, attribute, checked) {
  embed.toggleAttribute(attribute, checked);
  if (attribute === "allowfullscreen" && "allowFullscreen" in embed) embed.allowFullscreen = checked;
}

function updateSelectedMedia(event) {
  if (!isMediaElement(state.selectedBlock)) return;
  const source = $("#mediaSource").value.trim();
  const targetId = event?.target?.id || "";
  const sourceChanged = !event || targetId === "mediaSource";
  if (sourceChanged && source && !validMediaSourceUrl(source)) {
    showContextFieldError("mediaSource", "mediaSourceInvalid");
    return;
  }
  if (sourceChanged) clearContextFieldError("mediaSource");
  recordInspectorEditSnapshot();
  const title = $("#mediaTitle").value.trim();
  const poster = $("#mediaPoster").value.trim();
  if (!event || targetId === "mediaTitle") {
    if (title) state.selectedBlock.setAttribute("title", title);
    else state.selectedBlock.removeAttribute("title");
  }
  if (targetId === "mediaSource") updateMediaSource(state.selectedBlock, source);
  if ((!event || targetId === "mediaPoster") && state.selectedBlock.tagName.toLowerCase() === "video") {
    if (poster) state.selectedBlock.setAttribute("poster", poster);
    else state.selectedBlock.removeAttribute("poster");
  }
  if (!event || targetId === "mediaWidth") updateElementDimension(state.selectedBlock, "width", $("#mediaWidth").value);
  if (!event || targetId === "mediaHeight") updateElementDimension(state.selectedBlock, "height", $("#mediaHeight").value);
  if (!event || targetId === "mediaControls") updateMediaBooleanAttribute(state.selectedBlock, "controls", $("#mediaControls").checked);
  if (!event || targetId === "mediaMuted") updateMediaBooleanAttribute(state.selectedBlock, "muted", $("#mediaMuted").checked);
  if (!event || targetId === "mediaLoop") updateMediaBooleanAttribute(state.selectedBlock, "loop", $("#mediaLoop").checked);
  if (!event || targetId === "mediaAutoplay") updateMediaBooleanAttribute(state.selectedBlock, "autoplay", $("#mediaAutoplay").checked);
  if ((!event || targetId === "mediaPlaysInline") && state.selectedBlock.tagName.toLowerCase() === "video") {
    updateMediaBooleanAttribute(state.selectedBlock, "playsinline", $("#mediaPlaysInline").checked);
  }
  updateImageResizeOverlay();
  $("#blockSummary").value = blockText(state.selectedBlock);
  scheduleSave();
  renderOutline();
}

function updateMediaSource(media, source) {
  if (source) {
    media.setAttribute("src", source);
    media.querySelectorAll("source").forEach((child) => child.remove());
  } else {
    media.removeAttribute("src");
  }
}

function mediaBooleanValue(media, attribute) {
  if (!media) return false;
  if (attribute === "playsinline") return media.hasAttribute("playsinline") || Boolean(media.playsInline);
  return media.hasAttribute(attribute) || Boolean(media[attribute]);
}

function updateMediaBooleanAttribute(media, attribute, checked) {
  media.toggleAttribute(attribute, checked);
  if (attribute === "playsinline") {
    if ("playsInline" in media) media.playsInline = checked;
    return;
  }
  if (attribute in media) media[attribute] = checked;
}

function renderFormFieldInspector(element) {
  const tag = element.tagName.toLowerCase();
  const type = element.getAttribute("type")?.toLowerCase() || "";
  const isChoiceInput = tag === "input" && ["checkbox", "radio"].includes(type);
  const isTextInput = tag === "input" && !isChoiceInput;
  const isSelect = tag === "select";
  const supportsReadonly = formFieldSupportsReadonly(element);
  const supportsPattern = formFieldSupportsPattern(element);
  const supportsLengthLimits = formFieldSupportsLengthLimits(element);
  const supportsRangeLimits = formFieldSupportsRangeLimits(element);
  $("#fieldValueLabel").hidden = isSelect || isChoiceInput;
  $("#fieldSelectLabel").hidden = !isSelect;
  $("#fieldOptionsLabel").hidden = !isSelect;
  $("#fieldTypeLabel").hidden = !isTextInput;
  $("#fieldCheckedLabel").hidden = !isChoiceInput;
  $("#fieldPlaceholderLabel").hidden = isSelect || isChoiceInput;
  $("#fieldPatternLabel").hidden = !supportsPattern;
  $("#fieldMinLengthLabel").hidden = !supportsLengthLimits;
  $("#fieldMaxLengthLabel").hidden = !supportsLengthLimits;
  $("#fieldMinLabel").hidden = !supportsRangeLimits;
  $("#fieldMaxLabel").hidden = !supportsRangeLimits;
  $("#fieldStepLabel").hidden = !supportsRangeLimits;
  $("#fieldReadonlyLabel").hidden = !supportsReadonly;
  $("#fieldLabel").value = fieldLabelValue(element);
  $("#fieldName").value = element.getAttribute("name") || "";
  $("#fieldAutocomplete").value = element.getAttribute("autocomplete") || "";
  $("#fieldType").value = TEXT_INPUT_TYPES.has(type) ? type : "text";
  $("#fieldValue").value = formFieldValue(element);
  $("#fieldPlaceholder").value = element.getAttribute("placeholder") || "";
  $("#fieldPattern").value = element.getAttribute("pattern") || "";
  $("#fieldMinLength").value = element.getAttribute("minlength") || "";
  $("#fieldMaxLength").value = element.getAttribute("maxlength") || "";
  $("#fieldMin").value = element.getAttribute("min") || "";
  $("#fieldMax").value = element.getAttribute("max") || "";
  $("#fieldStep").value = element.getAttribute("step") || "";
  $("#fieldChecked").checked = Boolean(element.checked);
  $("#fieldRequired").checked = Boolean(element.required);
  $("#fieldReadonly").checked = supportsReadonly && Boolean(element.readOnly);
  $("#fieldDisabled").checked = Boolean(element.disabled);
  if (isSelect) {
    $("#fieldOptions").value = selectOptionsText(element);
    renderFieldSelectOptions(element);
  }
}

function updateSelectedFormField(event) {
  if (!isFormFieldElement(state.selectedBlock)) return;
  recordInspectorEditSnapshot();
  const element = state.selectedBlock;
  const tag = element.tagName.toLowerCase();
  let type = element.getAttribute("type")?.toLowerCase() || "";
  const targetId = event?.target?.id || "";
  if (!event || targetId === "fieldLabel") updateFieldLabel(element, $("#fieldLabel").value);
  if (!event || targetId === "fieldName") updateOptionalAttribute(element, "name", $("#fieldName").value);
  if (!event || targetId === "fieldAutocomplete") updateOptionalAttribute(element, "autocomplete", $("#fieldAutocomplete").value);
  if ((!event || targetId === "fieldPattern") && formFieldSupportsPattern(element)) updateOptionalAttribute(element, "pattern", $("#fieldPattern").value);
  if ((!event || targetId === "fieldMinLength") && formFieldSupportsLengthLimits(element)) updateOptionalAttribute(element, "minlength", $("#fieldMinLength").value);
  if ((!event || targetId === "fieldMaxLength") && formFieldSupportsLengthLimits(element)) updateOptionalAttribute(element, "maxlength", $("#fieldMaxLength").value);
  if (tag === "input" && (!event || targetId === "fieldType")) {
    const fieldType = $("#fieldType").value;
    if (TEXT_INPUT_TYPES.has(fieldType)) {
      element.setAttribute("type", fieldType);
      type = fieldType;
      if (targetId === "fieldType") renderFormFieldInspector(element);
    }
  }
  if ((!event || targetId === "fieldMin") && formFieldSupportsRangeLimits(element)) updateOptionalAttribute(element, "min", $("#fieldMin").value);
  if ((!event || targetId === "fieldMax") && formFieldSupportsRangeLimits(element)) updateOptionalAttribute(element, "max", $("#fieldMax").value);
  if ((!event || targetId === "fieldStep") && formFieldSupportsRangeLimits(element)) updateOptionalAttribute(element, "step", $("#fieldStep").value);
  if (tag === "select") {
    if (!event || targetId === "fieldOptions") updateSelectOptions(element);
    if (!event || targetId === "fieldSelectValue") {
      element.value = $("#fieldSelectValue").value;
      syncSelectedOptions(element);
    }
  } else if (tag === "textarea") {
    if (!event || targetId === "fieldValue") {
      element.value = $("#fieldValue").value;
      element.textContent = $("#fieldValue").value;
    }
    if (!event || targetId === "fieldPlaceholder") updatePlaceholderAttribute(element);
  } else if (["checkbox", "radio"].includes(type)) {
    if (!event || targetId === "fieldChecked") {
      element.checked = $("#fieldChecked").checked;
      element.toggleAttribute("checked", element.checked);
    }
  } else {
    if (!event || targetId === "fieldValue") {
      element.value = $("#fieldValue").value;
      element.setAttribute("value", $("#fieldValue").value);
    }
    if (!event || targetId === "fieldPlaceholder") updatePlaceholderAttribute(element);
  }
  if (!event || targetId === "fieldRequired") {
    element.required = $("#fieldRequired").checked;
    element.toggleAttribute("required", element.required);
  }
  if ((!event || targetId === "fieldReadonly") && formFieldSupportsReadonly(element)) {
    element.readOnly = $("#fieldReadonly").checked;
    element.toggleAttribute("readonly", element.readOnly);
  }
  if (!event || targetId === "fieldDisabled") {
    element.disabled = $("#fieldDisabled").checked;
    element.toggleAttribute("disabled", element.disabled);
  }
  $("#blockSummary").value = blockText(element);
  scheduleSave();
  renderOutline();
}

function renderFieldSelectOptions(element) {
  const select = $("#fieldSelectValue");
  select.innerHTML = "";
  Array.from(element.options || []).forEach((option) => {
    const item = document.createElement("option");
    item.value = option.value;
    item.textContent = option.textContent || option.value;
    item.selected = option.selected;
    select.appendChild(item);
  });
}

function selectOptionsText(element) {
  return Array.from(element.options || [])
    .map((option) => `${option.textContent || option.value} | ${option.value}`)
    .join("\n");
}

function updateSelectOptions(element) {
  const previousValue = element.value;
  const specs = parseSelectOptionsText($("#fieldOptions").value);
  element.innerHTML = "";
  specs.forEach(({ label, value }) => {
    const option = element.ownerDocument.createElement("option");
    option.value = value;
    option.textContent = label;
    element.appendChild(option);
  });
  if (specs.some((spec) => spec.value === previousValue)) element.value = previousValue;
  else if (element.options.length) element.selectedIndex = 0;
  syncSelectedOptions(element);
  renderFieldSelectOptions(element);
}

function parseSelectOptionsText(value) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separator = line.indexOf("|");
      if (separator === -1) return { label: line, value: line };
      const label = line.slice(0, separator).trim();
      const optionValue = line.slice(separator + 1).trim();
      return { label: label || optionValue, value: optionValue || label };
    });
}

function syncSelectedOptions(element) {
  Array.from(element.options || []).forEach((option) => {
    const selected = option.value === element.value;
    option.selected = selected;
    option.toggleAttribute("selected", selected);
  });
}

function updatePlaceholderAttribute(element) {
  const placeholder = $("#fieldPlaceholder").value.trim();
  if (placeholder) element.setAttribute("placeholder", placeholder);
  else element.removeAttribute("placeholder");
}

function formFieldSupportsReadonly(element) {
  const tag = element.tagName.toLowerCase();
  if (tag === "textarea") return true;
  if (tag !== "input") return false;
  const type = element.getAttribute("type")?.toLowerCase() || "";
  return !["checkbox", "radio", "button", "submit", "reset", "file", "hidden"].includes(type);
}

function formFieldSupportsLengthLimits(element) {
  const tag = element.tagName.toLowerCase();
  if (tag === "textarea") return true;
  if (tag !== "input") return false;
  const type = element.getAttribute("type")?.toLowerCase() || "text";
  return ["text", "search", "url", "tel", "email", "password"].includes(type);
}

function formFieldSupportsPattern(element) {
  if (element.tagName.toLowerCase() !== "input") return false;
  const type = element.getAttribute("type")?.toLowerCase() || "text";
  return ["text", "search", "url", "tel", "email", "password"].includes(type);
}

function formFieldSupportsRangeLimits(element) {
  if (element.tagName.toLowerCase() !== "input") return false;
  const type = element.getAttribute("type")?.toLowerCase() || "text";
  return ["number", "date"].includes(type);
}

function fieldLabelElement(element) {
  const id = element.getAttribute("id");
  if (id) {
    const explicit = Array.from(element.ownerDocument.querySelectorAll("label[for]"))
      .find((label) => label.getAttribute("for") === id);
    if (explicit) return explicit;
  }
  return element.closest("label");
}

function fieldLabelValue(element) {
  const label = fieldLabelElement(element);
  if (!label) return "";
  return Array.from(label.childNodes)
    .filter((node) => node !== element)
    .map((node) => node.textContent || "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function updateFieldLabel(element, value) {
  const label = fieldLabelElement(element);
  if (!label) return;
  const text = value.trim();
  if (label.getAttribute("for")) {
    label.textContent = text;
    return;
  }
  const textNode = Array.from(label.childNodes).find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
  if (textNode) {
    textNode.textContent = text ? ` ${text}` : "";
    return;
  }
  label.appendChild(element.ownerDocument.createTextNode(text ? ` ${text}` : ""));
}

function updateSelectedDetails() {
  if (!state.selectedBlock || state.selectedBlock.tagName.toLowerCase() !== "details") return;
  recordInspectorEditSnapshot();
  state.selectedBlock.open = $("#detailsOpen").checked;
  state.selectedBlock.toggleAttribute("open", state.selectedBlock.open);
  scheduleSave();
  renderOutline();
}

function updateSelectedControl(event) {
  if (!isStatefulControlElement(state.selectedBlock)) return;
  recordInspectorEditSnapshot();
  if (!event || event?.target?.id === "controlText") {
    state.selectedBlock.textContent = $("#controlText").value;
  }
  if (!event || event?.target?.id === "controlLabel") {
    updateAccessibleLabel(state.selectedBlock, $("#controlLabel").value);
  }
  if (!event || event?.target?.id === "controlState") {
    state.selectedBlock.setAttribute(controlStateAttribute(state.selectedBlock), String($("#controlState").checked));
  }
  if (!event || event?.target?.id === "controlExpanded") {
    state.selectedBlock.setAttribute("aria-expanded", String($("#controlExpanded").checked));
  }
  if (!event || event?.target?.id === "controlDisabled") {
    state.selectedBlock.setAttribute("aria-disabled", String($("#controlDisabled").checked));
  }
  $("#blockSummary").value = blockText(state.selectedBlock);
  scheduleSave();
  renderOutline();
}

function positionBlockToolbar() {
  if (!state.selectedBlock) return;
  const rect = state.selectedBlock.getBoundingClientRect();
  const frameRect = canvasViewportRect();
  const toolbar = $("#blockToolbar");
  const top = Math.max(82, frameRect.top + rect.top - toolbar.offsetHeight - 10);
  const left = clampToolbarLeft(frameRect.left + rect.left, toolbar);
  toolbar.style.transform = `translate(${left}px, ${top}px)`;
}

function showBlockAffordance(block) {
  if (!block?.isConnected || block.ownerDocument !== state.frameDoc) return;
  state.blockAffordanceTarget = block;
  const affordance = $("#blockAffordance");
  affordance.hidden = false;
  positionBlockAffordance();
}

function syncBlockAffordance() {
  if (blockAffordanceHasFocus()) return;
  const block = activeBlockAffordanceTarget();
  if (block) showBlockAffordance(block);
  else hideBlockAffordance();
}

function blockAffordanceHasFocus() {
  const affordance = $("#blockAffordance");
  const insertMenu = $("#blockInsertMenu");
  const active = activeUiElement();
  return Boolean(active instanceof Node && ((affordance && affordance.contains(active)) || (insertMenu && insertMenu.contains(active))));
}

function activeBlockAffordanceTarget() {
  if (!isEditingMode() || state.blockToolbarDrag || state.imageResize) return null;
  const retainedBlock = state.blockAffordanceTarget?.isConnected && state.blockAffordanceTarget.ownerDocument === state.frameDoc
    ? state.blockAffordanceTarget
    : null;
  if (state.selectedBlock?.isConnected && state.selectedBlock.ownerDocument === state.frameDoc) {
    return state.selectedBlock.matches?.("input, textarea, select")
      ? state.selectedBlock.closest("label") || state.selectedBlock
      : state.selectedBlock;
  }
  const range = activeInsertionRange();
  if (!range || !range.startContainer?.isConnected) return retainedBlock;
  const element = rangeContainerElement(range);
  const block = closestInsertionBlock(element);
  if (!block || block === state.frameDoc.body || block === state.frameDoc.documentElement) return retainedBlock;
  return visible(block) ? block : retainedBlock;
}

function positionBlockAffordance() {
  const affordance = $("#blockAffordance");
  const target = state.blockAffordanceTarget;
  if (!target?.isConnected || target.ownerDocument !== state.frameDoc || !isEditingMode()) {
    affordance.hidden = true;
    return;
  }
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    affordance.hidden = true;
    return;
  }
  affordance.hidden = false;
  const frameRect = canvasViewportRect();
  const safeMargin = 8;
  const preferredLeft = frameRect.left + rect.left - affordance.offsetWidth - 8;
  const fallbackLeft = frameRect.left + rect.left + 6;
  const left = preferredLeft >= safeMargin ? preferredLeft : Math.max(safeMargin, fallbackLeft);
  const top = Math.min(
    window.innerHeight - affordance.offsetHeight - safeMargin,
    Math.max(82, frameRect.top + rect.top + Math.min(12, Math.max(0, (rect.height - affordance.offsetHeight) / 2)))
  );
  affordance.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}

function hideBlockAffordance() {
  state.blockAffordanceTarget = null;
  closeBlockInsertMenu();
  $("#blockAffordance").hidden = true;
}

function openBlockInsertMenuFromAffordance(event) {
  if (event.type === "pointerdown" && event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  const anchor = state.blockAffordanceTarget;
  if (!anchor?.isConnected || anchor.ownerDocument !== state.frameDoc) return;
  openBlockInsertMenu(anchor);
}

function onBlockAffordanceInsertClick(event) {
  if (event.detail !== 0) {
    event.preventDefault();
    return;
  }
  openBlockInsertMenuFromAffordance(event);
}

function openBlockInsertMenu(anchor) {
  if (!anchor?.isConnected || anchor.ownerDocument !== state.frameDoc) return;
  state.blockAffordanceTarget = anchor;
  $("#blockAffordanceInsert")?.setAttribute("aria-expanded", "true");
  const menu = $("#blockInsertMenu");
  menu.hidden = false;
  markBlockInsertTarget(anchor);
  positionBlockInsertMenu();
  requestAnimationFrame(() => menu.querySelector("[data-block-insert-command='paragraph']")?.focus());
}

function closeBlockInsertMenu({ restoreFocus = false } = {}) {
  const menu = $("#blockInsertMenu");
  if (!menu || menu.hidden) return;
  menu.hidden = true;
  clearCanvasDropTarget();
  const trigger = $("#blockAffordanceInsert");
  trigger?.setAttribute("aria-expanded", "false");
  if (restoreFocus) trigger?.focus();
}

function closeBlockInsertMenuFromOutside(event) {
  if (state.liveExited) return;
  const menu = $("#blockInsertMenu");
  const affordance = $("#blockAffordance");
  if (!menu || menu.hidden) return;
  if (eventPathIncludes(event, menu) || eventPathIncludes(event, affordance)) return;
  closeBlockInsertMenu();
}

function positionBlockInsertMenu() {
  const menu = $("#blockInsertMenu");
  if (!menu || menu.hidden) return;
  const trigger = $("#blockAffordanceInsert");
  const rect = trigger?.getBoundingClientRect?.() || $("#blockAffordance")?.getBoundingClientRect?.();
  if (!rect) return;
  const safeMargin = 8;
  const left = Math.min(
    window.innerWidth - menu.offsetWidth - safeMargin,
    Math.max(safeMargin, rect.right + 8)
  );
  const top = Math.min(
    window.innerHeight - menu.offsetHeight - safeMargin,
    Math.max(82, rect.top)
  );
  menu.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}

function markBlockInsertTarget(anchor) {
  clearCanvasDropTarget();
  if (anchor?.isConnected && anchor !== state.frameDoc.body) markCanvasDropTarget(anchor, "after");
}

function executeBlockInsertCommand(command) {
  const anchor = state.blockAffordanceTarget;
  if (!anchor?.isConnected || anchor.ownerDocument !== state.frameDoc) return closeBlockInsertMenu();
  const actions = {
    paragraph: () => insertTextBlockAfterSelection("p", t("newParagraphText"), t("paragraphInserted"), null, anchor),
    heading: () => insertTextBlockAfterSelection("h2", t("newHeadingText"), t("headingInserted"), null, anchor),
    image: () => insertImageAfterBlock(anchor),
    bulletedList: () => insertBulletedListAfterAnchor(anchor),
    divider: () => insertDividerAfterAnchor(anchor)
  };
  const action = actions[command];
  if (!action) return;
  closeBlockInsertMenu();
  action();
  syncBlockAffordance();
}

function onBlockInsertMenuKeydown(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End", "Escape"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Escape") {
    closeBlockInsertMenu({ restoreFocus: true });
    return;
  }
  const items = Array.from(event.currentTarget.querySelectorAll("[role='menuitem']")).filter((item) => !item.disabled && !item.hidden);
  if (!items.length) return;
  const currentIndex = items.indexOf(activeUiElement());
  const lastIndex = items.length - 1;
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? lastIndex
      : event.key === "ArrowDown"
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length;
  items[nextIndex].focus();
}

function startBlockAffordanceDrag(event) {
  const target = state.blockAffordanceTarget;
  if (!target?.isConnected || target.ownerDocument !== state.frameDoc) return;
  selectBlock(target);
  if (startBlockToolbarDrag(event)) $("#blockAffordance").classList.add("dragging");
}

function updateImageResizeOverlay() {
  const overlay = $("#imageResizeOverlay");
  const target = selectedResizableImageTarget();
  if (!target || !isEditingMode()) {
    overlay.hidden = true;
    return;
  }
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    overlay.hidden = true;
    return;
  }
  const frameRect = canvasViewportRect();
  overlay.hidden = false;
  overlay.style.transform = `translate(${Math.round(frameRect.left + rect.left)}px, ${Math.round(frameRect.top + rect.top)}px)`;
  overlay.style.width = `${Math.round(rect.width)}px`;
  overlay.style.height = `${Math.round(rect.height)}px`;
}

function selectedResizableImageTarget() {
  if (!state.selectedBlock) return null;
  const target = isImageLikeElement(state.selectedBlock)
    ? imageEditTarget(state.selectedBlock)
    : state.selectedBlock.tagName?.toLowerCase?.() === "video"
      ? state.selectedBlock
      : null;
  return target?.isConnected ? target : null;
}

function startImageResize(event) {
  if (!isEditingMode()) return;
  const target = selectedResizableImageTarget();
  if (!target) return;
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  event.preventDefault();
  event.stopPropagation();
  finishTextInputGroup();
  state.imageResize = {
    pointerId: event.pointerId,
    target,
    corner: event.currentTarget.dataset.resizeCorner || "se",
    startX: event.clientX,
    startY: event.clientY,
    startWidth: rect.width,
    startHeight: rect.height,
    snapshot: serializeCanvas()
  };
  $("#imageResizeOverlay").classList.add("resizing");
  event.currentTarget.setPointerCapture?.(event.pointerId);
  document.addEventListener("pointermove", resizeSelectedImage);
  document.addEventListener("pointerup", finishImageResize);
  document.addEventListener("pointercancel", cancelImageResize);
}

function resizeSelectedImage(event) {
  const resize = state.imageResize;
  if (!resize || event.pointerId !== resize.pointerId || !resize.target.isConnected) return;
  event.preventDefault();
  const size = resizedImageSize(resize, event);
  const tag = resize.target.tagName.toLowerCase();
  resize.target.style.width = `${size.width}px`;
  resize.target.style.height = !event.shiftKey && tag === "img" ? "auto" : `${size.height}px`;
  if (["img", "video", "audio"].includes(tag)) {
    resize.target.removeAttribute("width");
    resize.target.removeAttribute("height");
  }
  syncImageDimensionInspector(resize.target);
  updateImageResizeOverlay();
  positionBlockToolbar();
}

function resizedImageSize(resize, event) {
  const horizontalSign = resize.corner.endsWith("w") ? -1 : 1;
  const verticalSign = resize.corner.startsWith("n") ? -1 : 1;
  const rawWidth = resize.startWidth + ((event.clientX - resize.startX) * horizontalSign);
  const rawHeight = resize.startHeight + ((event.clientY - resize.startY) * verticalSign);
  const width = Math.max(24, Math.round(rawWidth));
  if (event.shiftKey) return { width, height: Math.max(24, Math.round(rawHeight)) };
  const ratio = resize.startHeight / resize.startWidth || 1;
  return { width, height: Math.max(24, Math.round(width * ratio)) };
}

function finishImageResize(event) {
  const resize = state.imageResize;
  if (!resize || event.pointerId !== resize.pointerId) return;
  document.removeEventListener("pointermove", resizeSelectedImage);
  document.removeEventListener("pointerup", finishImageResize);
  document.removeEventListener("pointercancel", cancelImageResize);
  $("#imageResizeOverlay").classList.remove("resizing");
  if (resize.target.isConnected && serializeCanvas() !== resize.snapshot) {
    pushHistory(resize.snapshot);
    scheduleSave();
    renderOutline();
    showUndoToast(t("imageUpdated"));
  }
  state.imageResize = null;
  syncImageDimensionInspector(selectedResizableImageTarget());
  updateImageResizeOverlay();
}

function cancelImageResize(event) {
  const resize = state.imageResize;
  if (!resize || event.pointerId !== resize.pointerId) return;
  document.removeEventListener("pointermove", resizeSelectedImage);
  document.removeEventListener("pointerup", finishImageResize);
  document.removeEventListener("pointercancel", cancelImageResize);
  $("#imageResizeOverlay").classList.remove("resizing");
  state.imageResize = null;
  updateImageResizeOverlay();
}

function syncImageDimensionInspector(target) {
  if (!target) return;
  if (!$("#imageInspector").hidden) {
    $("#imageWidth").value = imageDimensionValue(target, "width");
    $("#imageHeight").value = imageDimensionValue(target, "height");
  }
  if (!$("#mediaInspector").hidden) {
    $("#mediaWidth").value = elementDimensionValue(target, "width");
    $("#mediaHeight").value = elementDimensionValue(target, "height");
  }
  $("#blockSummary").value = blockText(state.selectedBlock);
}

function moveBlock(direction) {
  if (!state.selectedBlock) return;
  const sibling = direction === "up" ? state.selectedBlock.previousElementSibling : state.selectedBlock.nextElementSibling;
  if (!sibling || sibling === state.frameDoc.body) return;
  pushHistory();
  if (direction === "up") {
    sibling.insertAdjacentElement("beforebegin", state.selectedBlock);
  } else {
    sibling.insertAdjacentElement("afterend", state.selectedBlock);
  }
  selectBlock(state.selectedBlock);
  scheduleSave();
  renderOutline();
  showUndoToast(direction === "up" ? t("blockMovedUp") : t("blockMovedDown"));
}

function duplicateBlock() {
  if (!state.selectedBlock) return;
  pushHistory();
  const clone = cloneEditableBlock(state.selectedBlock);
  state.selectedBlock.insertAdjacentElement("afterend", clone);
  selectBlock(clone);
  scheduleSave();
  renderOutline();
  showUndoToast(t("blockDuplicated"));
}

function copySelectedBlockToClipboard() {
  if (!state.selectedBlock) return false;
  state.blockClipboard = cloneEditableBlock(state.selectedBlock, { uniquifyIds: false });
  showToast(t("blockCopied"));
  return true;
}

function cutSelectedBlockToClipboard() {
  if (!state.selectedBlock) return false;
  state.blockClipboard = cloneEditableBlock(state.selectedBlock, { uniquifyIds: false });
  pushHistory();
  const next = state.selectedBlock.nextElementSibling || state.selectedBlock.previousElementSibling || state.selectedBlock.parentElement;
  state.selectedBlock.remove();
  state.selectedBlock = null;
  clearBlockInspectorSections();
  if (next && next !== state.frameDoc.body) selectBlock(next);
  else {
    renderEmptyInspectorAfterBlockRemoval();
  }
  scheduleSave();
  renderOutline();
  showUndoToast(t("blockCut"));
  return true;
}

function pasteBlockClipboard() {
  if (!state.blockClipboard || !state.frameDoc) return false;
  pushHistory();
  const clone = cloneEditableBlock(state.blockClipboard);
  insertBlockAtDocumentPosition(clone);
  selectBlock(clone);
  scheduleSave();
  renderOutline();
  showUndoToast(t("blockPasted"));
  return true;
}

function cloneEditableBlock(block, { uniquifyIds = true } = {}) {
  const clone = block.cloneNode(true);
  clone.querySelectorAll?.("[data-html-editor-project-selected], [data-html-editor-project-drop-placement], [data-previous-outline], [data-previous-drop-box-shadow], [data-html-editor-auto-figure], [data-html-editor-project-owned-contenteditable]").forEach(clearRuntimeSelectionMarker);
  clearRuntimeSelectionMarker(clone);
  if (uniquifyIds) uniquifyCloneIds(clone);
  return clone;
}

function isEditorRuntimeAttribute(name) {
  return name === "data-html-editor-project-selected"
    || name === "data-html-editor-project-drop-placement"
    || name === "data-previous-outline"
    || name === "data-previous-drop-box-shadow"
    || name === "data-html-editor-auto-figure"
    || name === "data-html-editor-project-owned-contenteditable";
}

function clearRuntimeSelectionMarker(element) {
  if (!element) return;
  element.style.outline = element.dataset.previousOutline || "";
  element.style.boxShadow = element.dataset.previousDropBoxShadow || "";
  if (element.getAttribute("data-html-editor-project-owned-contenteditable") === "true") {
    element.removeAttribute("contenteditable");
  }
  element.removeAttribute("data-html-editor-project-selected");
  element.removeAttribute("data-html-editor-project-drop-placement");
  element.removeAttribute("data-previous-outline");
  element.removeAttribute("data-previous-drop-box-shadow");
  element.removeAttribute("data-html-editor-auto-figure");
  element.removeAttribute("data-html-editor-project-owned-contenteditable");
}

function uniquifyCloneIds(root) {
  const doc = state.frameDoc || root?.ownerDocument;
  if (!root || !doc) return;
  const idElements = elementsIncludingRoot(root).filter((element) => element.id);
  if (!idElements.length) return;
  const usedIds = new Set(Array.from(doc.querySelectorAll("[id]")).map((element) => element.id));
  const idMap = new Map();
  idElements.forEach((element) => {
    const oldId = element.id;
    const newId = uniqueCloneId(oldId, usedIds);
    if (!idMap.has(oldId)) idMap.set(oldId, newId);
    usedIds.add(newId);
    element.id = newId;
  });
  updateCloneIdReferences(root, idMap);
}

function elementsIncludingRoot(root) {
  const elements = root.nodeType === Node.ELEMENT_NODE ? [root] : [];
  return elements.concat(Array.from(root.querySelectorAll?.("*") || []));
}

function uniqueCloneId(id, usedIds) {
  const base = String(id || "").trim() || "cloned";
  let index = 1;
  let candidate = `${base}-copy`;
  while (usedIds.has(candidate)) {
    index += 1;
    candidate = `${base}-copy-${index}`;
  }
  return candidate;
}

function updateCloneIdReferences(root, idMap) {
  if (!idMap.size) return;
  const singleIdAttributes = ["for", "list", "form", "aria-activedescendant", "aria-details", "aria-errormessage"];
  const tokenIdAttributes = ["aria-labelledby", "aria-describedby", "aria-controls", "aria-owns", "aria-flowto"];
  elementsIncludingRoot(root).forEach((element) => {
    singleIdAttributes.forEach((attribute) => updateSingleIdReference(element, attribute, idMap));
    tokenIdAttributes.forEach((attribute) => updateTokenIdReference(element, attribute, idMap));
    updateHashIdReference(element, "href", idMap);
    updateHashIdReference(element, "xlink:href", idMap);
  });
}

function updateSingleIdReference(element, attribute, idMap) {
  const value = element.getAttribute(attribute);
  if (value && idMap.has(value)) element.setAttribute(attribute, idMap.get(value));
}

function updateTokenIdReference(element, attribute, idMap) {
  const value = element.getAttribute(attribute);
  if (!value) return;
  const tokens = value.split(/\s+/).filter(Boolean);
  const nextTokens = tokens.map((token) => idMap.get(token) || token);
  if (nextTokens.some((token, index) => token !== tokens[index])) {
    element.setAttribute(attribute, nextTokens.join(" "));
  }
}

function updateHashIdReference(element, attribute, idMap) {
  const value = element.getAttribute(attribute);
  if (!value?.startsWith("#")) return;
  const id = value.slice(1);
  if (idMap.has(id)) element.setAttribute(attribute, `#${idMap.get(id)}`);
}

function insertParagraphAfterBlock() {
  insertTextBlockAfterSelection("p", t("newParagraphText"), t("paragraphInserted"));
}

function insertHeadingAfterBlock() {
  insertTextBlockAfterSelection("h2", t("newHeadingText"), t("headingInserted"));
}

function insertQuoteAfterBlock() {
  insertTextBlockAfterSelection("blockquote", t("newQuoteText"), t("quoteInserted"), styleQuoteBlock);
}

function styleQuoteBlock(quote) {
  quote.style.borderLeft = "4px solid #cbd5e1";
  quote.style.margin = "12px 0";
  quote.style.padding = "4px 0 4px 14px";
  quote.style.color = "#475569";
}

function insertCalloutAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const callout = state.frameDoc.createElement("aside");
  callout.dataset.htmlEditorCallout = "true";
  callout.textContent = t("newCalloutText");
  styleCalloutBlock(callout);
  insertBlockAtDocumentPosition(callout);
  selectBlock(callout);
  selectElementText(callout);
  scheduleSave();
  renderOutline();
  showUndoToast(t("calloutInserted"));
}

function styleCalloutBlock(callout, kind = "note") {
  const calloutKind = normalizedCalloutKind(kind);
  const style = CALLOUT_STYLES[calloutKind];
  callout.dataset.htmlEditorCalloutKind = calloutKind;
  callout.style.backgroundColor = style.background;
  callout.style.border = `1px solid ${style.border}`;
  callout.style.borderLeft = `4px solid ${style.accent}`;
  callout.style.borderRadius = "6px";
  callout.style.color = "#0f172a";
  callout.style.margin = "12px 0";
  callout.style.padding = "12px 14px";
}

function normalizedCalloutKind(kind) {
  const value = String(kind || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(CALLOUT_STYLES, value) ? value : "note";
}

function insertCodeBlockAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const pre = state.frameDoc.createElement("pre");
  const code = state.frameDoc.createElement("code");
  code.textContent = t("newCodeText");
  pre.appendChild(code);
  styleCodeBlock(pre);
  insertBlockAtDocumentPosition(pre);
  selectElementText(code);
  scheduleSave();
  renderOutline();
  showUndoToast(t("codeBlockInserted"));
}

function styleCodeBlock(pre) {
  pre.style.backgroundColor = "#f8fafc";
  pre.style.border = "1px solid #cbd5e1";
  pre.style.borderRadius = "6px";
  pre.style.color = "#0f172a";
  pre.style.fontFamily = "monospace";
  pre.style.fontSize = "14px";
  pre.style.lineHeight = "1.6";
  pre.style.margin = "12px 0";
  pre.style.overflowX = "auto";
  pre.style.padding = "12px";
  pre.style.whiteSpace = "pre-wrap";
}

function insertDividerAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const divider = state.frameDoc.createElement("hr");
  styleDividerBlock(divider);
  insertBlockAtDocumentPosition(divider);
  selectBlock(divider);
  scheduleSave();
  renderOutline();
  showUndoToast(t("dividerInserted"));
}

function insertDividerAfterAnchor(anchor) {
  if (!state.frameDoc || !anchor?.isConnected) return;
  pushHistory();
  const divider = state.frameDoc.createElement("hr");
  styleDividerBlock(divider);
  insertBlockAtDocumentPosition(divider, anchor);
  selectBlock(divider);
  scheduleSave();
  renderOutline();
  showUndoToast(t("dividerInserted"));
}

function styleDividerBlock(divider) {
  divider.style.border = "0";
  divider.style.borderTop = "1px solid #cbd5e1";
  divider.style.margin = "18px 0";
}

function insertBulletedListAfterBlock() {
  insertListAfterSelection("ul", t("bulletedListInserted"));
}

function insertBulletedListAfterAnchor(anchor) {
  if (!state.frameDoc || !anchor?.isConnected) return;
  pushHistory();
  const list = state.frameDoc.createElement("ul");
  const item = state.frameDoc.createElement("li");
  item.textContent = t("newListItemText");
  list.appendChild(item);
  insertBlockAtDocumentPosition(list, anchor);
  selectBlock(list);
  selectElementText(item);
  scheduleSave();
  renderOutline();
  showUndoToast(t("bulletedListInserted"));
}

function insertNumberedListAfterBlock() {
  insertListAfterSelection("ol", t("numberedListInserted"));
}

function insertTaskListAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const list = state.frameDoc.createElement("ul");
  const item = createTaskListItem(false, t("newListItemText"));
  list.appendChild(item);
  insertBlockAtDocumentPosition(list);
  selectBlock(list);
  selectTaskListItemText(item);
  scheduleSave();
  renderOutline();
  showUndoToast(t("taskListInserted"));
}

function insertImageAfterBlock(anchor = null) {
  if (!state.frameDoc) return;
  openInsertFilePicker("#insertImageFileInput", anchor);
}

async function onInsertImageFileSelected(event) {
  const input = event.currentTarget;
  const file = input.files?.[0] || null;
  input.value = "";
  if (!file) {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    return;
  }
  if (!file.type.startsWith("image/")) {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    showToast(t("imageFileInvalid"));
    return;
  }
  let dataUrl = "";
  try {
    dataUrl = await readFileAsDataUrl(file);
  } catch {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    showToast(t("imageFileInvalid"));
    return;
  }
  if (!isEditingMode()) {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    return;
  }
  insertImageBlock(dataUrl, fileBaseName(file.name) || t("newImageAlt"));
}

function insertImageBlock(source, alt) {
  if (!state.frameDoc || !source) return;
  pushHistory();
  const image = state.frameDoc.createElement("img");
  image.setAttribute("src", source);
  image.setAttribute("alt", alt || t("newImageAlt"));
  image.style.display = "block";
  image.style.width = "100%";
  image.style.maxWidth = "520px";
  image.style.height = "auto";
  image.style.margin = "12px 0";
  image.style.objectFit = "contain";
  image.style.borderRadius = "6px";
  insertBlockAtDocumentPosition(image, consumePendingFileInsertPosition());
  selectBlock(image);
  scheduleSave();
  renderOutline();
  showUndoToast(t("imageInserted"));
}

function insertEmbedAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const embed = state.frameDoc.createElement("iframe");
  embed.setAttribute("title", t("newEmbedTitle"));
  embed.setAttribute("srcdoc", placeholderEmbedDocument());
  embed.style.display = "block";
  embed.style.width = "100%";
  embed.style.height = "320px";
  embed.style.margin = "12px 0";
  embed.style.border = "1px solid #cbd5e1";
  embed.style.borderRadius = "6px";
  insertBlockAtDocumentPosition(embed);
  selectBlock(embed);
  scheduleSave();
  renderOutline();
  showUndoToast(t("embedInserted"));
}

function placeholderEmbedDocument() {
  const label = escapeHtml(t("embed"));
  return `<!doctype html><html><body style="margin:0;display:grid;place-items:center;height:100vh;background:#f8fafc;color:#64748b;font:16px Arial,sans-serif;"><strong>${label}</strong></body></html>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[char]);
}

function insertMediaAfterBlock(anchor = null) {
  if (!state.frameDoc) return;
  openInsertFilePicker("#insertMediaFileInput", anchor);
}

async function onInsertMediaFileSelected(event) {
  const input = event.currentTarget;
  const file = input.files?.[0] || null;
  input.value = "";
  if (!file) {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    return;
  }
  if (!isMediaFile(file)) {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    showToast(t("mediaFileInvalid"));
    return;
  }
  let dataUrl = "";
  try {
    dataUrl = await readFileAsDataUrl(file);
  } catch {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    showToast(t("mediaFileInvalid"));
    return;
  }
  if (!isEditingMode()) {
    state.pendingFileInsertAnchor = null;
    state.pendingFileInsertRange = null;
    return;
  }
  insertMediaBlock(dataUrl, fileBaseName(file.name) || t("newMediaTitle"), mediaTagForFile(file));
}

function insertMediaBlock(source, title, tagName = "video") {
  if (!state.frameDoc || !source) return;
  pushHistory();
  const media = state.frameDoc.createElement(tagName);
  media.setAttribute("title", title || t("newMediaTitle"));
  media.setAttribute("src", source);
  media.setAttribute("controls", "");
  media.style.display = "block";
  media.style.width = "100%";
  media.style.maxWidth = "640px";
  media.style.height = "auto";
  media.style.margin = "12px 0";
  media.style.backgroundColor = "#0f172a";
  media.style.borderRadius = "6px";
  insertBlockAtDocumentPosition(media, consumePendingFileInsertPosition());
  selectBlock(media);
  scheduleSave();
  renderOutline();
  showUndoToast(t("mediaInserted"));
}

function openInsertFilePicker(selector, anchor = null) {
  const position = pendingFileInsertPosition(anchor);
  state.pendingFileInsertAnchor = position.anchor;
  state.pendingFileInsertRange = position.range;
  state.pendingFileInsertPrepend = Boolean(position.prepend);
  const input = uiQuery(selector);
  if (!input) return;
  input.value = "";
  input.click();
}

function pendingFileInsertPosition(anchor = null) {
  if (anchor?.nodeType === 1) return { anchor, range: null, prepend: false };
  if (anchor?.anchor) return { anchor: anchor.anchor, range: null, prepend: Boolean(anchor.prepend) };
  const replacementBlock = slashReplacementBlock();
  if (replacementBlock) {
    const previous = replacementBlock.previousElementSibling;
    if (previous) return { anchor: previous, range: null, prepend: false };
    return { anchor: replacementBlock.parentElement, range: null, prepend: true };
  }
  const range = pendingFileInsertRange();
  return { anchor: insertionAnchorBlock(), range, prepend: false };
}

function pendingFileInsertRange() {
  const range = activeInsertionRange();
  if (!range || !range.collapsed || !range.startContainer?.isConnected) return null;
  return textBlockForRangeSplit(range) ? range.cloneRange() : null;
}

function consumePendingFileInsertPosition() {
  const anchor = isCurrentCanvasNode(state.pendingFileInsertAnchor) ? state.pendingFileInsertAnchor : null;
  const range = isCurrentCanvasRange(state.pendingFileInsertRange) ? state.pendingFileInsertRange : null;
  const prepend = Boolean(anchor && state.pendingFileInsertPrepend);
  state.pendingFileInsertAnchor = null;
  state.pendingFileInsertRange = null;
  state.pendingFileInsertPrepend = false;
  return { anchor, range, prepend };
}

function isCurrentCanvasNode(node) {
  return Boolean(node?.isConnected && node.ownerDocument === state.frameDoc);
}

function isCurrentCanvasRange(range) {
  return Boolean(range?.startContainer?.isConnected
    && range.endContainer?.isConnected
    && range.startContainer.ownerDocument === state.frameDoc
    && range.endContainer.ownerDocument === state.frameDoc);
}

function fileBaseName(name) {
  return String(name || "").replace(/\.[^.]+$/, "").trim();
}

function isMediaFile(file) {
  return Boolean(file?.type?.startsWith("video/") || file?.type?.startsWith("audio/") || /\.(mp4|m4v|mov|webm|ogv|mp3|m4a|aac|wav|ogg|flac)$/i.test(file?.name || ""));
}

function mediaTagForFile(file) {
  if (file?.type?.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(file?.name || "")) return "audio";
  return "video";
}

function insertDisclosureAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const details = state.frameDoc.createElement("details");
  details.open = true;
  details.style.margin = "12px 0";
  details.style.padding = "10px 12px";
  details.style.border = "1px solid #cbd5e1";
  details.style.borderRadius = "6px";
  const summary = state.frameDoc.createElement("summary");
  summary.textContent = t("newDisclosureSummary");
  summary.style.cursor = "pointer";
  summary.style.fontWeight = "700";
  const body = state.frameDoc.createElement("p");
  body.textContent = t("newDisclosureBody");
  body.style.margin = "8px 0 0";
  details.append(summary, body);
  insertBlockAtDocumentPosition(details);
  selectElementText(summary);
  scheduleSave();
  renderOutline();
  showUndoToast(t("disclosureInserted"));
}

function insertFormFieldAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const wrapper = state.frameDoc.createElement("label");
  wrapper.style.display = "grid";
  wrapper.style.gap = "6px";
  wrapper.style.maxWidth = "360px";
  wrapper.style.margin = "12px 0";
  const labelText = state.frameDoc.createTextNode(t("newFieldLabel"));
  const input = state.frameDoc.createElement("input");
  input.setAttribute("type", "text");
  input.setAttribute("placeholder", t("newFieldPlaceholder"));
  input.style.padding = "10px 12px";
  input.style.border = "1px solid #cbd5e1";
  input.style.borderRadius = "6px";
  input.style.font = "inherit";
  wrapper.append(labelText, input);
  insertBlockAtDocumentPosition(wrapper);
  selectBlock(input);
  scheduleSave();
  renderOutline();
  showUndoToast(t("formFieldInserted"));
}

function insertTableAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const table = state.frameDoc.createElement("table");
  table.style.borderCollapse = "collapse";
  table.style.margin = "12px 0";
  table.style.width = "100%";
  const body = state.frameDoc.createElement("tbody");
  let firstCell = null;
  for (let rowIndex = 0; rowIndex < 2; rowIndex += 1) {
    const row = state.frameDoc.createElement("tr");
    for (let cellIndex = 0; cellIndex < 2; cellIndex += 1) {
      const cell = state.frameDoc.createElement("td");
      cell.textContent = t("newTableCellText");
      cell.style.border = "1px solid #cbd5e1";
      cell.style.padding = "8px 10px";
      if (!firstCell) firstCell = cell;
      row.appendChild(cell);
    }
    body.appendChild(row);
  }
  table.appendChild(body);
  insertBlockAtDocumentPosition(table);
  selectBlock(table);
  selectElementText(firstCell);
  scheduleSave();
  renderOutline();
  showUndoToast(t("tableInserted"));
}

function insertTextBlockAfterSelection(tagName, text, message, prepare = null, anchor = null) {
  if (!state.frameDoc) return;
  pushHistory();
  const block = state.frameDoc.createElement(tagName);
  block.textContent = text;
  prepare?.(block);
  insertBlockAtDocumentPosition(block, anchor || insertionAnchorBlock());
  selectBlock(block);
  selectElementText(block);
  scheduleSave();
  renderOutline();
  showUndoToast(message);
}

function insertButtonAfterBlock() {
  if (!state.frameDoc) return;
  pushHistory();
  const button = state.frameDoc.createElement("a");
  button.textContent = t("newButtonText");
  button.setAttribute("href", "#");
  button.style.display = "inline-block";
  button.style.margin = "8px 0";
  button.style.padding = "10px 16px";
  button.style.borderRadius = "6px";
  button.style.background = "#2563eb";
  button.style.color = "#ffffff";
  button.style.textDecoration = "none";
  insertBlockAtDocumentPosition(button);
  selectBlock(button);
  scheduleSave();
  renderOutline();
  showUndoToast(t("buttonInserted"));
}

function insertListAfterSelection(tagName, message) {
  if (!state.frameDoc) return;
  pushHistory();
  const list = state.frameDoc.createElement(tagName);
  const item = state.frameDoc.createElement("li");
  item.textContent = t("newListItemText");
  list.appendChild(item);
  insertBlockAtDocumentPosition(list);
  selectBlock(list);
  selectElementText(item);
  scheduleSave();
  renderOutline();
  showUndoToast(message);
}

function insertBlockAtDocumentPosition(block, anchor = insertionAnchorBlock()) {
  let prepend = false;
  if (anchor && (Object.prototype.hasOwnProperty.call(anchor, "range") || Object.prototype.hasOwnProperty.call(anchor, "anchor"))) {
    if (anchor.range) {
      insertBlockAtRangePosition(block, anchor.range, anchor.anchor);
      return;
    }
    prepend = Boolean(anchor.prepend);
    anchor = anchor.anchor;
  }
  if (anchor?.range) {
    insertBlockAtRangePosition(block, anchor.range, anchor.anchor);
    return;
  }
  if (prepend && anchor?.nodeType === 1) {
    anchor.insertAdjacentElement("afterbegin", block);
    return;
  }
  if (anchor && anchor !== state.frameDoc.body) {
    anchor.insertAdjacentElement("afterend", block);
    return;
  }
  state.frameDoc.body.appendChild(block);
}

function insertBlockAtRangePosition(block, range, fallbackAnchor = null) {
  const textBlock = textBlockForRangeSplit(range);
  if (!textBlock) {
    insertBlockAtDocumentPosition(block, fallbackAnchor || insertionAnchorBlock());
    return;
  }
  const doc = state.frameDoc;
  const workingRange = range.cloneRange();
  if (!workingRange.collapsed) {
    workingRange.deleteContents();
    workingRange.collapse(true);
  }
  const beforeRange = doc.createRange();
  beforeRange.selectNodeContents(textBlock);
  beforeRange.setEnd(workingRange.startContainer, workingRange.startOffset);
  const afterRange = doc.createRange();
  afterRange.selectNodeContents(textBlock);
  afterRange.setStart(workingRange.startContainer, workingRange.startOffset);
  const beforeFragment = beforeRange.cloneContents();
  const afterFragment = afterRange.cloneContents();
  const parent = textBlock.parentNode;
  const beforeBlock = fragmentHasContent(beforeFragment) ? createSplitTextBlock(textBlock, beforeFragment, { preserveId: true }) : null;
  const afterBlock = fragmentHasContent(afterFragment) ? createSplitTextBlock(textBlock, afterFragment, { preserveId: !beforeBlock }) : null;
  if (beforeBlock) parent.insertBefore(beforeBlock, textBlock);
  parent.insertBefore(block, textBlock);
  if (afterBlock) parent.insertBefore(afterBlock, textBlock);
  textBlock.remove();
}

function textBlockForRangeSplit(range) {
  if (!range || !range.startContainer?.isConnected || range.startContainer.ownerDocument !== state.frameDoc) return null;
  const element = rangeContainerElement(range);
  const block = element?.closest?.("p, h1, h2, h3, h4, h5, h6, blockquote, figcaption, summary, aside[data-html-editor-callout='true']");
  if (!block || block.ownerDocument !== state.frameDoc || !block.contains(range.startContainer) || !block.contains(range.endContainer)) return null;
  return block;
}

function createSplitTextBlock(source, fragment, { preserveId = false } = {}) {
  const clone = source.cloneNode(false);
  if (!preserveId) clone.removeAttribute("id");
  clearRuntimeSelectionMarker(clone);
  clone.appendChild(fragment);
  return clone;
}

function fragmentHasContent(fragment) {
  if ((fragment.textContent || "").replace(/\u00a0/g, " ").trim()) return true;
  return Boolean(fragment.querySelector?.("br, img, svg, canvas, video, audio, iframe, input, textarea, select, button, table"));
}

function insertionAnchorBlock() {
  if (state.selectedBlock?.isConnected && state.selectedBlock.ownerDocument === state.frameDoc) {
    const fieldLabel = state.selectedBlock.matches?.("input, textarea, select")
      ? state.selectedBlock.closest("label")
      : null;
    return fieldLabel || state.selectedBlock;
  }
  const range = activeInsertionRange();
  const rangeElement = range ? rangeContainerElement(range) : null;
  const selectedTextBlock = closestInsertionBlock(rangeElement);
  if (selectedTextBlock && selectedTextBlock !== state.frameDoc.body) return selectedTextBlock;
  return lastInsertionBlock() || state.frameDoc.body;
}

function activeInsertionRange() {
  const selection = state.frameDoc?.getSelection();
  if (selection?.rangeCount) {
    const range = selection.getRangeAt(0);
    if (isCanvasRange(range)) return range;
  }
  return isCanvasRange(state.savedRange) ? state.savedRange : null;
}

function currentCanvasSelectionRange(selection = state.frameDoc?.getSelection()) {
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  return isCanvasRange(range) ? range : null;
}

function isCanvasRange(range) {
  if (!range?.startContainer?.isConnected || !range.endContainer?.isConnected) return false;
  if (range.startContainer.ownerDocument !== state.frameDoc || range.endContainer.ownerDocument !== state.frameDoc) return false;
  return !isEditorUiNode(range.startContainer) && !isEditorUiNode(range.endContainer);
}

function isEditorUiNode(node) {
  if (!node) return false;
  const root = node.getRootNode?.();
  const uiRootIsShadow = Boolean(state.uiRoot?.host);
  return Boolean(
    node === state.uiHost
      || state.uiHost?.contains?.(node)
      || (uiRootIsShadow && root === state.uiRoot)
      || root?.host === state.uiHost
  );
}

function rangeContainerElement(range) {
  const container = range.startContainer;
  return container.nodeType === Node.ELEMENT_NODE ? container : container.parentElement;
}

function closestInsertionBlock(element) {
  return element?.closest?.("main, section, article, header, footer, figure, figcaption, form, table, tr, th, td, ul, ol, li, details, summary, blockquote, aside, pre, h1, h2, h3, h4, h5, h6, p, hr, button, a, [role='button'], [role='link'], [role='menuitem'], [role='tab'], [role='switch'], [role='checkbox'], [role='option'], img, iframe, video, audio, input, textarea, select");
}

function lastInsertionBlock() {
  const blocks = Array.from(state.frameDoc.body.querySelectorAll("main, section, article, header, footer, figure, figcaption, form, table, tr, th, td, ul, ol, li, details, summary, blockquote, aside, pre, h1, h2, h3, h4, h5, h6, p, hr, button, a, [role='button'], [role='link'], [role='menuitem'], [role='tab'], [role='switch'], [role='checkbox'], [role='option'], img, iframe, video, audio, input, textarea, select"));
  return blocks.at(-1) || state.frameDoc.body.lastElementChild || null;
}

function selectElementText(element) {
  clearSelectedBlock();
  state.frameDoc?.defaultView.focus();
  state.frameDoc?.body.focus();
  const selection = state.frameDoc.getSelection();
  const range = state.frameDoc.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
  state.savedRange = range.cloneRange();
  $("#textInspector").hidden = false;
  $("#emptyInspector").hidden = true;
  renderInspectorHeader("text");
  positionFloatingToolbar(selection);
  $("#floatingToolbar").hidden = false;
  updateTextCommandStates();
  syncBlockAffordance();
}

function selectElementEnd(element) {
  clearSelectedBlock();
  state.frameDoc?.defaultView.focus();
  state.frameDoc?.body.focus();
  const selection = state.frameDoc.getSelection();
  const range = state.frameDoc.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
  state.savedRange = range.cloneRange();
  $("#textInspector").hidden = true;
  $("#emptyInspector").hidden = false;
  renderInspectorHeader("empty");
  $("#floatingToolbar").hidden = true;
  updateTextCommandStates();
  syncBlockAffordance();
}

function deleteBlock() {
  if (!state.selectedBlock) return;
  pushHistory();
  const next = state.selectedBlock.nextElementSibling || state.selectedBlock.previousElementSibling || state.selectedBlock.parentElement;
  state.selectedBlock.remove();
  state.selectedBlock = null;
  clearBlockInspectorSections();
  if (next && next !== state.frameDoc.body) selectBlock(next);
  else {
    renderEmptyInspectorAfterBlockRemoval();
  }
  scheduleSave();
  renderOutline();
  showUndoToast(t("blockDeleted"));
}

function clearBlockInspectorSections() {
  $("#textBlockInspector").hidden = true;
  $("#blockStyleInspector").hidden = true;
  $("#linkInspector").hidden = true;
  $("#imageInspector").hidden = true;
  $("#embedInspector").hidden = true;
  $("#mediaInspector").hidden = true;
  $("#formInspector").hidden = true;
  $("#detailsInspector").hidden = true;
  $("#tableInspector").hidden = true;
  $("#controlInspector").hidden = true;
}

function renderEmptyInspectorAfterBlockRemoval() {
  clearBlockInspectorSections();
  $("#blockInspector").hidden = true;
  $("#emptyInspector").hidden = false;
  $("#textInspector").hidden = true;
  $("#blockToolbar").hidden = true;
  hideBlockAffordance();
  renderInspectorHeader("empty");
  $("#breadcrumb").hidden = true;
  $("#breadcrumb").textContent = t("project");
  setSourceMetaVisibility(false);
}

function renderOutline(active = state.selectedBlock) {
  if (!state.frameDoc) return;
  const list = $("#outlineList");
  list.innerHTML = "";
  const allBlocks = Array.from(state.frameDoc.querySelectorAll("main, section, article, header, footer, figure, figcaption, form, table, tr, th, td, ul, ol, li, details, summary, blockquote, aside, pre, h1, h2, h3, h4, h5, h6, p, hr, button, a, [role='button'], [role='link'], [role='menuitem'], [role='tab'], [role='switch'], [role='checkbox'], [role='option'], img, iframe, video, audio, input, textarea, select"))
    .filter((element) => visible(element))
    .slice(0, 80);
  if (!allBlocks.length) {
    renderOutlineSearchCount(0);
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = t("noBlocks");
    list.appendChild(empty);
    return;
  }
  const query = state.outlineQuery;
  const blocks = query
    ? allBlocks.filter((block) => outlineSearchText(block).includes(query))
    : allBlocks;
  renderOutlineSearchCount(blocks.length);
  if (!blocks.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = t("noMatchingBlocks");
    list.appendChild(empty);
    return;
  }
  blocks.forEach((block) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = `outline-item${block === active ? " active" : ""}`;
    item.draggable = isEditingMode();
    item.title = isEditingMode() ? t("dragToReorder") : t("readMode");
    item.innerHTML = "<strong></strong><span></span>";
    item.querySelector("strong").textContent = blockLabel(block);
    item.querySelector("span").textContent = blockText(block);
    item.addEventListener("click", () => {
      block.scrollIntoView({ block: "center", behavior: "smooth" });
      if (isEditingMode()) selectBlock(block);
    });
    item.addEventListener("dragstart", (event) => startOutlineDrag(event, block));
    item.addEventListener("dragover", (event) => updateOutlineDropTarget(event, block, item));
    item.addEventListener("dragleave", () => clearOutlineDropTarget(item));
    item.addEventListener("drop", (event) => dropOutlineBlock(event, block, item));
    item.addEventListener("dragend", clearOutlineDrag);
    list.appendChild(item);
  });
}

function renderOutlineSearchCount(count) {
  const node = $("#outlineSearchCount");
  if (!state.outlineQuery) {
    node.hidden = true;
    node.textContent = "";
    return;
  }
  node.hidden = false;
  node.textContent = t("outlineResultCount", count);
}

function outlineSearchText(block) {
  return `${blockLabel(block)} ${blockText(block)}`.toLowerCase();
}

function onOutlineSearchKeydown(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    uiQuery("#outlineList .outline-item")?.click();
  }
  if (event.key === "Escape") {
    event.preventDefault();
    $("#outlineSearch").value = "";
    state.outlineQuery = "";
    renderOutline();
  }
}

function startOutlineDrag(event, block) {
  state.draggedBlock = block;
  if (!isEditingMode()) {
    state.draggedBlock = null;
    event.preventDefault();
    return;
  }
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", blockLabel(block));
  }
}

function updateOutlineDropTarget(event, targetBlock, item) {
  if (!isEditingMode()) return;
  const placement = outlineDropPlacement(event, item);
  if (!canPreviewOutlineBlock(targetBlock)) {
    clearOutlineDropTarget(item);
    return;
  }
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  item.classList.toggle("drag-before", placement === "before");
  item.classList.toggle("drag-after", placement === "after");
}

function dropOutlineBlock(event, targetBlock, item) {
  if (!isEditingMode()) return clearOutlineDrag();
  if (!state.draggedBlock || state.draggedBlock === targetBlock) return clearOutlineDrag();
  const placement = outlineDropPlacement(event, item);
  if (!canDropBlockOnSibling(targetBlock, placement)) {
    const canPreview = canPreviewOutlineBlock(targetBlock);
    if (canPreview) event.preventDefault();
    clearOutlineDrag();
    if (!canPreview) showToast(t("dragSameParentOnly"));
    return;
  }
  event.preventDefault();
  pushHistory();
  if (placement === "before") targetBlock.insertAdjacentElement("beforebegin", state.draggedBlock);
  else targetBlock.insertAdjacentElement("afterend", state.draggedBlock);
  selectBlock(state.draggedBlock);
  scheduleSave();
  renderOutline();
  showUndoToast(t("blockReordered"));
  clearOutlineDrag();
}

function canPreviewOutlineBlock(targetBlock) {
  return canPreviewSpecificBlockOnSibling(state.draggedBlock, targetBlock);
}

function canDropBlockOnSibling(targetBlock, placement = "") {
  return canDropSpecificBlockOnSibling(state.draggedBlock, targetBlock, placement);
}

function canDropSpecificBlockOnSibling(block, targetBlock, placement = "") {
  return canPreviewSpecificBlockOnSibling(block, targetBlock)
    && !isNoopSiblingDrop(block, targetBlock, placement);
}

function canPreviewSpecificBlockOnSibling(block, targetBlock) {
  return Boolean(
    block
      && targetBlock
      && block !== targetBlock
      && block.parentElement === targetBlock.parentElement
  );
}

function isNoopSiblingDrop(block, targetBlock, placement) {
  return (placement === "before" && block.nextElementSibling === targetBlock)
    || (placement === "after" && block.previousElementSibling === targetBlock);
}

function outlineDropPlacement(event, item) {
  const rect = item.getBoundingClientRect();
  return event.clientY < rect.top + rect.height / 2 ? "before" : "after";
}

function clearOutlineDropTarget(item) {
  item.classList.remove("drag-before", "drag-after");
}

function clearOutlineDrag() {
  state.draggedBlock = null;
  uiQueryAll(".outline-item.drag-before, .outline-item.drag-after").forEach(clearOutlineDropTarget);
}

function startBlockToolbarDrag(event) {
  if (!isEditingMode()) return false;
  if (!state.selectedBlock?.isConnected || event.button !== 0) return false;
  event.preventDefault();
  finishTextInputGroup();
  state.draggedBlock = state.selectedBlock;
  state.blockToolbarDrag = { pointerId: event.pointerId, target: null, placement: null };
  $("#blockToolbar").classList.add("dragging");
  try {
    event.currentTarget.setPointerCapture?.(event.pointerId);
  } catch {
    // Synthetic verification events do not always create an active pointer capture target.
  }
  document.addEventListener("pointermove", updateBlockToolbarDrag);
  document.addEventListener("pointerup", finishBlockToolbarDrag);
  document.addEventListener("pointercancel", cancelBlockToolbarDrag);
  if (state.frameDoc && state.frameDoc !== document) {
    state.frameDoc.addEventListener("pointermove", updateBlockToolbarDrag);
    state.frameDoc.addEventListener("pointerup", finishBlockToolbarDrag);
    state.frameDoc.addEventListener("pointercancel", cancelBlockToolbarDrag);
  }
  return true;
}

function updateBlockToolbarDrag(event) {
  if (!state.blockToolbarDrag || event.pointerId !== state.blockToolbarDrag.pointerId) return;
  event.preventDefault();
  const candidate = canvasDropCandidate(event);
  if (!candidate) {
    setBlockToolbarDropTarget(null, null);
    return;
  }
  setBlockToolbarDropTarget(candidate.target, candidate.placement);
}

function finishBlockToolbarDrag(event) {
  if (!state.blockToolbarDrag || event.pointerId !== state.blockToolbarDrag.pointerId) return;
  const dragged = state.draggedBlock;
  const candidate = state.blockToolbarDrag.target
    ? { target: state.blockToolbarDrag.target, placement: state.blockToolbarDrag.placement }
    : canvasDropCandidate(event);
  const target = candidate?.target || null;
  const placement = candidate?.placement || null;
  const canDrop = placement && canDropSpecificBlockOnSibling(dragged, target, placement);
  cleanupBlockToolbarDrag();
  if (!canDrop) return;
  pushHistory();
  if (placement === "before") target.insertAdjacentElement("beforebegin", dragged);
  else target.insertAdjacentElement("afterend", dragged);
  selectBlock(dragged);
  scheduleSave();
  renderOutline();
  showUndoToast(t("blockReordered"));
}

function cancelBlockToolbarDrag(event) {
  if (!state.blockToolbarDrag || event.pointerId !== state.blockToolbarDrag.pointerId) return;
  cleanupBlockToolbarDrag();
}

function cleanupBlockToolbarDrag() {
  document.removeEventListener("pointermove", updateBlockToolbarDrag);
  document.removeEventListener("pointerup", finishBlockToolbarDrag);
  document.removeEventListener("pointercancel", cancelBlockToolbarDrag);
  if (state.frameDoc && state.frameDoc !== document) {
    state.frameDoc.removeEventListener("pointermove", updateBlockToolbarDrag);
    state.frameDoc.removeEventListener("pointerup", finishBlockToolbarDrag);
    state.frameDoc.removeEventListener("pointercancel", cancelBlockToolbarDrag);
  }
  clearCanvasDropTarget();
  $("#blockToolbar").classList.remove("dragging");
  $("#blockAffordance").classList.remove("dragging");
  state.blockToolbarDrag = null;
  state.draggedBlock = null;
}

function canvasBlockFromPoint(clientX, clientY) {
  if (!state.frameDoc) return null;
  const frameRect = canvasViewportRect();
  const frameX = clientX - frameRect.left;
  const frameY = clientY - frameRect.top;
  if (frameX < 0 || frameY < 0 || frameX > frameRect.width || frameY > frameRect.height) return null;
  return closestInsertionBlock(state.frameDoc.elementFromPoint(frameX, frameY));
}

function canvasDropCandidate(event) {
  const point = canvasEventClientPoint(event);
  const siblingCandidate = canvasSiblingDropCandidate(point);
  if (siblingCandidate) return siblingCandidate;
  const target = canvasBlockFromPoint(point.clientX, point.clientY);
  if (!target) return null;
  const placement = canvasDropPlacement(point, target);
  if (!canPreviewSpecificBlockOnSibling(state.draggedBlock, target)) return null;
  return { target, placement };
}

function canvasEventClientPoint(event) {
  const fromFrame = event.view === state.frameDoc?.defaultView
    || event.target?.ownerDocument === state.frameDoc
    || event.currentTarget === state.frameDoc;
  if (!fromFrame) return { clientX: event.clientX, clientY: event.clientY };
  const frameRect = canvasViewportRect();
  return { clientX: event.clientX + frameRect.left, clientY: event.clientY + frameRect.top };
}

function canvasSiblingDropCandidate(point) {
  if (!state.frameDoc || !state.draggedBlock?.isConnected) return null;
  const parent = state.draggedBlock.parentElement;
  if (!parent) return null;
  const frameRect = canvasViewportRect();
  const frameY = point.clientY - frameRect.top;
  if (frameY < -32 || frameY > frameRect.height + 32) return null;
  const siblings = Array.from(parent.children).filter((element) => (
    element !== state.draggedBlock
      && element.ownerDocument === state.frameDoc
      && visible(element)
  ));
  if (!siblings.length) return null;
  for (const sibling of siblings) {
    const rect = sibling.getBoundingClientRect();
    if (frameY < rect.top + rect.height / 2) return dropCandidateIfValid(sibling, "before");
  }
  return dropCandidateIfValid(siblings.at(-1), "after");
}

function dropCandidateIfValid(target, placement) {
  return canPreviewSpecificBlockOnSibling(state.draggedBlock, target) ? { target, placement } : null;
}

function canvasDropPlacement(point, target) {
  const frameRect = canvasViewportRect();
  const frameY = point.clientY - frameRect.top;
  const rect = target.getBoundingClientRect();
  return frameY < rect.top + rect.height / 2 ? "before" : "after";
}

function setBlockToolbarDropTarget(target, placement) {
  if (!state.blockToolbarDrag) return;
  if (state.blockToolbarDrag.target === target && state.blockToolbarDrag.placement === placement) return;
  clearCanvasDropTarget();
  state.blockToolbarDrag.target = target;
  state.blockToolbarDrag.placement = placement;
  if (target && placement) markCanvasDropTarget(target, placement);
}

function markCanvasDropTarget(target, placement) {
  if (!target || target.dataset.htmlEditorProjectDropPlacement === placement) return;
  if (!Object.prototype.hasOwnProperty.call(target.dataset, "previousDropBoxShadow")) {
    target.dataset.previousDropBoxShadow = target.style.boxShadow || "";
  }
  target.dataset.htmlEditorProjectDropPlacement = placement;
  target.style.boxShadow = placement === "before" ? "inset 0 3px 0 #2a6fd6" : "inset 0 -3px 0 #2a6fd6";
}

function clearCanvasDropTarget() {
  state.frameDoc?.querySelectorAll("[data-html-editor-project-drop-placement]").forEach((node) => {
    node.style.boxShadow = node.dataset.previousDropBoxShadow || "";
    node.removeAttribute("data-html-editor-project-drop-placement");
    node.removeAttribute("data-previous-drop-box-shadow");
  });
}

function visible(element) {
  const rect = element.getBoundingClientRect();
  const style = state.frameDoc.defaultView.getComputedStyle(element);
  return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
}

function blockLabel(element) {
  const tag = element.tagName.toLowerCase();
  if (/^h[1-6]$/.test(tag)) return t("heading");
  if (tag === "p") return t("paragraph");
  if (tag === "blockquote") return t("quote");
  if (tag === "aside" && element.dataset.htmlEditorCallout === "true") return t("callout");
  if (tag === "pre") return t("codeBlock");
  if (tag === "hr") return t("divider");
  if (tag === "button" || tag === "a" || isNavigationRoleElement(element)) return t("buttonLink");
  if (isInteractiveRoleElement(element)) return t("controlBlock");
  if (tag === "img" || isBackgroundImageElement(element)) return t("image");
  if (tag === "iframe") return t("embed");
  if (["video", "audio"].includes(tag)) return t("mediaBlock");
  if (tag === "form") return t("form");
  if (isFormFieldElement(element)) return t("formField");
  if (tag === "table") return t("table");
  if (tag === "tr") return t("tableRow");
  if (["td", "th"].includes(tag)) return t("tableCell");
  if (["ul", "ol"].includes(tag)) return t("list");
  if (tag === "li") return t("listItem");
  if (tag === "figure") return t("figure");
  if (tag === "figcaption") return t("figureCaption");
  if (tag === "details") return t("disclosure");
  if (tag === "summary") return t("disclosureSummary");
  if (["section", "article", "main"].includes(tag)) return t("section");
  if (tag === "header") return t("header");
  if (tag === "footer") return t("footer");
  if (["div", "aside", "nav"].includes(tag)) return t("container");
  return t("block");
}

function blockText(element) {
  const tag = element.tagName.toLowerCase();
  if (tag === "img") return imageCaptionValue(element) || imageAltValue(element) || t("image");
  if (isBackgroundImageElement(element)) return imageAltValue(element) || t("image");
  if (tag === "iframe") return element.getAttribute("title") || element.getAttribute("aria-label") || element.getAttribute("src") || t("embed");
  if (["video", "audio"].includes(tag)) return element.getAttribute("title") || element.getAttribute("aria-label") || mediaSourceValue(element) || t("mediaBlock");
  if (isFormFieldElement(element)) return formFieldValue(element) || element.getAttribute("placeholder") || t("formField");
  if (tag === "figure") return element.querySelector("figcaption")?.textContent?.trim() || t("figure");
  if (tag === "details") return element.querySelector("summary")?.textContent?.trim() || t("disclosure");
  return (element.innerText || element.textContent || "").trim().replace(/\s+/g, " ").slice(0, 90) || t("emptyBlock");
}

function isMediaElement(element) {
  return Boolean(element && ["video", "audio"].includes(element.tagName.toLowerCase()));
}

function mediaSourceValue(element) {
  return element.getAttribute("src") || element.querySelector("source")?.getAttribute("src") || "";
}

function isFormFieldElement(element) {
  return Boolean(element && ["input", "textarea", "select"].includes(element.tagName.toLowerCase()));
}

function formFieldValue(element) {
  const tag = element.tagName.toLowerCase();
  if (tag === "select") {
    const selected = Array.from(element.selectedOptions || [])[0];
    return selected?.textContent?.trim() || element.value || "";
  }
  if (tag === "input") {
    const type = element.getAttribute("type")?.toLowerCase() || "";
    if (["checkbox", "radio"].includes(type)) return element.checked ? t("checked") : t("formField");
  }
  return element.value || "";
}

function breadcrumbFor(element) {
  const parts = [];
  let node = element;
  while (node && node !== state.frameDoc.body && parts.length < 5) {
    parts.unshift(blockLabel(node));
    node = node.parentElement;
  }
  return [t("project"), ...parts].join(" / ");
}

function pushHistory(html = serializeCanvas()) {
  if (historyStore.push(html)) updateHistoryControls();
}

async function restoreHtml(html) {
  $("#blockToolbar").hidden = true;
  $("#floatingToolbar").hidden = true;
  hideBlockAffordance();
  uiQuery(".app").classList.remove("show-formatbar");
  state.selectedBlock = null;
  if (state.liveMode) replaceLiveDocument(html);
  else await loadCanvas(html, { resetSavedBaseline: false });
  scheduleSave();
}

function replaceLiveDocument(html) {
  const parsed = new DOMParser().parseFromString(String(html || ""), "text/html");
  const nextBody = parsed.body;
  if (!nextBody || !state.frameDoc?.body) return;
  morphLiveElement(state.frameDoc.body, nextBody, { preserveNode: state.uiHost });
  applyCanvasInteractionMode();
  renderOutline();
}

function morphLiveElement(target, source, { preserveNode = null } = {}) {
  syncLiveElementAttributes(target, source);
  morphLiveChildren(target, source, preserveNode);
}

function syncLiveElementAttributes(target, source) {
  Array.from(target.attributes).forEach((attribute) => {
    if (!source.hasAttribute(attribute.name)) target.removeAttribute(attribute.name);
  });
  Array.from(source.attributes).forEach((attribute) => {
    if (target.getAttribute(attribute.name) !== attribute.value) {
      target.setAttribute(attribute.name, attribute.value);
    }
  });
}

function morphLiveChildren(target, source, preserveNode) {
  const targetChildren = Array.from(target.childNodes).filter((node) => node !== preserveNode);
  const sourceChildren = Array.from(source.childNodes);
  const usedTargets = new Set();
  let cursor = nextLiveMutableChild(target, target.firstChild, preserveNode, usedTargets);
  sourceChildren.forEach((sourceChild) => {
    let targetChild = findLiveChildMatch(sourceChild, targetChildren, usedTargets, cursor);
    if (targetChild) {
      usedTargets.add(targetChild);
      morphLiveNode(targetChild, sourceChild);
    } else {
      targetChild = state.frameDoc.importNode(sourceChild, true);
    }
    if (targetChild !== cursor) {
      target.insertBefore(targetChild, cursor || preserveNode || null);
    }
    cursor = nextLiveMutableChild(target, targetChild.nextSibling, preserveNode, usedTargets);
  });
  targetChildren.forEach((child) => {
    if (!usedTargets.has(child) && child.isConnected) child.remove();
  });
}

function nextLiveMutableChild(parent, start, preserveNode, usedTargets) {
  let node = start;
  while (node && (node === preserveNode || usedTargets.has(node))) {
    node = node.nextSibling;
  }
  return node?.parentNode === parent ? node : null;
}

function findLiveChildMatch(source, targets, usedTargets, preferred) {
  const sourceKey = liveNodeKey(source);
  if (sourceKey) {
    const keyed = targets.find((target) => !usedTargets.has(target) && liveNodesCompatible(target, source) && liveNodeKey(target) === sourceKey);
    if (keyed) return keyed;
  }
  const sourceSignature = liveNodeSignature(source);
  if (sourceSignature) {
    const signed = targets.find((target) => !usedTargets.has(target) && liveNodesCompatible(target, source) && liveNodeSignature(target) === sourceSignature);
    if (signed) return signed;
  }
  if (preferred && !usedTargets.has(preferred) && liveNodesCompatible(preferred, source)) return preferred;
  const compatible = targets.filter((target) => !usedTargets.has(target) && liveNodesCompatible(target, source));
  return compatible.length === 1 ? compatible[0] : null;
}

function liveNodesCompatible(target, source) {
  if (!target || target.nodeType !== source.nodeType) return false;
  if (source.nodeType !== Node.ELEMENT_NODE) return true;
  return target.tagName === source.tagName;
}

function liveNodeKey(node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const element = node;
  const keyAttributes = ["id", "data-html-editor-id", "data-editor-id", "data-key", "data-testid"];
  for (const name of keyAttributes) {
    const value = element.getAttribute(name);
    if (value) return `${element.tagName}:${name}:${value}`;
  }
  return "";
}

function liveNodeSignature(node) {
  if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.COMMENT_NODE) {
    const text = normalizeLiveSignatureText(node.nodeValue);
    return text ? `${node.nodeType}:${text}` : "";
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const element = node;
  const parts = [element.tagName];
  ["role", "aria-label", "name", "type", "href", "src"].forEach((name) => {
    const value = element.getAttribute(name);
    if (value) parts.push(`${name}=${value}`);
  });
  const directText = Array.from(element.childNodes)
    .filter((child) => child.nodeType === Node.TEXT_NODE)
    .map((child) => normalizeLiveSignatureText(child.nodeValue))
    .filter(Boolean)
    .join(" ")
    .slice(0, 80);
  if (directText) parts.push(`text=${directText}`);
  return parts.length > 1 ? parts.join("|") : "";
}

function normalizeLiveSignatureText(value) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, 80);
}

function morphLiveNode(target, source) {
  if (target.nodeType !== source.nodeType) {
    target.replaceWith(state.frameDoc.importNode(source, true));
    return;
  }
  if (source.nodeType === Node.TEXT_NODE || source.nodeType === Node.COMMENT_NODE) {
    if (target.nodeValue !== source.nodeValue) target.nodeValue = source.nodeValue;
    return;
  }
  if (source.nodeType !== Node.ELEMENT_NODE) return;
  if (target.tagName !== source.tagName) {
    target.replaceWith(state.frameDoc.importNode(source, true));
    return;
  }
  morphLiveElement(target, source);
}

async function undo() {
  finishTextInputGroup();
  if (!isEditingMode()) return;
  if (state.liveMode && liveNavigationOccurred()) {
    endLiveSessionAfterNavigation();
    return;
  }
  const html = historyStore.takeUndoSnapshot(serializeCanvas());
  if (!html) return;
  updateHistoryControls();
  await restoreHtml(html);
  updateHistoryControls();
}

async function redo() {
  finishTextInputGroup();
  if (!isEditingMode()) return;
  if (state.liveMode && liveNavigationOccurred()) {
    endLiveSessionAfterNavigation();
    return;
  }
  const html = historyStore.takeRedoSnapshot(serializeCanvas());
  if (!html) return;
  updateHistoryControls();
  await restoreHtml(html);
  updateHistoryControls();
}

function updateHistoryControls() {
  $("#undo").disabled = state.startupFailed || !historyStore.canUndo();
  $("#redo").disabled = state.startupFailed || !historyStore.canRedo();
  if (!isEditingMode()) {
    $("#undo").disabled = true;
    $("#redo").disabled = true;
  }
}

async function exportProject() {
  if (state.exportingProject) return;
  state.exportingProject = true;
  updateExportControls();
  let url = null;
  try {
    showToast(t("exportingHtml"));
    state.exportAssetStats = null;
    const webExportFormat = selectedWebExportFormat();
    if (webExportFormat === "zip" && window.HtmlEditorWebRuntime?.exportProjectZip && state.project?.id) {
      const html = await serializeCanvasForFile({ mode: EXPORT_MODES.PROJECT_HTML, inlineAssets: false, forZip: true });
      const response = await window.HtmlEditorWebRuntime.exportProjectZip(state.project.id, html);
      state.lastExportReport = response.report || null;
      closeExportDialog({ restoreFocus: false });
      showToast(t("exportStarted"));
      return;
    }
    const exportMode = EXPORT_MODES.SINGLE_FILE_HTML;
    const exportPayload = window.HtmlEditorExport.createExportPayload(exportMode, await serializeCanvasForFile({ mode: exportMode, inlineAssets: true }));
    const blob = window.HtmlEditorExport.createHtmlBlob(exportPayload);
    state.lastExportReport = createHtmlExportReport(blob, state.exportAssetStats);
    url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = suffixedFilename($("#projectName").value || state.project.name, "inline", "html");
    anchor.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const downloadUrl = url;
    url = null;
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
    closeExportDialog({ restoreFocus: false });
    const skipped = (state.exportAssetStats?.skippedLarge || 0)
      + (state.exportAssetStats?.skippedTimedOut || 0)
      + (state.exportAssetStats?.skippedFailed || 0);
    showToast(skipped ? t("exportStartedWithSkippedAssets", skipped) : t("exportStarted"));
  } catch (error) {
    showToast(t("exportFailed"));
  } finally {
    if (url) URL.revokeObjectURL(url);
    state.exportAssetStats = null;
    state.exportingProject = false;
    updateExportControls();
  }
}

function selectedWebExportFormat() {
  if (!window.HtmlEditorWebRuntime?.isWebRuntime) return "html";
  return uiQuery("input[name='webExportFormat']:checked")?.value || "html";
}

function createHtmlExportReport(blob, stats = null) {
  const skipped = (stats?.skippedLarge || 0) + (stats?.skippedTimedOut || 0) + (stats?.skippedFailed || 0);
  return {
    mode: "html",
    bytes: blob.size,
    inlinedAssets: stats?.inlinedAssets || 0,
    skippedAssets: skipped,
    skippedLarge: stats?.skippedLarge || 0,
    skippedTimedOut: stats?.skippedTimedOut || 0,
    skippedFailed: stats?.skippedFailed || 0
  };
}

async function serializeCanvasForFile({ mode = EXPORT_MODES.PROJECT_HTML, inlineAssets = false, forZip = false } = {}) {
  const doc = state.frameDoc;
  const clone = doc.documentElement.cloneNode(true);
  removeProjectEditorArtifacts(clone);
  syncSerializedProjectTitle(clone);
  finalizeExportClone(clone, { forZip });
  if (window.HtmlEditorExport.shouldInlineAssets(mode, inlineAssets, EXPORT_MODES)) {
    state.exportAssetStats = await inlineSerializableAssets(clone, exportBaseUrl());
  }
  const doctype = doc.doctype ? `<!DOCTYPE ${doc.doctype.name}>\n` : "<!DOCTYPE html>\n";
  return `${doctype}${clone.outerHTML}`;
}

// The only base URL exported files may resolve against is the page the project
// came from — never the editor page's own URL (srcdoc canvases inherit it when
// no <base> was injected, e.g. for local single-file imports).
function exportBaseUrl() {
  const candidates = state.liveMode
    ? [state.frameDoc?.baseURI, state.currentPageUrl, state.project?.sourceUrl]
    : [state.currentPageUrl, state.project?.sourceUrl];
  for (const value of candidates) {
    if (!value) continue;
    try {
      const url = new URL(value);
      if (["http:", "https:", "file:"].includes(url.protocol)) return url.href;
    } catch {
      // Not absolute; try the next candidate.
    }
  }
  return "";
}

function finalizeExportClone(clone, { forZip = false } = {}) {
  if (forZip) {
    // The ZIP contains the original stylesheet files; point the entry HTML
    // back at them instead of shipping the import-time inlined copies.
    clone.querySelectorAll("style[data-html-editor-original-href]").forEach((style) => {
      const marker = style.getAttribute("data-html-editor-original-href");
      const href = zipStylesheetHref(marker, state.project?.entryPath || "");
      if (!href) {
        style.removeAttribute("data-html-editor-original-href");
        return;
      }
      const link = clone.ownerDocument.createElement("link");
      link.setAttribute("rel", "stylesheet");
      link.setAttribute("href", href);
      style.replaceWith(link);
    });
  } else {
    const base = exportBaseUrl();
    if (base) absolutizeDocumentUrls(clone, base);
  }
  clone.querySelectorAll("[data-html-editor-original-href]").forEach((node) => {
    node.removeAttribute("data-html-editor-original-href");
  });
  ensureUtf8CharsetMeta(clone);
}

// Marker values starting with "/" are project-root paths (current format);
// anything else is a legacy verbatim href, relative to the entry document.
// Either way the restored link must be relative to where the entry HTML
// lives inside the ZIP, so it works from a local folder.
function zipStylesheetHref(marker, entryPath) {
  const value = String(marker || "").replace(/\\/g, "/").trim();
  if (!value) return "";
  const entryDir = entryPath.includes("/") ? entryPath.slice(0, entryPath.lastIndexOf("/")) : "";
  const target = resolveZipPath(value.replace(/^\/+/, ""), value.startsWith("/") ? "" : entryDir);
  if (!target) return "";
  // The marker holds decoded path segments; re-encode so filenames containing
  // "#", "?" or "%" don't parse as fragment/query in the emitted href.
  return relativeZipPath(entryDir, target)
    .split("/")
    .map((part) => (part === ".." ? part : encodeURIComponent(part)))
    .join("/");
}

function resolveZipPath(value, baseDir) {
  const parts = [...(baseDir ? baseDir.split("/") : []), ...value.split("/")];
  const resolved = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      resolved.pop();
      continue;
    }
    resolved.push(part);
  }
  return resolved.join("/");
}

function relativeZipPath(fromDir, toPath) {
  const from = fromDir ? fromDir.split("/") : [];
  const to = toPath.split("/");
  let common = 0;
  while (common < from.length && common < to.length - 1 && from[common] === to[common]) common += 1;
  return [...Array(from.length - common).fill(".."), ...to.slice(common)].join("/");
}

async function inlineSerializableAssets(root, baseUrl) {
  const stats = { inlinedAssets: 0, inlinedBytes: 0, skippedLarge: 0, skippedTimedOut: 0, skippedFailed: 0 };
  const targets = [
    ["img[src]", "src"],
    ["video[src]", "src"],
    ["audio[src]", "src"],
    ["source[src]", "src"],
    ["track[src]", "src"],
    ["video[poster]", "poster"],
    ["link[rel~='icon'][href]", "href"]
  ];
  const srcsetTargets = [
    ["img[srcset]", "srcset"],
    ["source[srcset]", "srcset"]
  ];
  for (const [selector, attribute] of targets) {
    for (const element of Array.from(root.querySelectorAll(selector))) {
      await inlineSerializableAsset(element, attribute, baseUrl, stats);
    }
  }
  for (const [selector, attribute] of srcsetTargets) {
    for (const element of Array.from(root.querySelectorAll(selector))) {
      await inlineSerializableSrcset(element, attribute, baseUrl, stats);
    }
  }
  for (const element of Array.from(root.querySelectorAll("style"))) {
    element.textContent = await inlineSerializableCssUrls(element.textContent, baseUrl, stats);
  }
  for (const element of Array.from(root.querySelectorAll("[style]"))) {
    element.setAttribute("style", await inlineSerializableCssUrls(element.getAttribute("style"), baseUrl, stats));
  }
  return stats;
}

async function inlineSerializableAsset(element, attribute, baseUrl, stats) {
  const value = element.getAttribute(attribute);
  const dataUrl = await serializableAssetDataUrl(value, baseUrl, stats);
  if (dataUrl) element.setAttribute(attribute, dataUrl);
}

async function inlineSerializableSrcset(element, attribute, baseUrl, stats) {
  const candidates = parseSrcsetCandidates(element.getAttribute(attribute));
  if (!candidates.length) return;
  for (const candidate of candidates) {
    const dataUrl = await serializableAssetDataUrl(candidate.url, baseUrl, stats);
    if (dataUrl) candidate.url = dataUrl;
  }
  element.setAttribute(attribute, serializeSrcsetCandidates(candidates));
}

async function inlineSerializableCssUrls(css, baseUrl, stats) {
  const source = String(css || "");
  const matches = Array.from(source.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi));
  let rewritten = source;
  for (const match of matches) {
    const value = match[2];
    const dataUrl = await serializableAssetDataUrl(value, baseUrl, stats);
    if (!dataUrl) continue;
    rewritten = rewritten.replace(match[0], `url("${dataUrl}")`);
  }
  return rewritten;
}

async function serializableAssetDataUrl(value, baseUrl, stats) {
  if (!value || /^data:/i.test(value) || value.startsWith("#")) return;
  let url;
  try {
    // Without a trusted base (local single-file imports) relative references
    // are unresolvable user paths — never fetch them against the editor's own
    // origin, and don't count them as failures.
    url = baseUrl ? new URL(value, baseUrl) : new URL(value);
  } catch {
    return;
  }
  try {
    if (!["http:", "https:", "file:", "blob:"].includes(url.protocol)) return;
    const response = await fetchWithTimeout(url.href, INLINE_ASSET_FETCH_TIMEOUT_MS);
    if (!response.ok) {
      stats.skippedFailed += 1;
      return;
    }
    const contentLength = Number(response.headers.get("content-length"));
    const remainingBytes = MAX_INLINE_EXPORT_ASSET_BYTES - stats.inlinedBytes;
    if (Number.isFinite(contentLength) && (contentLength > MAX_INLINE_ASSET_BYTES || contentLength > remainingBytes)) {
      stats.skippedLarge += 1;
      return;
    }
    const blob = await response.blob();
    if (!blob.size) return;
    if (blob.size > MAX_INLINE_ASSET_BYTES || blob.size > remainingBytes) {
      stats.skippedLarge += 1;
      return;
    }
    const dataUrl = await blobToDataUrl(blob);
    stats.inlinedAssets += 1;
    stats.inlinedBytes += blob.size;
    return dataUrl;
  } catch (error) {
    if (error?.name === "AbortError") stats.skippedTimedOut += 1;
    else stats.skippedFailed += 1;
    // Leave resources linked when the browser blocks access, usually because of CORS.
  }
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result || "")));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(blob);
  });
}

function openExportDialog() {
  if (state.exportingProject) return;
  prepareForModalTask();
  const active = activeUiElement();
  state.exportDialogReturnFocus = active instanceof HTMLElement ? active : $("#exportHtml");
  const webExportFormat = uiQuery("#webExportFormat");
  if (webExportFormat) webExportFormat.hidden = !window.HtmlEditorWebRuntime?.isWebRuntime;
  $("#exportDialog").hidden = false;
  setDialogTriggerExpanded("#exportHtml", true);
  renderExportSummary();
  renderExportDiagnostics();
  renderExportPermissionRow();
  updateExportControls();
  $("#confirmExport").focus();
}

// The extension installs with no host permissions; embedding cross-origin
// assets into an export needs a one-time user-granted <all_urls> permission.
// Live mode has no chrome.permissions (content-script world) and the web app
// has no permission model at all, so the row only renders in extension pages.
function canRequestEmbedPermission() {
  return location.protocol === "chrome-extension:" && Boolean(globalThis.chrome?.permissions?.request);
}

async function renderExportPermissionRow() {
  const row = uiQuery("#exportPermissionRow");
  if (!row) return;
  if (!canRequestEmbedPermission()) {
    row.hidden = true;
    return;
  }
  let granted = false;
  try {
    granted = await chrome.permissions.contains({ origins: ["<all_urls>"] });
  } catch {
    granted = false;
  }
  row.hidden = granted;
}

async function requestEmbedPermission() {
  if (!canRequestEmbedPermission()) return;
  try {
    const granted = await chrome.permissions.request({ origins: ["<all_urls>"] });
    showToast(t(granted ? "siteAccessGranted" : "siteAccessDenied"));
    renderExportPermissionRow();
  } catch {
    showToast(t("siteAccessDenied"));
  }
}

function closeExportDialog({ restoreFocus = true } = {}) {
  const returnFocus = state.exportDialogReturnFocus;
  $("#exportDialog").hidden = true;
  setDialogTriggerExpanded("#exportHtml", false);
  state.exportDialogReturnFocus = null;
  if (restoreFocus && returnFocus?.isConnected) returnFocus.focus();
}

function prepareForModalTask() {
  closeSlashMenu();
  closeInsertMenu();
  closeBlockInsertMenu();
  closeTopMore();
  $("#floatingToolbar").hidden = true;
  $("#blockToolbar").hidden = true;
  hideBlockAffordance();
  $("#imageResizeOverlay").hidden = true;
}

function setDialogTriggerExpanded(selector, expanded) {
  uiQueryAll(selector).forEach((trigger) => {
    trigger.setAttribute("aria-expanded", String(expanded));
  });
}

function trapExportDialogFocus(event) {
  if (event.key !== "Tab" || $("#exportDialog").hidden) return;
  trapDialogFocus(event, $("#exportDialog"));
}

function renderExportDiagnostics() {
  const panel = uiQuery("#exportDiagnostics");
  if (!panel) return;
  if (!window.HtmlEditorWebRuntime?.isWebRuntime) {
    panel.hidden = true;
    return;
  }
  panel.textContent = "";
  panel.hidden = false;
  const title = document.createElement("strong");
  title.textContent = t("exportDiagnosticsTitle");
  const list = document.createElement("ul");
  [
    selectedWebExportFormat() === "zip" ? t("exportDiagnosticFormatZip") : t("exportDiagnosticFormatHtml"),
    t("exportDiagnosticSource", localizedProjectSourceType()),
    t("exportDiagnosticResourceCount", exportResourceReferenceCount()),
    selectedWebExportFormat() === "zip" && state.project?.sourceType === "folder" ? t("exportDiagnosticZipFolder") : "",
    selectedWebExportFormat() === "zip" && state.project?.sourceType !== "folder" ? t("exportDiagnosticZipSingle") : "",
    t("exportDiagnosticNoUpload"),
    importReportText(),
    missingAssetReportText(),
    largeAssetReportText(),
    lastExportReportText()
  ].filter(Boolean).forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    list.appendChild(item);
  });
  panel.append(title, list);
}

function renderExportSummary() {
  const isZip = window.HtmlEditorWebRuntime?.isWebRuntime && selectedWebExportFormat() === "zip";
  const isFolder = state.project?.sourceType === "folder";
  const includesPrimary = uiQuery("#exportIncludesPrimary");
  const includesSecondary = uiQuery("#exportIncludesSecondary");
  const limitPrimary = uiQuery("#exportLimitPrimary");
  const limitSecondary = uiQuery("#exportLimitSecondary");
  if (!includesPrimary || !includesSecondary || !limitPrimary || !limitSecondary) return;

  if (isZip) {
    includesPrimary.textContent = isFolder ? t("exportIncludesZipFolder") : t("exportIncludesZipSingle");
    includesSecondary.textContent = isFolder ? t("exportDiagnosticZipFolder") : t("exportDiagnosticZipSingle");
    limitPrimary.textContent = t("exportLimitZipAssets");
    limitSecondary.textContent = isFolder ? t("exportLimitDynamic") : t("exportLimitZipSingle");
    return;
  }

  includesPrimary.textContent = t("exportIncludesDom");
  includesSecondary.textContent = t("exportIncludesBase");
  limitPrimary.textContent = t("exportLimitAssets");
  limitSecondary.textContent = t("exportLimitDynamic");
}

function importReportText() {
  const report = state.project?.importReport;
  if (!report || state.project?.sourceType !== "folder") return "";
  const rewritten = Number(report.rewrittenAssets) || 0;
  const stylesheets = Number(report.inlinedStylesheets) || 0;
  if (!rewritten && !stylesheets) return "";
  return t("exportDiagnosticImportReport", rewritten, stylesheets);
}

function missingAssetReportText() {
  const count = state.project?.importReport?.missingAssets?.length || 0;
  return count ? t("exportDiagnosticMissingAssets", count) : "";
}

function largeAssetReportText() {
  const count = state.project?.importReport?.skippedLargeAssets?.length || 0;
  return count ? t("exportDiagnosticLargeAssets", count) : "";
}

function lastExportReportText() {
  const report = state.lastExportReport;
  if (!report) return "";
  if (report.mode === "zip") {
    return t("exportLastReportZip", formatBytes(report.bytes || 0), report.fileCount || 0, report.entryPath || "index.html");
  }
  return t("exportLastReportHtml", formatBytes(report.bytes || 0), report.inlinedAssets || 0, report.skippedAssets || 0);
}

function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value >= 1024 * 1024) return `${(value / 1024 / 1024).toFixed(1)} MB`;
  if (value >= 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${Math.round(value)} B`;
}

function localizedProjectSourceType() {
  if (state.project?.sourceType === "folder") return state.locale === "zh" ? "项目文件夹" : "Project folder";
  if (state.project?.sourceType === "single-html") return state.locale === "zh" ? "单 HTML 文件" : "Single HTML file";
  return state.locale === "zh" ? "HTML 项目" : "HTML project";
}

function exportResourceReferenceCount() {
  if (!state.frameDoc) return 0;
  return state.frameDoc.querySelectorAll("img[src], img[srcset], video[src], video[poster], audio[src], source[src], source[srcset], track[src], iframe[src], embed[src], object[data], link[href]").length;
}

function updateExportControls() {
  $("#exportHtml").disabled = state.startupFailed || state.exportingProject;
  $("#exportHtml").toggleAttribute("data-busy", state.exportingProject);
  $("#confirmExport").disabled = state.exportingProject;
  $("#confirmExport").toggleAttribute("data-busy", state.exportingProject);
}

function openLinkDialog() {
  prepareForModalTask();
  const active = activeUiElement();
  state.linkDialogReturnFocus = active instanceof HTMLElement ? active : $("#createLink");
  $("#linkUrlInput").value = selectedLinkHref();
  clearLinkDialogError();
  $("#linkDialog").hidden = false;
  setDialogTriggerExpanded("#createLink, #floatLink", true);
  $("#linkUrlInput").focus();
  $("#linkUrlInput").select();
}

function closeLinkDialog({ restoreFocus = true } = {}) {
  const returnFocus = state.linkDialogReturnFocus;
  $("#linkDialog").hidden = true;
  setDialogTriggerExpanded("#createLink, #floatLink", false);
  state.linkDialogReturnFocus = null;
  if (restoreFocus && returnFocus?.isConnected) returnFocus.focus();
}

function applyLinkDialog() {
  const url = $("#linkUrlInput").value.trim();
  if (!url) {
    showLinkDialogError("linkUrlRequired");
    return;
  }
  if (!validLinkUrl(url)) {
    showLinkDialogError("linkUrlInvalid");
    return;
  }
  closeLinkDialog({ restoreFocus: false });
  if (exec("createLink", url)) showToast(t("linkApplied"));
}

function validLinkUrl(value) {
  return validUrlValue(value, ["http:", "https:", "file:", "mailto:", "tel:"]);
}

function validImageSourceUrl(value) {
  return validUrlValue(value, ["http:", "https:", "file:", "data:", "blob:"]);
}

function validEmbedSourceUrl(value) {
  return validUrlValue(value, ["http:", "https:", "file:", "data:", "blob:"]);
}

function validMediaSourceUrl(value) {
  return validUrlValue(value, ["http:", "https:", "file:", "data:", "blob:"]);
}

function validUrlValue(value, allowedProtocols) {
  try {
    const parsed = new URL(value, urlValidationBase());
    return allowedProtocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}

function urlValidationBase() {
  const frameBase = state.frameDoc?.baseURI || "";
  if (frameBase && !frameBase.startsWith("about:")) return frameBase;
  return state.project?.sourceUrl || window.location.href;
}

function showLinkDialogError(key) {
  state.linkDialogErrorKey = key;
  renderLinkDialogError({ force: true });
  $("#linkUrlInput").focus();
}

function renderLinkDialogError({ force = false } = {}) {
  if (!force && $("#linkUrlError").hidden) return;
  $("#linkUrlError").textContent = t(state.linkDialogErrorKey || "linkUrlRequired");
  $("#linkUrlError").hidden = false;
}

function clearLinkDialogError() {
  state.linkDialogErrorKey = null;
  $("#linkUrlError").textContent = "";
  $("#linkUrlError").hidden = true;
}

function showContextFieldError(field, key) {
  if (field === "linkHref") state.linkHrefErrorKey = key;
  if (field === "imageSource") state.imageSourceErrorKey = key;
  if (field === "embedSource") state.embedSourceErrorKey = key;
  if (field === "mediaSource") state.mediaSourceErrorKey = key;
  renderContextFieldErrors({ force: true });
}

function clearContextFieldError(field) {
  if (field === "linkHref") state.linkHrefErrorKey = null;
  if (field === "imageSource") state.imageSourceErrorKey = null;
  if (field === "embedSource") state.embedSourceErrorKey = null;
  if (field === "mediaSource") state.mediaSourceErrorKey = null;
  renderContextFieldErrors({ force: true });
}

function clearContextFieldErrors() {
  state.linkHrefErrorKey = null;
  state.imageSourceErrorKey = null;
  state.embedSourceErrorKey = null;
  state.mediaSourceErrorKey = null;
  renderContextFieldErrors({ force: true });
}

function renderContextFieldErrors({ force = false } = {}) {
  renderContextFieldError("linkHref", state.linkHrefErrorKey, force);
  renderContextFieldError("imageSource", state.imageSourceErrorKey, force);
  renderContextFieldError("embedSource", state.embedSourceErrorKey, force);
  renderContextFieldError("mediaSource", state.mediaSourceErrorKey, force);
}

function renderContextFieldError(field, key, force) {
  const input = $(`#${field}`);
  const error = $(`#${field}Error`);
  if (!input || !error || (!force && error.hidden)) return;
  input.setAttribute("aria-invalid", key ? "true" : "false");
  error.textContent = key ? t(key) : "";
  error.hidden = !key;
}

function selectedLinkHref() {
  restoreSavedRange();
  const selection = state.frameDoc?.getSelection();
  const range = currentCanvasSelectionRange(selection);
  if (!range) return "";
  const node = selection.anchorNode;
  const element = node?.nodeType === 1 ? node : node?.parentElement;
  return element?.closest?.("a")?.getAttribute("href") || "";
}

function trapLinkDialogFocus(event) {
  if (event.key !== "Tab" || $("#linkDialog").hidden) return;
  trapDialogFocus(event, $("#linkDialog"));
}

function trapDialogFocus(event, dialog) {
  const focusable = Array.from(dialog.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"))
    .filter((element) => !element.disabled && element.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = activeUiElement();
  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function handleTextBlockTypeShortcut(event) {
  if (!isEditingMode()) return false;
  if (!event.altKey) return false;
  const nextTag = TEXT_BLOCK_SHORTCUT_TYPES[event.key];
  if (!nextTag) return false;
  const block = activeConvertibleTextBlock();
  if (!block) return false;
  event.preventDefault();
  finishTextInputGroup();
  if (block.tagName.toLowerCase() === nextTag) return true;
  const selectionState = textSelectionStateWithin(block);
  pushHistory();
  const replacement = convertTextBlockElementType(block, nextTag);
  if (!replacement) return true;
  state.selectedBlock = null;
  if (selectionState) restoreTextSelectionState(replacement, selectionState);
  else selectBlock(replacement);
  scheduleSave();
  renderOutline();
  showUndoToast(t("textBlockUpdated"));
  return true;
}

function activeConvertibleTextBlock() {
  if (isConvertibleTextBlockElement(state.selectedBlock)) return state.selectedBlock;
  const range = activeInsertionRange();
  const rangeElement = range ? rangeContainerElement(range) : null;
  return rangeElement?.closest?.("p, h1, h2, h3") || null;
}

function textSelectionStateWithin(element) {
  const selection = state.frameDoc?.getSelection();
  const range = currentCanvasSelectionRange(selection);
  if (!range) return null;
  if (!range.intersectsNode(element)) return null;
  return {
    start: characterOffsetWithin(element, range.startContainer, range.startOffset),
    end: characterOffsetWithin(element, range.endContainer, range.endOffset),
    collapsed: range.collapsed
  };
}

function characterOffsetWithin(element, container, offset) {
  const range = state.frameDoc.createRange();
  range.selectNodeContents(element);
  try {
    range.setEnd(container, offset);
    return range.toString().length;
  } catch {
    return 0;
  }
}

function restoreTextSelectionState(element, selectionState) {
  const range = state.frameDoc.createRange();
  const start = textPositionInElement(element, selectionState.start);
  const end = selectionState.collapsed ? start : textPositionInElement(element, selectionState.end);
  range.setStart(start.node, start.offset);
  range.setEnd(end.node, end.offset);
  const selection = state.frameDoc.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  state.savedRange = range.cloneRange();
  $("#blockInspector").hidden = true;
  $("#textInspector").hidden = selectionState.collapsed;
  $("#emptyInspector").hidden = !selectionState.collapsed;
  $("#blockToolbar").hidden = true;
  renderInspectorHeader(selectionState.collapsed ? "empty" : "text");
  if (!selectionState.collapsed) positionFloatingToolbar(selection);
  else $("#floatingToolbar").hidden = true;
  syncBlockAffordance();
}

function textPositionInElement(element, offset) {
  const walker = state.frameDoc.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let remaining = Math.max(0, offset);
  let lastText = null;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    lastText = node;
    if (remaining <= node.nodeValue.length) return { node, offset: remaining };
    remaining -= node.nodeValue.length;
  }
  if (lastText) return { node: lastText, offset: lastText.nodeValue.length };
  return { node: element, offset: 0 };
}

async function previewProject() {
  if (state.previewingProject) return;
  state.previewingProject = true;
  updatePreviewControls();
  let url = null;
  try {
    showToast(t("previewing"));
    const blob = new Blob([serializeCanvasForSafePreview()], { type: "text/html;charset=utf-8" });
    url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener";
    anchor.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const previewUrl = url;
    url = null;
    window.setTimeout(() => URL.revokeObjectURL(previewUrl), 5000);
    showToast(t("previewOpened"));
  } catch (error) {
    showToast(t("previewFailed"));
  } finally {
    if (url) URL.revokeObjectURL(url);
    state.previewingProject = false;
    updatePreviewControls();
  }
}

function serializeCanvasForSafePreview() {
  // Preview opens via a blob: URL, where relative references resolve to
  // nothing — the same finalize pass as exports keeps the page intact.
  const doc = state.frameDoc;
  const clone = doc.documentElement.cloneNode(true);
  removeProjectEditorArtifacts(clone, { restoreScripts: true });
  syncSerializedProjectTitle(clone);
  finalizeExportClone(clone);
  const doctype = doc.doctype ? `<!DOCTYPE ${doc.doctype.name}>\n` : "<!DOCTYPE html>\n";
  return `${doctype}${clone.outerHTML}`;
}

function updatePreviewControls() {
  $("#preview").disabled = state.startupFailed || state.previewingProject;
  $("#preview").toggleAttribute("data-busy", state.previewingProject);
}

function serializeCanvasForExportMode(mode) {
  if (mode !== EXPORT_MODES.PROJECT_HTML) throw new Error(`Unsupported export mode: ${mode}`);
  return serializeCanvas();
}

function showToast(message, action = null) {
  const toast = $("#toast");
  toast.innerHTML = "";
  const text = document.createElement("span");
  text.className = "toast-message";
  text.textContent = message;
  toast.appendChild(text);
  if (action) {
    toast.appendChild(document.createTextNode(" "));
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    button.addEventListener("click", () => {
      clearTimeout(showToast.timer);
      toast.hidden = true;
      action.action();
    });
    toast.appendChild(button);
  }
  toast.setAttribute("aria-label", action ? `${message} ${action.label}` : message);
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 1800);
}

function showUndoToast(message) {
  showToast(message, {
    label: t("undoAction"),
    action: undo
  });
}

function isLiveEditorContentScript() {
  return typeof chrome !== "undefined"
    && Boolean(chrome.runtime?.id)
    && location.protocol !== "chrome-extension:";
}

if (isLiveEditorContentScript()) {
  window.HtmlEditorLiveEditor = { start: startLiveEditor };
} else {
  bindTopMoreShell();
  bindInsertMenuShell();

  init().catch((error) => {
    const localizedFailures = [t("missingProjectId"), t("loadProjectFailed")];
    const message = error?.message || "";
    const key = localizedFailures.includes(message) ? (message === t("missingProjectId") ? "missingProjectId" : "loadProjectFailed") : "editorInitFailed";
    state.startupFailed = true;
    disableEditorForStartupFailure();
    setLocalizedStatus(key, "failed");
  });
}

function disableEditorForStartupFailure() {
  uiQueryAll("button, input, select, textarea").forEach((control) => {
    control.disabled = true;
    control.toggleAttribute("data-startup-disabled", true);
  });
  const topMore = uiQuery(".top-more");
  const topMoreSummary = topMore?.querySelector("summary");
  const insertMenu = uiQuery(".insert-menu");
  const insertMenuSummary = insertMenu?.querySelector("summary");
  topMore?.removeAttribute("open");
  topMore?.toggleAttribute("data-disabled", true);
  topMoreSummary?.setAttribute("aria-disabled", "true");
  if (topMoreSummary) topMoreSummary.tabIndex = -1;
  topMoreSummary?.addEventListener("click", preventDisabledTopMore, true);
  topMore?.addEventListener("toggle", closeDisabledTopMore);
  insertMenu?.removeAttribute("open");
  insertMenu?.toggleAttribute("data-disabled", true);
  insertMenuSummary?.setAttribute("aria-disabled", "true");
  if (insertMenuSummary) insertMenuSummary.tabIndex = -1;
  insertMenuSummary?.addEventListener("click", preventDisabledTopMore, true);
  insertMenu?.addEventListener("toggle", closeDisabledTopMore);
  $("#floatingToolbar").hidden = true;
  $("#slashMenu").hidden = true;
  $("#blockToolbar").hidden = true;
  hideBlockAffordance();
  $("#emptyInspector").hidden = false;
  $("#textInspector").hidden = true;
  $("#blockInspector").hidden = true;
  renderInspectorHeader("empty");
  updateHistoryControls();
}

function preventDisabledTopMore(event) {
  if (!state.startupFailed) return;
  event.preventDefault();
  event.stopPropagation();
}

function closeDisabledTopMore(event) {
  if (!state.startupFailed || !event.currentTarget.open) return;
  event.currentTarget.open = false;
}

function onEditorShortcut(event) {
  // After exiting live editing the editor UI is gone but this document-level
  // listener cannot be removed (other sessions may share it); stay inert.
  if (state.liveExited) return;
  if (!isEditingMode() && event.target?.ownerDocument === state.frameDoc) return;
  if (isEditorUiNativeInputEvent(event)) return;
  if (handleSlashMenuKeydown(event)) return;
  if (event.key === "Escape") {
    event.preventDefault();
    if (!$("#linkDialog").hidden) {
      closeLinkDialog();
      return;
    }
    if (!$("#exportDialog").hidden) {
      closeExportDialog();
      return;
    }
    if (!$("#findBar").hidden) {
      closeFindBar();
      return;
    }
    clearEditingContext();
    return;
  }
  if (event.key === "Tab" && isNativeInputTarget(event.target)) return;
  if (event.key === "Tab" && handleTableTabNavigation(event)) return;
  if (event.key === "Tab" && handleListIndentShortcut(event)) return;
  const isModifier = event.metaKey || event.ctrlKey;
  const key = event.key.toLowerCase();
  if (isModifier && key === "s" && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    openExportDialog();
    return;
  }
  if (isModifier && key === "f" && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    openFindBar();
    return;
  }
  if (isModifier && key === "g" && !event.altKey && !$("#findBar").hidden) {
    event.preventDefault();
    moveFindSelection(event.shiftKey ? -1 : 1);
    return;
  }
  if (isNativeInputTarget(event.target)) return;
  if (handleEditorSelectAllShortcut(event)) return;
  if (handleSelectedBlockKeyboardShortcut(event)) return;
  if (!isModifier) return;
  if (handleListShortcut(event)) return;
  if (handleTextBlockTypeShortcut(event)) return;
  if ((key === "z" && event.shiftKey) || key === "y") {
    event.preventDefault();
    redo();
  } else if (key === "z") {
    event.preventDefault();
    undo();
  } else if (key === "k") {
    event.preventDefault();
    createLink();
  } else if (key === "e" && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    applyInlineCodeFormatting();
  } else if (key === "x" && event.shiftKey && !event.altKey) {
    event.preventDefault();
    exec("strikeThrough");
  } else if (["b", "i", "u"].includes(key)) {
    event.preventDefault();
    const command = { b: "bold", i: "italic", u: "underline" }[key];
    exec(command);
  } else if (isClearFormattingShortcut(event)) {
    event.preventDefault();
    clearFormatting();
  }
}

function handleEditorSelectAllShortcut(event) {
  if (!isEditingMode()) return false;
  const key = event.key.toLowerCase();
  if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey || key !== "a") return false;
  if (!state.frameDoc) return false;
  event.preventDefault();
  finishTextInputGroup();
  const selection = state.frameDoc.getSelection();
  const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
  const block = textBlockForSelectAll(range);
  if (block && !rangeSelectsElementContents(range, block)) {
    selectElementText(block);
    return true;
  }
  selectElementText(state.frameDoc.body);
  return true;
}

function textBlockForSelectAll(range) {
  if (isTextBlockElement(state.selectedBlock)) return state.selectedBlock;
  const rangeElement = range ? rangeContainerElement(range) : null;
  const block = rangeElement?.closest?.("p, h1, h2, h3, h4, h5, h6, blockquote, aside, li, td, th, figcaption, summary");
  return block?.ownerDocument === state.frameDoc && isTextBlockElement(block) ? block : null;
}

function rangeSelectsElementContents(range, element) {
  if (!range || !element) return false;
  const elementRange = element.ownerDocument.createRange();
  elementRange.selectNodeContents(element);
  return range.compareBoundaryPoints(Range.START_TO_START, elementRange) <= 0
    && range.compareBoundaryPoints(Range.END_TO_END, elementRange) >= 0;
}

function isClearFormattingShortcut(event) {
  return (event.metaKey || event.ctrlKey)
    && !event.shiftKey
    && !event.altKey
    && (event.key === "\\" || event.code === "Backslash");
}

function handleSelectedBlockKeyboardShortcut(event) {
  if (!isEditingMode()) return false;
  if (!state.selectedBlock?.isConnected) return false;
  if (isPrintableTextInputKey(event) && isTextBlockElement(state.selectedBlock)) {
    event.preventDefault();
    finishTextInputGroup();
    replaceSelectedTextBlockWithText(event.key);
    return true;
  }
  if (hasActiveTextSelection()) return false;
  if (event.key === "Backspace" || event.key === "Delete") {
    event.preventDefault();
    finishTextInputGroup();
    deleteBlock();
    return true;
  }
  if (event.key === "Enter" && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault();
    finishTextInputGroup();
    insertParagraphAfterBlock();
    return true;
  }
  const key = event.key.toLowerCase();
  const isModifier = event.metaKey || event.ctrlKey;
  if (isModifier && event.shiftKey && !event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault();
    finishTextInputGroup();
    moveBlock(event.key === "ArrowUp" ? "up" : "down");
    return true;
  }
  if (isModifier && !event.shiftKey && !event.altKey && key === "c") {
    event.preventDefault();
    finishTextInputGroup();
    return copySelectedBlockToClipboard();
  }
  if (isModifier && !event.shiftKey && !event.altKey && key === "x") {
    event.preventDefault();
    finishTextInputGroup();
    return cutSelectedBlockToClipboard();
  }
  if (isModifier && !event.shiftKey && !event.altKey && key === "v" && state.blockClipboard) {
    event.preventDefault();
    finishTextInputGroup();
    return pasteBlockClipboard();
  }
  if (isModifier && !event.shiftKey && !event.altKey && key === "d") {
    event.preventDefault();
    finishTextInputGroup();
    duplicateBlock();
    return true;
  }
  return false;
}

function isPrintableTextInputKey(event) {
  return event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.isComposing;
}

function replaceSelectedTextBlockWithText(text) {
  const block = state.selectedBlock;
  if (!isTextBlockElement(block)) return false;
  pushHistory();
  clearSelectedBlock();
  block.textContent = text;
  state.frameDoc?.defaultView.focus();
  state.frameDoc?.body.focus();
  const range = state.frameDoc.createRange();
  range.selectNodeContents(block);
  range.collapse(false);
  const selection = state.frameDoc.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  state.savedRange = range.cloneRange();
  $("#textInspector").hidden = false;
  $("#emptyInspector").hidden = true;
  renderInspectorHeader("text");
  $("#floatingToolbar").hidden = true;
  updateTextCommandStates();
  scheduleSave();
  renderOutline();
  showUndoToast(t("textBlockUpdated"));
  return true;
}

function handleListIndentShortcut(event) {
  if (!isEditingMode()) return false;
  const item = selectedListItem();
  if (!item) return false;
  event.preventDefault();
  const changed = event.shiftKey ? outdentListItem(item) : indentListItem(item);
  if (!changed) return true;
  scheduleSave();
  renderOutline();
  selectElementText(item);
  showUndoToast(t(event.shiftKey ? "listOutdented" : "listIndented"));
  return true;
}

function selectedListItem() {
  const range = currentCanvasSelectionRange();
  const node = range?.startContainer;
  const element = node?.nodeType === 1 ? node : node?.parentElement;
  return element?.closest?.("li") || null;
}

function handleTableTabNavigation(event) {
  if (!isEditingMode()) return false;
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  const cell = selectedTableCellFromSelection();
  if (!cell) return false;
  const table = cell.closest("table");
  const cells = orderedTableCells(table);
  const cellIndex = cells.indexOf(cell);
  if (!table || cellIndex < 0) return false;
  const targetCell = event.shiftKey ? cells[cellIndex - 1] : cells[cellIndex + 1];
  event.preventDefault();
  finishTextInputGroup();
  if (targetCell) {
    selectElementText(targetCell);
    return true;
  }
  if (event.shiftKey) return true;
  const row = appendTableRowAfter(cell.closest("tr"), table);
  selectElementText(row.cells[0] || row);
  scheduleSave();
  renderOutline();
  showUndoToast(t("tableRowAdded"));
  return true;
}

function selectedTableCellFromSelection() {
  const range = currentCanvasSelectionRange();
  if (!range) return null;
  const cell = rangeContainerElement(range)?.closest?.("td, th");
  return cell?.ownerDocument === state.frameDoc ? cell : null;
}

function orderedTableCells(table) {
  return table ? tableRows(table).flatMap((row) => Array.from(row.cells)) : [];
}

function appendTableRowAfter(anchorRow, table) {
  const rows = tableRows(table);
  const sourceRow = anchorRow || rows[rows.length - 1] || null;
  const columnCount = Math.max(tableColumnCount(table), 1);
  pushHistory();
  const row = state.frameDoc.createElement("tr");
  for (let index = 0; index < columnCount; index += 1) {
    const reference = sourceRow?.cells[index] || sourceRow?.cells[sourceRow.cells.length - 1] || table.querySelector("td, th");
    row.appendChild(createTableCellFromReference(reference));
  }
  if (anchorRow) anchorRow.after(row);
  else (table.tBodies[0] || table.createTBody()).appendChild(row);
  return row;
}

function indentListItem(item) {
  const parentList = item.parentElement;
  const previous = item.previousElementSibling;
  if (!parentList || !["ul", "ol"].includes(parentList.tagName.toLowerCase()) || !previous) return false;
  pushHistory();
  const listTag = parentList.tagName.toLowerCase();
  let nested = Array.from(previous.children).find((child) => child.tagName.toLowerCase() === listTag);
  if (!nested) {
    nested = state.frameDoc.createElement(listTag);
    previous.appendChild(nested);
  }
  nested.appendChild(item);
  return true;
}

function outdentListItem(item) {
  const parentList = item.parentElement;
  const parentItem = parentList?.closest?.("li");
  if (!parentList || !parentItem) return false;
  pushHistory();
  parentItem.after(item);
  if (!parentList.children.length) parentList.remove();
  return true;
}

function isNativeInputTarget(target) {
  if (target?.nodeType !== 1) return false;
  // Form controls own their keys everywhere — in the editor UI, in the
  // standalone canvas, and on live pages (where frameDoc IS the page
  // document, so an ownerDocument check can never exclude them).
  if (target.closest("input, textarea, select")) return true;
  const editableHost = target.closest("[contenteditable]");
  if (!editableHost) return false;
  if ((editableHost.getAttribute("contenteditable") || "").toLowerCase() === "false") return false;
  // The editor-managed canvas body is not an island: block shortcuts must
  // keep working while typing in the canvas.
  return !editableHost.hasAttribute("data-html-editor-project-owned-contenteditable");
}

function activeUiElement() {
  return state.uiRoot instanceof ShadowRoot ? state.uiRoot.activeElement : document.activeElement;
}

function eventPath(event) {
  return typeof event.composedPath === "function" ? event.composedPath() : [];
}

function eventPathIncludes(event, node) {
  if (!node) return false;
  const path = eventPath(event);
  return path.length ? path.includes(node) : node.contains(event.target);
}

function isEditorUiEvent(event) {
  return Boolean(state.uiHost && eventPathIncludes(event, state.uiHost));
}

function isEditorUiNativeInputEvent(event) {
  if (!isEditorUiEvent(event)) return false;
  return eventPath(event).some((node) => node?.nodeType === 1 && Boolean(node.closest("input, textarea, select, [contenteditable='true']")));
}

// Shared JSDoc contracts for the staged JavaScript-to-checkJs migration.

/**
 * @typedef {"zh" | "en"} HtmlEditorLocale
 */

/**
 * @typedef {"read" | "edit"} HtmlEditorMode
 */

/**
 * @typedef {"loading" | "saving" | "saved" | "failed" | "neutral"} HtmlEditorSaveState
 */

/**
 * @typedef {"project-html" | "single-file-html" | "current-file"} HtmlEditorExportMode
 */

/**
 * @typedef {Object} HtmlEditorProjectRecord
 * @property {string} id
 * @property {string} name
 * @property {string} currentHtml
 * @property {string=} initialHtml
 * @property {string=} sourceUrl
 * @property {string=} sourceTitle
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} HtmlEditorProjectIndexEntry
 * @property {string} id
 * @property {string} name
 * @property {string=} sourceUrl
 * @property {string=} sourceTitle
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} HtmlEditorBaseMessageRequest
 * @property {string} type
 */

/**
 * @typedef {HtmlEditorBaseMessageRequest & {
 *   locale?: HtmlEditorLocale
 * }} HtmlEditorStartLiveEditorRequest
 */

/**
 * @typedef {HtmlEditorBaseMessageRequest & {
 *   locale?: HtmlEditorLocale,
 *   name?: string,
 *   url?: string,
 *   title?: string,
 *   html: string,
 *   initialHtml?: string,
 *   openEditor?: boolean
 * }} HtmlEditorCreateProjectRequest
 */

/**
 * @typedef {HtmlEditorBaseMessageRequest & {
 *   projectId: string,
 *   name?: string,
 *   html: string,
 *   sourceUrl?: string,
 *   sourceTitle?: string
 * }} HtmlEditorUpdateProjectRequest
 */

/**
 * @typedef {HtmlEditorBaseMessageRequest & {
 *   sourceUrl?: string
 * }} HtmlEditorListProjectsRequest
 */

/**
 * @typedef {HtmlEditorBaseMessageRequest
 *   | HtmlEditorStartLiveEditorRequest
 *   | HtmlEditorCreateProjectRequest
 *   | HtmlEditorUpdateProjectRequest
 *   | HtmlEditorListProjectsRequest
 * } HtmlEditorMessageRequest
 */

/**
 * @typedef {Object} HtmlEditorMessageResponse
 * @property {boolean} ok
 * @property {string=} error
 * @property {HtmlEditorProjectRecord=} project
 * @property {HtmlEditorProjectRecord[]=} projects
 */

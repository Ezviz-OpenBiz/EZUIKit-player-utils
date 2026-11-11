/**
 * 可被 {@link escapeHtml} 转义的输入类型。
 *
 * @remarks
 * `null` 与 `undefined` 会被转义为空字符串，`number` / `boolean` 会先转为字符串再转义。
 */
export type EscapeInput = string | number | boolean | null | undefined;
/**
 * 转义 HTML 危险字符，防止 XSS 注入。
 *
 * @remarks
 * 转义 `&`、`<`、`>`、`"`、`'`、`` ` `` 六个字符，适用于把不可信内容拼接到
 * HTML 文本节点或**带引号**的属性值中的场景。
 *
 * 注意事项：
 *
 * - 优先使用 `textContent` / `setAttribute` 等安全 API；只有在必须拼接
 *   HTML 字符串（如 `innerHTML`）时才使用本函数。
 * - 不要用于 `href`、`src`、`style`、`on*` 事件属性或 `<script>`、`<style>`
 *   标签内部，这些语境需要各自的编码规则（如 URL 编码并校验协议白名单）。
 * - 属性值必须用引号包裹，无引号属性即使转义后仍可被空格截断注入。
 *
 * @param input - 待转义的不可信内容，`null` / `undefined` 返回空字符串
 * @returns 转义后的安全字符串
 *
 * @example
 * ```typescript
 * escapeHtml('<script>alert(1)</script>');
 * // "&lt;script&gt;alert(1)&lt;/script&gt;"
 *
 * escapeHtml('" onerror="alert(1)');
 * // "&quot; onerror=&quot;alert(1)"
 *
 * // 拼接到 innerHTML
 * el.innerHTML = `<div title="${escapeHtml(title)}">${escapeHtml(text)}</div>`;
 * ```
 *
 * @see {@link unescapeHtml}
 */
export declare function escapeHtml(input: EscapeInput): string;
/**
 * 将 HTML 实体还原为原始字符，是 {@link escapeHtml} 的逆操作。
 *
 * @remarks
 * 仅还原 {@link escapeHtml} 产生的实体及其常见等价写法（如 `&#039;`、`&apos;`），
 * 不处理全部 HTML 命名实体。还原后的字符串是**不可信**内容，不要直接写入
 * `innerHTML`。
 *
 * @param input - 待还原的字符串，`null` / `undefined` 返回空字符串
 * @returns 还原后的字符串
 *
 * @example
 * ```typescript
 * unescapeHtml('&lt;b&gt;hi&lt;/b&gt;'); // "<b>hi</b>"
 * unescapeHtml(escapeHtml('a & b'));     // "a & b"
 * ```
 *
 * @see {@link escapeHtml}
 */
export declare function unescapeHtml(input: EscapeInput): string;

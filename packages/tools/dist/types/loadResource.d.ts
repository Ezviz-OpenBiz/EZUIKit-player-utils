/**
 * 动态资源类型：`js` 对应 `<script>`，`css` 对应 `<link rel="stylesheet">`。
 *
 * @since 2.0.13
 */
export type LoadResourceType = 'js' | 'css';
/**
 * {@link loadResource} 的配置项。
 *
 * @since 2.0.13
 */
export interface LoadResourceOptions {
    /**
     * 资源类型。
     *
     * @remarks
     * 缺省时按地址的 `pathname` 扩展名推断：`.css` 视为样式表，其余（含 `.js`、`.mjs`
     * 与无扩展名地址）视为脚本。查询串与哈希不参与判断，`a.css?v=1` 仍按样式表处理。
     *
     * @defaultValue 由地址扩展名推断
     */
    type?: LoadResourceType;
    /**
     * 插入元素的 `id`。
     *
     * @remarks
     * 若目标 `id` 在文档中已存在，浏览器不会报错，但后续 `getElementById` 只会命中第一个
     * 元素，因此不要用固定 `id` 反复加载不同地址。
     */
    id?: string;
    /**
     * 追加到元素上的属性，如 `crossorigin`、`integrity`、`nonce`、`referrerpolicy`。
     *
     * @remarks
     * 属性在 `src` / `href` 之后写入，因此这里可以覆盖默认地址与默认属性。
     * 值为 `null` / `undefined` 的属性会被跳过。
     */
    attributes?: Record<string, string | number | boolean | null | undefined>;
    /**
     * 脚本是否异步执行，仅对 `js` 生效。
     *
     * @remarks
     * 动态插入的 `<script>` 默认就是 `async`，这里显式设置一次以便调试时能直接看到。
     *
     * @defaultValue true
     */
    async?: boolean;
    /**
     * 加载超时时间，单位毫秒，小于等于 0 表示不限制。
     *
     * @remarks
     * 部分老版本 WebView 在断网、被运营商劫持或 CDN 卡住时，`load` / `error` 事件都可能
     * 不触发，调用方的 Promise 会一直挂起。超时后同样会移除元素并 reject。
     *
     * @defaultValue 0
     */
    timeout?: number;
    /**
     * 是否忽略缓存强制插入新元素。
     *
     * @remarks
     * 默认按「类型 + 绝对地址」去重：同地址重复调用只会插入一个元素，后续调用直接复用
     * 上一次的结果（`cached` 为 `true`）。需要重新拉取（如 CDN 发布了同名新版本）时置为
     * `true`。
     *
     * @defaultValue false
     */
    force?: boolean;
    /**
     * 插入位置。
     *
     * @remarks
     * 传 `'head'` / `'body'` 时对应 `document.head` / `document.body`；缺省插入 `head`，
     * 由 `document.head` 不可用（如 `text/html` 之外的文档）时退化为 `documentElement`。
     *
     * @defaultValue 'head'
     */
    target?: HTMLElement | 'head' | 'body';
}
/**
 * {@link loadResource} 的返回结果。
 *
 * @since 2.0.13
 */
export interface LoadResourceResult {
    /** 解析后的绝对地址 */
    url: string;
    /** 实际使用的资源类型 */
    type: LoadResourceType;
    /** 插入文档（或复用）的元素 */
    element: HTMLScriptElement | HTMLLinkElement;
    /** 是否命中缓存：文档中已存在同地址元素，或复用了本模块此前的加载结果 */
    cached: boolean;
}
/**
 * 动态插入 `js` / `css` 文件，并在加载完成后返回对应元素。
 *
 * @remarks
 * 适用于播放器按需加载解码库、皮肤样式、字幕插件等场景，省去调用方自己拼
 * `<script>` / `<link>` 并处理 `load` / `error` 的重复代码。
 *
 * 行为约定：
 *
 * - **类型推断**：不传 `type` 时按 `pathname` 扩展名判断，`.css` 为样式表，其余为脚本；
 *   查询串与哈希不参与判断。也可以用 `type` 显式指定
 * - **去重与缓存**：同「类型 + 绝对地址」只插入一个元素。文档中已存在同地址的元素
 *   （例如页面自己引入过）时直接复用，`cached` 为 `true`；加载中的重复调用共享同一个
 *   Promise。若缓存中的元素已被调用方移出文档，下次调用会重新插入
 * - **失败清理**：`error` 事件或超时都会移除元素并 reject，同时清掉缓存，允许重试
 * - **相对地址**：以 `document.baseURI` 为基准解析，返回值中的 `url` 为绝对地址
 * - **非浏览器环境**：SSR、Web Worker 下 `document` 不存在，直接 reject 而不是抛同步异常
 *
 * 需要注意 `load` 只代表资源下载并执行/解析完毕，不代表脚本里的全局变量一定已就绪；
 * 脚本自身的运行时错误同样会触发 `error` 以外的表现，调用方不要省略 `catch`。
 *
 * @param url - 资源地址，可以传单个地址或地址数组
 * @param options - 加载配置
 * @returns 加载成功后的结果；传入数组时返回结果数组，任一地址失败则整体 reject
 *
 * @example
 * ```typescript
 * // 加载脚本，地址以 .js 结尾，无需显式指定类型
 * const { element } = await loadResource('https://cdn.example.com/decoder.js', {
 *   attributes: { crossorigin: 'anonymous' },
 * });
 *
 * // 一次加载 js 与 css
 * const [js, css] = await loadResource([
 *   'https://cdn.example.com/player.js',
 *   'https://cdn.example.com/player.css',
 * ]);
 * ```
 *
 * @since 2.0.13
 */
export declare function loadResource(url: string, options?: LoadResourceOptions): Promise<LoadResourceResult>;
export declare function loadResource(url: string[], options?: LoadResourceOptions): Promise<LoadResourceResult[]>;
/**
 * 动态插入 `js` 文件，是 {@link loadResource} 固定 `type: 'js'` 的简写。
 *
 * @param url - 脚本地址
 * @param options - 加载配置，`type` 会被忽略
 * @returns 加载成功后的结果
 *
 * @example
 * ```typescript
 * await loadScript('/static/hls.js');
 * // 等价于 loadResource('/static/hls.js', { type: 'js' })
 * ```
 *
 * @since 2.0.13
 */
export declare function loadScript(url: string, options?: LoadResourceOptions): Promise<LoadResourceResult>;
/**
 * 动态插入 `css` 文件，是 {@link loadResource} 固定 `type: 'css'` 的简写。
 *
 * @param url - 样式表地址
 * @param options - 加载配置，`type` 会被忽略
 * @returns 加载成功后的结果
 *
 * @example
 * ```typescript
 * await loadStyle('/static/theme-dark.css');
 * // 等价于 loadResource('/static/theme-dark.css', { type: 'css' })
 * ```
 *
 * @since 2.0.13
 */
export declare function loadStyle(url: string, options?: LoadResourceOptions): Promise<LoadResourceResult>;

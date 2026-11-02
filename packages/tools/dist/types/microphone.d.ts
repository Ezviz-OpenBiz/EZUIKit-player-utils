/**
 * 麦克风权限状态。
 *
 * @remarks
 * - `granted`：已授权，调用 `getUserMedia` 不会弹窗
 * - `denied`：已被用户或系统策略拒绝，调用 `getUserMedia` 会立即 reject
 * - `prompt`：尚未决定，调用 `getUserMedia` 会弹窗
 * - `unknown`：当前浏览器无法查询权限状态（Safari 全系、Firefox 均不支持查询
 *   `microphone` 权限），不代表没有权限
 *
 * @since 2.0.8
 */
export type MicrophonePermissionState = 'granted' | 'denied' | 'prompt' | 'unknown';
/**
 * 麦克风设备存在状态。
 *
 * @remarks
 * - `present`：设备列表中存在 `audioinput`
 * - `absent`：设备列表非空但不含 `audioinput`，基本可以确认没有麦克风
 * - `unknown`：无法枚举设备，或设备列表为空。Safari 未授权时、Firefox 开启
 *   `resistFingerprinting` 时、Brave 等隐私浏览器都可能返回空列表，**空列表不等于没有麦克风**
 *
 * @since 2.0.8
 */
export type MicrophoneDeviceState = 'present' | 'absent' | 'unknown';
/**
 * 麦克风不可用的原因。
 *
 * @remarks
 * 按判定顺序返回首个命中的原因，`ok` 表示通过全部检查。
 *
 * - `ok`：可以尝试调用 `getUserMedia`
 * - `unsupported-environment`：非浏览器环境（SSR、Web Worker）
 * - `insecure-context`：非安全上下文，即非 `https` 且非 `localhost`。此时 Chromium 下
 *   `navigator.mediaDevices` 直接为 `undefined`
 * - `permissions-policy`：页面被嵌在 iframe 中且未声明 `allow="microphone"`
 * - `no-getusermedia`：浏览器不提供 `getUserMedia`，如 iOS 14.3 之前的 WKWebView
 * - `permission-denied`：权限已被拒绝
 * - `no-device`：确认没有麦克风输入设备
 *
 * @since 2.0.8
 */
export type MicrophoneUnavailableReason = 'ok' | 'unsupported-environment' | 'insecure-context' | 'permissions-policy' | 'no-getusermedia' | 'permission-denied' | 'no-device';
/**
 * 麦克风相关 API 的能力明细，全部为同步探测结果。
 *
 * @since 2.0.8
 */
export interface MicrophoneCapabilities {
    /** 是否处于安全上下文（`https`、`localhost` 或 `file:`） */
    secureContext: boolean;
    /** `navigator.mediaDevices` 是否存在 */
    mediaDevices: boolean;
    /** 标准 `navigator.mediaDevices.getUserMedia` 是否可用 */
    getUserMedia: boolean;
    /** 带前缀的旧版 `navigator.getUserMedia` 是否可用（老版 Android / UC 内核） */
    legacyGetUserMedia: boolean;
    /** `navigator.mediaDevices.enumerateDevices` 是否可用 */
    enumerateDevices: boolean;
    /**
     * `navigator.permissions.query` 是否存在
     *
     * @remarks
     * 仅表示 API 存在，不代表支持查询 `microphone`。实际查询结果见
     * {@link MicrophoneSupportResult.permission}
     */
    permissionsQuery: boolean;
    /** `MediaRecorder` 是否可用（需要录音时关注） */
    mediaRecorder: boolean;
    /** `AudioContext` 是否可用（需要音量检测、重采样等处理时关注） */
    audioContext: boolean;
}
/**
 * {@link checkMicrophoneSupport} 的配置项。
 *
 * @since 2.0.8
 */
export interface CheckMicrophoneSupportOptions {
    /**
     * 是否枚举设备以判断麦克风是否存在。
     *
     * @defaultValue true
     */
    checkDevice?: boolean;
    /**
     * 是否查询权限状态。
     *
     * @defaultValue true
     */
    checkPermission?: boolean;
    /**
     * 异步探测的超时时间，单位毫秒。小于等于 0 表示不限制。
     *
     * @remarks
     * 部分 Android WebView（含 X5 内核）下 `enumerateDevices()` 可能长时间不 settle，
     * 超时后对应结果降级为 `unknown`。
     *
     * @defaultValue 2000
     */
    timeout?: number;
}
/**
 * 麦克风支持情况的检测结果。
 *
 * @since 2.0.8
 */
export interface MicrophoneSupportResult {
    /**
     * 环境是否具备采集麦克风的能力。
     *
     * @remarks
     * 只看 API 与安全上下文，不含权限与设备状态。适合用来决定「要不要渲染对讲入口」。
     */
    supported: boolean;
    /**
     * 综合判定，当前调用 `getUserMedia` 是否有望成功。
     *
     * @remarks
     * 等价于 `supported` 且权限未被拒绝且确认有设备。适合用来决定「要不要真的发起采集」。
     */
    available: boolean;
    /** 导致 `available` 为 `false` 的首要原因，可用时为 `ok` */
    reason: MicrophoneUnavailableReason;
    /** 权限状态，无法查询时为 `unknown` */
    permission: MicrophonePermissionState;
    /** 麦克风设备状态，无法确认时为 `unknown` */
    device: MicrophoneDeviceState;
    /** 调用 `getUserMedia` 是否可能弹出授权框，权限状态未知时按可能弹窗处理 */
    willPrompt: boolean;
    /** 能力明细 */
    capabilities: MicrophoneCapabilities;
}
/**
 * 同步获取麦克风相关 API 的能力明细。
 *
 * @remarks
 * 纯特性探测，不调用任何采集接口，**不会触发权限弹窗**，也没有异步开销。
 *
 * @returns 能力明细
 *
 * @example
 * ```typescript
 * const caps = getMicrophoneCapabilities();
 * if (!caps.secureContext) {
 *   console.warn('请在 https 或 localhost 下使用对讲');
 * }
 * ```
 *
 * @since 2.0.8
 */
export declare function getMicrophoneCapabilities(): MicrophoneCapabilities;
/**
 * 同步判断当前环境是否具备采集麦克风的能力。
 *
 * @remarks
 * 不会触发权限弹窗，也不查询权限与设备，因此没有异步开销，适合在渲染期做分支判断，
 * 比如决定是否展示对讲按钮。需要知道具体原因或权限状态时使用
 * {@link checkMicrophoneSupport}。
 *
 * 返回 `true` 只代表「可以去尝试」，不代表一定能拿到音频流：权限可能已被拒绝、
 * 设备可能被其他应用占用、系统层面可能没有录音设备。
 *
 * @returns 具备采集能力时返回 `true`，否则返回 `false`
 *
 * @example
 * ```typescript
 * if (isMicrophoneSupported()) {
 *   renderTalkButton();
 * }
 * ```
 *
 * @since 2.0.8
 */
export declare function isMicrophoneSupported(): boolean;
/**
 * 检测麦克风支持情况，**不会触发权限弹窗**。
 *
 * @remarks
 * 检测过程只做特性探测、`navigator.permissions.query()` 与
 * `navigator.mediaDevices.enumerateDevices()`，这三类操作都不会向用户弹出授权框，
 * 全程不调用 `getUserMedia`。
 *
 * 判定顺序为：运行环境 → 安全上下文 → Permissions Policy → `getUserMedia` 能力
 * → 权限状态 → 设备存在性，命中即短路返回，能力层面不通过时不会发起任何异步探测。
 *
 * 已覆盖的兼容性差异：
 *
 * - **非安全上下文**：Chromium 在 `http` 下（`localhost` 除外）不挂载
 *   `navigator.mediaDevices`，单看 API 会误判为「浏览器不支持」，因此优先判安全上下文。
 *   `isSecureContext` 本身在 IE 与老版 Safari 不存在，已退化为协议与主机名判断
 * - **权限查询**：Chromium 支持查询 `microphone`；Safari 全系与 Firefox 会抛
 *   `TypeError`，部分老版实现为同步抛错。两处均已兜住并降级为 `unknown`
 * - **设备枚举**：未授权时 Chromium 返回 `label` 为空的占位项；Safari、开启
 *   `resistFingerprinting` 的 Firefox、Brave 等可能返回空数组。空数组判为 `unknown`
 *   而非「没有麦克风」，避免误杀
 * - **iframe**：未声明 `allow="microphone"` 时 `getUserMedia` 会以 `NotAllowedError`
 *   失败。通过非标准的 `document.featurePolicy` / `document.permissionsPolicy` 探测，
 *   仅 Chromium 可用，其他浏览器下跳过该项
 * - **旧版内核**：单独上报 `legacyGetUserMedia`，覆盖只有前缀 API 的老版 Android 与 UC 内核
 * - **iOS**：iOS 14.3 之前的 WKWebView（含微信等 App 内置浏览器）没有
 *   `getUserMedia`，由能力探测直接命中 `no-getusermedia`，无需 UA 判断
 * - **WebView 卡死**：`enumerateDevices()` 在部分 Android WebView 下可能不 settle，已加超时保护
 * - **非浏览器环境**：SSR 与 Web Worker 下不访问 `window`、`document`，返回
 *   `unsupported-environment`
 *
 * 由于权限与设备在部分浏览器下无法探知，`available` 为 `true` 仍可能在真正调用
 * `getUserMedia` 时失败，调用处必须保留 `catch`。
 *
 * @param options - 检测配置
 * @returns 检测结果，该 Promise 不会 reject
 *
 * @example
 * ```typescript
 * const result = await checkMicrophoneSupport();
 *
 * if (!result.available) {
 *   switch (result.reason) {
 *     case 'insecure-context':
 *       toast('请在 https 环境下使用对讲');
 *       break;
 *     case 'permissions-policy':
 *       toast('iframe 需要添加 allow="microphone"');
 *       break;
 *     case 'permission-denied':
 *       toast('麦克风权限已被拒绝，请在浏览器设置中开启');
 *       break;
 *     case 'no-device':
 *       toast('未检测到麦克风设备');
 *       break;
 *     default:
 *       toast('当前浏览器不支持语音对讲');
 *   }
 * }
 * ```
 *
 * @example
 * ```typescript
 * // 只做能力与权限检测, 跳过设备枚举
 * const result = await checkMicrophoneSupport({ checkDevice: false, timeout: 1000 });
 * result.willPrompt; // true 时点击对讲会弹授权框, 可先给用户一个说明
 * ```
 *
 * @since 2.0.8
 */
export declare function checkMicrophoneSupport(options?: CheckMicrophoneSupportOptions): Promise<MicrophoneSupportResult>;

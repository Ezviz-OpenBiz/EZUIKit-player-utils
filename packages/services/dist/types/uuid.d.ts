/**
 * UUID 生成（RFC 4122 v4）
 *
 * 按可用性三级降级：
 *
 * | 顺序 | 实现                     | 说明                                                          |
 * | ---- | ------------------------ | ------------------------------------------------------------- |
 * | 1    | `crypto.randomUUID()`    | 原生实现，最快；**仅在安全上下文（HTTPS / localhost）可用**   |
 * | 2    | `crypto.getRandomValues` | 密码学强度随机数手工组装；HTTP 页面下也可用                   |
 * | 3    | `Math.random()`          | 兜底，**不具密码学强度**，只适合做 DOM id 这类无安全要求的标识 |
 *
 * 之所以不能只用 `crypto.randomUUID()`：播放器会被嵌到 HTTP 页面里，
 * 那种场景下它是 `undefined`，必须有降级路径。
 *
 * @remarks 用 `crypto` 而非 `window.crypto`，以便在 worker 中也能工作（worker 里没有 `window`）。
 */
/**
 * 生成一个 v4 UUID
 *
 * @returns 36 位小写 UUID，形如 `f47ac10b-58cc-4372-a567-0e02b2c3d479`
 * @example
 * ```ts
 * import uuid from '@/utils/uuid';
 *
 * uuid(); // '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d'
 * ```
 */
declare function uuid(): string;
export default uuid;

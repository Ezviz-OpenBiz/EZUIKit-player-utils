/** 播放类型 live/rec  */
export type EzopenType = 'live' | 'rec' | string;
/** 现在仅支持 cloud  */
export type EzopenRecType = 'cloud' | string;
/** 直播的清晰度 */
export type EzopenDefinition = 'sd' | 'hd' | string;
/** ezopen 协议地址 解析后的结果 */
export interface EzopenURL {
    protocol: string;
    search?: string;
    searchParams?: Record<string, string | number>;
    pathname: string;
    origin: string;
    href: string;
    hostname: string;
    /** 设备序列号 */
    deviceSerial: string;
    /** 通道号 */
    channelNo: string;
    /** 验证码 */
    validateCode?: string;
    /** 播放类型 直播 | 回放 */
    type: EzopenType;
    /** 回放存储类型 */
    recType?: EzopenRecType;
    /** 清晰度 */
    definition?: EzopenDefinition;
    /** 1: 主码流  2：子码流   3： 复合码流 */
    streamTypeIn?: 1 | 2 | 3 | number;
}
/**
 * 解析 ezopen 协议 URL，提取设备序列号、通道号、播放类型等信息。
 *
 * @remarks
 * 支持形如 `ezopen://[验证码@]host/设备序列号/通道号.[清晰度|存储类型].类型?query` 的地址。
 * 当传入的 URL 不是 ezopen 协议时，返回空对象 `{}`。
 *
 * @param url - ezopen 协议地址
 * @returns 解析后的 {@link EzopenURL}（部分字段可选）；非 ezopen 协议时返回空对象
 * @example
 * ```ts
 * parseEzopenUrl(
 *   'ezopen://open.ys7.com/C116331000/1.cloud.rec?a=00000&b=23&c=%E4%BD%A0%E5%A5%BD%E5%95%8A',
 * );
 * ```
 */
export declare function parseEzopenUrl(url: string): Partial<EzopenURL>;
/**
 * 切换ezopen 地址配置项
 */
export interface SwitchEzpoenOptions {
    deviceSerial?: string;
    channelNo?: string;
    type?: EzopenType;
    /** 仅 rec */
    recType?: EzopenRecType;
    /** 仅 live */
    definition?: EzopenDefinition;
    search?: string;
    validateCode?: string;
}
/**
 * ezopen 协议播放地址切换。
 *
 * @remarks
 * - 不传 `type` / `recType` / `definition` / `channelNo` / `deviceSerial` 时沿用地址中解析出的值
 * - `search` 会与地址中原有的查询串合并，同名参数以 `options.search` 为准；值为空表示移除该参数
 * - `validateCode` 传空串表示移除验证码，不传则保留；验证码可能包含 `@`、`/`、`?` 等特殊字符，
 *   这里原样写入，{@link parseEzopenUrl} 能再解析回来
 * - `definition` 为 `hd` 时写入 `.hd` 段，直播与回放都适用（`1.hd.live`、`1.hd.cloud.rec`），
 *   顺序为 `.hd` 在 `.cloud` / `.local` 之前
 * - 非 ezopen 协议或解析不出必要字段的地址原样返回，不会拼出 `undefined` 片段
 *
 * @param url - ezopen 协议播放地址
 * @param options - 切换配置
 * @returns 切换后的地址；不符合 ezopen 格式时返回原地址
 *
 * @example
 * ```ts
 *   switchEzopenUrl('ezopen://open.ys7.com/C11633138/1.hd.live?a=1', {type: 'rec',recType: 'cloud',search: 'b=23&c=123423&a=00000&c=你好啊',definition: 'hd'}) // -> ezopen://open.ys7.com/C11633138/1.hd.cloud.rec?a=00000&b=23&c=%E4%BD%A0%E5%A5%BD%E5%95%8A
 *
 *   switchEzopenUrl('ezopen://open.ys7.com/C11633138/1.hd.live', {type: 'live',recType: 'cloud',search: 'b=23&c=123423', definition: 'sd'}) // -> ezopen://open.ys7.com/C11633138/1.live?b=23&c=123423
 * ```
 *
 * @since 2.0.13
 */
export declare function switchEzopenUrl(url: string, options?: SwitchEzpoenOptions): string;

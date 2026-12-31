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
 * {@link switchEzopenUrl} 的切换配置项。
 *
 * @remarks
 * 所有字段均为可选，不传时沿用原地址解析出的值；
 * `recType` 仅在 `type` 为 `rec` 时生效。
 */
export interface SwitchEzpoenOptions {
    /** 设备序列号；不传或传空串时沿用原地址的值 */
    deviceSerial?: string;
    /** 通道号；不传或传空串时沿用原地址的值 */
    channelNo?: string;
    /** 播放类型 `live`（直播）| `rec`（回放）；不传或传空串时沿用原地址的值 */
    type?: EzopenType;
    /** 回放存储类型，仅 `type` 为 `rec` 时生效；`cloud` 为云存储/云录制回放，空串表示本地回放；不传时沿用原地址的值 */
    recType?: EzopenRecType;
    /** 清晰度 `hd`（高清）| `sd`（标清）；`hd` 写入 `.hd` 段，空串或 `sd` 表示去掉 `.hd`；不传时沿用原地址的值 */
    definition?: EzopenDefinition;
    /**
     * 追加/覆盖的查询串，与地址原有参数合并，同名参数以本项为准，值为空的参数会被移除；
     * 传空串 `''` 表示清空原地址的全部查询串；不传时保留原查询串
     */
    search?: string;
    /** 访问验证码；传新值时替换，传空串 `''` 表示移除，不传则保留原验证码 */
    validateCode?: string;
}
/**
 * ezopen 协议播放地址切换。
 *
 * @remarks
 * - 不传 `type` / `recType` / `definition` / `channelNo` / `deviceSerial` 时沿用地址中解析出的值
 * - `search` 会与地址中原有的查询串合并，同名参数以 `options.search` 为准；值为空表示移除该参数；
 *   传空串 `''` 表示清空原地址的全部查询串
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

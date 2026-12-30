/**
 * @file wss 取流地址拼装器
 * @since 9.0.14 (OPOOL-11457)
 *
 * 设计要点：
 *  - 系统参数 (ssn / auth / biz / cln / stream / devecdh) 无条件写入
 *  - 业务参数 (wsParams) 命中系统参数白名单时被忽略并 warn
 *  - key / value 走 encodeURIComponent
 *  - 拼接后去除多余的 &&
 */
/**
 * 系统参数白名单：业务自定义 wsParams 命中此列表的 key 会被过滤丢弃
 *
 * 保留字含义：
 *   - ssn / auth / biz / cln / stream : 服务端参数，业务不能篡改 SDK 决策
 *   - devecdh                          : 全链路加密拼接结果，由 SDK 内部生成
 */
export declare const SYSTEM_PARAM_KEYS: readonly string[];
/**
 * 业务自定义 wsParams 入参形态：键值对对象
 */
export type WsParamsInput = Record<string, unknown> | undefined | null;
/**
 * {@link buildStreamUrl} 的入参
 */
export interface BuildStreamUrlOptions {
    /** 服务端返回的原始 wss 地址 */
    baseUrl: string;
    /** 系统参数：ssn / auth / biz / cln / stream / devecdh 等 */
    systemParams: Record<string, string | number | undefined | null>;
    /** 业务自定义参数，命中系统参数白名单的 key 会被忽略并触发 warn */
    userParams?: WsParamsInput;
}
/**
 * 过滤掉命中白名单的业务 key（防止业务覆盖系统参数）
 */
export declare function filterUserParams(userParams: Record<string, unknown>, onConflict?: (key: string) => void): Record<string, unknown>;
/**
 * 拼接 wss 取流地址
 *
 *  - 先写 base
 *  - 再追加 systemParams（无条件）
 *  - 最后追加业务 userParams（过滤白名单）
 *  - 整体走 encodeURIComponent，结果去重 &&，去掉末尾 ?/&
 *
 * @example
 *   buildStreamUrl({
 *     baseUrl: 'wss://xx.com/live?',
 *     systemParams: { ssn: 'tk', auth: 1, biz: 4, cln: 100, devecdh: '1' },
 *     userParams: { trace: 'pageA' },
 *   });
 *   // -> wss://xx.com/live?ssn=tk&auth=1&biz=4&cln=100&devecdh=1&trace=pageA
 */
export declare function buildStreamUrl(opts: BuildStreamUrlOptions): string;

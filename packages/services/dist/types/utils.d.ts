/**
 * 合并相邻两个片段（结束时间 = 下一个片段的开始时间），并统一 `EVENT_TYPE` 字段
 *
 * @param {any[]} list 回放片段
 * @param {number} timeZone 时区（小时，非法值按 0 处理）
 */
export declare function mergeTimes(list: any[], timeZone?: number): any[];
/**
 * 合并相邻两个片段相同域名，仅保留 `pickKeys` 指定的字段
 *
 * @param {any[]} list 回放片段
 * @param {string[]} pickKeys 回放片段key
 */
export declare function mergeTimesByDownloadPath(list: any[], pickKeys: string[]): any;
/**
 * 解析播放地址，获取必要的参数
 * @remarks
 * 该方法为萤石开放平台提供的解析播放地址的示例实现，实际使用时请根据自己的业务需求进行调整。
 * 具体参数说明请参考萤石开放平台文档：https://open.ys7.com/help/1414
 * @param playUrl
 * @returns
 */
export declare function parserEzvizHttpPlayUrl(playUrl: string): {
    deviceSerial: string;
    channelNo: string | number;
    quality: string | number;
    expire: string | number;
    begin: string;
    end: string;
    type: string;
    mute: string;
    code: string;
    playbackSpeed: string | number;
};

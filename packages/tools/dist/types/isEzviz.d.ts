/**
 * 判断是否为萤石播放地址。
 *
 * @remarks
 * 只校验 `?` 之前的部分，查询参数不参与判断。满足以下任一条件即视为萤石播放地址：
 *
 * - `ezopen://` 协议地址（私有流），只校验协议头
 * - `http(s)://` 标准流地址：路径包含 `/openlive/`（直播）或 `/openpb/`（回放），
 *   且文件名形如 `{设备序列号}_{通道号}_{码流类型}.flv` 或 `{设备序列号}_{通道号}_{码流类型}.m3u8`
 *
 * @param url - 待判断的播放地址
 * @returns 是萤石播放地址时返回 `true`，否则返回 `false`
 *
 * @example
 * ```typescript
 * isEzvizUrl('ezopen://open.ys7.com/BW3143164/1.hd.live'); // true
 * isEzvizUrl('https://open.ys7.com/v3/openlive/BW3143164_1_1.m3u8'); // true
 * isEzvizUrl('https://rtmp05open.ys7.com:9188/v3/openpb/BW3143164_1_1.flv?rec=local'); // true
 * isEzvizUrl('wss://aljnvip.ys7.com:20006/live?dev=BC7799091&serial=BC7799091&chn=1&ssn=dv.77ytj17830c5q9wg5kgbvu0u4tgrz9xm6zmt3j48-1sfuzv4acf-1dx57hp-g6peofs4beq3ka0bqidlo-5&auth=1&cln=100&timeZone=0&r=0.1891235998016395&stream=1'); // true
 * isEzvizUrl('wss://aljnvip.ys7.com:20006/playback?dev=BC7799091&serial=BC7799091&chn=1&ssn=dv.77ytj17830c5q9wg5kgbvu0u4tgrz9xm6zmt3j48-1sfuzv4acf-1dx57hp-g6peofs4beq3ka0bqidlo-5&auth=1&cln=100&begin=20261030T000000Z&end=20261030T235959Z&timeZone=0&recSlice=[{\"downloadPath\":\"alicloud.ys7.com:32723\",\"ownerId\":\"openteam\",\"iStorageVersion\":2,\"startTime\":1793289600000,\"endTime\":1793375999000,\"videoType\":2}]&r=0.1891235998016395&stream=1'); // true
 * isEzvizUrl('wss://aljnvip.ys7.com:20006/cloudplayback?dev=BC7799091&serial=BC7799091&chn=1&ssn=dv.77ytj17830c5q9wg5kgbvu0u4tgrz9xm6zmt3j48-1sfuzv4acf-1dx57hp-g6peofs4beq3ka0bqidlo-5&auth=1&cln=100&begin=20261030T000000Z&end=20261030T235959Z&timeZone=0&recSlice=[{\"downloadPath\":\"alicloud.ys7.com:32723\",\"ownerId\":\"openteam\",\"iStorageVersion\":2,\"startTime\":1793289600000,\"endTime\":1793375999000,\"videoType\":2}]&r=0.1891235998016395&stream=1'); // true
 * isEzvizUrl('/live?dev=BC7799091&serial=BC7799091&chn=1&ssn=dv.77ytj17830c5q9wg5kgbvu0u4tgrz9xm6zmt3j48-1sfuzv4acf-1dx57hp-g6peofs4beq3ka0bqidlo-5&auth=1&cln=100&timeZone=0&r=0.1891235998016395&stream=1'); // true
 * isEzvizUrl('/playback?dev=BC7799091&serial=BC7799091&chn=1&ssn=dv.77ytj17830c5q9wg5kgbvu0u4tgrz9xm6zmt3j48-1sfuzv4acf-1dx57hp-g6peofs4beq3ka0bqidlo-5&auth=1&cln=100&begin=20261030T000000Z&end=20261030T235959Z&timeZone=0&recSlice=[{\"downloadPath\":\"alicloud.ys7.com:32723\",\"ownerId\":\"openteam\",\"iStorageVersion\":2,\"startTime\":1793289600000,\"endTime\":1793375999000,\"videoType\":2}]&r=0.1891235998016395&stream=1'); // true
 * isEzvizUrl('/cloudplayback?dev=BC7799091&serial=BC7799091&chn=1&ssn=dv.77ytj17830c5q9wg5kgbvu0u4tgrz9xm6zmt3j48-1sfuzv4acf-1dx57hp-g6peofs4beq3ka0bqidlo-5&auth=1&cln=100&begin=20261030T000000Z&end=20261030T235959Z&timeZone=0&recSlice=[{\"downloadPath\":\"alicloud.ys7.com:32723\",\"ownerId\":\"openteam\",\"iStorageVersion\":2,\"startTime\":1793289600000,\"endTime\":1793375999000,\"videoType\":2}]&r=0.1891235998016395&stream=1'); // true
 * isEzvizUrl('https://open.ys7.com/console/setezopenlive.html'); // false
 * ```
 */
export declare function isEzvizUrl(url: string): boolean;
/**
 * 判断是否为萤石预览（直播）地址，包括私有流（ezopen）、标准流（flv/hls）和 wss/webtransport 流。
 *
 * @remarks
 * 需先满足 {@link isEzvizUrl}，再按以下规则判断（只校验 `?` 之前的部分，查询参数不参与路径判断）：
 *
 * - `ezopen://` 地址：路径以 `.live` 结尾
 * - `http(s)://` 地址：路径包含 `/openlive/`
 * - wss/webtransport 或相对路径地址：路径以 `/live` 结尾，且查询参数同时包含
 *   `dev=`、`ssn=` 和数字类型的 `stream=`
 *
 * 注意：满足域名规则但路径不含 `/openlive/` 的地址（如海外地址）虽然是萤石地址，
 * 但无法从地址本身判断是否为直播，此时会返回 `false`。
 * 这类地址可通过 `isLive` 参数由调用方显式指定。
 *
 * @param url - 待判断的播放地址
 * @param isLive - 调用方已明确知道该地址是直播时传 `true`，此时跳过地址判断直接返回 `true`，
 *   用于兜底识别规则尚未覆盖的新地址格式。传 `false` 或不传则按上述规则判断
 * @returns 是萤石直播地址时返回 `true`，否则返回 `false`
 *
 * @example
 * ```typescript
 * isEzvizLiveUrl('ezopen://open.ys7.com/BW3143164/1.hd.live'); // true
 * isEzvizLiveUrl('https://open.ys7.com/v3/openlive/llhls/BW3143164_1_1.m3u8'); // true
 * isEzvizLiveUrl('wss://aljnvip.ys7.com:20006/live?dev=BC7799091&ssn=session&stream=1'); // true
 * isEzvizLiveUrl('/live?dev=BC7799091&ssn=session&stream=1'); // true
 * isEzvizLiveUrl('ezopen://open.ys7.com/BW3143164/1.rec'); // false
 * isEzvizLiveUrl('https://open.ys7.com/v3/openpb/BW3143164_1_1.flv'); // false
 * // 无法从地址判断时，由调用方显式指定
 * isEzvizLiveUrl('https://test-ali-live.ys7.com/xxx_live/xxx-BA0844510_1_1.flv?auth_key=xxx'); // false
 * isEzvizLiveUrl('https://test-ali-live.ys7.com/xxx_live/xxx-BA0844510_1_1.flv?auth_key=xxx', true); // true
 * ```
 */
export declare function isEzvizLiveUrl(url: string, isLive?: boolean): boolean;
/**
 * 判断是否为萤石回放地址，包括私有流（ezopen）、标准流（flv/hls）和 wss/webtransport 流。
 *
 * @remarks
 * 需先满足 {@link isEzvizUrl}，再按以下规则判断（只校验 `?` 之前的部分，查询参数不参与路径判断）：
 *
 * - `ezopen://` 地址：路径以 `.rec` 结尾（如 `1.rec`、`1.cloud.rec`、`1.hd.local.rec`）
 * - `http(s)://` 地址：路径包含 `/openpb/`
 * - wss/webtransport 或相对路径地址：路径以 `/playback` 或 `/cloudplayback` 结尾，且查询参数同时包含
 *   `dev=`、`ssn=` 和数字类型的 `stream=`
 *
 * 注意：满足域名规则但路径不含 `/openpb/` 的地址（如海外回放地址，即使带有 `rec=local`、`begin`、`end` 参数）
 * 虽然是萤石地址，但无法从地址本身判断是否为回放，此时会返回 `false`。
 * 这类地址可通过 `isPlayback` 参数由调用方显式指定。
 *
 * @param url - 待判断的播放地址
 * @param isPlayback - 调用方已明确知道该地址是回放时传 `true`，此时跳过地址判断直接返回 `true`，
 *   用于兜底识别规则尚未覆盖的新地址格式。传 `false` 或不传则按上述规则判断
 * @returns 是萤石回放地址时返回 `true`，否则返回 `false`
 *
 * @example
 * ```typescript
 * isEzvizPlaybackUrl('ezopen://open.ys7.com/BW3143164/1.cloud.rec'); // true
 * isEzvizPlaybackUrl('https://open.ys7.com/v3/openpb/llhls/BW3143164_1_1.m3u8?rec=local'); // true
 * isEzvizPlaybackUrl('wss://aljnvip.ys7.com:20006/playback?dev=BC7799091&ssn=session&stream=1'); // true
 * isEzvizPlaybackUrl('/cloudplayback?dev=BC7799091&ssn=session&stream=1'); // true
 * isEzvizPlaybackUrl('ezopen://open.ys7.com/BW3143164/1.hd.live'); // false
 * isEzvizPlaybackUrl('https://open.ys7.com/v3/openlive/BW3143164_1_1.flv'); // false
 * // 无法从地址判断时，由调用方显式指定
 * isEzvizPlaybackUrl('https://test-ali-live.ys7.com/xxx_live/xxx-BA0844510_1_1.flv?rec=local&begin=20250317190802&end=20250317231056'); // false
 * isEzvizPlaybackUrl('https://test-ali-live.ys7.com/xxx_live/xxx-BA0844510_1_1.flv?rec=local&begin=20250317190802&end=20250317231056', true); // true
 * ```
 */
export declare function isEzvizPlaybackUrl(url: string, isPlayback?: boolean): boolean;

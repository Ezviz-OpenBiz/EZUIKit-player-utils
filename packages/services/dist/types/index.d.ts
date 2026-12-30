import type { EzvizDeviceCapacity, EzvizRecordMonthType, EzvizAlarmListParams, EzvizCaptureSaveParams, EzvizCreateCaptureTaskParams, EzvizSpaceListParams, ServicesOptions, EzvizDeviceInfo, EzvizVideoLevel, EzvizFetchRecItem, EzvizBackupAddress, StreamAddressBackup, IQueryVoiceParams, EzvizFetchLocalRecParams, EzvizFetchCloudRecParams, EzvizFetchCloudRecordRecParams, EzvizFetchAddressParams, EzvizFetchAddressResult, EzvizApiResponse, EzvizMetaResponse, EzvizCameraInfo, EzvizCloudInfo, EzvizVoiceItem, EzvizAlarmItem, EzvizPageList, EzvizCaptureSaveData, EzvizCaptureTaskData, EzvizSpaceListData, EzvizAppKeyData, EzvizFetchCDNAddressParams, EzvizFetchCDNRecordAddressParams, EzvizCDNAddressData, EzvizStreamInterruptInfo } from './interface';
/**
 * @packageDocumentation
 * 萤石开放平台 HTTP 接口封装（Services）
 *
 *
 * @remarks
 * - 实例按当前播放地址（`url`）解析设备与通道，并以 `${deviceSerial}_${channelNo}` 作为缓存 key
 * - 多数接口在失败时返回空对象 / 空数组等兜底值，具体见各方法 `@returns` 说明
 * - 详细使用方式见 README 与 guide/guide.md
 *
 * @example
 * ```ts
 * import { Services } from '@ezuikit/player-services';
 *
 * const services = new Services({
 *   sdkType: 'base',
 *   accessToken: 'at.xxxx',
 *   url: 'ezopen://open.ys7.com/L16120197/1.hd.live',
 * });
 *
 * const deviceInfo = await services.getDeviceInfo();
 * const wsUrl = await services.getEzopenUrl();
 * ```
 */
/**
 * 客户端自动切换清晰度
 *
 * 当设备能力集 `support_device_auto_video_level === '1'` 且当前为 ezopen 私有流时，
 * 会自动追加到清晰度列表（`level: 'auto'`），用于客户端检测卡顿后自动切档。
 */
export declare const EZVIZ_CLIENT_AUTO_VIDEO_LEVEL: EzvizVideoLevel;
/**
 * 萤石开放平台服务类
 *
 * @remarks
 * - 通过 `url` 解析当前设备与通道（`urlInfo` / `getKeyName`），设备相关接口均基于该设备通道调用
 * - 设备能力集、设备信息、清晰度列表、取流机房地址按设备通道缓存，可通过 `destroy()` 清空
 * - 支持 `get` / `post` / `put` / `delete` 通用请求，请求可被 `abortAll()` / `destroy()` 中止
 *
 * @example
 * ```ts
 * const services = new Services({
 *   sdkType: 'base',
 *   accessToken: 'at.xxxx',
 *   url: 'ezopen://open.ys7.com/L16120197/1.hd.live',
 * });
 *
 * // 获取设备能力集（自动缓存）
 * const capacity = await services.getDeviceCapacity();
 *
 * // 获取 wss 取流地址
 * const wsUrl = await services.getEzopenUrl();
 *
 * // 切换为回放地址
 * services.updateOptions({ url: 'ezopen://open.ys7.com/L16120197/1.rec?begin=20260804000000&end=20260804235959' });
 * ```
 */
declare class Services {
    /** 设备能力集缓存，key 为 {@link getKeyName} */
    deviceCapacity: Record<string, EzvizDeviceCapacity>;
    /** 设备信息缓存，key 为 {@link getKeyName} */
    deviceInfo: Record<string, EzvizDeviceInfo>;
    /** 清晰度列表缓存，key 为 {@link getKeyName} */
    videoLevelList: Record<string, EzvizVideoLevel[]>;
    /** 取流机房地址（主机房在第一个），按设备通道缓存 */
    streamAddressList: Record<string, EzvizBackupAddress[]>;
    private _options;
    private _controllers;
    /** 在途的模板请求，新请求发起前中止上一个 */
    private _templateAbortController;
    private _url;
    /**
     * 当前播放地址（外部可读，不可直接写）
     *
     * 可通过构造函数或 `updateOptions({ url })` 更新。
     */
    get url(): string;
    private set url(value);
    /**
     * 解析当前播放地址得到的参数
     *
     * 非萤石地址返回 `{}`；萤石地址包含 `deviceSerial`、`channelNo`、`type`、
     * `searchParams`（如 `begin`、`end`、`expire`、`mute`、`timeZone`、`streamTypeIn` 等）。
     */
    get urlInfo(): Partial<import("@ezuikit/utils-tools").EzopenURL>;
    /**
     * 创建 Services 实例
     *
     * @param options 配置项，见 {@link ServicesOptions}
     *
     * @example
     * ```ts
     * const services = new Services({
     *   sdkType: 'base',
     *   accessToken: 'at.xxxx',
     *   url: 'ezopen://open.ys7.com/L16120197/1.hd.live',
     * });
     * ```
     */
    constructor(options: ServicesOptions);
    /**
     * 更新配置
     *
     * @remarks
     * - 与当前配置深合并（`deepmerge`），未传入的字段保持不变
     * - 传入 `url` 时同步更新当前播放地址
     * - `baseURL` 为空时回退为 {@link DOMAIN}，末尾的 `/` 会被去掉
     *
     * @param options 需要更新的配置项
     *
     * @example
     * ```ts
     * services.updateOptions({ url: 'ezopen://open.ys7.com/L16120197/1.rec' });
     * services.updateOptions({ accessToken: 'at.new' });
     * ```
     */
    updateOptions(options: Partial<ServicesOptions>): void;
    /**
     * 统一 fetch 请求入口：拼接 baseURL、维护 AbortController 并联动外部 signal
     *
     * @param {string} url  请求地址
     * @param {RequestInit} options  请求参数
     * @private
     */
    _fetch(url: string, options?: RequestInit): Promise<Response>;
    /**
     * 发送 GET 请求
     *
     * @param url 请求地址；相对路径会拼接 `baseURL`，绝对地址原样请求
     * @param options 请求参数（`RequestInit`），可传入 `headers: null` 关闭默认请求头
     * @returns fetch 的 `Response`
     *
     * @example
     * ```ts
     * const res = await services.get('/api/service/appKey/get?checkToken=at.xxx');
     * ```
     */
    get(url: string, options?: {}): Promise<Response>;
    /**
     * 发送 POST 请求
     *
     * @param url 请求地址；相对路径会拼接 `baseURL`，绝对地址原样请求
     * @param options 请求参数（`RequestInit`），可传入 `body`、`headers`、`signal` 等
     * @returns fetch 的 `Response`
     *
     * @example
     * ```ts
     * const form = new FormData();
     * form.append('deviceSerial', 'AA123');
     * const res = await services.post('/api/lapp/device/info', { body: form });
     * ```
     */
    post(url: string, options?: {}): Promise<Response>;
    /**
     * 发送 PUT 请求
     *
     * @param url 请求地址；相对路径会拼接 `baseURL`，绝对地址原样请求
     * @param options 请求参数（`RequestInit`）
     * @returns fetch 的 `Response`
     */
    put(url: string, options?: {}): Promise<Response>;
    /**
     * 发送 DELETE 请求
     *
     * @param url 请求地址；相对路径会拼接 `baseURL`，绝对地址原样请求
     * @param options 请求参数（`RequestInit`）
     * @returns fetch 的 `Response`
     */
    delete(url: string, options?: {}): Promise<Response>;
    /**
     * 获取开放平台轻应用模板数据
     *
     * @remarks
     * - 使用 `accessToken` 或 `token.httpToken.url` 作为查询参数
     * - 移动端会兼容旧版 `btnList`：`webExpend` 置空、`expend` 改为 `webExpend`
     * - 新请求发起时会中止上一个在途的模板请求
     *
     * @see https://open.ys7.com/console/ezuikit/template.html
     *
     * @param id 开放平台轻应用模板 id
     * @returns 模板 `data`；响应中无 `meta` 或无 `data` 时返回 `null`
     *
     * @example
     * ```ts
     * const theme = await services.getThemeDataByTemplate('12345');
     * ```
     */
    getThemeDataByTemplate<T = any>(id: string): Promise<T | null>;
    /**
     * 获取设备能力集
     *
     * @see https://open.ys7.com/help/678
     *
     * @remarks
     * - 成功后按设备通道缓存到 {@link deviceCapacity}，后续调用直接返回缓存
     * - 同一设备通道的并发调用共享同一次请求（在飞 Promise 去重），请求结束后清除
     * - 设备支持自动清晰度（`support_device_auto_video_level === '1'`）且当前为 ezopen 私有流时，
     *   会在 {@link videoLevelList} 中追加客户端自动清晰度
     * - 非 200 或请求异常时降级为 `{}`
     *
     * @returns 设备能力集；失败时为空对象 `{}`
     *
     * @example
     * ```ts
     * const capacity = await services.getDeviceCapacity();
     * const canTalk = capacity.support_talk === '1' || capacity.support_talk === '3';
     * ```
     */
    getDeviceCapacity(): Promise<EzvizDeviceCapacity>;
    /** 在飞的能力集请求，key 同 {@link getKeyName} */
    private readonly _capacityPromises;
    private _fetchDeviceCapacity;
    /**
     * 获取设备信息
     *
     * @see https://open.ys7.com/help/672
     *
     * @remarks
     * - 成功后按设备通道缓存到 {@link deviceInfo}
     * - 使用 `accessToken` 或 `token.deviceToken.global`
     * - 非 200 或请求异常时返回 `{}`
     *
     * @returns 设备信息；失败时为空对象 `{}`
     *
     * @example
     * ```ts
     * const info = await services.getDeviceInfo();
     * console.log(info.deviceName, info.status);
     * ```
     */
    getDeviceInfo(): Promise<EzvizDeviceInfo>;
    /**
     * 获取设备清晰度列表
     *
     * @see https://open.ys7.com/help/1478
     *
     * @remarks
     * - 结果按 `level` 升序并缓存到 {@link videoLevelList}
     * - 仅保留 `0-6` 的清晰度（JS SDK 支持的档位），并按 `VIDEO_LEVEL_NAME` 映射 `name`
     * - 接口未返回数据时使用默认清晰度列表 {@link VIDEO_LEVEL}
     * - 当前 `url` 为标准 http 萤石地址且接口失败时返回 `[]`
     *
     * @returns 清晰度列表
     *
     * @example
     * ```ts
     * const list = await services.getDeviceSupportQuality();
     * // [{ level: 1, name: 'VIDEO_LEVEL_STANDARD', streamTypeIn: 2, ... }, ...]
     * ```
     */
    getDeviceSupportQuality(): Promise<EzvizVideoLevel[]>;
    /**
     * 镜像翻转
     *
     * @see https://open.ys7.com/help/681
     *
     * @remarks
     * 不等待接口结果，始终保持 resolve `undefined`；是否支持由设备能力集决定，
     * 即使设备支持但未报备能力集也一样不支持。
     *
     * @param command 镜像方向：`0`-上下、`1`-左右、`2`-中心
     * @returns 始终 resolve `undefined`
     *
     * @example
     * ```ts
     * await services.postDevicePtzMirror(1);
     * ```
     */
    postDevicePtzMirror(command: 0 | 1 | 2): Promise<void>;
    /**
     * 按月查询录像日历（本地存储、云存储和云录制）
     *
     * @see https://open.ys7.com/help/4329 本地存储 / 云存储
     * @see https://open.ys7.com/help/2042 云录制
     *
     * @param recType 录像类型：`-1` 云录制、`1` 云存储、`2` 本地录像、`3` 关联录像
     * @param month 查询月份，格式 `yyyy-MM`（云录制也支持 `yyyyMM` / `yyyy/MM`，内部会去掉分隔符）
     * @param spaceId 云录制空间 id，仅 `recType = -1` 时需要；不传默认查询主空间
     * @returns 有录像的日期列表，如 `["2025-08-14", "2025-08-16"]`（云录制为接口原始 `data`）；失败时为 `[]`
     *
     * @example
     * ```ts
     * const localDays = await services.getRecordMonth(2, '2026-11');
     * const cloudRecordDays = await services.getRecordMonth(-1, '2026-11', 21536);
     * ```
     */
    getRecordMonth(recType: EzvizRecordMonthType, month: string, spaceId?: string | number): Promise<string[]>;
    /**
     * 按月查询录像日历(本地存储和云存储)
     *
     * 录像日历查询 {@link https://open.ys7.com/help/4329}
     * @param recType 回放源，0-云存储和本地录像，1-云存储，2-本地录像，3-关联录像
     * @param queryMonth 查询的月份，时间格式为：yyyy-MM
     * @returns
     */
    private _getSdkCloudMonth;
    /**
     * 按月查询云录制日历查询接口 https://open.ys7.com/help/2042
     * @param spaceId 空间id,不填默认查询主空间下录像日历
     * @param month 查询的月份，时间格式为：yyyyMM / yyyy-MM / yyyy-MM
     * @returns
     */
    private _getCloudRecordMonth;
    /**
     * 获取用于上报的 appKey
     *
     * @remarks
     * - `sdkType === 'custom'` 时直接返回 `{ appKey: 'ezuikit-custom' }`，不发请求
     * - `baseURL` 为 `.ezvizlife.com` 海外域名时直接返回 `{ appKey: 'ezuikit-overseas' }`，不发请求
     * - 请求异常时返回空串 `''`
     *
     * @returns 接口原始返回 `{ meta, data: { appKey } }`；请求失败时为空串
     *
     * @example
     * ```ts
     * const res = await services.getAppKey();
     * const appKey = typeof res === 'string' ? '' : res.data?.appKey;
     * ```
     */
    getAppKey(): Promise<EzvizMetaResponse<EzvizAppKeyData> | ''>;
    /**
     * 获取指定设备的通道信息
     *
     * @see https://open.ys7.com/help/1478
     *
     * @remarks
     * 非 200 或请求异常时返回 `[]`。
     *
     * @returns 通道列表；失败时为 `[]`
     *
     * @example
     * ```ts
     * const channels = await services.getDeviceList();
     * console.log(channels[0]?.channelNo, channels[0]?.videoLevel);
     * ```
     */
    getDeviceList(): Promise<EzvizCameraInfo[]>;
    /**
     * 设置设备视频质量（清晰度）
     *
     * @see https://open.ys7.com/help/2286
     *
     * @remarks
     * - `videoLevel < 0` 时不发请求，直接返回 `{}`
     * - 传入 `clientLid` 且设备支持自动清晰度（`support_device_auto_video_level === '1'`）且当前为
     *   ezopen 私有流时，走无缝切档：表单额外携带 `clientLid` 与 `adaptive`
     * - `adaptive` 根据 `videoLevel` 与 `prevVideoLevel` 计算：升档 `'1'`、降档 `'-1'`、保持 `'0'`，
     *   未传 `prevVideoLevel` 时为空串
     * - `sdkType === 'custom'` 时表单额外携带 `accessToken` / `deviceSerial` / `localIndex`
     *
     * @param videoLevel 清晰度等级：`0`-流畅、`1`-均衡、`2`-高清、`3`-超清、`4`-极清、`5`-3K、`6`-4K
     * @param clientLid 直播取流会话标识（无缝切换用）；不传走旧逻辑（仅下发切档指令到设备）
     * @param prevVideoLevel 切换前清晰度，用于计算 `adaptive` 方向
     * @returns 接口原始返回；`videoLevel < 0` 时返回 `{}`
     *
     * @example
     * ```ts
     * await services.setVideoLevel(2);
     * // 无缝切档
     * await services.setVideoLevel(3, 'client-lid-xxx', 2);
     * ```
     */
    setVideoLevel(videoLevel: number | string, clientLid?: string, prevVideoLevel?: number | string): Promise<EzvizMetaResponse & EzvizApiResponse>;
    /**
     * 查询设备云存储信息
     *
     * @see https://open.ys7.com/help/1404
     *
     * @returns 当前通道的云存储信息（接口 `data` 的第一项）；接口失败、无数据或 `data` 非数组时为 `{}`
     *
     * @example
     * ```ts
     * const cloud = await services.getCloudInfo();
     * // status: -1-未开通，0-未激活，1-激活，2-过期
     * ```
     */
    getCloudInfo(): Promise<EzvizCloudInfo>;
    /**
     * 获取云录制截图上传地址
     *
     * @remarks
     * 使用 `accessToken` 或 `token.httpToken.url`；`fileName` 会被 `encodeURIComponent` 编码。
     *
     * @see https://open.ys7.com/help/2043
     *
     * @param fileName 截图文件名
     * @returns 接口原始返回 `{ meta, data }`
     *
     * @example
     * ```ts
     * const res = await services.getCloudUploadUrl('snapshot.jpg');
     * ```
     */
    getCloudUploadUrl(fileName: string): Promise<EzvizMetaResponse>;
    /**
     * 获取取流机房备用地址
     *
     * @remarks
     * - 机房地址按设备通道缓存在 {@link streamAddressList}，有效期为 12 小时
     * - 接口返回的机房集合与缓存不一致、或缓存已过期时，以接口结果为准
     * - 兼容海外返回的 `addr` 字段与国内的 `domain` 字段
     * - `sdkType === 'custom'` 时返回 `[0, { domain: '', port: 0, backups: [] }, []]`
     * - 接口非 200 时**不返回第三位**，调用方应保持已有列表不动，避免一次接口抖动把备用地址清空
     *
     * @returns 元组 `[地址个数, 接口原始 data, 归一化后的地址列表（主机房在第一个）]`
     *
     * @example
     * ```ts
     * const [count, raw, list] = await services.getStreamAddressList();
     * if (list) {
     *   console.log(count, list[0].domain, list[0].port);
     * }
     * ```
     */
    getStreamAddressList(): Promise<[
        number,
        Partial<StreamAddressBackup>,
        EzvizBackupAddress[]?
    ]>;
    /**
     * 获取播放地址（私有协议 ezopen 换 wss 取流地址）
     *
     * @see https://open.ys7.com/help/1414
     *
     * @remarks
     * - 传入 `url` 时同步更新当前播放地址；不传则使用实例当前 `url`
     * - `accessToken` 存在时 `needStreamToken=1`，优先使用接口返回的 `ext.token` 作为 `ssn`
     * - 未使用 `accessToken` 时使用小权限取流 token：云录制地址（含 `.cloud`、`.rec` 且 `busType=7`）
     *   取 `token.streamToken.rec`；其他地址按接口返回地址是否包含 `live` / `cloud` 取 `live` 或 `rec`
     * - 兼容海外接口返回 `{ url, token }` 对象
     * - 系统参数：`ssn`、`auth=1`、`cln`（真机移动端 `99`，其他 `100`），预览地址追加 `biz=4`；
     *   `wsParams` 经系统参数白名单过滤后追加并编码
     * - 接口返回错误码时原样返回接口结果，网络异常时返回 `''`
     *
     * @param url 可选的 ezopen 播放地址；传入时更新实例的 `url`
     * @returns wss 取流地址；接口返回错误码时原样返回接口结果；请求失败返回空串 `''`
     *
     * @example
     * ```ts
     * const wsUrl = await services.getEzopenUrl();
     * const playbackUrl = await services.getEzopenUrl('ezopen://open.ys7.com/AA123/1.rec?begin=20260804000000&end=20260804235959');
     * ```
     */
    getEzopenUrl(url?: string): Promise<string | EzvizApiResponse>;
    /**
     * 获取云录制回放片段
     *
     * @see https://open.ys7.com/help/2043
     *
     * @remarks
     * - 云录制返回的时间不换算时区，直接按时间字符串换算成秒级时间戳
     * - 返回片段会标记 `busType = 7`，并将 `istorageVersion` 映射为 `iStorageVersion`
     * - 返回结果按 `startTime` 排序并裁剪到查询区间
     * - `sdkType === 'custom'` 时把 `accessToken` / `deviceSerial` / `localIndex` 放进 query
     *
     * @param body 查询参数，见 {@link EzvizFetchCloudRecordRecParams}；`begin` / `end` 支持时间字符串和时间戳
     * @returns 回放片段列表（秒级时间戳）；失败时为 `[]`
     *
     * @example
     * ```ts
     * const list = await services.getCloudRecordTimes({
     *   begin: '20260804000000',
     *   end: '20260804235959',
     *   spaceId: 21536,
     * });
     * ```
     */
    getCloudRecordTimes(body: EzvizFetchCloudRecordRecParams): Promise<EzvizFetchRecItem[]>;
    /**
     * 获取云存储回放片段（已处理时区问题）
     *
     * @see https://open.ys7.com/help/1422
     *
     * @remarks
     * - 自动翻页（`nextFileTime`）并把接口返回的毫秒时间戳换算为秒
     * - `body.url` 存在且不是 `.cloud` 地址时按本地录像（`recType = 2`）查询
     * - 返回结果按 `startTime` 排序、按 `timeZone` 换算并裁剪到查询区间
     *
     * @param body 查询参数，见 {@link EzvizFetchCloudRecParams}；`begin` / `end` 支持时间字符串和时间戳
     * @returns 回放片段列表（秒级时间戳）；失败时为 `[]`
     *
     * @example
     * ```ts
     * const list = await services.getCloudTimes({
     *   begin: '20260804000000',
     *   end: '20260804235959',
     *   url: 'ezopen://open.ys7.com/AA123/1.cloud.rec',
     * });
     * ```
     */
    getCloudTimes(body: EzvizFetchCloudRecParams): Promise<EzvizFetchRecItem[]>;
    /**
     * 获取设备本地录像片段（已处理时区问题）
     *
     * @see https://open.ys7.com/help/3922
     *
     * @remarks
     * - 自动翻页（`hasMore` / `nextFileTime`）
     * - `streamType` 仅当设备能力集 `support_record_stream_type === '1'` 且调用方显式传入时才拼进 query
     * - 返回结果按 `timeZone`（播放地址参数优先，其次配置项）换算、按 `startTime` 排序并裁剪到查询区间
     * - `sdkType === 'custom'` 时走 `/api/lapp/video/by/time`
     *
     * @param params 查询参数，见 {@link EzvizFetchLocalRecParams}；`begin` / `end` 支持时间字符串和时间戳
     * @returns 回放片段列表（秒级时间戳）；失败时为 `[]`
     *
     * @example
     * ```ts
     * const list = await services.getLocalRecTimes({
     *   begin: '20260804000000',
     *   end: '20260804235959',
     *   streamType: 1,
     * });
     * ```
     */
    getLocalRecTimes(params: EzvizFetchLocalRecParams | EzvizFetchCloudRecParams): Promise<EzvizFetchRecItem[]>;
    /**
     * 查询默认语音列表
     *
     * @see https://open.ys7.com/help/1247
     *
     * @remarks
     * - 仅 `sdkType === 'base'` 时发起请求，否则返回空列表
     * - 使用非设备类 token（`accessToken` 或 `token.httpToken.url`）
     *
     * @param params 查询参数，见 {@link IQueryVoiceParams}
     * @returns `{ data, page }`；非 `base` 版本或接口失败时为空列表
     *
     * @example
     * ```ts
     * const { data, page } = await services.queryVoiceList({ voiceName: '欢迎', pageStart: 0, pageSize: 20 });
     * ```
     */
    queryVoiceList(params?: IQueryVoiceParams): Promise<EzvizPageList<EzvizVoiceItem>>;
    /**
     * 临时语音下发（一次性自定义语音下发到设备，不保存到语音列表）
     *
     * @see https://open.ys7.com/help/1252
     *
     * @remarks
     * - 仅 `sdkType === 'base'` 时发起请求
     * - 需要设备支持能力集 `support_talk = 1` 或 `3`
     * - `File` 且文件名以 `.wav` 结尾时原样下发，否则会重命名为 `voice_<时间戳>.wav`
     * - 非 `base` 版本返回 `{}`，请求异常时返回 `{ code: '500', msg, error }`
     *
     * @param voiceFile 语音文件，支持 wav、mp3、aac 格式，最大 20M，最长 60s
     * @param channelNo 通道号，默认取播放地址里的通道号
     * @returns 接口原始返回 `{ code, msg }`；非 `base` 版本为 `{}`，请求失败为 `{ code: '500', msg, error }`
     * @throws 当 `voiceFile` 不是 `File` / `Blob` 时抛出 `Error`
     *
     * @example
     * ```ts
     * await services.sendVoiceOnce(new Blob([audio], { type: 'audio/wav' }));
     * ```
     */
    sendVoiceOnce(voiceFile: File | Blob, channelNo?: number): Promise<EzvizApiResponse>;
    /**
     * 语音文件下发（指定设备播放已上传的语音文件）
     *
     * @see https://open.ys7.com/help/1253
     *
     * @remarks
     * - 仅 `sdkType === 'base'` 时发起请求
     * - 需要设备支持能力集 `support_talk = 1` 或 `3`
     * - 非 `base` 版本返回 `{}`，请求异常时返回 `{ code: '500', msg, error }`
     *
     * @param fileUrl 下载音频文件的 url（从 `queryVoiceList` 返回的 `fileUrl`）
     * @param channelNo 通道号，默认取播放地址里的通道号
     * @returns 接口原始返回 `{ code, msg }`；非 `base` 版本为 `{}`，请求失败为 `{ code: '500', msg, error }`
     *
     * @example
     * ```ts
     * await services.sendVoice('https://example.com/voice.wav');
     * ```
     */
    sendVoice(fileUrl: string, channelNo?: number): Promise<EzvizApiResponse>;
    /**
     * 按设备获取告警消息列表
     *
     * @see https://open.ys7.com/help/987
     *
     * @remarks
     * - 仅 `sdkType === 'base'` 时发起请求，否则返回空列表
     * - 接口非 200 时 reject 接口原始结果
     *
     * @param params 查询参数，见 {@link EzvizAlarmListParams}
     * @returns `{ data, page }`；非 `base` 版本为空列表
     * @throws 接口非 200 时 reject 接口原始返回对象
     *
     * @example
     * ```ts
     * const { data, page } = await services.getAlarmList({ pageStart: 0, pageSize: 20, status: 2 });
     * ```
     */
    getAlarmList(params?: EzvizAlarmListParams): Promise<EzvizPageList<EzvizAlarmItem>>;
    /**
     * 即时云抓拍（设备抓拍图片，支持生命周期）
     *
     * @see https://open.ys7.com/help/5235
     *
     * @param params 抓拍参数，见 {@link EzvizCaptureSaveParams}
     * @returns 接口原始返回 `{ meta, data: { picUrl, fileNodeId } }`
     *
     * @example
     * ```ts
     * const res = await services.captureSave({ resultSpaceId: 123, quality: 1 });
     * const picUrl = res.data?.picUrl;
     * ```
     */
    captureSave(params: EzvizCaptureSaveParams): Promise<EzvizMetaResponse<EzvizCaptureSaveData>>;
    /**
     * 创建抓图任务（批量 / 定时抓拍计划）
     *
     * @see https://open.ys7.com/help/1390
     *
     * @param params 任务参数，见 {@link EzvizCreateCaptureTaskParams}
     * @returns 接口原始返回 `{ meta, data: { taskId } }`
     *
     * @example
     * ```ts
     * const res = await services.createCaptureTask({
     *   resultSpaceId: 123,
     *   captureType: 2,
     *   captureInterval: 60,
     *   startTime: '20260804000000',
     *   endTime: '20260804235959',
     * });
     * ```
     */
    createCaptureTask(params: EzvizCreateCaptureTaskParams): Promise<EzvizMetaResponse<EzvizCaptureTaskData>>;
    /**
     * 查询存储空间列表（默认查询云抓拍 `cloudCapture` 空间），用于获取 `resultSpaceId`
     *
     * @see https://open.ys7.com/help/5230
     *
     * @param params 查询参数，见 {@link EzvizSpaceListParams}
     * @returns 接口原始返回 `{ meta, data: { result, lastId, pageSize, hasNext } }`
     *
     * @example
     * ```ts
     * const res = await services.getSpaceList({ pageSize: 10 });
     * const spaceId = res.data?.result?.[0]?.spaceId;
     * ```
     */
    getSpaceList(params?: EzvizSpaceListParams): Promise<EzvizMetaResponse<EzvizSpaceListData>>;
    /**
     * 获取播放地址
     *
     * @see https://open.ys7.com/help/1414
     *
     * @remarks
     * 所有参数均可选，不传时默认取自当前播放地址 / 播放器配置，默认生成标准流 LL-HLS（`protocol=5`）地址。
     * 回放时间支持时间字符串和时间戳，`playbackSpeed = 1` 时不传该参数（部分设备设置 1 会报错）。
     * 每次生成的地址有效期不变（仍从当前时间开始计算）。
     *
     * @param params 请求参数，见 {@link EzvizFetchAddressParams}
     * @returns 接口原始返回 `{ code, msg, data: { id, url, expireTime } }`；响应体解析失败时返回 `undefined`
     * @throws 请求失败（非 2xx）时抛出 `Error`
     *
     * @example
     * ```ts
     * const res = await services.getAddress({
     *   begin: '20260804000000',
     *   end: '20260804235959',
     *   playbackSpeed: 2,
     * });
     * ```
     */
    getAddress(params?: EzvizFetchAddressParams): Promise<EzvizFetchAddressResult | undefined>;
    /**
     * 获取 CDN 加速直播地址（地址有效期为当天 00:00:00 - 23:59:59）
     *
     * @remarks
     * 播放协议固定为 2，`streamName` 未传时随机生成 32 位十六进制串。
     *
     * @param params 请求参数，见 {@link EzvizFetchCDNAddressParams}
     * @returns 接口原始返回 `{ meta, data: { cdnUrl } }`
     * @since 3.2.0
     *
     * @example
     * ```ts
     * const res = await services.getCDNLiveAddress({ appName: 'myApp', quality: 1 });
     * ```
     */
    getCDNLiveAddress(params: EzvizFetchCDNAddressParams): Promise<EzvizMetaResponse<EzvizCDNAddressData>>;
    /**
     * 获取 CDN 加速回放地址（地址有效期为当天 00:00:00 - 23:59:59）
     *
     * @remarks
     * 回放时间会转换为 `recordStartTime` / `recordEndTime`，`type` 默认 1（本地录像回放）。
     *
     * @param params 请求参数，见 {@link EzvizFetchCDNRecordAddressParams}
     * @returns 接口原始返回 `{ meta, data: { cdnUrl } }`
     * @since 3.2.0
     *
     * @example
     * ```ts
     * const res = await services.getCDNRecordAddress({
     *   appName: 'myApp',
     *   begin: '20260804000000',
     *   end: '20260804235959',
     * });
     * ```
     */
    getCDNRecordAddress(params: EzvizFetchCDNRecordAddressParams): Promise<EzvizMetaResponse<EzvizCDNAddressData>>;
    /**
     * 查询直播间断流信息（仅萤石直播间地址，地址里的 `sid` 即直播间流 ID）
     *
     * @param streamId 直播间流 ID
     * @returns 接口原始返回 `{ meta, data: { intrCode } }`，`intrCode` 可作为多语言 key 取中断原因文案
     * @since 3.2.0
     *
     * @example
     * ```ts
     * const res = await services.getStreamInterruptInfo('sid-123');
     * ```
     */
    getStreamInterruptInfo(streamId: string): Promise<EzvizMetaResponse<EzvizStreamInterruptInfo>>;
    /** CDN 加速地址的公共请求：有效期固定为当天，播放协议固定为 2 */
    private _getCDNAddress;
    /** 时区偏移（小时），优先读取播放地址的 timeZone 参数，其次是配置项 timeZone；中国以外的地区设备才有 */
    private get timeZone();
    /** 时间字符串 / 时间戳 转秒级时间戳 */
    private _toSeconds;
    /** 把首尾片段裁剪到查询区间内（片段会跨天） */
    private _clampTimes;
    /**
     * 按时间查询录像片段（/api/lapp/video/by/time），自动翻页，已处理时区
     * @param recType 1-云存储，2-本地录像
     */
    private _getVideoByTime;
    /**
     * 当前设备通道缓存 key
     *
     * @returns `${deviceSerial}_${channelNo}`
     */
    get getKeyName(): string;
    /**
     * 中止所有在途请求
     *
     * @remarks
     * 对内部 `AbortController` 调用 `abort('abort fetch')` 并清空控制器列表；
     * 不会清空设备信息 / 能力集等缓存，需要同时清空请调用 {@link destroy}。
     *
     * @example
     * ```ts
     * services.abortAll();
     * ```
     */
    abortAll(): void;
    /**
     * 销毁实例
     *
     * @remarks
     * 中止在途请求，并清空能力集、设备信息、清晰度列表、取流机房地址缓存与在途能力集请求；
     * 销毁后如需继续使用请重新创建实例。
     *
     * @example
     * ```ts
     * services.destroy();
     * ```
     */
    destroy(): void;
}
export * from './interface';
export * from './constants';
export type { BuildStreamUrlOptions, WsParamsInput } from './urlBuilder';
export { Services };

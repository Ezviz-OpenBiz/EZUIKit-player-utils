/**
 * services 接口入参 / 返回类型定义
 *
 * 约定：
 * - `lapp` 接口返回 `{ code, msg, data, page? }`（见 {@link EzvizApiResponse}），`code === '200'` 表示成功
 * - `service` 接口返回 `{ meta: { code, message }, data }`（见 {@link EzvizMetaResponse}），`meta.code === 200` 表示成功
 * - 各方法失败时的兜底行为见对应方法注释与 {@link Services}
 */
/**
 * 小权限 token 集合
 *
 * 未配置 `accessToken`（或为空串）时，各接口会按接口类型从对应字段取 token：
 * - `deviceToken.video`：设备类接口（能力集、通道列表、清晰度、取流、本地录像、语音下发、告警、云抓拍等）
 * - `deviceToken.global`：`getDeviceInfo`、云录制日历 / 云录制片段
 * - `httpToken.url`：非设备类接口（模板、云录制上传地址、语音列表）
 * - `streamToken.live` / `rec`：`getEzopenUrl` 小权限取流 token
 */
export interface EzopenToken {
    /** 设备类 token */
    deviceToken?: {
        /** 视频类设备 token：取流、能力集、清晰度、语音、告警、云抓拍等 */
        video?: string;
        /** 全局类设备 token：设备信息、云录制日历与云录制片段 */
        global?: string;
    };
    /** 取流 token（`getEzopenUrl` 小权限取流使用） */
    streamToken?: {
        /** 直播取流 token */
        live?: string;
        /** 回放取流 token（本地回放 / 云存储 / 云录制） */
        rec?: string;
        /** 对讲 token（预留，当前 services 未使用） */
        talk?: string;
    };
    /** 非设备类 token */
    httpToken?: {
        /** 非设备类接口 token：模板、上传地址、语音列表等 */
        url?: string;
    };
    [key: string]: any;
}
/**
 * {@link Services} 构造与 `updateOptions` 的配置项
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
export interface ServicesOptions {
    /**
     * SDK 类型
     * - `base`：携带默认请求头（`clientType`、`accessToken`、`deviceSerial`、`localIndex`）与 `AbortSignal`
     * - 非 `base`：不携带请求头与 `signal`（云录制日历查询接口除外）
     * - `custom`：在非 `base` 基础上启用定制版逻辑（appKey、备用机房、本地录像接口等）
     */
    sdkType: string;
    /** 请求域名，默认 `https://open.ys7.com`；末尾 `/` 会自动去掉 */
    baseURL?: string;
    /** 访问令牌；为空串时按接口类型回退到 `token` 中的小权限 token */
    accessToken: string;
    /** 小权限 token 集合，见 {@link EzopenToken} */
    token?: EzopenToken;
    /** 获取 wss 取流地址（`getEzopenUrl`）时追加到表单的参数对象，非对象会被忽略 */
    ezopenParams?: Record<string, any>;
    /** 当前播放地址（ezopen 或标准流地址），用于解析 `urlInfo` / `getKeyName` 及接口默认参数 */
    url?: string;
    /** wss 取流地址追加的业务参数对象；命中系统参数白名单的 key 会被忽略 */
    wsParams?: Record<string, any>;
    /**
     * 时区偏移（小时），中国以外的地区设备才需要；播放地址里带 `timeZone` 参数时以地址为准。
     * 回放片段查询（`getLocalRecTimes` / `getCloudTimes`）按它把返回的片段时间换算回本地时间
     * @since 3.2.0
     */
    timeZone?: number;
    /** 初始清晰度列表，按当前设备通道缓存到 `videoLevelList` */
    videoLevelList?: EzvizVideoLevel[];
    /** 请求头 `clientType`，未设置时默认 `'ezuikit'` */
    clientType?: string;
    [key: string]: any;
}
/** `getRecordMonth` 的录像类型：-1 云录制、1 云存储、2 本地录像、3 关联录像 */
export type EzvizRecordMonthType = -1 | 1 | 2 | 3;
/**
 * 视频清晰度能力项
 * @deprecated
 * 对应 `EzvizDeviceCapacity.video_quality_capacity` 数组中的一项，各字段均为字符串。
 */
export interface IVideoQualityCapacity {
    /** 码流类型 */
    streamType?: string;
    /** 清晰度等级 */
    videoLevel?: string;
    /** 分辨率枚举 */
    resolution?: string;
    /** 视频码率枚举 */
    videoBitRate?: string;
    /** 最大码率 */
    maxBitRate?: string;
    [key: string]: any;
}
/**
 * 设备能力集
 *
 * 来自设备能力查询接口（https://open.ys7.com/help/678）返回的 `data`，字段名是设备侧的原始命名
 * （含下划线、大小写混用，个别字段名含 `.`），不做转换。
 *
 * @remarks
 * - 绝大多数字段是字符串形式的开关：`"1"` 支持，`"0"` 不支持；字段缺失按不支持处理。
 *   取值多于 0 / 1 的字段（如 `support_talk`、`support_wifi`）在注释里列出了各取值含义。
 * - 标注「文档未收录」的字段出现在设备实际返回里，但开放平台文档没有列出，含义由字段名推断，仅供参考。
 */
export interface EzvizDeviceCapacity {
    /** 是否支持云台上下转动 0-不支持, 1-支持 */
    ptz_top_bottom?: string;
    /** 是否支持云台左右转动 0-不支持, 1-支持 */
    ptz_left_right?: string;
    /** 是否支持云台 45 度方向转动 0-不支持, 1-支持 */
    ptz_45?: string;
    /** 是否支持云台缩放控制 0-不支持, 1-支持 */
    ptz_zoom?: string;
    /** 是否支持云台预置点 0-不支持, 1-支持 */
    ptz_preset?: string;
    /** 是否支持普通巡航 0-不支持, 1-支持 */
    ptz_common_cruise?: string;
    /** 是否支持花样巡航 0-不支持, 1-支持 */
    ptz_figure_cruise?: string;
    /** 是否支持中心镜像 0-不支持, 1-支持 */
    ptz_center_mirror?: string;
    /** 是否支持左右镜像 0-不支持, 1-支持 */
    ptz_left_right_mirror?: string;
    /** 是否支持上下镜像 0-不支持, 1-支持 */
    ptz_top_bottom_mirror?: string;
    /** 是否支持关闭镜头 0-不支持, 1-支持 */
    ptz_close_scene?: string;
    /** 是否支持焦距模式 0-不支持, 1-支持 */
    ptz_focus?: string;
    /** 云台控制方式 0-支持直连+转发云台控制, 1-支持直连云台控制, 2-支持转发云台控制 */
    support_ptz_model?: string;
    /** 是否支持云台自动复位 0-不支持, 1-支持 */
    support_ptz_auto_reset?: string;
    /**
     * 是否支持全景云台功能 0-不支持, 1-支持（C6B 等云台摄像机支持）
     *
     * 如果存在 {@link EzvizDeviceCapacity.support_fullscreen_ptz_12}，优先参考它。
     */
    support_fullscreen_ptz?: string;
    /** 是否支持全景云台功能 0-不支持, 1-支持（C6B 等云台摄像机支持，12 张全景云台图片） */
    support_fullscreen_ptz_12?: string;
    /** 是否支持水平全景 0-不支持, 1-支持 */
    support_horizontal_panoramic?: string;
    /** 是否支持垂直全景（与 `support_horizontal_panoramic` 对应）0-不支持, 1-支持 */
    support_vertical_panoramic?: string;
    /** 是否支持预置点告警联动 0-不支持, 1-支持（C6B 等云台摄像机支持） */
    support_preset_alarm?: string;
    /** 是否支持智能跟踪 0-不支持, 1-支持（C6B 等云台摄像机支持） */
    support_intelligent_track?: string;
    /** 是否支持一键聚焦 0-不支持, 1-支持（F1、F2 等变焦摄像机支持） */
    support_key_focus?: string;
    /** 支持云台（总开关），`"1"` 支持（文档未收录） */
    support_ptz?: string;
    /** 通道数量（注意是 number，其余字段多为 string）（文档未收录） */
    support_channel_number?: number;
    /** 通道类型 1-数字通道, 2-模拟通道 */
    support_chan_type?: string;
    /** 是否支持通道名称配置到设备（IPC / NVR）0-不支持, 1-支持 */
    support_modify_chan_name?: string;
    /** 是否支持修改设备加密密码 0-不支持, 1-支持 */
    support_modify_pwd?: string;
    /** 是否支持设备升级 0-不支持, 1-支持 */
    support_upgrade?: string;
    /** 是否支持用户解绑设备 0-不支持, 1-支持 reset 键解绑, 2-支持界面点击确定按钮解绑 */
    support_unbind?: string;
    /** 是否支持时区配置 0-不支持, 1-支持 */
    support_timezone?: string;
    /** 支持的语言类型，逗号分隔，如 `"ENGLISH,SIMPCN"` */
    support_language?: string;
    /**
     * 是否支持设备设置功能 0-不支持, 1-支持
     *
     * 设备设置页新增「更多配置」，该项按设备能力集实现，进入 H5 网页展现。
     */
    support_more?: string;
    /** 是否支持睡眠功能 0-不支持, 1-支持 */
    support_sleep?: string;
    /** 设备重启时间，单位秒，默认 120 */
    support_restart_time?: string | number;
    /** 是否支持通过 UserID 关联设备 0-不支持, 1-支持 */
    support_userId?: string;
    /** 是否支持关联设备 0-无关联设备, 1-关联监控点或 N1, 2-关联探测器或 A1, 3-关联监控点探测器或 R1, 4-关联多通道设备 */
    support_related_device?: string;
    /** NVR / R1 是否支持关联 IPC 存储 0-不支持, 1-支持 */
    support_related_storage?: string;
    /** 是否支持设备自动上下线 0-不支持, 1-支持 */
    support_auto_offline?: string;
    /** 是否支持设备下线通知 0-不支持, 1-支持 */
    support_device_offline_notify?: string;
    /** 是否支持通道下线通知，支持后通道下线会触发 videoloss 告警 0-不支持, 1-支持 */
    support_channel_offline_notify?: string;
    /** X3 或 N1 可以关联的通道数 */
    replay_chan_nums?: string | number;
    /** 是否支持设备跨公网配置的能力级 0-不支持, 1-支持 */
    support_sdk_transport?: string;
    /** 是否支持多画面播放 0-不支持, 1-支持（客户端使用，与设备无关） */
    support_multi_screen?: string;
    /** 是否支持蓝牙 0-不支持, 1-支持 */
    support_bluetooth?: string;
    /** 是否支持畸形矫正 0-不支持, 1-支持 */
    support_rectify_image?: string;
    /** 是否支持显微镜功能 0-不支持, 1-支持 */
    support_microscope?: string;
    /** 是否支持鱼眼模式 0-不支持, 1-支持 */
    support_fisheye_mode?: string;
    /** 是否支持客流统计 0-不支持, 1-支持 */
    support_flow_statistics?: string;
    /** 是否支持儿歌播放功能 0-不支持, 1-支持 */
    support_music?: string;
    /** 是否支持语音识别 0-不支持, 1-支持 */
    support_speech_recognition?: string;
    /** 是否支持语音闹钟功能 0-不支持, 1-支持 */
    support_voice_alarmclock?: string;
    /** 是否支持微信互联 0-不支持, 1-支持 */
    support_weixin?: string;
    /** 是否支持声源定位 0-不支持, 1-支持（`ssl` 即 sound source localization，不是 SSL 证书） */
    support_ssl?: string;
    /** 是否支持留言 0-不支持, 1-支持 */
    support_message?: string;
    /** 是否支持留言封面 0-不支持, 1-支持 */
    support_message_cover?: string;
    /** 是否支持设备灯光，`"1"` 支持（文档未收录） */
    support_device_light?: string;
    /** 支持检查设备激活状态，`"1"` 支持（文档未收录） */
    support_check_activestatus?: string;
    /** 支持远程日志上传，`"1"` 支持（文档未收录） */
    support_remoteLogUpload?: string;
    /** 支持 HiDDNS 配置，`"1"` 支持（文档未收录） */
    support_hiddns_config?: string;
    /** 支持带宽检测，`"1"` 支持（文档未收录） */
    support_bwcheck?: string;
    /** 支持 DSTP 协议，`"1"` 支持（文档未收录） */
    support_DSTP?: string;
    /** 支持 GL，`"1"` 支持，具体含义由设备侧定义（文档未收录） */
    support_GL?: string;
    /** 是否支持 WI-FI 0-不支持, 1-支持 netsdk 配置 WI-FI, 2-支持带 userId 的新 WI-FI 配置方式, 3-支持一键配置 WI-FI */
    support_wifi?: string;
    /** 是否支持 WiFi userId */
    support_wifi_userId?: string;
    /** 是否支持智能 WiFi 配网 */
    support_smart_wifi?: string;
    /** 是否支持 2.4G 无线频段 0-不支持, 1-支持 */
    'support_wifi_2.4G'?: string;
    /** 是否支持 5G 无线频段 0-不支持, 1-支持 */
    support_wifi_5G?: string;
    /**
     * 是否支持营销 WiFi，只有 `support_wifi_2.4G` 为 `"1"` 时才生效
     *
     * 0-不支持, 1-支持但不能设置营销页（X1）, 2-支持且可以设置营销页
     */
    support_wifi_portal?: string;
    /** 是否支持添加设备配置 WiFi 使用 0-不支持, 1-smartconfig+声波失败后支持 AP 配网, 2-设备默认 AP 配网 */
    support_ap_mode?: string;
    /** 是否支持声波配置（高频版本）0-不支持, 1-支持 */
    support_new_sound_wave?: string;
    /** 是否支持 P2P 模式：默认 0 表示老的 P2P 协议，1 表示该版本支持新的 P2P 协议 */
    support_p2p_mode?: string;
    /** 是否支持 NAT 组合为 3-4 的 NAT 穿透（P2PV2.1）0-不支持, 1-支持 */
    support_nat_pass?: string;
    /** 是否支持视频图像加密 0-不支持, 1-支持 */
    support_encrypt?: string;
    /** 是否支持设备远程授权获取密码 0-不支持, 1-支持 */
    support_remote_auth_randcode?: string;
    /** 是否支持走代理时自动加密「没有开启视频加密」的流 0-不支持, 1-支持 */
    support_noencript_via_antproxy?: string;
    /** 是否支持反向直连功能 0-不支持, 1-支持 */
    support_reverse_direct?: string;
    /** 是否支持查询当前预览、回放链接信息 0-不支持, 1-支持 */
    support_query_play_connections?: string;
    /** 预览取流格式传输类型 0-tcp, 1-udp，默认 0 */
    support_transfertype?: string;
    /** 是否支持自适应码流 0-不支持, 1-支持 */
    support_auto_adjust?: string;
    /** 是否支持自定义码率 0-不支持, 1-支持 */
    support_customize_rate?: string;
    /** 是否支持高清码率限制 0-不支持码率限制, 1-支持高清码率限制 */
    support_rate_limit?: string;
    /** 支持快速取流，`"1"` 支持（文档未收录） */
    support_quick_get_streaming?: string;
    /**
     * 全链路加密能力集（数组）
     * @since 9.0.14
     *
     * 元素含义：
     *   0 = 不支持（一票否决：含 0 视作全部不支持）
     *   1 = 预览全链路加密
     *   2 = 回放全链路加密
     *   3 = 对讲全链路加密
     *   4 = 套包预览  5 = 套包回放  6 = 套包对讲  7 = UDP 预览
     *
     * 服务端实测返回形态：**逗号分隔字符串**（open.ys7.com 生产验证）
     *   "1"     → 支持预览
     *   "1,2"   → 支持预览 + 回放
     *   "0"     → 明确不支持
     *   缺失    → 视作不支持（多数存量设备）
     *
     * 判定统一走 ecdhHelper.isEcdhSupported（内部按 [,，] 切分归一）
     */
    support_ecdh_v2?: string;
    /** 该设备型号是否支持云存储 0-不支持, 1-支持 */
    support_cloud?: string;
    /**
     * 该设备版本是否支持云存储 0-不支持, 1-支持，需要和 `support_cloud` 组合使用：
     *
     * - `support_cloud = 1` 且 `support_cloud_version = 1`：支持云存储
     * - `support_cloud = 1` 且 `support_cloud_version = 0`：该型号支持云存储，但当前固件版本不支持
     * - `support_cloud = 0`：该型号不支持云存储
     */
    support_cloud_version?: string;
    /** 是否支持连续云存储 0-不支持, 1-支持（与 `support_cloud` 完全无关） */
    support_continuous_cloud?: string;
    /** 是否支持存储格式化 0-不支持, 1-支持 */
    support_disk?: string;
    /** 是否支持全天录像配置开关 0-不支持, 1-支持 */
    support_fullday_record?: string;
    /** 是否支持调节回放播放速度功能 0-不支持, 1-支持（仅 IPC 支持） */
    support_replay_speed?: string;
    /** 是否支持手机拍照上传到云存储 0-不支持, 1-支持 */
    support_upload_cloud_file?: string;
    /** 支持回放时拖动定位（seek），`"1"` 支持（文档未收录） */
    support_seek_playback?: string;
    /** 支持 seek v2 版本，`"1"` 支持（文档未收录） */
    support_seek_v2?: string;
    /** 支持录像检索过滤，值为支持的过滤类型列表，逗号分隔，如 `"1,2"`（文档未收录） */
    support_record_search_filter?: string;
    /**
     * 支持本地录像按码流类型（主 / 子码流）回放，`"1"` 支持（文档未收录）
     *
     * 看起来对应主题的 `supportLocalRecordStreamType`，为 `"1"` 时本地回放才会展示码流切换控件，需确认。
     */
    support_record_stream_type?: string;
    /** 支持回放下载，`"1"` 支持（文档未收录） */
    support_replay_download?: string;
    /** 支持检索本地录像延迟，`"1"` 支持（文档未收录） */
    support_search_local_record_delay?: string;
    /** 支持停止录像（录像视频），`"1"` 支持（文档未收录） */
    support_stoprecord_video?: string;
    /** 是否支持封面抓图 0-不支持, 1-支持 */
    support_capture?: string;
    /** 是否支持对讲 0-不支持, 1-全双工, 3-半双工 */
    support_talk?: string;
    /** 对讲使用的麦克风 0-采用上面的麦克风, 1-对讲采用下面的麦克风 */
    support_talk_type?: string;
    /** 是否支持新对讲服务 0-不支持, 1-支持 */
    support_new_talk?: string;
    /** 视频播放比例，`"16-9"` 表示 16:9 分辨率，默认 `"16-9"` */
    support_resolution?: string;
    /** 视频清晰度能力列表 */
    video_quality_capacity?: IVideoQualityCapacity[];
    /** 是否支持声音开关设置 0-不支持, 1-支持 */
    support_audio_onoff?: string;
    /** 是否支持音量调节 0-不支持, 1-支持 */
    support_volumn_set?: string;
    /** 是否支持麦克风音量调节 0-不支持, 1-支持 */
    support_mcvolumn_set?: string;
    /** 是否支持红外开关 0-不支持, 1-支持 */
    support_close_infrared_light?: string;
    /** 支持系统音量开关设置，`"1"` 支持（文档未收录） */
    support_sysvolsw_set?: string;
    /** 支持宽动态图像，`"1"` 支持（文档未收录） */
    support_wide_dynamic_image?: string;
    /** 支持智能夜视，值为支持的模式 / 档位，如 `"4"`，`"0"` 不支持（文档未收录） */
    support_smart_night_vision?: string;
    /** 是否支持布撤防、活动检测开关 */
    support_defence?: string;
    /** 是否支持布撤防计划 0-不支持, 1-支持, 2-支持新的设备计划协议 */
    support_defenceplan?: string;
    /** 是否支持通道布撤防 0-不支持, 1-支持 */
    support_chan_defence?: string;
    /**
     * 防护模式 0-无防护模式（可能有活动检测，根据 `support_defence` 判断）, 1-只有防护模式,
     * 2-有防护模式（可能有活动检测，根据 `support_defence` 判断）
     *
     * 举例：A1 为 `support_protection_mode=1`、`support_defence=1`；普通 IPC 为 0 / 1；C1S 为 2 / 1。
     */
    support_protection_mode?: string;
    /** 是否支持定时切换安全功能模式 0-不支持, 1-支持 */
    support_safe_mode_plan?: string;
    /** 是否支持隐私保护 0-不支持, 1-支持 */
    support_privacy?: string;
    /** 是否支持告警声音配置 0-不支持, 1-支持 */
    support_alarm_voice?: string;
    /** 是否支持自定义语音 0-不支持, 1-支持（语音闹钟、告警声音使用） */
    support_custom_voice?: string;
    /** 是否支持主动防御功能 0-不支持, 1-主动防御按钮, 2-主动防御按钮+灯光提醒开关 */
    support_active_defense?: string;
    /** 是否支持安防灯 0-不支持, 1-支持 */
    support_alarm_light?: string;
    /** 是否支持安防灯 0-不支持, 1-支持（文档说明与 `support_alarm_light` 完全相同，疑为笔误，含义待确认） */
    support_alarm_area?: string;
    /** 是否支持温湿度告警 0-不支持, 1-支持（F2、C1S 等带温湿度传感器的摄像机支持） */
    support_temperature_alarm?: string;
    /** A1 是否支持远程消警（静音）功能 0-不支持, 1-支持 */
    support_remote_quiet?: string;
    /** 是否支持移动侦测灵敏度调节 0-不支持, 1-支持（文档只写了 0 / 1 / 2） */
    support_sensibility_adjust?: string;
    /** 是否支持移动侦测区域绘制 0-不支持, 1-支持 */
    support_motion_detect_area?: string;
    /** 是否支持人形过滤能力 0-不支持, 1-支持（C5SI 型号，设备通过智能芯片硬件来支持） */
    support_human_filter?: string;
    /** 是否支持人形检测能力 0-不支持, 1-支持（设备 + 平台服务开通，设备更新软件版本后可支持） */
    support_human_service?: string;
    /** 是否支持红外检测能力 0-不支持, 1-支持（猫眼） */
    support_pir_detect?: string;
    /** 是否支持人脸检测能力 0-不支持, 1-支持（猫眼） */
    support_face_detect?: string;
    /** 是否支持 PIR（红外）区域设置 0-不支持, 1-支持 */
    support_pir_setting?: string;
    /** 自定义语音的最大条数（文档未收录） */
    support_custom_voice_max?: string;
    /** 支持免打扰通道模式，`"1"` 支持（文档未收录） */
    support_distrub_channel_mode?: string;
    /** 是否支持 app 远程添加删除外设（探测器）0-不支持, 1-支持 */
    support_add_del_detector?: string;
    /** 是否支持修改外设（探测器）名称 0-不支持, 1-支持 */
    support_modify_detectorname?: string;
    /**
     * A1 设备是否支持单独布撤防
     *
     * 字段不存在表示不支持；存在时各外设用逗号隔开，按下面的探测器顺序排列，每个值是 32 位数值，
     * 按位标识该探测器在每种模式下是否可以设置使能：bit0 外出模式、bit1 睡眠模式、bit2 在家模式，
     * 可以设置则对应位置 1。例如 `"0,0,7,7,7,0,7,0,0,0"`。
     *
     * 探测器顺序：烟感、紧急按钮、门磁、红外、幕帘、紧急按钮、单体门磁、警号、燃气探测器、水患探测器。
     */
    support_modify_detectorguard?: string;
    /** 是否支持 IPC 与 A1 联动关系设置 0-不支持, 1-支持 */
    support_ipc_link?: string;
    /** 是否支持关联探测器 0-不支持, 1-支持 */
    support_associate_detector?: string;
    /** 是否支持 W2D 关联摄像机功能 0-不支持, 1-支持 */
    support_relation_camera?: string;
    /** NVR 是否支持白名单成员管理 0-不支持, 1-支持 */
    support_nvr_whitelist?: string;
    /** 是否支持开锁 0-不支持, 1-支持 */
    support_unlock?: string;
    /** 是否支持修改门锁用户备注名称 0-不支持, 1-支持 */
    support_modify_username?: string;
    /** 是否支持门铃呼叫能力 0-不支持, 1-支持（猫眼） */
    support_doorbell_talk?: string;
    /** 是否支持门铃声音 0-不支持, 1-支持 */
    support_doorbell_sound?: string;
    /** 是否支持门铃扩展 0-不支持, 1-支持 */
    support_chime?: string;
    /** 是否支持 `support_video_mode` 0-不支持, 1-支持（文档未给出具体含义） */
    support_video_mode?: string;
    /** 是否支持电量管理 0-不支持, 1-支持 */
    support_battery_manage?: string;
    /** 电池数量（文档未收录） */
    support_battery_number?: string;
    /** 支持设置页面智能应用 0-不支持, 1-固定 c6 设备跳转, 2-动态智能应用 */
    support_smart_app?: string;
    /** 其余设备侧新增的能力字段，原样透传 */
    [key: string]: string | number | IVideoQualityCapacity[] | undefined;
}
/**
 * 设备信息 POST /api/lapp/device/info
 * @see https://open.ys7.com/help/672
 *
 * 查询失败时为 `{}`，所以字段全部可选
 */
export interface EzvizDeviceInfo {
    /** 设备序列号 */
    deviceSerial?: string;
    /** 设备名称 */
    deviceName?: string;
    /** 设备上报名称 */
    localName?: string;
    /** 设备型号，如 CS-C2S-21WPFR-WX */
    model?: string;
    /** 在线状态：0-不在线，1-在线 */
    status?: number;
    /** 布撤防状态：具有防护能力的设备 0-睡眠 8-在家 16-外出；普通 IPC 0-撤防 1-布防 */
    defence?: number;
    /** 是否加密：0-不加密，1-加密 */
    isEncrypt?: number;
    /** 告警声音模式：0-短叫，1-长叫，2-静音 */
    alarmSoundMode?: number;
    /** 设备下线是否通知：0-不通知 1-通知 */
    offlineNotify?: number;
    /** 设备大类 */
    category?: string;
    /** 设备二级类目 */
    parentCategory?: string;
    /** 修改时间 */
    updateTime?: number;
    /** 网络类型，如有线连接 wire */
    netType?: string;
    /** 信号强度（%） */
    signal?: string;
    /** 设备风险安全等级：0-安全，大于 0 有风险，风险越高值越大 */
    riskLevel?: number;
    /** 设备 IP 地址 */
    netAddress?: string;
    [key: string]: string | number | undefined;
}
/**
 * 开放平台 lapp 接口通用返回结构（`code` 为 `'200'` 时成功）
 */
export interface EzvizApiResponse<T = any> {
    /** 返回码，`'200'` 为成功 */
    code?: string | number;
    /** 返回信息 */
    msg?: string;
    /** 返回数据 */
    data?: T;
    /** 分页信息（分页接口才有） */
    page?: EzvizPage;
    [key: string]: any;
}
/**
 * service 接口通用返回结构（`meta.code` 为 200 时成功）
 */
export interface EzvizMetaResponse<T = any> {
    meta?: {
        /** 返回码，200 为成功 */
        code?: number | string;
        /** 返回信息 */
        message?: string;
        moreInfo?: any;
    };
    /** 返回数据 */
    data?: T;
    [key: string]: any;
}
/** 分页信息 */
export interface EzvizPage {
    /** 总数 */
    total: number;
    /** 当前页（从 0 开始） */
    page: number;
    /** 分页大小 */
    size: number;
}
/**
 * 通道信息（获取指定设备的通道信息接口返回项）
 * @see https://open.ys7.com/help/1478
 */
export interface EzvizCameraInfo {
    /** 设备序列号 */
    deviceSerial: string;
    /** 关联的 IPC 序列号 */
    ipcSerial?: string;
    /** 通道号 */
    channelNo: number;
    /** 设备名称 */
    deviceName?: string;
    /** 通道名称 */
    channelName?: string;
    /** 在线状态：0-不在线，1-在线（-1 设备未上报） */
    status?: number;
    /** 是否分享：0-未分享，1-分享所有者，2-分享接受者 */
    isShared?: string;
    /** 图片地址（大图），若在萤石客户端设置封面则返回封面图片，未设置则返回默认图片 */
    picUrl?: string;
    /** 是否加密：0-不加密，1-加密 */
    isEncrypt?: number;
    /** 视频质量：0-流畅，1-均衡，2-高清，3-超清 */
    videoLevel?: number;
    /** 当前通道是否关联 IPC：true-是，false-否 */
    relatedIpc?: boolean;
    /** 是否显示：0-隐藏，1-显示 */
    isAdd?: number;
    [key: string]: any;
}
/**
 * 设备云存储信息（查询设备云存储信息接口 `data` 的第一项）
 * @see https://open.ys7.com/help/1404
 *
 * 查询失败或没有开通时为 `{}`，所以字段全部可选
 */
export interface EzvizCloudInfo {
    /** 设备序列号 */
    deviceSerial?: string;
    /** 通道号 */
    channelNo?: number;
    /** 云存储套餐总天数 */
    totalDays?: number;
    /** 云存储状态：-2-设备不支持，-1-未开通云存储，0-未激活，1-激活，2-过期 */
    status?: number;
    /** 云存储套餐有效天数 */
    validDays?: number;
    /** 云存储服务开始时间（毫秒时间戳） */
    startTime?: number;
    /** 云存储服务到期时间（毫秒时间戳） */
    expireTime?: number;
    /** 云存储服务类型 */
    serviceType?: number;
    [key: string]: any;
}
/**
 * 语音文件（查询默认语音列表接口返回项）
 * @see https://open.ys7.com/help/1247
 */
export interface EzvizVoiceItem {
    /** 语音名称 */
    voiceName: string;
    /** 下载地址，有效期 1 天 */
    fileUrl: string;
    /** 时长，单位秒 */
    duration: number;
    [key: string]: any;
}
/**
 * 告警消息列表查询参数
 * @see https://open.ys7.com/help/987
 */
export interface EzvizAlarmListParams {
    /** 告警查询开始时间（毫秒时间戳），默认今日 0 点 */
    startTime?: number;
    /** 告警查询结束时间（毫秒时间戳），默认当前时间 */
    endTime?: number;
    /** 分页起始页，从 0 开始 */
    pageStart?: number;
    /** 分页大小，默认 20，最大 50；传 0 时回退为默认值 20 */
    pageSize?: number;
    /** 告警状态：`2`-所有（默认）、`1`-已读、`0`-未读 */
    status?: number;
    /** 告警类型，默认 `-1`（全部） */
    alarmType?: number;
    [key: string]: any;
}
/**
 * 告警消息（按设备获取告警消息列表接口返回项）
 * @see https://open.ys7.com/help/987
 */
export interface EzvizAlarmItem {
    /** 告警消息 ID */
    alarmId: string;
    /** 告警源名称 */
    alarmName?: string;
    /** 告警类型 */
    alarmType?: number;
    /** 告警时间（毫秒时间戳） */
    alarmTime?: number;
    /** 通道号 */
    channelNo?: number;
    /** 告警图片是否加密：0-不加密，1-加密 */
    isEncrypt?: number;
    /** 是否已读：0-未读，1-已读 */
    isChecked?: number;
    /** 存储类型：0-无存储，1-萤石，2-百度，4-云存储；多种组合时值相加 */
    recState?: number;
    /** 预录时间，单位秒 */
    preTime?: number;
    /** 延迟录像时间，单位秒 */
    delayTime?: number;
    /** 设备序列号 */
    deviceSerial?: string;
    /** 告警图片地址 */
    alarmPicUrl?: string;
    /** 关联的告警消息 */
    relationAlarms?: any[];
    /** 拨打电话类型 */
    customerType?: string;
    /** 拨打电话信息 */
    customerInfo?: string;
    [key: string]: any;
}
/** 列表 + 分页（语音列表、告警消息列表等，services 已从接口返回体中提取） */
export interface EzvizPageList<T> {
    /** 列表数据，接口失败时为 `[]` */
    data: T[];
    /** 分页信息 */
    page: EzvizPage;
}
/**
 * 即时云抓拍参数
 * @see https://open.ys7.com/help/5235
 */
export interface EzvizCaptureSaveParams {
    /** 抓图业务存储空间 id（通过 `getSpaceList` 获取 `spaceId`），必填 */
    resultSpaceId: number | string;
    /** 视频清晰度：`0`-流畅、`1`-高清(720P)、`2`-FCIF、`3`-1080P、`4`-400w；空串或 `undefined` 时不传 */
    quality?: number | string;
    /** 通道号，默认取当前播放地址中的通道号 */
    channelNo?: number | string;
    [key: string]: any;
}
/**
 * 即时云抓拍返回数据
 * @see https://open.ys7.com/help/5235
 */
export interface EzvizCaptureSaveData {
    /** 抓拍图片下载地址 */
    picUrl: string;
    /** 文件节点 id */
    fileNodeId?: string;
    [key: string]: any;
}
/**
 * 创建抓图任务参数（批量 / 定时抓拍计划）
 * @see https://open.ys7.com/help/1390
 */
export interface EzvizCreateCaptureTaskParams {
    /** 云抓拍业务空间 id（通过 `getSpaceList` 获取 `spaceId`），必填 */
    resultSpaceId: number | string;
    /** 抓图模式：`1`-按时间点、`2`-按时间间隔，必填 */
    captureType: 1 | 2;
    /** 时间间隔（秒），`captureType = 2` 时必填 */
    captureInterval?: number;
    /** 时间点列表，格式 `yyyyMMddHHmmss`，多个用英文逗号分隔，`captureType = 1` 时必填 */
    timingPoints?: string;
    /** 开始时间，格式 `yyyyMMddHHmmss`，`captureType = 2` 时必填 */
    startTime?: string;
    /** 结束时间，格式 `yyyyMMddHHmmss`，`captureType = 2` 时必填 */
    endTime?: string;
    /** 抽帧补偿开关，默认 `false` */
    frameSwitch?: boolean;
    /** 文件 id 前缀 */
    filePrefix?: string;
    /** 视频解密密钥（加密设备必填） */
    validateCode?: string;
    [key: string]: any;
}
/**
 * 创建抓图任务返回数据
 * @see https://open.ys7.com/help/1390
 */
export interface EzvizCaptureTaskData {
    /** 抓图任务 id */
    taskId: string;
    [key: string]: any;
}
/**
 * 存储空间信息（空间列表查询接口返回项）
 * @see https://open.ys7.com/help/5230
 */
export interface EzvizSpaceInfo {
    /** 空间 id(即创建抓拍任务/即时抓拍所需的存储空间 id) */
    spaceId: number;
    /** 空间名称 */
    spaceName: string;
    /** 空间业务类型:vod-云点播,record-云录制2.0,cloudCapture-云抓拍,capture-设备抓图 */
    bizType?: string;
    /** 空间业务类型描述 */
    bizTypeDesc?: string;
    /** 过期天数,-1 表示永久 */
    expireDays?: number;
    /** 存储类型 1-标准存储 */
    storageType?: number;
    /** 是否为默认空间 0-否 1-是 */
    defaultSpace?: number;
    /** 创建时间 */
    createTime?: string;
    /** 更新时间 */
    updateTime?: string;
    [key: string]: any;
}
/**
 * 存储空间列表查询参数
 * @see https://open.ys7.com/help/5230
 */
export interface EzvizSpaceListParams {
    /** 查询开始时间，格式 `yyyy-MM-dd HH:mm:ss`，默认近 30 天 */
    startTime?: string;
    /** 查询结束时间，格式 `yyyy-MM-dd HH:mm:ss`，默认当前时间 */
    endTime?: string;
    /** 上一页最后一条空间 id，用于翻页；空串时不传 */
    lastSpaceId?: number | string;
    /** 分页大小，默认 10，范围 1-50 */
    pageSize?: number;
    /** 存储空间类型，默认 `cloudCapture`；多个类型用逗号分隔 */
    bizTypeList?: string;
    [key: string]: any;
}
/**
 * 存储空间列表查询返回数据
 * @see https://open.ys7.com/help/5230
 */
export interface EzvizSpaceListData {
    /** 空间列表 */
    result: EzvizSpaceInfo[];
    /** 当前页最后一条记录的空间 id,用于翻页 */
    lastId?: number;
    /** 当前分页大小 */
    pageSize?: number;
    /** 是否有下一页 */
    hasNext?: boolean;
    [key: string]: any;
}
/** appKey 查询返回数据 */
export interface EzvizAppKeyData {
    /** 用于上报的 appKey */
    appKey: string;
    [key: string]: any;
}
export interface EzvizVideoLevel {
    /**
     * 清晰度名称, 默认为 level 对应的语言值， 也可以自定义名称
     * 如果传入的值是 ['VIDEO_LEVEL_FLUENT', 'VIDEO_LEVEL_STANDARD', 'VIDEO_LEVEL_HEIGH', 'VIDEO_LEVEL_SUPER', 'VIDEO_LEVEL_EXTREME', 'VIDEO_LEVEL_3K', 'VIDEO_LEVEL_4k'] 等值会使用 locale 进行转换
     */
    name?: string;
    /**
     * 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 255 | auto, (7 和 255暂时不支持 )
     *
     * 清晰度 0: 流畅； 1: 标清; 2: 高清; 3: 超清; 4: 极清; 5: 3K; 6: 4K
     */
    level: number | 'auto';
    /** 主子码流  1: 主码流, 2: 子码流 （仅支持这两种） */
    streamTypeIn: 1 | 2;
    /**
     * compatible: 代表当前设备不支持清晰度列表
     */
    type?: 'compatible' | string;
    /** 标准流可以扩展 url 等数据 */
    url?: string;
    [key: string]: any;
}
/**
 * 云录制录像信息查询参数 GET /api/service/cloudrecord/video/info/list
 * @see https://open.ys7.com/help/2043
 */
export interface EzvizFetchCloudRecordRecParams {
    /** 访问令牌 */
    accessToken: string;
    /** 设备序列号 */
    deviceSerial: string;
    /** 通道号 */
    localIndex: number | string;
    /** 开始时间，格式 `YYYY-MM-DD HH:mm:ss`，不允许跨天， 内部会自动转化为 startTime */
    begin: string;
    /** 结束时间，格式 `YYYY-MM-DD HH:mm:ss`，不允许跨天， 内部会自动转化为 endTime */
    end: string;
    /** 云录制空间 ID，不传默认查询主空间 */
    spaceId?: number | string;
    [key: string]: any;
}
/**
 * 根据时间获取存储文件信息参数 POST /api/lapp/video/by/time（form-data）
 * @see https://open.ys7.com/help/1422
 */
export interface EzvizFetchCloudRecParams {
    /** 访问令牌 */
    accessToken: string;
    /** 设备序列号 */
    deviceSerial: string;
    /** 通道号 */
    channelNo: number | string;
    /** 回放源，0-系统自动选择，1-云存储，2-本地录像，默认 0 */
    recType?: 0 | 1 | 2 | '0' | '1' | '2';
    /** 开始时间（毫秒时间戳）, 内部会自动转化为 startTime */
    begin: number | string;
    /** 结束时间（毫秒时间戳），内部会自动转化为 endTime */
    end: number | string;
    /** 接口版本，传 `2.0` 支持分页：返回 `{ files, isAll, nextFileTime }`，`isAll` 为 false 时以 `nextFileTime` 作为下一页的 `startTime` 继续查询；海外接口直接返回数组，不分页 */
    version?: string;
    [key: string]: any;
}
/**
 * 设备本地录像统一查询参数 GET /api/v3/device/local/video/unify/query
 * @see https://open.ys7.com/help/3922
 */
export interface EzvizFetchLocalRecParams {
    /** 访问令牌 */
    accessToken: string;
    /** 设备序列号 */
    deviceSerial: string;
    /** 通道号，默认 1 */
    localIndex?: number | string;
    /** 开始时间（秒级时间戳），开始结束时间需在同一天, 内部会自动转化为 startTime */
    begin: number;
    /** 结束时间（秒级时间戳）, 内部会自动转化为 endTime */
    end: number;
    /** 每页个数，默认 200，最大 200；`hasMore` 为 true 时以 `nextFileTime` 作为下一页的 `startTime` 继续查询 */
    pageSize?: number;
    /** 主子码流， 仅本地回放支持 @since 3.2.0 */
    streamType?: 1 | 2;
    [key: string]: any;
}
/**
 * 获取播放地址参数 POST /api/lapp/v2/live/address/get（form-data）
 * @see https://open.ys7.com/help/1414
 *
 * 所有参数均可选，不传时默认取自当前播放地址 / 播放器配置
 */
export interface EzvizFetchAddressParams {
    /** 访问令牌，默认取播放器配置的 accessToken */
    accessToken?: string;
    /** 设备序列号，默认取当前播放地址 */
    deviceSerial?: string;
    /** 通道号，默认取当前播放地址，缺省为 1 */
    channelNo?: number | string;
    /** 地址类型：1-预览，2-本地录像回放，3-云存储录像回放；默认按当前播放地址判断（回放地址未标注 rec 时按本地录像） */
    type?: 1 | 2 | 3 | '1' | '2' | '3';
    /** 流播放协议：1-ezopen，2-hls，3-rtmp，4-flv，5-ll-hls，默认 5 */
    protocol?: 1 | 2 | 3 | 4 | 5 | '1' | '2' | '3' | '4' | '5';
    /** 设备视频加密密码，默认取当前播放地址的 code */
    code?: string;
    /** 过期时长（秒），默认按当前播放地址的 expire 计算剩余时长 */
    expireTime?: number;
    /** 视频清晰度：1-高清（主码流），2-流畅（子码流） */
    quality?: 1 | 2 | '1' | '2';
    /** 回放开始时间，支持时间字符串和时间戳，默认取当前播放地址的 begin，内部会自动转化为 startTime（yyyy-MM-dd HH:mm:ss） */
    begin?: string | number;
    /** 回放结束时间，支持时间字符串和时间戳，默认取当前播放地址的 end，内部会自动转化为 stopTime（yyyy-MM-dd HH:mm:ss）；云存储开始结束时间必须在同一天 */
    end?: string | number;
    /** 是否支持 H265：1-支持，0-不支持，默认 1；传空串 `''` 表示不传该参数（由服务端按默认处理） */
    supportH265?: 0 | 1 | '0' | '1' | '';
    /** 回放倍速，默认取当前播放地址的 playbackSpeed；传空串 `''` 表示不传该参数 */
    playbackSpeed?: number | string;
    /** 是否静音：0-非静音，1-静音，默认取当前播放地址的 mute；传空串 `''` 表示不传该参数 */
    mute?: 0 | 1 | '0' | '1' | '';
    /** 国标设备通道编号 */
    gbchannel?: string;
    [key: string]: any;
}
/**
 * 获取播放地址接口返回
 * @see https://open.ys7.com/help/1414
 */
export type EzvizFetchAddressResult = EzvizApiResponse<EzvizFetchAddressData>;
/**
 * 获取播放地址接口返回数据
 * @see https://open.ys7.com/help/1414
 */
export interface EzvizFetchAddressData {
    /** 播放地址 ID */
    id?: string;
    /** 播放地址 */
    url: string;
    /** 地址过期时间 */
    expireTime: string;
    [key: string]: any;
}
/**
 * 获取 CDN 加速直播地址的参数
 * @since 3.2.0
 */
export interface EzvizFetchCDNAddressParams {
    /** CDN 应用名（开放平台 CDN 加速配置的 appName），必填 */
    appName: string;
    /** 视频清晰度：1-高清（主码流，默认），2-流畅（子码流） */
    quality?: 1 | 2 | '1' | '2';
    /** 流名称，同一设备通道每次取流应不同；默认随机生成 32 位十六进制串 */
    streamName?: string;
    [key: string]: any;
}
/**
 * 获取 CDN 加速回放地址的参数
 * @since 3.2.0
 */
export interface EzvizFetchCDNRecordAddressParams extends EzvizFetchCDNAddressParams {
    /** 录像类型：1-本地录像回放（默认），2-云存储录像回放 */
    type?: 1 | 2 | '1' | '2';
    /** 录制片段开始时间，支持时间字符串和时间戳，开始时间和结束时间跨度最多 7 天 */
    begin: string | number;
    /** 录制片段结束时间，支持时间字符串和时间戳；不能小于等于当前时间，必须在 30 天内 */
    end: string | number;
}
/**
 * CDN 加速地址接口返回数据
 * @since 3.2.0
 */
export interface EzvizCDNAddressData {
    /** CDN 播放地址 */
    cdnUrl?: string;
    [key: string]: any;
}
/**
 * 直播间断流信息（仅萤石直播间地址，接口返回最新一次的中断原因，可能滞后）
 * @since 3.2.0
 */
export interface EzvizStreamInterruptInfo {
    /** 中断错误码，可直接作为多语言 key 取文案 */
    intrCode?: string | number;
    [key: string]: any;
}
/**
 * 回放片段
 */
export interface EzvizFetchRecItem {
    /** 片段开始时间 单位秒 */
    startTime: number;
    /** 片段结束时间 单位秒 */
    endTime: number;
    /** 存储版本，1-单文件，2-连续存储，仅在下载非云空间录像时填写 云端支持 */
    iStorageVersion?: number;
    /** 7 是云录制 云端支持 */
    busType?: number;
    /** 下载地址 云端支持 */
    downloadPath?: string;
    [key: string]: any;
}
/**
 * 取流机房地址（主机房 + 备用机房）
 */
export interface EzvizBackupAddress {
    domain: string;
    port: number;
    /** 过期时间（毫秒时间戳），过期后重新以接口结果为准 */
    expire?: number;
    [key: string]: any;
}
/**
 * 备用地址接口原始返回；海外返回的域名字段为 addr，国内为 domain
 */
export interface StreamAddressBackup {
    domain?: string;
    addr?: string;
    port: number;
    backups?: Array<Omit<StreamAddressBackup, 'backups'>>;
    [key: string]: any;
}
/**
 * 查询默认语音列表参数
 * @see https://open.ys7.com/help/1247
 */
export interface IQueryVoiceParams {
    /** 模糊匹配语音名称 */
    voiceName?: string;
    /** 分页起始页，从 0 开始 */
    pageStart?: number;
    /** 分页大小，默认 10，最大 50 */
    pageSize?: number;
    [key: string]: any;
}

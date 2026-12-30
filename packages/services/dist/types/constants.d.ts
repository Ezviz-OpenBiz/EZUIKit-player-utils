import type { EzvizVideoLevel } from './interface';
/**
 * 默认请求域名
 */
export declare const DOMAIN = "https://open.ys7.com";
/**
 * 默认清晰度列表
 *
 * streamTypeIn: 1 | 2  //  1-主码流，2-子码流
 * 能力集没有报备的都默认使用主码流，防止没有子码流
 */
export declare const VIDEO_LEVEL: EzvizVideoLevel[];
/** 清晰度 */
export declare const VIDEO_LEVEL_NAME: {
    auto: string;
    0: string;
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
    6: string;
    /** 设备端自适应 （当前码流中） */
    255: string;
};
/**
 * 开放平台接口路径
 *
 * 键名为 services 内部的方法名，值为对应的接口路径（部分包含固定 query）。
 * 可在调用 `get` / `post` 时复用，也可用于测试或 mock。
 */
export declare const API: {
    getAppKey: string;
    /** 获取单个设备信息 https://open.ys7.com/help/672 */
    getDeviceInfo: string;
    /** 获取备用地址 */
    getStreamAddressList: string;
    /** 获取设备能力集 https://open.ys7.com/help/678 */
    getDeviceCapacity: string;
    /** 设置视频清晰度 https://open.ys7.com/help/2286 */
    setVideoLevel: string;
    /** 私有协议换 wss 协议取流地址 */
    ezopen: string;
    /** 获取云录制回放片段 https://open.ys7.com/help/2043 */
    getCloudRecordTimes: string;
    /** 获取云录制文件上传地址 */
    getCloudUploadUrl: string;
    /** 获取云存储回放片段 https://open.ys7.com/help/1422 */
    getCloudTimes: string;
    /** 获取本地回放片段 https://open.ys7.com/help/3922 */
    getLocalRecTimes: string;
    /** 获取设备视频质量查询接口 https://open.ys7.com/help/1478 */
    getDeviceList: string;
    /** 镜像翻转 https://open.ys7.com/help/681 */
    ptzMirror: string;
    /** 获取设备清晰度列表 */
    getDeviceSupportQuality: string;
    getSdkCloudMonth: string;
    getCloudRecordMonth: string;
    /** 查询默认语音列表 https://open.ys7.com/help/1247 */
    queryVoiceList: string;
    /** 临时语音下发 https://open.ys7.com/help/1252 */
    sendVoiceOnce: string;
    /** 语音文件下发 https://open.ys7.com/help/1253 */
    sendVoice: string;
    /** 查询设备云存储信息 https://open.ys7.com/help/1404 */
    getCloudInfo: string;
    /** 按设备获取告警消息列表 https://open.ys7.com/help/987 */
    getAlarmList: string;
    /** 即时云抓拍(设备抓拍图片,支持生命周期) https://open.ys7.com/help/5235  */
    captureSave: string;
    /** 创建抓图任务(批量/定时抓拍计划)  https://open.ys7.com/help/1390 */
    createCaptureTask: string;
    /** 查询存储空间列表(云抓拍/设备抓图等空间) https://open.ys7.com/help/5230 */
    getSpaceList: string;
    /** 获取播放地址 https://open.ys7.com/help/1414 */
    getAddress: string;
    /** 获取 CDN 加速直播地址 */
    getCDNLiveAddress: string;
    /** 获取 CDN 加速回放地址 */
    getCDNRecordAddress: string;
    /** 查询直播间断流信息（仅萤石直播间地址，单用户 QPS 限制 5 次/秒） */
    getStreamInterruptInfo: string;
};

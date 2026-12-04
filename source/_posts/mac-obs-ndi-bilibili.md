---
title: 用 Mac 接索尼 A7M5，在 Windows 直播姬预览 1080p60
date: 2026-12-04 23:15:59
updated: 2026-12-04 23:15:59
categories:
  - 摄影
tags:
  - macOS
  - OBS
  - NDI
  - 索尼
description: 用 Mac 接索尼 A7M5，经 NDI 把画面和声音送到 Windows 直播姬。记录一次能发现信号却收不到帧的排查，以及 1080p60 本地录像的拍手同步实测。
---

我想在 Mac 上接索尼 A7M5，也想随时切到桌面演示。手边正好有一台 Windows 电脑，于是让 Mac 上的 OBS 负责取景、收音和切场景，把合成好的画面经局域网交给 Windows 上的 B 站直播姬。整套配置可以在开播前验完。最后我用直播姬录了 13 秒拍手视频，拿到了实际分辨率、码率，也看出了几十毫秒的音画偏差。

## 先让两台电脑看到同一幅画面

Mac 上用的是 Apple Silicon 版 OBS Studio 33.0.3、DistroAV 6.2.2 和 NDI Runtime 6.4.0.2。DistroAV 是给 OBS 增加 NDI 收发功能的插件，它的官方 Homebrew 安装项会带上 Runtime。安装时如果 macOS 请求管理员认证，在本机确认即可。[DistroAV 安装说明](https://github.com/DistroAV/DistroAV#installation)

```sh
brew install --cask obs
brew tap distroav/tap
brew trust distroav/tap
brew install --cask distroav/tap/distroav
```

1. 在 Mac OBS 的「设置 → 视频」里，把基础画布和输出都设为 **1920×1080**，帧率选 **60**。打开「工具」里的 DistroAV 输出设置，勾选 **Main Output**，取名 `Mac-Live`。先放一段带提示音的动态测试图，接收端就有了明确的参照。
2. Windows 安装 NDI Tools 和哔哩哔哩直播姬。我用的是 NDI Tools 6.4.0.2、直播姬 8.17.1。先在 **NDI Studio Monitor** 中选择名称带 `(Mac-Live)` 的源，看到动态图并听到声音，再打开直播姬。[NDI Tools](https://ndi.video/tools/) · [直播姬下载](https://live.bilibili.com/liveHime)
3. 在直播姬添加「窗口捕捉」，选择 Studio Monitor。声音另走一路：Studio Monitor 播放到哪个 Windows 设备，直播姬的「系统声音」就采集哪个设备。我这里两边都选显示器的 HDMI 音频输出。

### 能找到 Mac-Live，却一直是黑屏

我遇到的第一个问题很容易误判。Windows 指定 Mac 的局域网地址后，已经能列出 `Mac-Live`，但接收测试里视频帧和音频块都是 **0**。Mac 上 OBS 的日志同时显示主输出已启动。进一步查看连接，Windows 到 Mac 的发现连接已经建立，Mac 向 Windows 发起的反向媒体连接却一直等不到应答。

我用同一个信号源对比接收方式。切到**单 TCP** 后，当时的 720p30 测试源在 10 秒里收到了 **301 帧视频、468 个音频块**。后来切到 1080p60，20 秒收到了 1200 帧。这个结果足以让我保留单 TCP；具体是哪一层拦住了反向连接，这次没有定论。

如果遇到相同现象，可以先在 Windows 的 **NDI Access Manager** 中把 Mac 的局域网地址加入 External Sources。若已经发现源却仍是零帧，再试单 TCP 接收。下面是我在 Windows 上验证过的配置片段，文件位置是 `C:\ProgramData\NDI\ndi-config.v1.json`。已有配置时只合并对应字段，并把示例地址换成自己的 Mac 地址。退出并重新打开 Studio Monitor 后再测。这是 Windows 上的 NDI 接收设置，也会影响读取该配置的其他 NDI 程序。[NDI 配置文件说明](https://docs.ndi.video/all/developing-with-ndi/sdk/configuration-files)

```json
{
  "ndi": {
    "networks": { "ips": "192.168.1.20" },
    "tcp": { "recv": { "enable": false } },
    "rudp": { "recv": { "enable": false } },
    "unicast": { "recv": { "enable": false } }
  }
}
```

这里的 `tcp.recv` 控制的是 **multi-TCP**。关闭这三种可选传输后，这次接收走的是单 TCP。排查过程中没有关闭防火墙，也没有改路由器。

## 接入 A7M5，分清收音和监听

A7M5 切到 USB 流式传输，接 Mac。要用 1080p，我用的是相机的 **USB PORT 1**；索尼要求电脑端和线材也支持 SuperSpeed USB 5 Gbps。接到 PORT 2 或使用 USB 2.0 连接，即使菜单里选了 1080p，相机实际也会降到 720p。这次直接读取 Mac 上相机的当前视频流，得到 **1920×1080、约 60 fps**。[索尼 A7M5 USB 流式传输说明](https://helpguide.sony.net/ilc/2540/v1/zh-cn/contents/211h_usb_streaming.html)

| 要送进直播姬的内容 | Mac OBS 中的来源 |
| --- | --- |
| 相机画面 | 添加「视频采集设备」，选 `ILCE-7M5` |
| 相机收的人声 | 添加一条「音频输入采集」，明确选 `ILCE-7M5`。Mac 将它识别为 48 kHz 双声道 USB 输入 |
| Mac 桌面和应用声音 | 添加「macOS 屏幕采集」，选择主显示器，在系统设置中允许 OBS 录制屏幕与系统音频。可以勾选隐藏 OBS 窗口，避免预览套预览 |

我一开始戴着连 Mac 的 AirPods，以为相机没声音。实际看 OBS 混音器，对着相机说话时，「音频输入采集」已经有电平；这条源没有开启本机监听，声音照样进了 NDI。想直接听相机收了什么，可以把有线耳机插在相机的耳机口。想听 Windows 收到了什么，就把耳机接 Windows，并让 Studio Monitor 的播放设备和直播姬的系统声音都指向这副耳机。要用 AirPods 的麦克风讲话，则在 OBS 现有的音频输入源里把设备换成 AirPods。

窗口捕捉还会把 Studio Monitor 自己的界面一起带进直播姬。我的预览左边曾多出一条音量表，底部还有上一次录制的计时。在 Studio Monitor 里隐藏窗口边框、关闭 **VU Meter**、让屏幕控制栏自动隐藏，再回直播姬核对，画面就干净了。隐藏音量表后，系统声音仍然正常。[Studio Monitor 使用说明](https://docs.ndi.video/all/using-ndi/ndi-tools/ndi-tools-for-windows/studio-monitor)

## 用直播姬的本地录像做最后一次检查

Windows 接收窗口的标题已经显示 `1080/60p` 时，我发现**直播姬自己的输出还在 30 帧**。在「直播设置 → 视频」里确认 1920×1080、60 帧，把视频目标码率从 3000 调到 **6000 kbps**，点「确定」保存。我回读了配置，确认这三个值都已生效。

最后，在直播姬预览下方点击白色摄像机图标开始**本地录制**。把双手放在镜头里，间隔几秒拍一次，再点同一图标停止。用这段文件检查，连 Windows 的窗口捕捉和声音采集也一起测到了。

| 本地 MP4 | 实测结果 |
| --- | --- |
| 时长 | 13.03 秒 |
| 视频 | H.264，1920×1080，780 帧，标称 60 fps |
| 视频平均码率 | 约 6.45 Mbps |
| 音频 | AAC，48 kHz，立体声，约 254 kbps |
| 文件总平均码率 | 约 6.70 Mbps，含音频与封装 |

检查自己的录像时，可以直接读文件。下面的 `bit_rate` 单位是 bit/s，视频流的值和整个文件的值要分开看。

```sh
ffprobe -v error -count_frames \
  -show_entries 'stream=codec_type,codec_name,width,height,avg_frame_rate,nb_read_frames,sample_rate,channels,bit_rate:format=duration,bit_rate' \
  -of json '直播姬本地录像.mp4'
```

我把双手合拢的几帧与音轨里的拍手瞬间逐个对齐。这段录像里**声音大约晚了 30～70 毫秒**，折合约 2～4 帧。手移动得快，接触边缘有运动模糊，所以只记下范围，没有据此调整同步偏移。到这一步，A7M5 采集、NDI 传输和直播姬本地编码都验证过了。整次测试停在预览，观众端的转码效果还要等实际开播才能知道。

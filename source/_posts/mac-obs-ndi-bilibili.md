---
title: 用 Mac 接索尼 A7M5，在 Windows 直播姬预览 1080p60
date: 2026-12-04 23:15:59
updated: 2026-12-04 23:56:01
categories:
  - 摄影
tags:
  - macOS
  - OBS
  - NDI
  - 索尼
description: 通过 Wi-Fi 或 USB 将索尼 A7M5 的画面和声音接入 Mac OBS，再通过 NDI 送到 Windows 哔哩哔哩直播姬，以 1080p60 预览和本地录制。
---

## 1. 安装软件，设置 Mac OBS

1. 将 Mac 和 Windows 电脑接入同一个局域网。在 Mac 的「系统设置 → 网络」中点开当前连接，记下 Mac 的局域网 IP 地址。下文以 `192.168.1.20` 为例，配置时换成自己的地址。
2. 在装有 Homebrew 的 Mac 上运行以下命令，安装 OBS Studio 和 DistroAV 插件。插件的安装项会一并安装 NDI Runtime。[DistroAV 安装说明](https://github.com/DistroAV/DistroAV#installation)

   ```sh
   brew install --cask obs
   brew tap distroav/tap
   brew trust distroav/tap
   brew install --cask distroav/tap/distroav
   ```

3. 打开 OBS，在「设置 → 视频」中将基础画布和输出分辨率都设为 **1920×1080**，常用帧率选 **60**。在「设置 → 音频」中选择 **48 kHz、立体声**。
4. 在 Windows 安装 NDI Tools 和哔哩哔哩直播姬。[NDI Tools 下载](https://ndi.video/tools/) · [直播姬下载](https://live.bilibili.com/liveHime)

## 2. 将相机画面和声音接入 OBS

选择 Wi-Fi 或 USB 接入相机，完成其中一组步骤后继续第 3 节。

### Wi-Fi 接入

1. 将 A7M5 连到 Mac 所在的局域网。在 Mac OBS 中新建「无线相机」场景，点「来源 → ＋ → 媒体源」，取消勾选「本地文件」。
2. 在「输入」中填入 `srt://192.168.1.20:10000?mode=listener&latency=200000`，将 IP 换成 Mac 的局域网地址。「输入格式」填 `mpegts`，点「确定」，保持该场景打开。OBS 会在端口 `10000` 等待相机连接。
3. 用蓝牙将手机与相机配对，在索尼 Creators’ App 中为相机配置 SRT 传输目的地。主机填 Mac 的局域网地址，端口填 `10000`。示例地址对应无口令的局域网连接。若使用 SRT 加密，请在两端设置相同的加密方式和口令。
4. 在相机上打开「菜单 → 网络 → 流式传输 → 网络流式传输」，将输出影像质量设为 **HD（1080p）、60p**，开启流式传输。屏幕显示「流式传输：待机」后，按控制拨轮中央，直到显示「流式传输：输出」。[索尼网络流式传输指南](https://helpguide.sony.net/ilc/2540/v1/zh-cn/contents/221h_network_streaming.html)
5. 在 OBS 预览中确认能看到镜头画面。对着相机说话，确认混音器中「媒体源」的电平随声音跳动。无线模式的画面和相机声音都从这条媒体源进入 OBS。

### USB 接入

1. 用支持 **SuperSpeed USB 5 Gbps** 的数据线，将相机的 **USB PORT 1** 接到 Mac 上支持该速率的 USB 端口。在相机中选择「USB 流式传输」，输出设为 **HD（1080p）、60p**。[索尼 USB 流式传输指南](https://helpguide.sony.net/ilc/2540/v1/zh-cn/contents/211h_usb_streaming.html)
2. 在 OBS 新建「USB 相机」场景。点「来源 → ＋ → 视频采集设备」，选择 `ILCE-7M5`，分辨率选 **1920×1080**。按 macOS 提示允许 OBS 使用摄像头和麦克风。
3. 在同一场景点「来源 → ＋ → 音频输入采集」，设备也选 `ILCE-7M5`。对着相机说话，确认这条输入的电平随声音跳动。

需要切换到 Mac 桌面时，另建「桌面」场景，添加「macOS 屏幕采集」，选择显示器并启用音频采集。在 macOS「系统设置 → 隐私与安全性」中允许 OBS 录制屏幕与系统音频。

## 3. 通过 NDI 将 OBS 画面送到 Windows

1. 在 Mac OBS 中选中要输出的场景。打开「工具 → DistroAV NDI 设置」，勾选 **Main Output**，名称填 `Mac-Live`，保存。
2. 在 Windows 打开 **NDI Access Manager**，在 **External Sources** 中加入 Mac 的局域网地址并保存。如需指定单 TCP 接收，先按本节末尾的配置保存。再打开 **NDI Studio Monitor**，在来源菜单中选择 Mac 名下的 `Mac-Live`，确认预览中出现所选场景。
3. 在 Studio Monitor 中选择用于播放声音的 Windows 设备，例如显示器的 HDMI 音频输出或有线耳机。记下设备名称，下一步在直播姬里选同一个。
4. 在 Studio Monitor 中隐藏窗口边框，关闭 **VU Meter**，启用控制栏自动隐藏，将鼠标移出画面。[Studio Monitor 使用说明](https://docs.ndi.video/all/using-ndi/ndi-tools/ndi-tools-for-windows/studio-monitor)

**可选：指定单 TCP 接收。** 退出 Studio Monitor，在 Windows 的 `C:\ProgramData\NDI\ndi-config.v1.json` 中合并以下字段，保留已有的其他配置。保存后重新打开 Studio Monitor，选择 `Mac-Live`。[NDI 配置文件说明](https://docs.ndi.video/all/developing-with-ndi/sdk/configuration-files)

```json
{
  "ndi": {
    "tcp": { "recv": { "enable": false } },
    "rudp": { "recv": { "enable": false } },
    "unicast": { "recv": { "enable": false } }
  }
}
```

## 4. 配置直播姬并本地预览

1. 在 Windows 打开直播姬，添加「窗口捕捉」，选择标题含 `Mac-Live` 的 Studio Monitor 窗口。将画面铺满直播姬画布。
2. 在直播姬的「系统声音」中，选择第 3 节设置的播放设备。对着相机说话，或在桌面场景中播放一段带声音的视频。
3. 打开「直播设置 → 视频」，输出分辨率选 **1920×1080**，帧率选 **60**，视频目标码率填 **6000 kbps**，点「确定」。
4. 保持在预览页，点预览下方的白色摄像机图标开始本地录制。在镜头前拍手几次，再点同一图标停止。回放录像，确认画面铺满、拍手声与动作对应，并在文件属性中核对 **1920×1080、60 fps**。

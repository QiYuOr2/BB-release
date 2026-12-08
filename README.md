# BB — FGO 自动刷本工具

[![Latest Release](https://img.shields.io/github/v/release/QiYuOr2/BB-release?style=flat-square&label=最新版本)](https://github.com/QiYuOr2/BB-release/releases/latest)
[![Platform](https://img.shields.io/badge/平台-Windows%2010%2F11%20(x64)-0078D6?style=flat-square)](https://github.com/QiYuOr2/BB-release/releases)

基于 Go 与 [mygo](https://github.com/egoist/mygo) 编写的 Windows 端 Fate/Grand Order（国服）自动刷本工具。本仓库用于官方二进制发布、安装包分发与签名自动更新。

> 仅在本地执行外部图像识别与输入模拟（截屏 → 纯 Go 模板匹配 → 模拟点击/滑动），**不注入游戏进程、不读写内存、不修改客户端、不拦截网络通信**。

---

## 界面预览

### 默认（简洁纯平）与设置页

| 默认 · 自动战斗 | 设置、主题切换与检查更新 |
| :---: | :---: |
| ![默认简洁纯平主题](docs/screenshots/tactile-light.png) | ![设置页](docs/screenshots/settings.png) |

### Samurai Remnant（和风墨青）

| 深色 · 自动战斗 | 浅色 · 自动战斗 |
| :---: | :---: |
| ![Samurai Remnant 深色主题](docs/screenshots/samurai-dark.png) | ![Samurai Remnant 浅色主题](docs/screenshots/samurai-light.png) |

### EXTRA Record（深海蓝金）

| 深色 · 自动战斗 | 浅色 · 自动战斗 |
| :---: | :---: |
| ![EXTRA Record 深色主题](docs/screenshots/extra-dark.png) | ![EXTRA Record 浅色主题](docs/screenshots/extra-light.png) |

---

## 核心特性

- **四条独立设备通道**：雷电高速接口、ADB、MuMu 高速接口、Win32 窗口（各通道独立报错，不静默降级；ADB / MuMu 支持卡死自动重启）。
- **零依赖纯 Go 识图**：无需 Python / OpenCV，内置核心战斗、助战与自由本模板，支持战斗进度续关、助战自动切职阶与列表更新、常规/冠位 3 槽礼装及满破/宝具/好友复合匹配。
- **动态编排与智能出卡**：1×6 编队与 1–N 动态回合编排（支持多次换人、宝具/技能回合末退场推演、宝具顺位与每回合独立出卡覆盖）；自动计入已选宝具色卡凑三同色连携，内置部分从者宝具回合选卡策略。
- **刷本与清自由本**：支持「连续战斗」与「清自由本」（适配普通 2D 地图、竖高地图与 2.7 九层分层地图），自动补体力、满羁绊停止、防卡死留证及 BBchannel 配置兼容导入。
- **原生桌面体验**：三套纯平主题（浅色/深色/跟随系统）、单行可折叠运行日志（支持全分类筛选与重复折叠 `× N`）、系统托盘、单实例锁与桌面通知。

---

## 下载与更新

1. 前往 [Releases](https://github.com/QiYuOr2/BB-release/releases/latest) 下载 `bb-setup-<版本号>-amd64.exe`，双击完成用户级安装（无需管理员权限）。
2. 客户端内置 Ed25519 签名校验自动更新，可在 **设置 → 关于 BB** 中检查并一键升级。

> 首次安装若触发 Windows SmartScreen 提示，点击「更多信息」→「仍要运行」即可；所有安装包均附带 `SHA256SUMS`。

---

## 致谢

- 功能与配置兼容参考：**BBchannel**（[Bilibili 主页](https://space.bilibili.com/36142005)）
- 图鉴数据与立绘资源：[Atlas Academy CN](https://atlasacademy.io/)、[Chaldea Center](http://www.chaldea.center/zh/)、[Mooncell](https://fgo.wiki/)
- 框架与图标：[mygo](https://github.com/egoist/mygo)、[kubai-icons](https://github.com/kubai087/kubai-icons)

## 免责声明

本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。

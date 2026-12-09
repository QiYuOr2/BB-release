# BB — FGO 自动刷本工具

[![Latest Release](https://img.shields.io/github/v/release/QiYuOr2/BB-release?style=flat-square&label=最新版本)](https://github.com/QiYuOr2/BB-release/releases/latest)
[![Platform](https://img.shields.io/badge/平台-Windows%2010%2F11%20(x64)-0078D6?style=flat-square)](https://github.com/QiYuOr2/BB-release/releases)

Windows 端 Fate/Grand Order（国服）自动刷本工具，基于 Go 与 [mygo](https://github.com/egoist/mygo) 编写，通过本地图像识别与模拟操作实现自动周回。本仓库用于安装包分发与客户端自动更新。

---

## 界面预览

### 自动战斗与 Chaldea 编队库

| 默认 · 自动战斗 | Chaldea 编队库 |
| :---: | :---: |
| ![默认简洁纯平主题](docs/screenshots/tactile-light.png) | ![Chaldea 编队库](docs/screenshots/chaldea-picker.png) |

### 设置与多主题风格

| 设置与检查更新 | Samurai Remnant（深色） |
| :---: | :---: |
| ![设置页](docs/screenshots/settings.png) | ![Samurai Remnant 深色主题](docs/screenshots/samurai-dark.png) |

| Samurai Remnant（浅色） | EXTRA Record（深色） |
| :---: | :---: |
| ![Samurai Remnant 浅色主题](docs/screenshots/samurai-light.png) | ![EXTRA Record 深色主题](docs/screenshots/extra-dark.png) |

| EXTRA Record（浅色） | |
| :---: | :---: |
| ![EXTRA Record 浅色主题](docs/screenshots/extra-light.png) | |

---

## 核心特性

- **Chaldea 编队库**：内置 [chaldea.center](http://www.chaldea.center/zh/) 国/日服编队库，支持按活动、冠位战、主线与迦勒底之门浏览，或直接粘贴队伍 ID、分享链接与编码串解析，预览编队与操作轴后一键导入（支持全球直连 / 国内镜像切换）。
- **自动编队与进本前校验**：支持按方案自动上阵并在进本前核验出战编队；遇到识别异常可弹窗选择「强制开始」。
- **动态回合编排与智能出卡**：支持 1×6 编队与 1–N 动态回合编排，涵盖多次换人、宝具/技能退场推演、2/3 选 1 分支技能、同回合切换敌方目标、宝具顺位与每回合独立出卡策略，并支持宝具连携选卡。
- **多模拟器支持**：提供雷电高速接口、ADB、MuMu 高速接口与 Win32 窗口四种连接方式（ADB / MuMu 支持卡死自动重启）。
- **刷本与清自由本**：内置核心战斗与助战识图模板，支持常规与冠位 3 槽助战筛选、连续战斗、清自由本（适配 2D / 竖高 / 2.7 分层地图）、自动吃苹果、满羁绊停止及 BBchannel 配置导入。
- **桌面体验**：提供三套纯平主题（浅色 / 深色 / 跟随系统）、分类筛选与重复折叠运行日志、系统托盘及桌面通知。

---

## 下载与更新

1. 前往 [Releases](https://github.com/QiYuOr2/BB-release/releases/latest) 下载 `bb-setup-<版本号>-amd64.exe`，双击完成安装。
2. 客户端支持自动更新，可在 **设置 → 关于 BB** 中检查并一键升级。

> 首次安装若触发 Windows SmartScreen 提示，点击「更多信息」→「仍要运行」即可。

---

## 致谢

- 功能与配置兼容参考：**BBchannel**（[Bilibili 主页](https://space.bilibili.com/36142005)）
- 图鉴数据与立绘资源：[Atlas Academy](https://atlasacademy.io/)、[Chaldea Center](http://www.chaldea.center/zh/)、[Mooncell](https://fgo.wiki/)
- 框架与图标：[mygo](https://github.com/egoist/mygo)、[kubai-icons](https://github.com/kubai087/kubai-icons)

## 免责声明

本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。

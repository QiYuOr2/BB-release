# FBB | FGO 自动刷本工具

[![Latest Release](https://img.shields.io/github/v/release/QiYuOr2/BB-release?style=flat-square&label=最新版本)](https://github.com/QiYuOr2/BB-release/releases/latest)
[![Platform](https://img.shields.io/badge/平台-Windows%2010%2F11%20(x64)-0078D6?style=flat-square)](https://github.com/QiYuOr2/BB-release/releases)

Windows 端 Fate/Grand Order（国服）自动刷本工具，基于 Go 与 [mygo](https://github.com/egoist/mygo) 编写，通过本地图像识别与模拟操作实现自动周回。本仓库用于安装包分发、官网展示与客户端自动更新。

---

## 界面预览

| 默认 · 自动战斗 | Chaldea 编队库 |
| :---: | :---: |
| ![默认 · 自动战斗](docs/screenshots/tactile-light.png) | ![Chaldea 编队库](docs/screenshots/chaldea-picker.png) |
| **Samurai Remnant（深 / 浅）** | **EXTRA Record（深 / 浅）** |
| ![Samurai Remnant 深浅主题](docs/screenshots/samurai-split.png) | ![EXTRA Record 深浅主题](docs/screenshots/extra-split.png) |

<details>
<summary>展开查看设置页</summary>
<br>

![设置页](docs/screenshots/settings.png)

</details>

---

## 核心特性

- **多套刷本方案与 Chaldea 编队库**：支持本地保存、切换、搜索与管理多套刷本方案；内置 [chaldea.center](http://www.chaldea.center/zh/) 国/日服编队库，支持按活动、冠位战、主线与迦勒底之门浏览，或直接粘贴队伍 ID、分享链接与编码串解析，预览编队与操作轴后一键导入（支持全球直连 / 国内镜像切换）。
- **自动编队与进本前校验**：支持按方案自动上阵并在进本前核验出战编队；遇到识别异常可弹窗选择「强制开始」。
- **动态回合编排与全从者分支技能**：支持 1×6 编队与 1–N 动态回合编排，涵盖多次换人、宝具/技能退场推演、覆盖全 16 位从者的 2/3 选 1 分支与宝具变色技能（含 Chaldea 自动映射）、同回合切换敌方目标、宝具顺位与每回合独立出卡策略，并支持宝具连携选卡。
- **战斗续关与超回合兜底**：支持战斗中途或选卡界面直接续关，自动识别「剩余」冷却跳过已用技能、跳过已锁定敌人的重复点击并关闭误触发状态弹窗；超出编排回合后自动先施放前排可用技能，再优先释放宝具与默认出卡。
- **多模拟器高速支持**：提供雷电高速接口、ADB（自动探测路径与端口，直连本地 `127.0.0.1:5037` 守护进程与帧缓冲截屏）、MuMu 高速接口与 Win32 窗口四种连接方式；切换浏览连接方式不断开当前连接，ADB / MuMu 支持卡死自动重启与断连重连。
- **刷本、清自由本与容错保护**：内置核心战斗与助战识图模板，支持常规与冠位 3 槽助战筛选、连续战斗、清自由本（适配 2D / 竖高 / 2.7 分层地图）、自动吃苹果、风暴罐/挑战道具不足自动收尾、满羁绊停止及 BBchannel 配置导入。
- **桌面体验与效率统计**：提供四套纯平主题（浅色 / 深色 / 跟随系统）、运行日志分类筛选与重复折叠、可折叠刷本效率统计面板、一键导出脱敏诊断包、系统托盘及桌面通知。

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

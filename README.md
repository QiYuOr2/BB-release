# BB — FGO 自动刷本工具

[![Latest Release](https://img.shields.io/github/v/release/QiYuOr2/BB-release?style=flat-square&label=最新版本)](https://github.com/QiYuOr2/BB-release/releases/latest)
[![Platform](https://img.shields.io/badge/平台-Windows%2010%2F11%20(x64)-0078D6?style=flat-square)](https://github.com/QiYuOr2/BB-release/releases)

基于 Go 与 [mygo](https://github.com/egoist/mygo) 编写的 Windows 端 Fate/Grand Order（国服）自动刷本工具。本仓库为官方二进制发布、安装包分发与签名自动更新通道（源代码仓库为私有仓库）。

- **工作原理**：纯外部 UI 自动化 —— 截屏 → 纯 Go 模板匹配识图 → 按回合编排与选卡策略决策 → 通过模拟器原生高速接口或 ADB / Win32 模拟点击与滑动。
- **合规边界**：仅在本地进行图像识别与输入模拟，**不注入游戏进程、不读取或修改内存、不修改客户端数据、不拦截网络通信**。

---

## 界面预览

### Fate/Samurai Remnant 风格（盈月夜墨深色 / 江户和纸浅色）

| 盈月夜墨 · 自动战斗 | 江户和纸 · 自动战斗 |
| :---: | :---: |
| ![Samurai Remnant 深色主题](docs/screenshots/samurai-dark.png) | ![Samurai Remnant 浅色主题](docs/screenshots/samurai-light.png) |

### Fate/EXTRA Record 风格（深色 / 银白月昼浅色）

| 深色主题 · 自动战斗 | 浅色主题 · 自动战斗 |
| :---: | :---: |
| ![EXTRA Record 深色主题](docs/screenshots/extra-dark.png) | ![EXTRA Record 浅色主题](docs/screenshots/extra-light.png) |

### 微拟物经典风格与设置页

| 微拟物经典 · 自动战斗 | 设置、界面风格切换与检查更新 |
| :---: | :---: |
| ![微拟物经典](docs/screenshots/tactile-light.png) | ![设置页](docs/screenshots/settings.png) |

---

## 已实现功能

### 1. 四条独立 Windows 设备通道
各通道完全独立，连接或探测失败时显式报错，绝不静默降级或切换：
- **雷电高速接口**：枚举多开实例，使用 `ldopengl64.dll` 截屏 + Win32 点击（不支持自动重启游戏）。
- **ADB 方式**：通用 `adb.exe`（支持浏览选择本机可执行文件）截屏与输入，支持多开端口及自动重启游戏。
- **MuMu 高速接口**：直连 `external_renderer_ipc.dll`（`nemu_*`）截屏与输入，配合 `MuMuManager.exe` 支持自动重启与坐标适配。
- **Win32 窗口方式**：`BitBlt` / `PrintWindow` 抓图 + `SendMessage` 输入（不支持自动重启游戏）。

### 2. 纯 Go 图像识别与内置核心模板
- 零 CGO、无需单独安装 Python 或 OpenCV，内置核心战斗、助战、波次/回合数字、满破星标与宝具等级模板，开箱即用，也支持通过外部素材目录覆盖。
- 支持战斗阶段识别、右上角波次/回合数识别（支持中途续关）、宝具指令卡槽位判定、色卡与弱点克制识别。
- 支持助战行级复合匹配：从者头像（按 1–4 灵基阶段区分）、常规与冠位 3 槽礼装（常用礼装内置离线匹配，全量 2,525 张图鉴礼装按需拉取并本地缓存）、满破校验、1–5 宝具等级与好友握手标识。

### 3. 1×6 编队与动态回合编排
- **出战编队与助战筛选**：支持任意位置设为助战位；支持 5 档助战模式（仅礼装 / 仅从者 / 从者+礼装 / 冠位助战 / 冠位仅礼装）、灵基阶段、冠位 3 礼装槽、满破/最低宝具等级/仅好友与自动同意好友申请。
- **动态 1–N 回合编排**：支持自由增删回合、敌方目标切换、己方指向性技能、令咒（NP+100% / HP 满血）、换人前后排位次、宝具开关、技能已用置灰同步（右键可手动复位）及男女两套御主礼装展示。
- **选卡与异常处理**：自定义「从者位 + 色卡」优先级与暴击星插队策略、超回合自动兜底出卡、按金→银→蓝→铜顺序自动吃苹果、满羁绊自动停止、技能动画点屏加速、防封随机偏移延时、战败令咒复活以及防卡死超时截图留证（支持重启的通道可自动重启）。

### 4. 配置兼容与原生桌面体验
- 支持导入 BBchannel `scripts_settings.json` / `settings/*.json`（含御主礼装自动映射）以及 BB 原生方案 JSON；设置与最近方案自动持久化保存。
- 支持 **Fate/EXTRA Record**、**Fate/Samurai Remnant** 与 **微拟物经典** 三套界面风格、浅色 / 深色 / 跟随系统即时切换、系统托盘最小化、单实例锁、任务完成/异常系统通知，以及带日期时间戳的倒序运行日志。

---

## 下载、安装与自动更新

### 首次安装
1. 前往 [Releases 页面](https://github.com/QiYuOr2/BB-release/releases/latest) 下载最新的 Windows 安装包（`bb-setup-<版本号>-amd64.exe`）。
2. 双击运行安装程序完成用户级安装（无需管理员权限）。

> Windows SmartScreen 提示说明：安装包暂未购买商业代码签名证书，首次运行若弹出「Windows 已保护你的电脑」，点击「更多信息」→「仍要运行」即可。所有发布文件均附带 `SHA256SUMS` 校验文件。

### 自动更新
- 客户端内嵌 Ed25519 公钥并对接本仓库 Releases：启动后自动检测新版本，也可在 **设置 → 关于 BB** 中点击 **检查更新** 手动触发；后台检测到新版本时版本号旁会出现向上箭头提醒。
- 所有更新包与增量补丁（`.delta`）均经 Ed25519 签名校验，校验通过后方可执行覆盖与重启更新。

---

## 数据源与致谢

本项目在功能设计、游戏图鉴数据与界面资产上参考或使用了以下项目与数据源，特此标注与致谢：

- **功能与配置兼容参考**：**BBchannel** —— 原作者 Bilibili 主页：[https://space.bilibili.com/36142005](https://space.bilibili.com/36142005)
- **FGO 国服从者 / 礼装 / 御主礼装图鉴与官方立绘资源**：
  - [Atlas Academy CN](https://atlasacademy.io/)（静态资源：`static.atlasacademy.io/CN`）
  - [Chaldea Center（迦勒底中心）](http://www.chaldea.center/zh/)
  - [Mooncell / FGO Wiki](https://fgo.wiki/)
- **界面图标**：[kubai-icons](https://github.com/kubai087/kubai-icons)
- **桌面端原生框架与自动更新引擎**：[mygo](https://github.com/egoist/mygo)

---

## 免责声明

本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。

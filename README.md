# 异世界冒险者 · 在线简历站

> 把简历写进异世界：传送阵开屏、星空粒子、会说话的向导伊蕾娜、技能树、任务日志、成就图鉴……
> 一座纯 HTML / CSS / JavaScript 搭建的「游戏化简历」小站，零依赖、零构建、可部署到任意静态托管。

## 目录

1. [项目简介与世界观](#一项目简介与世界观)
2. [本地打开](#二本地打开)
3. [内容修改指南](#三内容修改指南)
4. [图片替换与版权提示](#四图片替换与版权提示)
5. [隐私提示](#五隐私提示)
6. [部署指南](#六部署指南)
7. [技术栈与结构说明](#七技术栈与结构说明)
8. [致谢](#八致谢)

---

## 一、项目简介与世界观

本站把一份普通简历包装成一次「异世界冒险」：

- **开屏传送阵**：首次访问展示魔法阵动画，点击「缔结冒险契约」或「跳过」进入。
- **冒险者档案**：自我介绍、教育背景、自我评价，以及六维属性条（智慧 / 力量 / 敏捷 / 精神 / 魅力 / 幸运）。
- **修炼场（技能树）**：技能分「传说 / 进阶 / 入门」三档，随滚动逐个点亮，点击节点查看说明。
- **任务日志**：项目经历以任务卡呈现（难度 S / A / B 徽章 + 技术栈 chips），点击展开详情。
- **公会酒馆**：个人特质卡片；**公会登记处**：联系表单（演示用，不会真实发送）。
- **向导伊蕾娜**：右下角的常驻向导，有完整状态机（立绘卡 / 迷你球 / 隐藏）、打字机台词、好感度系统——多与她互动，好感度满级可解锁「挚友」成就。
- **成就图鉴**：8 枚成就收集（契约者 / 毕业学员 / 修炼场常客 / 任务观察员 / 彩蛋猎人 / 委托达成 / 挚友 / 博物学家），右上角 toast 提醒。
- **彩蛋**：在页面上按出 Konami 秘技 `↑↑↓↓←→←→BA`，金色粒子雨后会掉进一处「秘密之地」。
- **贴心细节**：暗夜 / 黎明双主题一键切换、音效开关（WebAudio 合成，无音频文件）、简洁模式（页脚按钮，移动端默认开启）、`prefers-reduced-motion` 自动关闭动画。

## 二、本地打开

零依赖，两种方式任选：

1. **直接双击** `index.html`，在浏览器中打开即用（`file://` 协议下全部功能正常，含 localStorage 持久化）。
2. 或起一个本地静态服务（推荐，用于走完整的部署路径）：

```bash
npx serve .
```

然后浏览器访问 `http://localhost:3000`。

> 提示：首次打开会触发新手引导（聚光导览）与开屏动画；再次打开即为回访态，直接进入主站。

## 三、内容修改指南

**全站文案的修改入口只有一个文件：`js/data/content.js`**。改完保存、刷新页面即生效，无需改动任何其他代码。

字段对照表：

| 位置 | 字段 | 作用 |
| --- | --- | --- |
| 基本信息 | `name` / `title` / `mbti` / `motto` | 姓名、头衔、MBTI、座右铭（hero 区） |
| 基本信息 | `school` / `major` / `grade` | 学校、专业、年级（仅数据层，展示在校育背景） |
| 基本信息 | `email` / `phone` | 联系方式（展示在「公会登记处」，详见隐私提示） |
| 基本信息 | `avatar` | 头像图片路径（相对根目录，如 `assets/img/avatar.svg`） |
| 属性条 | `attributes[]` | 六维属性：`label` 名称 / `value` 0-100 / `desc` 一句话说明 |
| 档案 | `profile.intro` | 自我介绍 |
| 档案 | `profile.edu.period / school / desc` | 教育背景：时间段 / 学校 / 描述 |
| 档案 | `profile.selfEval` | 自我评价 |
| 技能树 | `skills.branches[]` | 三根分支；每根含 `name` / `sub` 与 `nodes[]`；节点含 `name` / `tier`（`legend` 传说 / `advanced` 进阶 / `basic` 入门）/ `desc`（点击气泡文案） |
| 任务卡 | `quests[]` | 每张任务卡：`name` / `difficulty`（`S`/`A`/`B`）/ `client` / `summary` / `stacks[]`（技术栈 chips）/ `reward`（展开详情）/ `status`（`已完成` 或 `进行中`，进行中会带金色闪烁点） |
| 特质卡 | `traits[]` | 三张特质卡片：`icon`（`heart` 心 / `boot` 靴 / `gear` 齿轮）/ `name` / `desc` |
| 登记处 | `contact.note` | 委托文案（邮箱手机号下方的小字说明） |

伊蕾娜的台词在 `js/data/dialogues.js`（按场景 key 组织，如 `intro`、`tour_profile`、`lvup_2` 等），改动同样刷新即生效。

## 四、图片替换与版权提示

- **头像**：将个人照片放到 `assets/img/`（如 `assets/img/me.jpg`），再修改 `content.js` 中 `avatar` 的路径即可。
- **伊蕾娜立绘**（T16 起已接入真实立绘，两处文件）：
  - `assets/img/elaina.png`（807×2006 透明底 PNG）——向导立绘 `index.html` 的 `#guide-avatar`（full 态 260px 高、mini 态 40px 圆头像）与 404 页 `#nf-elaina`（320px 高）。替换时保持文件名不变直接覆盖即可，或改 `index.html` / `404.html` 中的 `src`。
  - `assets/img/elaina-splash.png`（1584×2006 PNG）——开屏立绘 `.splash-elaina`（46vw 最大 420px）与秘密之地页 `.sec-elaina`（最大 480px 圆角大图）。
  - 尺寸建议：立绘用透明底竖构图（比例 1:2.5 左右）；开屏大图可用同图或更高清版本（≥1600px 宽），文件过大时优先考虑 WebP 压缩（1MB 内为佳，`loading="lazy"` 已加在非首屏位置）。
- **favicon**：`assets/img/favicon.svg`，直接覆盖即可。

**版权提示**：站内伊蕾娜形象来自《魔女之旅》（详见致谢），仅供个人学习交流。发布前请确认站内所有图片素材的版权归属——**不要使用未授权的动漫截图**，建议用自己拍摄的照片、原创插画或注明可商用的图库素材（如 Unsplash、Pixabay 等）。

## 五、隐私提示

- **手机号公开风险**：`content.js` 的 `contact.phone` 会展示在「公会登记处」。删除该字段后，页面会**自动隐藏**手机行（`renderStatic()` 已按字段是否存在条件渲染，不再显示 undefined）；若保留手机号，请注意它会被任何访客（含爬虫）看到。
- **联系表单是纯演示**：点击「放飞信鸽」不会发送任何数据，只播放动画与音效。如需真实收发，可接入 Formspree 等表单后端（在 `form.js` 的 submit 处理中改为 `fetch` 提交）。
- **本地数据**：站点仅使用浏览器 localStorage 保存游玩进度（成就、好感度、主题等），不上传任何数据。

## 六、部署指南

静态站，任何静态托管均可。以 GitHub Pages 为例（五步）：

1. **建仓库**：在 GitHub 新建一个仓库（公开或私有均可），例如 `adventurer-resume`。
2. **推送代码**：进入项目目录，把代码推到仓库（注意不能推 node_modules 之类的依赖——本项目没有依赖，直接推即可）：
   ```bash
   git init
   git add -A
   git commit -m "init: 异世界冒险者简历站"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/adventurer-resume.git
   git push -u origin main
   ```
3. **开启 Pages**：仓库页面 → `Settings` → `Pages`。
4. **选择发布源**：`Source` 选 `Deploy from a branch`，分支选 `main`，目录 `/ (root)`，保存。
5. **发布完成**：稍等一两分钟，访问 `https://<你的用户名>.github.io/adventurer-resume/` 即可。

也可以直接用 `gh` CLI（需已登录 GitHub CLI）：

```bash
gh repo create adventurer-resume --public --source . --push
# 开启 Pages（默认发布 main 分支根目录）
gh api repos/{owner}/{repo}/pages -f build_type=workflow 2>/dev/null \
  || gh api repos/{owner}/{repo}/pages -X POST -f source[branch]=main -f source[path]=/
```

> 站内全部使用相对路径（`css/`、`js/`、`assets/`、页面跳转均无绝对路径），部署到仓库子路径也能正常运行，无需修改任何代码。

## 七、技术栈与结构说明

**技术栈**：原生 HTML / CSS / JavaScript（ES2019+），零框架、零构建、零外部依赖；音频为 WebAudio 实时合成，图形为 CSS 动画与 Canvas。颜色统一消费 CSS 变量（`css/tokens.css`），换主题只需切换 `data-theme`。

**目录结构**：

```
adventurer-resume/
├── index.html          主站入口（开屏 / 顶栏 / 六个板块 / 向导 / 图鉴）
├── 404.html            迷路页（404 随机台词 + 返回传送阵）
├── secret.html         秘密之地（Konami 彩蛋页，解锁「彩蛋猎人」）
├── css/
│   ├── tokens.css      设计令牌：颜色 / 间距 / 字体 / 光晕（双主题变量）
│   ├── base.css        重置与基础排版 + reduced-motion 全局策略
│   ├── layout.css      骨架布局与响应式断点
│   ├── components.css  组件视觉（hero / 技能树 / 任务卡 / 向导 / 图鉴等）
│   └── animations.css  全站 @keyframes 单一来源
├── js/
│   ├── main.js         入口编排 + 全局事件总线 Bus + 静态内容渲染 + 简洁模式开关
│   ├── store.js        localStorage 封装（key 前缀 ar_）
│   ├── data/
│   │   ├── content.js  ★ 简历内容（修改全站文案的唯一入口）
│   │   └── dialogues.js 伊蕾娜台词库
│   ├── theme.js        暗夜 / 黎明主题切换
│   ├── splash.js       开屏魔法阵与契约进入
│   ├── particles.js    Canvas 星空粒子 + 鼠标拖尾
│   ├── guide.js        向导伊蕾娜（状态机 / 打字机 / 好感度）
│   ├── achievements.js 成就引擎 + 彩蛋图鉴弹层
│   ├── tour.js         新手引导聚光导览 + 结局评语
│   ├── skills.js       技能树渲染（树状 / 简洁列表两形态）
│   ├── quests.js       任务日志渲染
│   ├── form.js         公会登记处表单（演示）
│   ├── audio.js        WebAudio 合成音效
│   └── eastereggs.js   Konami 彩蛋
├── assets/
│   ├── img/             占位头像 / 伊蕾娜立绘（elaina.png、elaina-splash.png）/ favicon
│   └── fonts/           站酷快乐体 ZCOOL KuaiLe（93 片 woff2 分片 + zcool.css @font-face）
```

**模块通讯**：各模块通过 `main.js` 暴露的全局事件总线 `Bus` 解耦（`theme` / `simple-mode` / `guide-state` / `affection` / `form-submit` / `ach:unlock` 等事件），进度通过 `Store`（localStorage）持久化。

**交互速览**：双击头像 5 次有隐藏彩蛋提示；伊蕾娜气泡与头像可点击闲聊；任务卡整卡可点开详情；底部按钮依次为彩蛋图鉴、主题、音效、简洁模式、召唤伊蕾娜。

## 八、致谢

- 向导角色 **伊蕾娜** 来自白石定规的轻小说《魔女之旅》（动画化作品），本站使用的角色立绘素材取自《魔女之旅》官方公开素材（B 站专栏 [cv9214624](https://www.bilibili.com/read/cv9214624) 的拆解资源），仅供**学习交流**使用，**禁止商用**；若用于公开传播请确认版权，或替换为自有素材。
- 站内标题与装饰字体为 **站酷快乐体（ZCOOL KuaiLe）**，遵循 SIL OFL 1.1 开源许可，经 Google Fonts 下载（`assets/fonts/`）。
- 站内其余美术均为 CSS / SVG 手写占位素材，未使用任何商业素材库。
- 感谢所有浏览到这里的人——愿你的冒险，也有奇遇。

---

*本项目为学习用途的静态演示站，所有交互均为前端演示，不收集、不发送任何个人信息。*

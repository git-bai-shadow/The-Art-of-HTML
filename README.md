# The Art of HTML

> 探索 HTML 的艺术与哲学 —— 从零开始，构建你的 Web 世界

一个面向初学者与进阶者的 HTML 学习网站，采用纯原生技术构建，融合前沿 CSS 特性与沉浸式交互体验。

---

## 页面结构

| 文件 | 页面 | 描述 |
|------|------|------|
| `index.html` | 首页 | Hero 打字机动画、特色介绍、数据统计、趣味知识、实时代码沙盒 |
| `learning-path.html` | 学习路径 | 6 个学习阶段，每阶段含知识点、实践项目、预期成果、推荐资源 |
| `tags-gallery.html` | 标签图鉴 | 60+ HTML 标签，支持实时搜索与 5 分类筛选 |
| `examples.html` | 实战案例 | 9 个完整示例（初级到高级），含实时预览与代码复制 |
| `resources.html` | 资源中心 | 官方文档、教程、工具、书籍、社区、速查表 |

## 技术栈

纯原生技术，零依赖，零框架。

- **HTML5** — 高度语义化结构，完整 ARIA 无障碍支持
- **CSS3 (2024+)** — 使用最新规范特性
- **Vanilla JavaScript (ES6+)** — 模块化思想，性能优先

## CSS 特性亮点

- `light-dark()` — 原生深浅主题切换
- `animation-timeline: scroll() / view()` — 原生滚动驱动动画
- `@container` — 容器查询响应式布局
- `:has()` — 父级状态感知（代码沙盒聚焦联动高亮）
- `text-wrap: balance / pretty` — 智能标题与段落换行
- `backdrop-filter` — 玻璃拟态 2.0 效果
- `clamp()` — 流体字号与间距
- `caret-color` — 编辑器荧光绿发光光标
- CSS 原生嵌套 — 无需预处理器

## JavaScript 功能

- **Web Audio API** — 纯代码合成 UI 音效（悬停波普声、打字滴答声）
- **液态光标** — RAF 缓动跟随，硬件加速
- **打字机效果** — Hero 标题逐字符动画
- **行为感知 UI** — 滚动速度检测，快速滚动时简化界面
- **渐变光斑背景** — SVG goo 滤镜 + 5 个动画光球 + 鼠标跟随交互
- **代码沙盒编辑器** — 行号显示、自动补全标签、括号配对、Tab 缩进、Enter 自动缩进、实时预览

## 代码沙盒功能

| 功能 | 说明 |
|------|------|
| 实时预览 | 输入即渲染，无需手动刷新 |
| 标签自动补全 | 输入 `<div>` 自动补全 `</div>` |
| 括号配对 | `(`、`[`、`{`、`"` 自动闭合 |
| Tab 缩进 | Tab 键插入两个空格 |
| 智能 Enter | 自动保持当前行缩进层级 |
| 行号显示 | 与编辑区同步滚动 |
| 清空 / 示例 | 工具栏一键操作 |

## 设计系统

**风格**：克制的黑科技（Minimalist Sci-Fi）

| 变量 | 深色 | 浅色 |
|------|------|------|
| 背景色 | `#0a0a0c` | `#f8f9fa` |
| 主文本 | `#ededed` | `#111111` |
| 次要文本 | `#8a8f98` | `#666666` |
| 强调色 | `#00ff9d` | `#00ff9d` |

字体：Inter Variable（本地引入，支持字重 100–900）

## 本地运行

无需构建工具，直接用浏览器打开即可。

**方式一：双击运行**
```
start-npm.bat     # 使用 live-server (Node.js)
start-python.bat  # 使用 Python 内置服务器
```

**方式二：手动启动**
```bash
# Python
python -m http.server 8000

# Node.js
npx live-server
```

然后访问 `http://localhost:8000`

> 直接双击 `index.html` 也可以运行，但部分字体加载可能受浏览器安全策略限制。

## 目录结构

```
.
├── index.html          # 首页
├── learning-path.html  # 学习路径
├── tags-gallery.html   # 标签图鉴
├── examples.html       # 实战案例
├── resources.html      # 资源中心
├── style.css           # 全局样式（3500+ 行）
├── script.js           # 全局脚本
├── tags-gallery.js     # 标签图鉴交互脚本
├── examples.js         # 实战案例交互脚本
├── fonts/
│   └── Inter-Variable.ttf
├── start-npm.bat
├── start-python.bat
└── README.md
```

## 浏览器兼容性

推荐使用支持 2024+ CSS 规范的现代浏览器：

- Chrome / Edge 115+
- Firefox 120+
- Safari 17+

部分特性（如 `animation-timeline`）在旧版浏览器中会优雅降级，不影响基本阅读体验。

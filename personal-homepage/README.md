# 🌍 GIS 开发者个人主页

一个基于 Leaflet 的 GIS 项目展示个人主页，支持项目详情页、交互式地图、社交分享等功能。

## 🚀 功能特性

- **项目展示卡片** — 每个项目附带迷你地图预览，点击「了解更多」跳转详情页
- **项目详情页** — 展示项目描述、功能亮点、技术栈、GitHub/Demo 链接，以及全屏交互地图
- **项目分布总览** — 底部大地图展示所有项目的地理位置
- **模态框全屏地图** — 点击卡片上的小地图可放大查看
- **分享友好** — 内置 Open Graph (OG) 标签，分享到微信/微博等平台时可显示预览卡片
- **响应式设计** — 适配桌面、平板、手机端
- **暗色主题** — Zima Blue 风格配色

## 🗂️ 文件结构

```
personal-homepage/
├── index.html          # 主页（项目列表、地图总览）
├── project.html        # 项目详情页（动态渲染）
├── css/
│   └── style.css       # 所有样式（主页 + 详情页）
├── js/
│   ├── projects.js     # 项目数据（添加/修改项目请编辑此文件）
│   └── main.js         # 主页 & 详情页 JS 逻辑
└── README.md           # 本文件
```

## 📝 如何添加或修改项目

打开 `js/projects.js`，在 `projects` 数组中添加一个新对象：

```js
{
    id: 'proj-5',               // 唯一 ID（用于 URL 参数）
    name: '你的项目名称',         // 项目名称
    desc: '简短描述（卡片上显示）', // 卡片摘要
    detail: [                    // 详情页详细描述（多段文字）
        '第一段描述。',
        '第二段描述。',
        '第三段描述。'
    ],
    features: [                  // 功能亮点
        '功能亮点 1',
        '功能亮点 2',
        '功能亮点 3'
    ],
    techs: ['技术1', '技术2'],    // 技术栈
    lat: 30.0,                   // 纬度
    lng: 120.0,                  // 经度
    zoom: 10,                    // 地图缩放级别
    date: '2026-05',             // （可选）日期
    role: '你的角色',             // （可选）你在项目中的角色
    github: 'https://github.com/yourname/repo',  // （可选）GitHub 链接，无则填 '#'
    demo: 'https://demo-link.com'                 // （可选）Demo 链接，无则填 '#'
}
```

> **注意：** 请确保 `id` 唯一，否则详情页链接会冲突。

## 🌐 如何部署

### 方式一：GitHub Pages（推荐）

1. 在 GitHub 上创建一个仓库，例如 `personal-homepage`
2. 将本文件夹所有文件推送到仓库的 `main` 分支（或 `gh-pages` 分支）
3. 进入仓库 **Settings → Pages**，将 Source 设为对应分支
4. 访问 `https://你的用户名.github.io/personal-homepage/`

### 方式二：任意静态托管

直接将 `personal-homepage/` 文件夹下的内容上传到任何静态托管服务（如 Vercel、Netlify、阿里云 OSS 等）。

## 🔗 分享页面

分享链接示例：

| 页面 | 链接 |
|------|------|
| 主页 | `https://你的域名/personal-homepage/` |
| 项目详情 | `https://你的域名/personal-homepage/project.html?id=proj-1` |

分享到微信/微博时，会自动显示 OG 标签定义的标题、描述和预览图。

## ⚙️ 自定义主页内容

编辑 `index.html` 中的以下部分：

- **Hero 区域**：修改第 48-54 行的名字、副标题和口号
- **关于我**：修改第 65-74 行的个人介绍
- **技能标签**：修改第 85-96 行的技能列表
- **联系方式**：修改第 122-133 行的链接

## 🛠️ 技术栈

- [Leaflet](https://leafletjs.com/) — 轻量级交互式地图库
- [OpenStreetMap / CARTO](https://carto.com/) — 暗色地图瓦片
- 原生 JavaScript — 无需构建工具

## 📄 许可证

MIT
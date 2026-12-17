# 一路有你 · 星尘圣诞树（静态镜像）

互动冬夜风景静态站点的完整镜像：三页场景共用同一组背景图，音效由浏览器实时合成，无外部音视频依赖。

- **在线体验（本仓库部署）**：https://wwsunshine.github.io/yilu/
- **上游原站**：https://tank-laoqu.github.io/yilu/

## 目录结构

```
yilu/
├── index.html          # 首页场景
├── 2/index.html        # 第二页场景
├── 3/index.html        # 第三页场景（星尘圣诞树）
└── assets/
    ├── bay.webp
    ├── mountain.webp
    └── ridge.webp
```

## 直链加速说明

- 页面 HTML 由 **GitHub Pages** 托管，作为网页入口。
- 三张背景图通过 **jsDelivr CDN** 拉取本仓库 `main` 分支：
  `https://cdn.jsdelivr.net/gh/wwsunshine/yilu@main/assets/<图片>`
- 说明：jsDelivr 对 `.html` 会强制返回 `text/plain`，因此只作为静态资源 CDN，网页入口仍走 Pages 直链。

## 来源与署名

代码与素材来自上游原站，字体遵循 SIL Open Font License（OFL）。本镜像仅做静态搬运与图片 CDN 加速，未改动场景逻辑。

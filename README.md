# 一路有你 · 冬夜（静态镜像）

互动冬夜风景静态站点的完整镜像：圣诞树、跨年倒数、烟花、双屏与大连屏适配，音效由浏览器实时合成，无外部音视频依赖。

- **在线体验（本仓库部署）**：https://wwsunshine.github.io/yilu/
- **上游原站**：https://tank-laoqu.github.io/yilu/

## 目录结构

```
yilu/
├── index.html          # 一路有你 · 冬夜（首页）
├── 2/index.html        # 一路有你 · 极光冬夜
├── 3/index.html        # 一路有你 · 星愿圣诞树
├── 3/pair.html         # 一路有你 · 双屏联动
├── 3/reel.html         # 一路有你 · 四幕连映
├── 4/index.html        # 一路有你 · 双子星圣诞树
├── 5/index.html        # 华华生日快乐 · 星愿（含 moon.webp）
├── assets/             # 根目录共用背景图：bay / mountain / ridge
└── 3/assets/           # 第三页场景素材（车机图、灯光、字体 woff2 等）
```

## 直链加速说明

- 页面 HTML 由 **GitHub Pages** 托管，作为网页入口。
- 背景图通过 **jsDelivr CDN** 拉取本仓库 `main` 分支：
  `https://cdn.jsdelivr.net/gh/wwsunshine/yilu@main/<仓库根相对路径>`
- 加载逻辑带 **回退链**：CDN 失败时自动改走本站相对路径（Pages 同目录），避免冷缓存裂图。
- 加速前缀集中在每页脚本里的一行 `const CDN='...'`，需要切换到其他代理镜像（如 `https://gh-proxy.com/https://raw.githubusercontent.com/wwsunshine/yilu/main/`）时，只改这一处即可。
- 说明：jsDelivr 对 `.html` 会强制返回 `text/plain`，因此只作为静态资源 CDN，网页入口仍走 Pages 直链；gh 路径在冷缓存时可能回跳 `raw.githubusercontent.com`，预热后由边缘缓存提供。

## 来源与署名

代码与素材来自上游原站，字体遵循 SIL Open Font License（OFL）。本镜像仅做静态搬运与图片 CDN 加速，未改动场景逻辑。理想车主自制，非官方。

# Headless WordPress 接入指南（路线 A：Astro 商业骨架 + WP 后台发文/管理产品）

本方案让你**保留 WordPress 后台发文章与管产品的习惯**，同时**前台 100% 运行在 Astro 纯静态 + Cloudflare Pages 全球边缘节点**上（无 WP 主题拖累、无 `429` 限流、天然满分 CWV，且每次构建前自动过 `seo_compliance_gate.py` 门禁）。

---

## 一、整体架构

```text
[你/编辑在 WordPress 后台发文或更新产品]
   └─ https://cms.yourdomain.com (开启 noindex 防重复收录)
        │
        ├─ 1. 发布/更新触发 headless-cf-rebuild.php
        │        └─ 自动 POST Cloudflare Pages Deploy Hook
        │
        └─ 2. Cloudflare Pages 拉取代码并执行 npm run build
                 ├─ 读取 WP REST API: /wp-json/wp/v2/posts (及可选 /products)
                 ├─ 自动清洗正文 H1→H2、补全图片 alt、规范化 TDK 与 Schema
                 ├─ 同步更新 /blog/、/products/、/sitemap-index.xml、/llms.txt
                 └─ 发布到正式域名 https://yourdomain.com (纯静态 + /api/rfq)
```

> **安全降级机制**：如果 `WP_API_URL` 留空，或 WordPress 接口临时超时，Astro 会**自动回退读取本地 `src/content/` 下的 Markdown**，不会导致构建中断或白屏。

---

## 二、WordPress 端配置（5 分钟完成）

### 1. 准备独立的后台子域名
建议将 WordPress 部署在子域名（例如 `https://cms.yourdomain.com`），正式主域名 `https://yourdomain.com` 指向 Cloudflare Pages。

### 2. 安装桥接插件 `headless-cf-rebuild.php`
1. 将本目录下的 [headless-cf-rebuild.php](./headless-cf-rebuild.php) 上传到 WordPress 的 `wp-content/plugins/headless-cf-rebuild/` 目录（或打包为 `.zip` 后在 WP 后台「插件 → 安装插件 → 上传插件」启用）。
2. 进入 WP 后台 **设置 → Astro Headless**：
   - 勾选 **Headless noindex Guard**（强制给 `cms.` 子域名返回 `X-Robots-Tag: noindex, nofollow`，防止 Google 把后台子域名当成重复站点收录）。
   - 如果你也想在 WP 里管产品，勾选 **Register OEM Products CPT**（注册 `/wp-json/wp/v2/products` 接口）。
   - **Cloudflare Pages Deploy Hook URL** 留待下一步生成后填入。

### 3. （可选）导入免费版 ACF 产品字段
如果你需要用 WP 管理产品参数表、材质、表面处理和 FAQ，在 WP 安装免费的 **Advanced Custom Fields (ACF)** 插件，进入 **ACF → 工具 → 导入**，上传 [acf-products-fields.json](./acf-products-fields.json) 即可（**无需购买 ACF Pro**，字段已兼容纯文本按行分隔与 `|` 分列）。

> 记得在 ACF 字段组设置中确认开启 **`Show in REST API`**（本 JSON 已默认开启 `"show_in_rest": 1`）。

---

## 三、Cloudflare Pages 端配置

1. 在 Cloudflare Dashboard → 你的 Pages 项目 → **Settings → Builds & deployments → Deploy hooks**：
   - 点击 **Add deploy hook**，命名 `WordPress Publish`，选择生产分支（如 `main`），复制生成的 `https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/...` 地址，填回 WP 后台 **设置 → Astro Headless**。
2. 在 Cloudflare Pages → **Settings → Environment variables** 添加：
   - `SITE_URL` = `https://yourdomain.com`
   - `WP_API_URL` = `https://cms.yourdomain.com/wp-json/wp/v2`
   - `WP_SYNC_BLOG` = `true`
   - `WP_SYNC_PRODUCTS` = `false`（只有博客用 WP 时保持 `false`；产品页也要走 WP 时改为 `true`）
3. 如果你的 WP 站点把媒体图片（如 `/wp-content/uploads/...`）托管在 `cms.yourdomain.com`，请确保图片可公网访问（或接入 Cloudflare R2 / Offload Media）。

---

## 四、本地联调与验证

在本地项目根目录创建 `.env`（参考 [.env.example](../.env.example)）填入 `WP_API_URL`，运行：

```powershell
npm run build
if ($LASTEXITCODE -eq 0) { npm run audit:seo }
```

确认输出 `[PASS] Scanned ... HTML files | FATAL=0` 即表示从 WordPress 拉取的数据已通过全部 B2B SEO/GEO 合规红线。

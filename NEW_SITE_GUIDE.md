# 外贸 B2B 独立站换站指南（基于 `b2b-astro-starter`）

本母版已把**架构、SEO/GEO 基建、RFQ 归因表单、Cloudflare Pages 后端接收与自动化体检门禁**全部封装就绪。今后每启动一个新行业外贸站点，只需要复制本仓库并按以下 10 步替换数据与实拍图即可上线。

---

## 一、开新站 10 步快速替换清单

### 1. 用一键脚本克隆为独立项目（多站隔离推荐方式）
不要在 `b2b-astro-starter` 母版仓库里直接改业务！每开一个新项目，运行一行命令生成独立目录与独立 Git 仓库：
```powershell
python scripts/new_site.py --slug site-domi --brand "DOMI" --legal "Ningbo Domi Refrigeration Co., Ltd." --domain "https://domirefrigeration.com"
```
脚本会自动把新项目放到同级目录 `../site-domi/`，并自动隔离 `wrangler.toml` 项目名、`package.json` 名称、`site_url`、品牌名与全新 Git 仓库。

### 2. 替换品牌色与图标
- 配色中心：[src/styles/global.css](src/styles/global.css) 顶部的 `@theme` 变量（`--color-brand-50` ~ `950` 与 `--color-accent-500/600`），改一处全局生效。
- Favicon：替换 `public/favicon.svg`。

### 3. 修改企业实体与联系方式（唯一权威源）
编辑 [src/data/site.ts](src/data/site.ts)：
- `brandName` / `legalName`：写清工商注册英文法人名与品牌名（同步写入页脚、`Organization` Schema 与 `/llms.txt`）。
- `inHouseScope` / `partnerScope`：明确区分自产工序与外协/合作工序，杜绝虚假夸大。
- `address`：真实工厂/办公英文地址（写入 `PostalAddress` Schema）。
- `contact`：真实工程负责人姓名、企业邮箱（`rfq@yourdomain.com`）、电话与 WhatsApp 号码。
- `social`：填写真实的 LinkedIn / YouTube / Facebook / Instagram 官方主页（自动生成 `Organization.sameAs`，不留空假链）。
- `specialists`：填写真实工程/质检/物流对接人头像（放入 `src/assets/` 并在 `src/lib/images.ts` 注册），禁止上线占位人像。
- `factoryVideo`：若有 60–90 秒真实工厂/检测实拍视频，设置 `enabled: true` 并填入 `youtubeEmbedUrl` 即可在首页展示。
- `analytics.ga4MeasurementId`：填入真实 GA4 `G-XXXXXXXXXX`。
- `NAVIGATION` & `FOOTER_COLUMNS`：按新行业修改下拉菜单与产品类目名称。

### 4. 替换首页业务文案与路线对比表
编辑 [src/data/home.ts](src/data/home.ts)：
- `hero`：核心价值主张 H1（覆盖“核心产品 + OEM/ODM 制造定位”）、副标题与 3 条可验证亮点。
- `comparison`：对比表（如 OEM 定制 vs ODM 改款 vs 部件直供）保持真实 MOQ 兜底写法（例如 `Quoted per drawing & batch`）。
- `sixInputs` & `faqs`：换成你所在行业买家发 RFQ 前最常问的问题（会自动生成首页 `FAQPage` Schema）。

### 5. 替换 100% 为真实工厂与产品实拍图（极其重要）
> ⚠️ 母版当前使用 AstroFlow 自带的演示图片。**上线前必须全部替换为真实工厂/车间/检测设备/产品实拍图**！
1. 将实拍原图放入 `src/assets/`（建议使用横向高清图，Astro 构建时会自动转 WebP 压缩）。
2. 在 [src/lib/images.ts](src/lib/images.ts) 中更新 `IMAGE_REGISTRY` 的映射，确保每张图都能对应到真实场景。

### 6. 用 Markdown 管理产品、方案、质检、案例与博客
所有业务页面由 `src/content/` 下的 Markdown 驱动，直接修改或增删文件即可自动生成页面、导航入站、`sitemap-index.xml` 与 `/llms.txt`：
- `src/content/solutions/*.md` → 商业合作模式（OEM / ODM / Wholesale / Component）
- `src/content/products/*.md` → 核心产品与工艺分类页（含 3 张参考图、参数表、材质、表面处理、质检点、FAQ）
- `src/content/quality/*.md` → 质检溯源与合规文件页（如材质单、REACH/RoHS/第三方检测流程）
- `src/content/cases/*.md` → 5 段式脱敏真实项目案例（挑战 / 工程方案 / 验证门禁 / 交付结果 / 保密声明）
- `src/content/blog/*.md` → 买家采购指南与工程避坑长文（带 `Article` Schema 与 Key Takeaways 摘要框）

> **注意**：`metaTitle` 控制在 65 字符内，`metaDescription` 控制在 110–165 字符之间，构建与门禁脚本会自动校验。

### 7. 可选：接入 WordPress 后台管理博客与产品（路线 A：半无头）
如果你习惯在 WordPress 后台发文章、上传产品，可以零改动开启内置的 **Headless WordPress 适配器**：
- 只需要配置环境变量 `WP_API_URL=https://cms.yourdomain.com/wp-json/wp/v2`（见 [.env.example](./.env.example)），构建时会自动拉取 WP 文章/产品并自动过 SEO 合规清洗（正文 `<h1>` 降级 `<h2>`、补全图片 `alt`、同步写入 `/llms.txt` 与 Sitemap）。
- 完整插件、ACF 免费字段导入包与 Cloudflare 自动重构建教程见：[wordpress-bridge/WP_HEADLESS_SETUP.md](./wordpress-bridge/WP_HEADLESS_SETUP.md)。

---

## 二、默认不开放索引锁（`noindex`）与 Cloudflare Pages 直推部署

### 默认三层防收录保护（开发/改版期零风险）
本母版默认处于 **`ALLOW_INDEXING=false`（不开放索引状态）**，即使直接推到线上也不怕未完工程或演示图被 Google 收录：
1. **HTML Meta 层**：所有页面自动输出 `<meta name="robots" content="noindex,nofollow" />`。
2. **`/robots.txt` 层**：默认返回 `User-agent: * / Disallow: /`。
3. **Cloudflare 边缘响应头层**（[functions/_middleware.ts](functions/_middleware.ts)）：所有 `*.pages.dev` 预览域名**永久强制**返回 `X-Robots-Tag: noindex, nofollow`；绑定正式域名后只要没设 `ALLOW_INDEXING=true` 也同样拦截收录。

### 方式 A：直接从本地命令行推到 Cloudflare Pages（无需先推 GitHub）
```powershell
# 首次登录一次 Cloudflare 账号
npx wrangler login

# 构建（默认带 noindex 安全锁）并直接推送到 Cloudflare Pages
npm run build
npm run deploy:cf
```

### 方式 B：连接 GitHub 自动构建（适合长期运营）
1. 将独立项目推入对应 GitHub 仓库（如 `site-domi`）。
2. 在 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → 连接你的仓库：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variable**: `SITE_URL=https://yourdomain.com`（正式上线前保持 `ALLOW_INDEXING=false` 或不填）
3. 在 **Settings → Environment variables** 配置至少 1 路 RFQ 通知渠道（参考 [.dev.vars.example](.dev.vars.example)）：
   - **邮件通知（Resend）**：设置 `RESEND_API_KEY`、`RFQ_TO_EMAIL`、`RFQ_FROM_EMAIL`
   - **飞书机器人通知**：设置 `FEISHU_WEBHOOK_URL`
   - **通用 Webhook（n8n / Zapier / CRM）**：设置 `WEBHOOK_URL`
4. 部署完成后，访问 `/contact/` 发送一条测试询盘，确认跳转 `/thank-you/` 且邮箱/飞书收到完整字段与首次着陆页归因数据。

### 正式放行收录开关（全部图片与文案替换验收后执行）
在 Cloudflare Pages → **Settings → Environment variables** 添加 **`ALLOW_INDEXING=true`** 并重新触发部署，三层防收录锁同步解除。

---

## 三、双语子目录（英文 `/` + 西语 `/es/`）与 DeepSeek 增量翻译

母版现已默认开通 **英文（`/`）+ 西班牙语（`/es/`）商业页子目录路由**，具备双向 `hreflang`（`en` / `es` / `x-default`）、语言切换器、西语 RFQ 表单，以及独立校验的西语 Markdown 集合（`solutions_es`、`products_es`、`quality_es`）；`/blog/` 保持纯英文（并自动屏蔽无效 `hreflang`），防止机翻博客膨胀。

### 以后改动英文商业页时，如何增量同步西语？
1. 按需要编辑 [i18n-glossary.json](./i18n-glossary.json) 中的锁定术语与行业词表。
2. 当你修改了英文 `src/content/{solutions,products,quality}/*.md` 后，运行增量翻译（仅重翻 SHA-256 指纹发生变化的文件）：
   ```powershell
   $env:DEEPSEEK_API_KEY="你的Key"
   npm run i18n:translate
   ```
   译文会自动更新 `src/content/i18n/es/` 下的对应文件，并更新 `.i18n-cache/hashes.json` 缓存。
3. 如需关闭西语只跑纯英文站点，只需在 [src/data/i18n.ts](src/data/i18n.ts) 把 `ENABLED_LOCALES` 改回 `['en']`；如需再加德语 `/de/` 或法语 `/fr/`，同样在 `ENABLED_LOCALES` 添加并创建对应子目录路由即可。

---

## 四、上线前自动化验收（必过零 FATAL 门禁）

每次改完内容准备正式上线前，在项目根目录运行生产态全量验收（自动以 `ALLOW_INDEXING=true` 构建并扫描）：

```powershell
npm run verify:prod
```

检查 [.scratch/seo-gate-report.md](.scratch/seo-gate-report.md)：
- 必须达到 **`PASS (FATAL=0)`** 且建议清零所有 `WARN`。
- 上线前请将行业违禁词（如未核实的认证编号、假年份、旧品牌名）填入 `gate-config.json` 的 `forbidden_keywords` 与 `unverified_patterns` 字段，防止误上线。
- 上线后 5 分钟必做：GSC 提交 `https://yourdomain.com/sitemap-index.xml`、确认 `https://yourdomain.com/robots.txt` 与 `/llms.txt` 正常返回、测试 `/contact/` 表单真实收信。

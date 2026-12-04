# zentlink-home

Zentlink 官方网站：首页、插件、文档和 Hub 页面。Vite + React + TypeScript + Tailwind CSS v4，构建产物是纯静态文件。

## 开发

```bash
npm install
npm run dev      # http://localhost:5280
npm run build    # 输出到 dist/
npm run preview  # 本地预览构建结果
npm run sync     # 从旁边的仓库更新文档和插件数据
```

## 页面

| 地址 | 内容 | 入口文件 |
| --- | --- | --- |
| `/` | 首页 | `src/pages/home.tsx` |
| `/plugins` | 插件目录：搜索、分类筛选、复制插件 ID | `src/pages/plugins.tsx` |
| `/docs`、`/docs/...` | 文档：侧边栏、正文、本页目录、上一篇 / 下一篇 | `src/pages/docs.tsx` |
| `/hub` | Zentlink Hub 介绍页 | `src/pages/hub.tsx` |
| `/privacy` | 隐私政策（App Store Connect 的 Privacy Policy URL） | `src/pages/privacy.tsx` |
| `/support` | iOS 应用支持页（App Store Connect 的 Support URL） | `src/pages/support.tsx` |

首页以外的页面都按需加载，不会拖慢首页。

## 内容从哪里来

文档和插件数据不是手写在这个项目里的，由 `npm run sync` 从同级目录的仓库拷贝或生成，结果提交在本仓库里，所以单独构建不需要那两个仓库。

| 内容 | 来源 | 写到 |
| --- | --- | --- |
| 文档 | `../zentlink/public-docs`（中英文） | `content/docs/` 和 `src/generated/docs-manifest.json` |
| 插件 | `../zentlink-plugins`（记录、分类、精选） | `src/generated/plugins.json` |

- **改文档**：改 `zentlink/public-docs`，然后运行 `npm run sync`。不要直接改 `content/docs`，下次同步会被覆盖。
- **不上线的文档**：`scripts/sync-content.mjs` 顶部的 `EXCLUDED_DOCS`，目前是 SDK、CLI、CLI 版定时任务、发布插件和相关项目，再加上 `scripts/filter-docs.mjs` 里 `HIDDEN_PAGES` 列出的 GitHub 触发器、GitHub App、GitHub 访问和 Docker。指向这些页面的链接会显示成普通文字。
- **文档里不出现 GitHub 和 npm**：同步时 `scripts/filter-docs.mjs` 会把文档里所有提到 GitHub 和 npm 的地方去掉，包括链接、句子、表格行、代码行和以它们命名的章节。主仓库里的文档原文不动。要恢复展示，放宽这个文件顶部的规则后重新同步。运行 `SYNC_REPORT=1 npm run sync` 可以看到每一处被去掉的内容。
- **插件名称和描述**：注册表记录里大多只有 ID、分类和截图，名称和描述要等注册表构建后才有。有两种办法补全，之后再运行 `npm run sync`：
  - 在 `zentlink-plugins` 里运行它自己的构建，生成 `dist/index.json`；
  - 或者设置 `PLUGINS_REGISTRY_URL` 指向已部署的插件注册表（`https://<PLUGINS_DOMAIN>`）。
- 插件介绍里的旧名称 “Paseo” 在同步时会替换成 “Zentlink”，插件 ID 不变。
- **隐私政策**是手写的，放在 `content/legal/privacy.md` 和 `privacy.zh-CN.md`，`npm run sync` 不会动它。改正文时两个文件一起改，再更新 frontmatter 里的 `lastUpdated`。正文里的 `{{email}}` 在显示时替换成 `src/copy.ts` 里 `contact.email` 的地址，支持页也读这个值，换邮箱只改那一处。

## 文案和样式

- `src/copy.ts`：页面所有文案（中文 / 英文）和链接。
- `src/components/`：页头、页脚、首屏运行看板（`run-board.tsx`）、产品演示片段（`demos.tsx`）和首页各区块（`sections.tsx`）。
- `src/docs/`：文档目录生成和 Markdown 渲染。
- `src/styles.css`：配色、字体和文档正文样式。

### 设计

- **浅色页面，深色产品面板。** 页面底色是 logo 的灰白，产品相关的演示都放在深色面板里。两套配色共用同一组名称：给任何容器加上 `night` 这个 class，里面的内容就切到深色。
- **首屏是运行看板。** 每一行是一个 Agent，方块随进度填满，最后一格变绿表示等待审查，和 logo 是同一个图形。它只在打开页面时播放一次，可以点"重播"。
- **版式统一为左标题、右内容**（`ui.tsx` 里的 `Split`）。标题留在左栏，内容在右栏展开。
- **字体**：Archivo（标题用加宽字形，和方块字更协调）和 JetBrains Mono（代码）。中文使用系统字体。

| 名称 | 页面上 | 深色面板里 | 用途 |
| --- | --- | --- | --- |
| ground | `#f5f7f6` | `#0e1312` | 底色 |
| sand | `#e9eeea` | `#131a18` | 交替的色带 |
| panel | `#ffffff` | `#141b19` | 卡片 |
| line | `#d5dcd7` | `#26312d` | 分隔线 |
| strong | `#0e1312` | `#f5f7f6` | 标题、主按钮 |
| mute | `#5a6761` | `#8d9a94` | 次要文字 |
| accent | `#0a6c47` | `#3ddc97` | 强调文字和线条 |
| mint | `#3ddc97` | `#3ddc97` | logo 最后一格、"完成"状态 |

语言默认跟随浏览器（中文环境显示中文），用户切换后记在 `localStorage`。

## 部署

推送到 `main` 后，Image 工作流（`.github/workflows/image.yml`）会构建镜像 `ghcr.io/debin-ge/zentlink-home`（`linux/amd64`、`linux/arm64`），发布 `latest` 和 `sha-<提交前 12 位>` 两个 tag。镜像里是 `dist/` 和一个监听 80 端口的 Caddy，配置见本仓库的 `Caddyfile`。服务器上由 `zentlink-deploy` 的 `home` 服务运行它，上线和回滚见那个仓库 README 的「官网」一节。

本地验证镜像：

```bash
docker build -t zentlink-home .
docker run --rm -p 8080:80 zentlink-home   # http://localhost:8080
```

这是单页应用，`/plugins`、`/docs/...` 这些地址都要回落到 `index.html`。镜像自带的 `Caddyfile` 已经处理；部署到其他地方时：

- Cloudflare Pages、Netlify：已带 `public/_redirects`，不用额外配置。
- Caddy：`try_files {path} /index.html`
- Nginx：`try_files $uri /index.html;`

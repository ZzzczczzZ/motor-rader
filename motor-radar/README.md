# 电驱职讯

当前交付为本地网页，双击项目上一级的「电驱职讯.html」即可查看。岗位链接直达招聘站，网页不接收简历。收藏由当前浏览器保存。

## 本机每日复核

本机定时任务在北京时间 09:00 检索，使用本目录的 Node.js 工具更新网页，无需启动服务器。请保留本目录及 work/feed.json。

1. 运行 `node scripts/local.mjs review` 取得检索和复核标准、当前版本、职位与投递网址。
2. 复核原岗位并搜索新增职位，将完整审核结果存为 UTF-8 的 work/review.json。无法核实的旧岗暂时略去，确认关闭才加入 closed。检索全部失败时保留原记录。
3. 运行 `node scripts/local.mjs update` 更新上一级的网页，并核对 work/feed.json。单独运行 `node scripts/local.mjs` 可用最近的记录重建网页。打开中的页面需要刷新才能加载新文件。

## 云端部署说明（当前未启用）

如另行部署到 Sites 并使用 D1，站点应保持仅所有者可见。写接口依赖 Sites 对整个站点的访问控制。不要与本机任务同时启用。

定时任务使用 Sites 获取当前项目资料和服务访问权限。再次确认访问范围为仅本人。仅向该项目 current_live_url 的同源地址发送 OAI-Sites-Authorization 请求头，值为 Bearer 后接本轮获取的服务凭证。凭证不得持久化、打印或传给招聘网站，不跟随跨域重定向。

读取 GET /api/sync 的 instructions、base、items 和 last。先复查已有职位，再通过公开企业校招渠道检索新职位，按 instructions 的要求 POST 当天完整的核验结果至同一路径。旧岗位未变化时只传 ID。新增或实质变化的职位传完整信息。写后重新读取，核对 base 增量与 last。失败先读后重试，版本冲突时重新合并。没有完成检索时不要把旧岗误判为关闭。每次只更新数据，无需重新部署。不得注册、登录、上传、提交简历或联系企业。

## 本地验证

Node 24 下运行 `node scripts/check-feed.mjs` 验证去重、变更、下架与失效逻辑。`npm run build` 构建，按 drizzle 版本顺序将尚未应用的迁移执行到本地 DB。使用 `npm run dev` 启动本地服务。首批实测数据位于 lib/first-review.json，D1 数据优先。任何岗位超过 30 小时未复核将隐藏。

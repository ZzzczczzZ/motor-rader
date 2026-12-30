# 电驱职讯 · Motor Radar

面向 2027 届硕士的电机控制校招岗位看板，重点关注 PMSM、FOC、控制策略和电驱 ASW。仅提供官方投递链接，不收集或投递简历。

下载仓库后可用浏览器直接打开 [电驱职讯.html](./电驱职讯.html)。网页是提交当时的快照。超过 30 小时未核验的岗位会从推荐中隐藏。

## 本地运行

使用 Node.js 24，在仓库根目录执行以下命令。

```sh
cd motor-radar
npm ci
node scripts/check-feed.mjs
node scripts/local.mjs
```

每天的联网检索由原设备上的 Codex 定时任务执行。克隆仓库不会复制定时任务、浏览器收藏或本地检索历史。更新流程见[项目说明](./motor-radar/README.md)。

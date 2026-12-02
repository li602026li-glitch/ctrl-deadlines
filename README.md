# CtrlDeadlines · 控制会议截稿日历

控制理论与控制工程领域会议的截稿时间聚合站。秒级倒计时、iCal 日历订阅、数据由社区开源维护（改 YAML、提 PR，类似 ai-deadlines）。

收录范围：控制领域核心会议（CDC / ACC / ECC / CCC / IFAC 系列 / CCTA / MED / NMPC 等）+ 强相关领域会议（ICRA / IROS / L4DC 等，带「相关领域」标识，可一键过滤）。

## 功能

- 秒级倒计时：距截稿 < 7 天红色、< 30 天黄色
- 日历订阅：`/calendar.ics` 总日历 + 每个会议单独的 `.ics`；deadline 事件自带提前 7 天 / 2 天的日历提醒（VALARM）
- 搜索 / 年份 / 研究方向标签 / 仅核心控制 筛选
- 自动维护：GitHub Actions 每周校验官网可达性、日期合理性，发现问题自动开 issue

## 本地开发

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # 静态导出到 out/（自动重新生成 ICS）
npm run check      # 校验 data/conferences.yaml（含官网链接检查）
```

## 订阅日历

1. 打开站点，点击「📅 订阅日历（iCal）」复制链接；
2. Google 日历：设置 → 添加日历 → 通过 URL 添加；Apple 日历：文件 → 新建日历订阅。

## 贡献数据

所有会议数据都在 [`data/conferences.yaml`](data/conferences.yaml) 一个文件里：

1. Fork 本仓库，编辑 YAML（字段说明见 [CONTRIBUTING.md](CONTRIBUTING.md)）；
2. 本地运行 `npm run check` 确认无误；
3. 提交 PR。CI 会自动校验，合入后站点自动重新部署。

新增会议、修正截稿时间、补充中文名/标签，都欢迎。

## 自动维护机制

`.github/workflows/validate.yml` 每周运行 `scripts/check-deadlines.mjs`：

- 校验 YAML 结构、日期合理性（deadline 应在会期之前、距今不超过 3 年等）
- 探测各会议官网是否可达（HTTP 状态异常、超时）
- 探测某系列是否缺少下一届条目（如 CDC 只有已截稿的旧数据）

发现问题时自动创建/更新 issue「Deadline 数据维护提醒」。对 PR 也会运行同一校验。

## 部署

- **GitHub Pages**：push 到 `main` 自动部署（`.github/workflows/deploy.yml`），需在仓库 Settings → Pages 中启用 Actions 作为构建源；
- **Vercel**：直接导入仓库即可，无需任何配置（子路径变量留空即可）。

可选环境变量（构建时）：

| 变量 | 说明 |
| --- | --- |
| `NEXT_PUBLIC_GITHUB_REPO` | 仓库地址，设置后页头/页脚显示 GitHub 入口 |
| `BASE_PATH` / `NEXT_PUBLIC_BASE_PATH` | Pages 子路径部署用，自定义域名或 Vercel 留空 |

## 免责声明

所有截稿时间以会议官网为准，本站数据由社区维护，可能存在滞后或错误。

## License

[MIT](LICENSE)

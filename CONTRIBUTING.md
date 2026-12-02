# 贡献指南

感谢你为 CtrlDeadlines 贡献数据！所有会议信息都在 [`data/conferences.yaml`](data/conferences.yaml) 中，修改这一个文件即可。

## 快速流程

1. Fork 本仓库并创建分支；
2. 编辑 `data/conferences.yaml`；
3. 本地运行 `npm run check`，确保没有**错误**（黄色警告可以接受，但尽量一并修掉）；
4. 提交 PR，描述中附上截稿时间的来源链接（官网 / CFP 页面）。

CI 会在 PR 上自动运行同样的校验，合入 `main` 后站点自动重新部署。

## 字段说明

```yaml
- id: cdc-2027                    # 唯一标识：短横线小写，如 "cdc-2027"
  short: CDC                      # 缩写（徽章显示）
  name: IEEE Conference on Decision and Control   # 英文全称
  name_zh: "IEEE 决策与控制会议"    # 中文名（可选；官方中文名的会议才填）
  series: IEEE CDC                # 系列名，用于检测"某系列缺下一届"
  year: 2027                      # 届次年份
  location: Montreal, Canada      # 城市, 国家
  country: Canada                 # 可选
  date_start: 2027-12-13          # 会期开始 YYYY-MM-DD
  date_end: 2027-12-16            # 会期结束 YYYY-MM-DD
  deadline: "2027-03-19"          # 全文截稿（必填）
  abstract_deadline: "2027-03-12" # 摘要截稿（可选）
  final_deadline: ""              # 终稿截止（可选，未知则删掉该行）
  website: https://cdc2027.ieeecss.org   # 官网（必填，https）
  cfp: ""                         # CFP 页面链接（可选）
  tags: [nonlinear, systems]      # 研究方向，见下方词汇表
  related: false                  # true = 机器人/学习等强相关领域（可省略）
  note: ""                        # 备注（可选）：时区未注明、特殊规则等
```

### 时间格式

- 仅日期 `"2027-03-19"` → 自动视为该日 **23:59 AoE**（Anywhere on Earth，UTC-12），这是控制领域会议的常见惯例；
- 明确时区时写 ISO 8601 含偏移，如 `"2026-09-15T17:00:00-04:00"`；
- 若官网写的是「23:59 PST」等时区缩写，请换算成含偏移的 ISO 格式，并在 `note` 中注明。

### tags 词汇表

`mpc`（模型预测控制）、`nonlinear`（非线性控制）、`linear`（线性系统）、`estimation`（估计与滤波）、`robotics`（机器人）、`learning`（机器学习）、`networked`（网络化系统）、`optimization`（优化）、`process`（过程控制）、`motion`（运动控制）、`adaptive`（自适应控制）、`intelligent`（智能控制）、`systems`（系统理论）、`cyber`（信息物理系统）。

每个会议选 1~3 个最贴切的。站点会自动显示中文标签。

### 收录范围

- **核心**：控制理论 / 控制工程会议（IEEE CSS、IFAC、ACC/ASCC/CCC 等学会及旗下 symposium）；
- **强相关**：机器人、学习与控制交叉会议（ICRA / IROS / L4DC / CoRL 等），`related: true`，站内默认展示但可过滤。

## 其他贡献方式

- **提 issue**：发现数据错误、官网变更、会议改期，欢迎直接开 issue（附来源链接）；
- **代码**：站点功能改进，`npm run dev` 本地开发后提 PR 即可。

## 校验脚本说明

`npm run check`（`scripts/check-deadlines.mjs`）会检查：

- 必填字段、id 格式与唯一性、链接格式；
- 日期合理性：会期起止顺序、deadline 不应晚于会期、不应距今超 3 年、year 与 date_start 一致；
- 官网可达性（并发请求，超时 15s）；
- 系列完整性：某系列没有未来的 deadline 时提示补充下一届。

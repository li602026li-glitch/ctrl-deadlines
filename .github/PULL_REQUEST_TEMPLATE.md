name: 数据更新
description: 修改 data/conferences.yaml 的 PR 请使用此模板
title: '[数据] '
body:
  - type: markdown
    attributes:
      value: |
        感谢贡献！提交前请确认：
        - 已运行 `npm run check` 且无错误（警告可接受）
        - 截稿时间以会议官网/CFP 为准，并在 `note` 或 PR 描述中附上来源链接
  - type: input
    id: source
    attributes:
      label: 信息源
      description: 截稿时间的来源链接（官网/CFP 页面）
      placeholder: https://...
    validations:
      required: true
  - type: textarea
    id: changes
    attributes:
      label: 变更内容
      description: 新增/修改了哪些会议、哪些字段
    validations:
      required: true

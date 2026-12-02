// 站点级配置：GitHub Pages 子路径部署时由构建环境注入 NEXT_PUBLIC_BASE_PATH
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// 仓库地址（部署时设置 NEXT_PUBLIC_GITHUB_REPO，未设置则隐藏 GitHub 入口）
export const GITHUB_REPO = process.env.NEXT_PUBLIC_GITHUB_REPO ?? ''

export const icsUrl = (id?: string) =>
  id ? `${BASE_PATH}/ics/${id}.ics` : `${BASE_PATH}/calendar.ics`

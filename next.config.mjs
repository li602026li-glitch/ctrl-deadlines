/** @type {import('next').NextConfig} */
const isPages = Boolean(process.env.BASE_PATH)

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // GitHub Pages 部署在子路径（https://<user>.github.io/<repo>/）时需要 basePath，
  // 由 deploy workflow 传入 BASE_PATH=/<repo>；本地开发与 Vercel 部署留空。
  basePath: process.env.BASE_PATH || '',
  assetPrefix: isPages ? process.env.BASE_PATH : '',
}

export default nextConfig

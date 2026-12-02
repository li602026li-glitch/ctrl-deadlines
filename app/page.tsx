import { loadConferences, conferencesForClient } from '@/lib/conferences'
import { BASE_PATH, GITHUB_REPO } from '@/lib/site'
import ConferenceExplorer from '@/components/ConferenceExplorer'
import SubscribeButton from '@/components/SubscribeButton'

export default function Home() {
  const confs = loadConferences()
  const clientConfs = conferencesForClient(confs)
  const upcoming = confs.filter((c) => c.status === 'upcoming')
  const nearest = upcoming[0]

  return (
    <div className="page">
      <header className="site-header">
        <div className="container header-inner">
          <a className="logo" href={`${BASE_PATH}/`}>
            <img className="logo-mark" src={`${BASE_PATH}/icon.svg`} alt="" width={34} height={34} />
            <span className="logo-text">
              CtrlDeadlines
              <small>控制 · 会议截稿</small>
            </span>
          </a>
          <nav className="header-nav">
            {GITHUB_REPO && (
              <a className="btn ghost small" href={GITHUB_REPO} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            )}
            <SubscribeButton />
          </nav>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <h1>
            控制理论与控制工程
            <br />
            <span className="gradient">会议截稿日历</span>
          </h1>
          <p className="hero-sub">
            秒级倒计时 · iCal 日历订阅 · 数据由社区开源维护（YAML + PR）。
            <br />
            收录 CDC / ACC / ECC / CCC / IFAC 等控制领域会议。
          </p>
          <div className="hero-actions">
            <SubscribeButton />
          </div>
          <div className="stats">
            <div className="stat">
              <b>{confs.length}</b>
              <span>收录会议</span>
            </div>
            <div className="stat">
              <b>{upcoming.length}</b>
              <span>即将截稿</span>
            </div>
            {nearest && (
              <div className="stat">
                <b>
                  {nearest.short} {nearest.year}
                </b>
                <span>最近截稿 · {nearest.daysLeft} 天后</span>
              </div>
            )}
          </div>
        </section>

        <ConferenceExplorer conferences={clientConfs} />
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>
            所有截稿时间以会议官网为准。数据由社区维护，发现错误或想添加会议？
            {GITHUB_REPO ? (
              <>
                {' '}
                请到 <a href={GITHUB_REPO}>GitHub 仓库</a> 提 Issue / PR。
              </>
            ) : (
              ' 欢迎提交 PR（见仓库 CONTRIBUTING.md）。'
            )}
          </p>
          <p className="footer-meta">
            CtrlDeadlines · MIT License · 构建时间 {new Date().toISOString().slice(0, 10)}
          </p>
        </div>
      </footer>
    </div>
  )
}

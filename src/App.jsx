import { useEffect, useState } from 'react'
import profile from './data/profile.js'

const MOOD_KEY = 'miniHomepy:mood'
const GUESTBOOK_KEY = 'miniHomepy:guestbook'
const moods = ['좋음', '신남', '보통', '우울', '피곤']

function readGuestbook() {
  try {
    return JSON.parse(localStorage.getItem(GUESTBOOK_KEY)) ?? []
  } catch {
    return []
  }
}

function ProfileImage() {
  const [failed, setFailed] = useState(false)
  return (
    <div className="profile-frame">
      {failed ? (
        <div className="profile-fallback" role="img" aria-label="기본 프로필">☺</div>
      ) : (
        <img src={profile.profileImage} alt={`${profile.name}의 픽셀 캐릭터`} onError={() => setFailed(true)} />
      )}
    </div>
  )
}

function Home() {
  return (
    <section aria-labelledby="home-title">
      <div className="section-title"><h2 id="home-title">Updated news</h2><span>새로운 소식을 만나보세요 ♪</span></div>
      <div className="news-list">
        {profile.news.map((item, index) => <p key={index}><span className="badge">NEW</span>{item}</p>)}
      </div>
      <div className="miniroom-title"><h2>Miniroom</h2><span>우리들의 추억 공간</span></div>
      <div className="miniroom">
        <div className="window"><span>☁</span><span>☁</span></div>
        <div className="room-copy"><strong>오늘도 행복 충전 중!</strong><small>ㅎr루ㅎr루 소중ㅎr게 ♡</small></div>
        <div className="room-avatar"><img src={profile.profileImage} alt="미니룸 캐릭터" /></div>
      </div>
    </section>
  )
}

function Photos() {
  return (
    <section aria-labelledby="photo-title">
      <div className="section-title"><h2 id="photo-title">Photo album</h2><span>추억은 방울방울</span></div>
      <div className="album-card">
        <div className="album-heading"><strong>나의 요즘 관심사</strong><time>2026.08.18</time></div>
        <div className="interest-grid">
          {profile.interests.map((item, index) => <div key={item}><span>{['📊', '⚽', '✈️'][index]}</span><strong>{item}</strong></div>)}
        </div>
        <p>좋아하는 것들로 채워가는 나의 하루 ✦</p>
      </div>
    </section>
  )
}

function Jukebox() {
  return (
    <section aria-labelledby="music-title">
      <div className="section-title"><h2 id="music-title">Jukebox</h2><span>내 마음속 BGM</span></div>
      <div className="player-info">♫ 실제 음원은 연결되어 있지 않습니다.</div>
      <ol className="music-list">
        {profile.music.map((song, index) => (
          <li key={song.title}>
            <span className="track-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="track"><strong>{song.title}</strong><small>{song.artist}</small></span>
            <button type="button" disabled aria-label={`${song.title} 재생 불가`}>▶ 재생</button>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Guestbook() {
  const [entries, setEntries] = useState(readGuestbook)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(entries)), [entries])

  const submit = (event) => {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanMessage = message.trim()
    if (!cleanName || !cleanMessage) return
    setEntries((current) => [{ id: crypto.randomUUID(), name: cleanName, message: cleanMessage, date: new Date().toLocaleDateString('ko-KR') }, ...current])
    setName('')
    setMessage('')
  }

  return (
    <section aria-labelledby="guest-title">
      <div className="section-title"><h2 id="guest-title">Guestbook</h2><span>흔적을 남겨주세요</span></div>
      <p className="privacy-note">이 방명록은 이 기기의 브라우저에만 저장되며 다른 방문자와 공유되지 않습니다.</p>
      <form className="guest-form" onSubmit={submit}>
        <label>이름<input value={name} onChange={(e) => setName(e.target.value)} maxLength="12" placeholder="이름을 입력하세요" /></label>
        <label>메시지<textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength="120" placeholder="따뜻한 한마디를 남겨주세요" /></label>
        <button type="submit">방명록 남기기</button>
      </form>
      <div className="guest-list">
        {entries.length === 0 ? <p className="empty">첫 번째 방명록을 남겨보세요 ♡</p> : entries.map((entry) => (
          <article key={entry.id}>
            <div><strong>{entry.name}</strong><time>{entry.date}</time></div>
            <p>{entry.message}</p>
            <button type="button" onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))}>삭제</button>
          </article>
        ))}
      </div>
    </section>
  )
}

const tabs = [
  { id: 'home', label: '홈', component: Home },
  { id: 'photos', label: '사진첩', component: Photos },
  { id: 'jukebox', label: '쥬크박스', component: Jukebox },
  { id: 'guestbook', label: '방명록', component: Guestbook },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [mood, setMood] = useState(() => localStorage.getItem(MOOD_KEY) || profile.defaultMood)
  const ActiveContent = tabs.find((tab) => tab.id === activeTab).component

  const changeMood = (event) => {
    setMood(event.target.value)
    localStorage.setItem(MOOD_KEY, event.target.value)
  }

  return (
    <main className="page-shell">
      <div className="mini-homepy">
        <aside className="profile-panel">
          <div className="counter"><span><b>TODAY</b> 0818</span><span>TOTAL 120500</span></div>
          <ProfileImage />
          <p className="intro">“ {profile.intro} ”</p>
          <div className="mood-box"><label htmlFor="mood">오늘의 기분</label><select id="mood" value={mood} onChange={changeMood}>{moods.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="profile-meta"><strong>{profile.name}</strong><span>ⓘ 관심사</span><div>{profile.interests.map((item) => <em key={item}>#{item}</em>)}</div></div>
        </aside>

        <div className="content-column">
          <header><div><span>추억을 담는 작은 공간</span><h1>{profile.homepageTitle}</h1></div><p>https://mini.home/{profile.name}</p></header>
          <div className="content-panel"><ActiveContent /></div>
        </div>

        <nav className="tabs" aria-label="미니홈피 메뉴">
          {tabs.map((tab) => <button key={tab.id} type="button" className={activeTab === tab.id ? 'active' : ''} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}
        </nav>
      </div>
      <footer>Designed with 추억 · 2000s mini homepage</footer>
    </main>
  )
}

import { useState, useEffect, useRef } from 'react'
import './index.css'

const FLASHBACK_API = 'https://sports-flashback-api.texasfreelancewriter.workers.dev'

interface SportEvent {
  year: number
  sport: string
  headline: string
  description: string
  athletes: string[]
  teams: string[]
  featured?: boolean
}

interface FlashbackAthlete {
  event_index: number
  slug: string
  name: string
  sport: string
  team: string
  photo_url: string
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

function sportClass(sport: string) {
  const s = sport.replace(/\s+/g, '')
  const known = ['MLB','NFL','NBA','NHL','Soccer','Golf','Tennis','Track','Boxing','Cycling','NASCAR']
  return known.includes(s) ? `sport-${s}` : 'sport-default'
}

function padDate(m: number, d: number) {
  return `${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`
}

function prevDay(m: number, d: number): [number, number] {
  const date = new Date(2024, m - 1, d)
  date.setDate(date.getDate() - 1)
  return [date.getMonth() + 1, date.getDate()]
}

function nextDay(m: number, d: number): [number, number] {
  const date = new Date(2024, m - 1, d)
  date.setDate(date.getDate() + 1)
  return [date.getMonth() + 1, date.getDate()]
}

export default function App() {
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [day, setDay] = useState(today.getDate())
  const [events, setEvents] = useState<SportEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [sportFilter, setSportFilter] = useState('All')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [flashbackAthletes, setFlashbackAthletes] = useState<FlashbackAthlete[]>([])

  useEffect(() => {
    setLoading(true)
    fetch(`/data/${padDate(month, day)}.json`)
      .then(r => r.json())
      .then((data: SportEvent[]) => {
        setEvents(data)
        setLoading(false)
      })
      .catch(() => {
        setEvents([])
        setLoading(false)
      })
  }, [month, day])

  useEffect(() => {
    const dateKey = padDate(month, day)
    fetch(`${FLASHBACK_API}/api/public/day/${dateKey}/athletes`)
      .then(r => r.json())
      .then((data: FlashbackAthlete[]) => setFlashbackAthletes(data))
      .catch(() => setFlashbackAthletes([]))
  }, [month, day])

  const [featuredImage, setFeaturedImage] = useState<string | null>(null)
  const lastFetchedAthlete = useRef<string | null>(null)

  const cutoffYear = new Date().getFullYear() - 50
  const eligible = events.filter(e => e.year >= cutoffYear)
  const sports = ['All', ...Array.from(new Set(eligible.map(e => e.sport))).sort()]
  const featured = eligible.find(e => e.featured)

  useEffect(() => {
    if (!featured) return
    const athlete = featured.athletes[0]
    if (!athlete || athlete === lastFetchedAthlete.current) return
    lastFetchedAthlete.current = athlete
    setFeaturedImage(null)
    const slug = athlete.replace(/\s+/g, '_')
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`)
      .then(r => r.json())
      .then(data => {
        if (data.thumbnail?.source) setFeaturedImage(data.thumbnail.source)
      })
      .catch(() => {})
  }, [featured?.athletes[0]])
  const filtered = eligible
    .filter(e => sportFilter === 'All' || e.sport === sportFilter)
    .sort((a, b) => sortDir === 'asc' ? a.year - b.year : b.year - a.year)
  const rest = filtered.filter(e => !e.featured)

  const goBack = () => { const [m, d] = prevDay(month, day); setMonth(m); setDay(d) }
  const goFwd  = () => { const [m, d] = nextDay(month, day); setMonth(m); setDay(d) }

  return (
    <div style={{ minHeight: '100vh', background: '#0d1117' }}>

      {/* NAV */}
      <nav style={{
        background: 'rgba(13,17,23,0.95)',
        borderBottom: '1px solid rgba(202,138,4,0.15)',
        backdropFilter: 'blur(8px)',
        position: 'sticky', top: 0, zIndex: 50
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 24, lineHeight: 1 }}>🏆</span>
            <span className="font-display" style={{ fontSize: 22, color: 'hsl(43,74%,49%)', letterSpacing: '0.05em' }}>
              DAY IN SPORTS HISTORY
            </span>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <a href="https://sportsflashback.com" style={{ color: '#c9a84c', fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>Sports Flashback →</a>
            <a href="#" style={{ color: '#9ca3af', fontSize: 14, textDecoration: 'none' }}>About</a>
          </div>
        </div>
      </nav>

      {/* AD SLOT — top leaderboard */}
      <div style={{ background: '#0d1117', display: 'flex', justifyContent: 'center', padding: '12px 16px' }}>
        <div style={{
          width: '100%', maxWidth: 728, height: 90,
          background: '#161c26',
          border: '1px dashed rgba(202,138,4,0.15)',
          borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#4b5563', fontSize: 12
        }}>
          Advertisement
        </div>
      </div>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '0 16px 60px' }}>

        {/* DATE HEADER */}
        <div style={{ textAlign: 'center', padding: '32px 0 24px' }}>
          <p style={{ color: 'hsl(43,74%,49%)', fontSize: 13, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
            This Day in Sports History
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <button onClick={goBack} style={{
              background: 'rgba(202,138,4,0.08)', border: '1px solid rgba(202,138,4,0.2)',
              borderRadius: 8, color: 'hsl(43,74%,49%)', width: 40, height: 40,
              cursor: 'pointer', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>‹</button>

            <h1 className="font-display" style={{ fontSize: 'clamp(36px, 8vw, 64px)', color: '#e8e4d9', margin: 0 }}>
              {MONTH_NAMES[month - 1]} {day}
            </h1>

            <button onClick={goFwd} style={{
              background: 'rgba(202,138,4,0.08)', border: '1px solid rgba(202,138,4,0.2)',
              borderRadius: 8, color: 'hsl(43,74%,49%)', width: 40, height: 40,
              cursor: 'pointer', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>›</button>
          </div>
        </div>

        {/* FILTERS + SORT */}
        <div style={{ marginBottom: 28 }}>
          {/* Sport filter pills */}
          {sports.length > 2 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 10 }}>
              {sports.map(s => (
                <button
                  key={s}
                  onClick={() => setSportFilter(s)}
                  style={{
                    padding: '5px 14px',
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    cursor: 'pointer',
                    border: '1px solid',
                    background: sportFilter === s ? 'hsl(43,74%,49%)' : 'rgba(202,138,4,0.08)',
                    color: sportFilter === s ? '#0d1117' : 'hsl(43,74%,60%)',
                    borderColor: sportFilter === s ? 'hsl(43,74%,49%)' : 'rgba(202,138,4,0.2)',
                    transition: 'all 0.15s'
                  }}
                >{s}</button>
              ))}
            </div>
          )}
          {/* Sort toggle */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '5px 14px', borderRadius: 20, fontSize: 12,
                fontWeight: 600, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.04)', color: '#6b7280',
                transition: 'all 0.15s'
              }}
            >
              {sortDir === 'asc' ? '↑ Oldest First' : '↓ Newest First'}
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#4b5563' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            Loading history…
          </div>
        ) : events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#4b5563' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
            <p style={{ fontSize: 18, color: '#6b7280' }}>No events on file for {MONTH_NAMES[month-1]} {day} yet.</p>
            <p style={{ fontSize: 14, marginTop: 8 }}>Check back soon — we're adding history every day.</p>
          </div>
        ) : (
          <>
            {/* FEATURED EVENT */}
            {featured && sportFilter === 'All' && (
              <div className="fade-up" style={{
                background: 'linear-gradient(135deg, #1a2235 0%, #161c26 100%)',
                border: '1px solid rgba(202,138,4,0.3)',
                borderRadius: 12,
                padding: '28px 28px 24px',
                marginBottom: 24,
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                  background: 'linear-gradient(90deg, hsl(43,74%,49%), hsl(43,80%,60%), hsl(43,74%,49%))'
                }} />
                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                  {/* Text */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                      <span style={{
                        background: 'hsl(43,74%,49%)', color: '#0d1117',
                        padding: '2px 10px', borderRadius: 4, fontSize: 11,
                        fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase'
                      }}>FEATURED</span>
                      <span className={`sport-badge ${sportClass(featured.sport)}`}>{featured.sport}</span>
                      <span style={{ color: '#4b5563', fontSize: 13 }}>•</span>
                      <span style={{ color: 'hsl(43,74%,49%)', fontWeight: 700, fontSize: 20 }}>{featured.year}</span>
                    </div>
                    <h2 className="font-display" style={{ fontSize: 'clamp(22px, 4vw, 32px)', color: '#e8e4d9', margin: '0 0 12px', lineHeight: 1.1 }}>
                      {featured.headline}
                    </h2>
                    <p style={{ color: '#9ca3af', lineHeight: 1.65, fontSize: 15, margin: 0 }}>
                      {featured.description}
                    </p>
                    {(featured.athletes.length > 0 || featured.teams.length > 0) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(202,138,4,0.1)' }}>
                        {featured.athletes.map((a, i) => (
                          <span key={i} style={{ background: '#1f2a3c', border: '1px solid rgba(202,138,4,0.15)', borderRadius: 4, padding: '3px 10px', fontSize: 12, color: '#d1d5db' }}>
                            👤 {a}
                          </span>
                        ))}
                        {featured.teams.map((t, i) => (
                          <span key={i} style={{ background: '#161c26', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 4, padding: '3px 10px', fontSize: 12, color: '#6b7280' }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {/* Wikipedia photo */}
                  {featuredImage && (
                    <div style={{ flexShrink: 0, textAlign: 'center' }}>
                      <img
                        src={featuredImage}
                        alt={featured.athletes[0]}
                        style={{
                          width: 110, height: 140,
                          objectFit: 'cover', objectPosition: 'top',
                          borderRadius: 8,
                          border: '2px solid rgba(202,138,4,0.35)',
                          display: 'block'
                        }}
                      />
                      <p style={{ fontSize: 9, color: '#374151', marginTop: 4 }}>via Wikipedia</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SPORTS FLASHBACK PANEL */}
            {flashbackAthletes.length > 0 && (
              <div style={{
                background: 'linear-gradient(135deg, #1a1f2e 0%, #0f1520 100%)',
                border: '1px solid rgba(201,168,76,0.35)',
                borderRadius: 12,
                padding: '20px 24px',
                marginBottom: 24
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', color: '#c9a84c', textTransform: 'uppercase', marginBottom: 14 }}>
                  🎙️ Athletes on Sports Flashback — hear from them directly
                </div>
                {flashbackAthletes.map(a => (
                  <a
                    key={a.slug}
                    href={`https://sportsflashback.com/athlete/${a.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', textDecoration: 'none', transition: 'opacity 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                  >
                    <div style={{
                      width: 44, height: 44, borderRadius: '50%',
                      border: '2px solid #c9a84c', background: '#1e3a5f',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20, flexShrink: 0, overflow: 'hidden'
                    }}>
                      {a.photo_url
                        ? <img src={a.photo_url} alt={a.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : '🏆'
                      }
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#e8e4d9' }}>{a.name}</div>
                      <div style={{ fontSize: 12, color: '#9ca3af' }}>{a.team} · {a.sport} · Watch their message →</div>
                    </div>
                  </a>
                ))}
              </div>
            )}

            {/* AD SLOT — mid-content */}
            <div style={{ display: 'flex', justifyContent: 'center', margin: '0 0 24px' }}>
              <div style={{
                width: '100%', maxWidth: 728, height: 90,
                background: '#161c26',
                border: '1px dashed rgba(202,138,4,0.1)',
                borderRadius: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#374151', fontSize: 12
              }}>
                Advertisement
              </div>
            </div>

            {/* EVENT GRID */}
            <div style={{ display: 'grid', gap: 14 }}>
              {rest.map((event, i) => (
                <div
                  key={i}
                  className="fade-up"
                  style={{
                    animationDelay: `${i * 0.05}s`,
                    background: '#161c26',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 10,
                    padding: '20px 22px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: 'hsl(43,74%,49%)', fontWeight: 700, fontSize: 22 }}>{event.year}</span>
                      <span style={{ color: '#374151', fontSize: 13 }}>
                        {new Date().getFullYear() - event.year} yrs ago
                      </span>
                    </div>
                    <span className={`sport-badge ${sportClass(event.sport)}`}>{event.sport}</span>
                  </div>
                  <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 600, color: '#e8e4d9', lineHeight: 1.3 }}>
                    {event.headline}
                  </h3>
                  <p style={{ margin: 0, color: '#6b7280', fontSize: 14, lineHeight: 1.6 }}>
                    {event.description}
                  </p>
                  {(event.athletes.length > 0 || event.teams.length > 0) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      {event.athletes.map((a, j) => (
                        <span key={j} style={{ background: '#1f2a3c', borderRadius: 3, padding: '2px 8px', fontSize: 11, color: '#9ca3af' }}>
                          {a}
                        </span>
                      ))}
                      {event.teams.map((t, j) => (
                        <span key={j} style={{ background: '#1a1f2a', borderRadius: 3, padding: '2px 8px', fontSize: 11, color: '#4b5563' }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* AD SLOT — bottom */}
            <div style={{ display: 'flex', justifyContent: 'center', margin: '32px 0 0' }}>
              <div style={{
                width: '100%', maxWidth: 728, height: 90,
                background: '#161c26',
                border: '1px dashed rgba(202,138,4,0.1)',
                borderRadius: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#374151', fontSize: 12
              }}>
                Advertisement
              </div>
            </div>
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer style={{
        borderTop: '1px solid rgba(202,138,4,0.1)',
        padding: '24px 16px',
        textAlign: 'center',
        color: '#374151',
        fontSize: 13
      }}>
        <p style={{ margin: 0 }}>
          <span className="font-display" style={{ color: 'hsl(43,74%,49%)', fontSize: 16, letterSpacing: '0.05em' }}>
            DAY IN SPORTS HISTORY
          </span>
        </p>
        <p style={{ margin: '6px 0 0', fontSize: 12 }}>
          Verified sports history — sourced from official records, AP News, Baseball Almanac, and On This Day.
        </p>
      </footer>
    </div>
  )
}

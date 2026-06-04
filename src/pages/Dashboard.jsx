import { useState, useEffect, useCallback } from 'react'
import {
  collection,
  query,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  where,
  orderBy,
} from 'firebase/firestore'
import { subHours, isBefore, format } from 'date-fns'
import { es } from 'date-fns/locale'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/Navbar'
import MatchCard from '../components/MatchCard'
import Leaderboard from '../components/Leaderboard'
import WelcomeModal from '../components/WelcomeModal'
import NextMatchBanner from '../components/NextMatchBanner'

const TABS = [
  { key: 'upcoming', label: 'Próximos' },
  { key: 'finished', label: 'Jugados' },
  { key: 'table', label: 'Tabla' },
]

function getMatchDate(match) {
  if (!match.date) return null
  if (match.date?.toDate) return match.date.toDate()
  return new Date(match.date)
}

function isLocked(match) {
  const d = getMatchDate(match)
  if (!d) return false
  return isBefore(subHours(d, 3), new Date())
}

function groupByDay(matches) {
  const groups = {}
  matches.forEach(m => {
    const d = getMatchDate(m)
    const key = d ? format(d, 'yyyy-MM-dd') : 'sin-fecha'
    if (!groups[key]) groups[key] = { date: d, matches: [] }
    groups[key].matches.push(m)
  })
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))
}

function DayLabel({ date }) {
  if (!date) return <div className="day-label">Sin fecha</div>
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  const isToday = format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
  const isTomorrow = format(date, 'yyyy-MM-dd') === format(tomorrow, 'yyyy-MM-dd')

  const label = isToday
    ? 'Hoy'
    : isTomorrow
    ? 'Mañana'
    : format(date, "EEEE d 'de' MMMM", { locale: es })

  const sublabel = format(date, 'yyyy', { locale: es })

  return (
    <div className="day-label">
      <span className="day-label-text">{label}</span>
      <span className="day-label-year">{sublabel}</span>
    </div>
  )
}

export default function Dashboard() {
  const { currentUser, userProfile } = useAuth()
  const [matches, setMatches] = useState([])
  const [predictions, setPredictions] = useState({})
  const [activeTab, setActiveTab] = useState('upcoming')
  const [loadingMatches, setLoadingMatches] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'matches'), orderBy('date', 'asc'))
    const unsub = onSnapshot(q, (snap) => {
      setMatches(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      setLoadingMatches(false)
    })
    return unsub
  }, [])

  useEffect(() => {
    if (!currentUser) return
    const q = query(
      collection(db, 'predictions'),
      where('userId', '==', currentUser.uid)
    )
    const unsub = onSnapshot(q, (snap) => {
      const map = {}
      snap.docs.forEach((d) => {
        const data = d.data()
        map[data.matchId] = { id: d.id, ...data }
      })
      setPredictions(map)
    })
    return unsub
  }, [currentUser])

  const deletePrediction = useCallback(
    async (predId) => {
      await deleteDoc(doc(db, 'predictions', predId))
    },
    []
  )

  const savePrediction = useCallback(
    async (matchId, homeScore, awayScore) => {
      if (!currentUser) return
      const predId = `${currentUser.uid}_${matchId}`
      await setDoc(doc(db, 'predictions', predId), {
        userId: currentUser.uid,
        matchId,
        homeScore,
        awayScore,
        updatedAt: new Date().toISOString(),
        createdAt: predictions[matchId]?.createdAt || new Date().toISOString(),
        points: null,
      })
    },
    [currentUser, predictions]
  )

  const upcoming = matches.filter((m) => m.status !== 'finished')
  const finished = matches.filter((m) => m.status === 'finished')

  const totalPoints = Object.values(predictions).reduce(
    (sum, p) => sum + (p.points || 0),
    0
  )
  const correctPreds = Object.values(predictions).filter(
    (p) => p.points != null && p.points > 0
  ).length
  const playedPreds = Object.values(predictions).filter(
    (p) => p.points != null
  ).length

  if (loadingMatches) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="page-bg">
      <Navbar />
      <WelcomeModal />

      <div className="container">
        <NextMatchBanner matches={matches} predictions={predictions} />

        {/* Stats banner */}
        <div className="stats-banner">
          <div className="stat-item">
            <span className="stat-num">{totalPoints}</span>
            <span className="stat-lbl">Puntos</span>
          </div>
          <div className="stat-item">
            <span className="stat-num">{Object.keys(predictions).length}</span>
            <span className="stat-lbl">Apuestas</span>
          </div>
          <div className="stat-item">
            <span className="stat-num">
              {playedPreds > 0
                ? `${Math.round((correctPreds / playedPreds) * 100)}%`
                : '—'}
            </span>
            <span className="stat-lbl">Aciertos</span>
          </div>
          <div className="stat-item">
            <span className="stat-num">{upcoming.length}</span>
            <span className="stat-lbl">Restantes</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`tab-btn ${activeTab === t.key ? 'tab-active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
              {t.key === 'upcoming' && (
                <span className="tab-badge">{upcoming.length}</span>
              )}
              {t.key === 'finished' && (
                <span className="tab-badge">{finished.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="tab-panel">
          {activeTab === 'upcoming' && (
            upcoming.length === 0
              ? <p className="empty-state">No hay partidos próximos</p>
              : groupByDay(upcoming).map(([key, { date, matches: dayMatches }]) => (
                  <div key={key} className="day-group">
                    <DayLabel date={date} />
                    <div className="matches-grid">
                      {dayMatches.map(m => (
                        <MatchCard
                          key={m.id}
                          match={m}
                          prediction={predictions[m.id]}
                          locked={isLocked(m)}
                          onSave={savePrediction}
                          onDelete={deletePrediction}
                        />
                      ))}
                    </div>
                  </div>
                ))
          )}

          {activeTab === 'finished' && (
            finished.length === 0
              ? <p className="empty-state">Aún no se han jugado partidos</p>
              : groupByDay(finished).map(([key, { date, matches: dayMatches }]) => (
                  <div key={key} className="day-group">
                    <DayLabel date={date} />
                    <div className="matches-grid">
                      {dayMatches.map(m => (
                        <MatchCard
                          key={m.id}
                          match={m}
                          prediction={predictions[m.id]}
                          locked
                          onSave={savePrediction}
                        />
                      ))}
                    </div>
                  </div>
                ))
          )}

          {activeTab === 'table' && (
            <Leaderboard currentUserId={currentUser?.uid} />
          )}
        </div>
      </div>
    </div>
  )
}

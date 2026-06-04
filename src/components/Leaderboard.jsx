import { useState, useEffect } from 'react'
import { collection, query, onSnapshot, where } from 'firebase/firestore'
import { db } from '../firebase'

export default function Leaderboard({ currentUserId }) {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      where('paymentStatus', '==', 'approved')
    )
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
      setPlayers(list)
      setLoading(false)
    })
    return unsub
  }, [])

  const medals = ['🥇', '🥈', '🥉']

  if (loading) {
    return (
      <div className="loading-sm">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="leaderboard">
      <h2 className="section-title">🏆 Tabla de Posiciones</h2>
      {players.length === 0 ? (
        <p className="empty-state">Aún no hay participantes aprobados</p>
      ) : (
        <div className="lb-list">
          {players.map((p, i) => (
            <div
              key={p.id}
              className={`lb-row ${p.id === currentUserId ? 'lb-me' : ''}`}
            >
              <span className="lb-rank">
                {i < 3 ? medals[i] : `#${i + 1}`}
              </span>
              <span className="lb-name">{p.displayName}</span>
              <span className="lb-pts">{p.totalPoints || 0} pts</span>
            </div>
          ))}
        </div>
      )}
      <div className="scoring-legend">
        <p className="legend-title">Sistema de puntos</p>
        <div className="legend-item"><span className="pts-exact">4 pts</span> Marcador exacto</div>
        <div className="legend-item"><span className="pts-result">1 pt</span> Resultado correcto (1/X/2)</div>
      </div>
    </div>
  )
}

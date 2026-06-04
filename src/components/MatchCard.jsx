import { useState, useEffect } from 'react'
import { format, formatDistanceToNow, subHours, isBefore } from 'date-fns'
import { es } from 'date-fns/locale'
import TeamFlag from './TeamFlag'

function getMatchDate(match) {
  if (!match.date) return null
  if (match.date?.toDate) return match.date.toDate()
  return new Date(match.date)
}

function calcPoints(prediction, match) {
  if (!prediction || match.homeScore == null || match.awayScore == null) return null
  const aH = match.homeScore
  const aA = match.awayScore
  const pH = prediction.homeScore
  const pA = prediction.awayScore
  if (pH === aH && pA === aA) return 4
  const actualResult = Math.sign(aH - aA)
  const predResult = Math.sign(pH - pA)
  return actualResult === predResult ? 1 : 0
}

export default function MatchCard({ match, prediction, locked, onSave, onDelete }) {
  const [homeVal, setHomeVal] = useState('')
  const [awayVal, setAwayVal] = useState('')
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [countdown, setCountdown] = useState('')

  useEffect(() => {
    if (prediction) {
      setHomeVal(prediction.homeScore != null ? String(prediction.homeScore) : '')
      setAwayVal(prediction.awayScore != null ? String(prediction.awayScore) : '')
    }
  }, [prediction])

  useEffect(() => {
    if (match.status === 'finished' || locked) return
    const matchDate = getMatchDate(match)
    if (!matchDate) return

    function update() {
      const lockAt = subHours(matchDate, 3)
      const now = new Date()
      if (isBefore(lockAt, now)) {
        setCountdown('CERRADO')
        return
      }
      setCountdown(formatDistanceToNow(lockAt, { locale: es }))
    }

    update()
    const t = setInterval(update, 30000)
    return () => clearInterval(t)
  }, [match, locked])

  const matchDate = getMatchDate(match)
  const isFinished = match.status === 'finished'

  const predChanged =
    prediction
      ? String(prediction.homeScore) !== homeVal || String(prediction.awayScore) !== awayVal
      : homeVal !== '' || awayVal !== ''

  async function handleDelete() {
    setDeleting(true)
    try {
      await onDelete(prediction.id)
      setHomeVal('')
      setAwayVal('')
    } finally {
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  async function handleSave() {
    if (locked || homeVal === '' || awayVal === '') return
    setSaving(true)
    try {
      await onSave(match.id, Number(homeVal), Number(awayVal))
      setJustSaved(true)
      setTimeout(() => setJustSaved(false), 2500)
    } finally {
      setSaving(false)
    }
  }

  const points = isFinished ? (prediction ? calcPoints(prediction, match) : null) : null

  const stageName = {
    group:   match.group ? `Grupo ${match.group}` : 'Grupos',
    round32: 'Ronda de 32',
    round16: 'Octavos de Final',
    quarter: 'Cuartos de Final',
    semi:    'Semifinal',
    third:   'Tercer Puesto',
    final:   '🏆 Gran Final',
  }[match.stage] || match.stage

  return (
    <div className={`match-card ${isFinished ? 'card-finished' : ''} ${locked && !isFinished ? 'card-locked' : ''}`}>
      <div className="mc-header">
        <span className="mc-stage">{stageName}</span>
        {matchDate && (
          <span className="mc-date">
            {format(matchDate, "d MMM · HH:mm", { locale: es })}
          </span>
        )}
      </div>

      <div className="mc-body">
        <div className="mc-team mc-home">
          <TeamFlag teamName={match.homeTeam} size={32} />
          <span className="mc-teamname">{match.homeTeam}</span>
        </div>

        {isFinished ? (
          <div className="mc-final-score">
            <span>{match.homeScore}</span>
            <span className="mc-score-sep">–</span>
            <span>{match.awayScore}</span>
          </div>
        ) : (
          <div className="mc-inputs">
            <input
              type="number"
              min="0"
              max="30"
              className="score-inp"
              value={homeVal}
              onChange={(e) => { if (!locked) { const v = e.target.value.replace(/[^0-9]/g, ''); setHomeVal(v === '' ? '' : String(Math.min(99, parseInt(v)))) } }}
              disabled={locked}
              placeholder="–"
            />
            <span className="mc-vs">:</span>
            <input
              type="number"
              min="0"
              max="30"
              className="score-inp"
              value={awayVal}
              onChange={(e) => { if (!locked) { const v = e.target.value.replace(/[^0-9]/g, ''); setAwayVal(v === '' ? '' : String(Math.min(99, parseInt(v)))) } }}
              disabled={locked}
              placeholder="–"
            />
          </div>
        )}

        <div className="mc-team mc-away">
          <span className="mc-teamname">{match.awayTeam}</span>
          <TeamFlag teamName={match.awayTeam} size={32} />
        </div>
      </div>

      {prediction && (
        <div className="mc-prediction">
          <span className="pred-label">Mi apuesta:</span>
          <span className="pred-score">
            {prediction.homeScore} – {prediction.awayScore}
          </span>
          {isFinished && points !== null && (
            <span className={`pred-pts ${points === 4 ? 'pts-star' : points === 1 ? 'pts-ok' : 'pts-miss'}`}>
              {points === 4 ? '⭐ +4 pts' : points === 1 ? '✓ +1 pt' : '✗ 0 pts'}
            </span>
          )}
        </div>
      )}

      <div className="mc-footer">
        {isFinished ? (
          !prediction && (
            <span className="no-pred-label">Sin apuesta registrada</span>
          )
        ) : locked ? (
          <span className="locked-label">🔒 Apuestas cerradas</span>
        ) : (
          <div className="mc-actions">
            <span className="mc-countdown">⏱ Cierra en {countdown}</span>
            <div className="mc-btns">
              {prediction && !confirmDelete && (
                <button
                  className="btn btn-red btn-sm"
                  onClick={() => setConfirmDelete(true)}
                  title="Eliminar apuesta"
                >
                  ✕ Eliminar
                </button>
              )}
              {predChanged && (
                <button
                  className={`btn btn-green btn-sm ${justSaved ? 'btn-saved' : ''}`}
                  onClick={handleSave}
                  disabled={saving || homeVal === '' || awayVal === ''}
                >
                  {saving ? '...' : justSaved ? '✓' : 'Guardar'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {match.venue && (
        <div className="mc-venue">📍 {match.venue}{match.city ? `, ${match.city}` : ''}</div>
      )}

      {confirmDelete && (
        <div className="delete-confirm">
          <p>¿Eliminar tu apuesta para este partido?</p>
          <div className="delete-confirm-btns">
            <button
              className="btn btn-red btn-sm"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Eliminando...' : 'Sí, eliminar'}
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

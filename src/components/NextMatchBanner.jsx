import { useMemo } from 'react'
import { format, formatDistanceToNow, subHours, isBefore } from 'date-fns'
import { es } from 'date-fns/locale'
import TeamFlag from './TeamFlag'

function getMatchDate(match) {
  if (!match?.date) return null
  if (match.date?.toDate) return match.date.toDate()
  return new Date(match.date)
}

export default function NextMatchBanner({ matches, predictions }) {
  const nextMatch = useMemo(() => {
    const now = new Date()
    return matches
      .filter(m => m.status !== 'finished' && m.homeTeam !== 'Por definir')
      .filter(m => {
        const d = getMatchDate(m)
        return d && d > now
      })
      .sort((a, b) => {
        const da = getMatchDate(a)
        const db = getMatchDate(b)
        return da - db
      })[0]
  }, [matches])

  if (!nextMatch) return null

  const matchDate = getMatchDate(nextMatch)
  const lockDate = subHours(matchDate, 3)
  const now = new Date()
  const isLocked = isBefore(lockDate, now)
  const hasPrediction = predictions[nextMatch.id] != null
  const timeToLock = !isLocked
    ? formatDistanceToNow(lockDate, { locale: es })
    : null

  const stageName = {
    group:   nextMatch.group ? `Grupo ${nextMatch.group}` : 'Grupos',
    round32: 'Ronda de 32',
    round16: 'Octavos de Final',
    quarter: 'Cuartos de Final',
    semi:    'Semifinal',
    third:   'Tercer Puesto',
    final:   '🏆 Gran Final',
  }[nextMatch.stage] || nextMatch.stage

  return (
    <div className={`next-banner ${isLocked ? 'next-banner-locked' : ''}`}>
      <div className="next-banner-label">
        🔔 Próximo partido
        <span className="next-stage-badge">{stageName}</span>
      </div>

      <div className="next-banner-match">
        <div className="next-team">
          <TeamFlag teamName={nextMatch.homeTeam} size={36} />
          <span className="next-teamname">{nextMatch.homeTeam}</span>
        </div>
        <div className="next-vs-block">
          <span className="next-vs">VS</span>
          <span className="next-date">
            {format(matchDate, "d MMM · HH:mm", { locale: es })}
          </span>
        </div>
        <div className="next-team next-team-away">
          <span className="next-teamname">{nextMatch.awayTeam}</span>
          <TeamFlag teamName={nextMatch.awayTeam} size={36} />
        </div>
      </div>

      <div className="next-banner-footer">
        {hasPrediction ? (
          <div className="next-pred-ok">
            ✅ Ya tienes tu predicción:{' '}
            <strong>
              {predictions[nextMatch.id].homeScore} – {predictions[nextMatch.id].awayScore}
            </strong>
            {!isLocked && (
              <span className="next-change-hint">
                · Puedes cambiarla hasta {timeToLock} antes del partido
              </span>
            )}
          </div>
        ) : isLocked ? (
          <div className="next-pred-miss">
            🔒 Las apuestas ya cerraron para este partido
          </div>
        ) : (
          <div className="next-pred-warn">
            ⚠️ Aún no has apostado este partido
            <span className="next-deadline">
              · Tienes <strong>{timeToLock}</strong> para hacerlo (cierra 3h antes)
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

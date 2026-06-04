import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

const TOUR_STEPS = [
  {
    icon: '⚽',
    title: '¿Cómo funciona la Polla?',
    text: 'Predice el marcador exacto de cada partido del Mundial 2026. Cuanto más aciertes, más puntos acumulas en la tabla de posiciones.',
  },
  {
    icon: '🎯',
    title: 'Haz tus predicciones',
    text: 'En la pestaña "Próximos" verás todos los partidos. Ingresa los goles que crees que marcará cada equipo y guarda tu apuesta.',
  },
  {
    icon: '⏰',
    title: 'Ojo con el tiempo',
    text: 'Las apuestas se cierran 3 horas antes de que empiece cada partido. Pasado ese tiempo no podrás cambiar ni ingresar tu predicción.',
  },
  {
    icon: '🏆',
    title: 'Sistema de puntos',
    text: (
      <div>
        <p style={{marginBottom:10}}>Así se calculan tus puntos:</p>
        <div className="tour-points">
          <div><span className="tour-pts-star">⭐ 4 puntos</span> — Marcador exacto (ej: predijiste 2-1 y fue 2-1)</div>
          <div><span className="tour-pts-ok">✓ 1 punto</span> — Resultado correcto (ganó, perdió o empató)</div>
          <div><span style={{color:'var(--text3)'}}>✗ 0 puntos</span> — Resultado incorrecto</div>
        </div>
      </div>
    ),
  },
  {
    icon: '📊',
    title: 'Tabla de posiciones',
    text: 'En la pestaña "Tabla" puedes ver el ranking en tiempo real. Tu posición se actualiza automáticamente cada vez que el admin carga un resultado.',
  },
]

export default function WelcomeModal() {
  const { currentUser, userProfile } = useAuth()
  const [visible, setVisible] = useState(false)
  const [showTour, setShowTour] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!currentUser) return
    const key = `welcomed_${currentUser.uid}`
    if (!localStorage.getItem(key)) {
      setTimeout(() => setVisible(true), 600)
    }
  }, [currentUser])

  function markSeen() {
    localStorage.setItem(`welcomed_${currentUser.uid}`, '1')
    setVisible(false)
    setShowTour(false)
    setStep(0)
  }

  function startTour() {
    setShowTour(true)
    setStep(0)
  }

  function next() {
    if (step < TOUR_STEPS.length - 1) setStep(s => s + 1)
    else markSeen()
  }

  function prev() {
    setStep(s => s - 1)
  }

  if (!visible) return null

  const name = userProfile?.displayName?.split(' ')[0] || 'crack'
  const current = TOUR_STEPS[step]

  return (
    <div className="modal-backdrop" onClick={!showTour ? markSeen : undefined}>
      <div className="welcome-modal" onClick={e => e.stopPropagation()}>
        {!showTour ? (
          <>
            <div className="welcome-ball">⚽</div>
            <h2 className="welcome-title">¡Bienvenido, {name}!</h2>
            <p className="welcome-sub">
              Estás en la <strong>Polla Mundial 2026</strong>.<br />
              Predice los 104 partidos y demuestra que sabes de fútbol.
            </p>
            <div className="welcome-actions">
              <button className="btn btn-green" onClick={startTour}>
                Ver guía rápida
              </button>
              <button className="btn btn-outline" onClick={markSeen}>
                Omitir
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="tour-icon">{current.icon}</div>
            <h3 className="tour-title">{current.title}</h3>
            <div className="tour-text">{current.text}</div>

            <div className="tour-dots">
              {TOUR_STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`tour-dot ${i === step ? 'tour-dot-active' : ''}`}
                  onClick={() => setStep(i)}
                />
              ))}
            </div>

            <div className="tour-nav">
              {step > 0 && (
                <button className="btn btn-outline btn-sm" onClick={prev}>
                  ← Anterior
                </button>
              )}
              <button className="btn btn-green btn-sm" onClick={next} style={{marginLeft:'auto'}}>
                {step < TOUR_STEPS.length - 1 ? 'Siguiente →' : '¡Empezar!'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

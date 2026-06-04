import { useState, useEffect } from 'react'
import {
  collection,
  query,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  deleteDoc,
  setDoc,
  orderBy,
  getDocs,
  where,
  writeBatch,
} from 'firebase/firestore'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { db } from '../firebase'
import Navbar from '../components/Navbar'
import { useAuth } from '../contexts/AuthContext'

const STAGES = [
  { value: 'group', label: 'Fase de Grupos' },
  { value: 'round32', label: 'Octavos de Final' },
  { value: 'quarter', label: 'Cuartos de Final' },
  { value: 'semi', label: 'Semifinal' },
  { value: 'third', label: 'Tercer Puesto' },
  { value: 'final', label: 'Final' },
]

const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

const PAYMENT_STATUS_LABELS = {
  pending: { label: 'Pendiente', cls: 'badge-pending' },
  approved: { label: 'Aprobado', cls: 'badge-approved' },
  rejected: { label: 'Rechazado', cls: 'badge-rejected' },
}

const EMPTY_MATCH = {
  homeTeam: '', awayTeam: '',
  homeFlag: '', awayFlag: '',
  group: 'A', stage: 'group',
  date: '', venue: '', city: '',
}

export default function AdminPanel() {
  const { currentUser } = useAuth()
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [matches, setMatches] = useState([])
  const [paymentInfo, setPaymentInfo] = useState({
    amount: '', bank: '', accountType: '', accountNumber: '',
    accountName: '', nit: '', instructions: '',
  })
  const [newMatch, setNewMatch] = useState(EMPTY_MATCH)
  const [showAddMatch, setShowAddMatch] = useState(false)
  const [editingMatch, setEditingMatch] = useState(null)
  const [scoreModal, setScoreModal] = useState(null)
  const [scoreDraft, setScoreDraft] = useState({ home: '', away: '' })
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  }, [])

  useEffect(() => {
    const q = query(collection(db, 'matches'), orderBy('date', 'asc'))
    return onSnapshot(q, (snap) => {
      setMatches(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  }, [])

  useEffect(() => {
    return onSnapshot(doc(db, 'settings', 'payment_info'), (snap) => {
      if (snap.exists()) setPaymentInfo(snap.data())
    })
  }, [])

  function showFeedback(msg) {
    setFeedback(msg)
    setTimeout(() => setFeedback(''), 3000)
  }

  // Users management
  async function setUserStatus(userId, status) {
    await updateDoc(doc(db, 'users', userId), {
      paymentStatus: status,
      approvedAt: status === 'approved' ? new Date().toISOString() : null,
    })
    showFeedback(
      status === 'approved' ? '✓ Usuario aprobado' :
      status === 'rejected' ? '✗ Usuario rechazado' :
      '↩ Usuario marcado como pendiente'
    )
  }

  async function setUserRole(userId, role) {
    await updateDoc(doc(db, 'users', userId), { role })
    showFeedback(`Rol actualizado a ${role}`)
  }

  async function deleteUser(user) {
    if (!window.confirm(
      `¿Eliminar a "${user.displayName}" de la polla?\n\nSe borrarán sus datos y predicciones.\nRecuerda también eliminarlo en Firebase Console → Authentication.`
    )) return
    setSaving(true)
    try {
      // Borrar todas sus predicciones
      const predsSnap = await getDocs(
        query(collection(db, 'predictions'), where('userId', '==', user.id))
      )
      const batch = writeBatch(db)
      predsSnap.docs.forEach(d => batch.delete(d.ref))
      // Borrar su documento de usuario
      batch.delete(doc(db, 'users', user.id))
      await batch.commit()
      showFeedback(`✓ ${user.displayName} eliminado. Recuerda borrarlo también en Firebase Auth.`)
    } finally {
      setSaving(false)
    }
  }

  // Match management
  async function saveMatch() {
    if (!newMatch.homeTeam || !newMatch.awayTeam || !newMatch.date) {
      showFeedback('⚠ Completa los campos obligatorios')
      return
    }
    setSaving(true)
    try {
      const data = {
        ...newMatch,
        date: new Date(newMatch.date).toISOString(),
        status: 'upcoming',
        homeScore: null,
        awayScore: null,
        createdAt: new Date().toISOString(),
      }
      if (editingMatch) {
        await updateDoc(doc(db, 'matches', editingMatch.id), data)
        showFeedback('✓ Partido actualizado')
        setEditingMatch(null)
      } else {
        await addDoc(collection(db, 'matches'), data)
        showFeedback('✓ Partido agregado')
      }
      setNewMatch(EMPTY_MATCH)
      setShowAddMatch(false)
    } finally {
      setSaving(false)
    }
  }

  function startEdit(match) {
    const d = match.date?.toDate ? match.date.toDate() : new Date(match.date)
    const localDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 16)
    setNewMatch({
      homeTeam: match.homeTeam || '',
      awayTeam: match.awayTeam || '',
      homeFlag: match.homeFlag || '',
      awayFlag: match.awayFlag || '',
      group: match.group || 'A',
      stage: match.stage || 'group',
      date: localDate,
      venue: match.venue || '',
      city: match.city || '',
    })
    setEditingMatch(match)
    setShowAddMatch(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setNewMatch(EMPTY_MATCH)
    setEditingMatch(null)
    setShowAddMatch(false)
  }

  async function deleteMatch(matchId) {
    if (!window.confirm('¿Eliminar este partido? No se puede deshacer.')) return
    await deleteDoc(doc(db, 'matches', matchId))
    showFeedback('Partido eliminado')
  }

  function openScoreModal(match) {
    setScoreModal(match)
    setScoreDraft({
      home: match.homeScore != null ? String(match.homeScore) : '',
      away: match.awayScore != null ? String(match.awayScore) : '',
    })
  }

  async function applyFinalScore() {
    if (!scoreModal || scoreDraft.home === '' || scoreDraft.away === '') return
    setSaving(true)
    const homeScore = parseInt(scoreDraft.home)
    const awayScore = parseInt(scoreDraft.away)

    try {
      // Update match
      await updateDoc(doc(db, 'matches', scoreModal.id), {
        homeScore,
        awayScore,
        status: 'finished',
      })

      // Get all predictions for this match
      const predsSnap = await getDocs(
        query(collection(db, 'predictions'), where('matchId', '==', scoreModal.id))
      )

      const batch = writeBatch(db)
      const userPointsAdded = {}

      predsSnap.docs.forEach((predDoc) => {
        const pred = predDoc.data()
        let points = 0
        if (pred.homeScore === homeScore && pred.awayScore === awayScore) {
          points = 4
        } else {
          const actualResult = Math.sign(homeScore - awayScore)
          const predResult = Math.sign(pred.homeScore - pred.awayScore)
          if (actualResult === predResult) points = 1
        }
        batch.update(predDoc.ref, { points })
        userPointsAdded[pred.userId] = (userPointsAdded[pred.userId] || 0) + points
      })

      await batch.commit()

      // Recalculate total points for each affected user
      for (const userId of Object.keys(userPointsAdded)) {
        const allPreds = await getDocs(
          query(collection(db, 'predictions'), where('userId', '==', userId))
        )
        const total = allPreds.docs.reduce(
          (sum, d) => sum + (d.data().points || 0),
          0
        )
        await updateDoc(doc(db, 'users', userId), { totalPoints: total })
      }

      showFeedback(`✓ Marcador ${homeScore}-${awayScore} guardado y puntos calculados`)
      setScoreModal(null)
    } finally {
      setSaving(false)
    }
  }

  async function reopenMatch(matchId) {
    if (!window.confirm('¿Reabrir el partido? Se borrarán los puntos calculados.')) return
    setSaving(true)
    try {
      await updateDoc(doc(db, 'matches', matchId), {
        homeScore: null,
        awayScore: null,
        status: 'upcoming',
      })

      // Reset points on predictions
      const predsSnap = await getDocs(
        query(collection(db, 'predictions'), where('matchId', '==', matchId))
      )
      const batch = writeBatch(db)
      const affectedUsers = new Set()
      predsSnap.docs.forEach((d) => {
        batch.update(d.ref, { points: null })
        affectedUsers.add(d.data().userId)
      })
      await batch.commit()

      // Recalculate totals
      for (const userId of affectedUsers) {
        const allPreds = await getDocs(
          query(collection(db, 'predictions'), where('userId', '==', userId))
        )
        const total = allPreds.docs.reduce(
          (sum, d) => sum + (d.data().points || 0),
          0
        )
        await updateDoc(doc(db, 'users', userId), { totalPoints: total })
      }

      showFeedback('Partido reabierto')
    } finally {
      setSaving(false)
    }
  }

  async function seedAllMatches() {
    if (!window.confirm(`¿Importar los 72 partidos de la fase de grupos del Mundial 2026?\n\nSi ya existen partidos se agregarán encima.`)) return
    setSaving(true)
    try {
      const { allMatches } = await import('../data/matches.js')
      const CHUNK = 400
      let total = 0
      for (let i = 0; i < allMatches.length; i += CHUNK) {
        const batch = writeBatch(db)
        allMatches.slice(i, i + CHUNK).forEach((match) => {
          batch.set(doc(collection(db, 'matches')), {
            ...match,
            createdAt: new Date().toISOString(),
          })
        })
        await batch.commit()
        total += Math.min(CHUNK, allMatches.length - i)
      }
      showFeedback(`✓ ${total} partidos importados correctamente`)
    } catch (e) {
      showFeedback('⚠ Error al importar: ' + e.message)
    } finally {
      setSaving(false)
    }
  }

  async function savePaymentInfo() {
    setSaving(true)
    try {
      await setDoc(doc(db, 'settings', 'payment_info'), paymentInfo)
      showFeedback('✓ Información de pago guardada')
    } finally {
      setSaving(false)
    }
  }

  const pendingCount = users.filter((u) => u.paymentStatus === 'pending').length

  return (
    <div className="page-bg">
      <Navbar />

      <div className="container">
        <div className="admin-header">
          <h1 className="admin-title">Panel de Administración</h1>
          {feedback && <div className="admin-feedback">{feedback}</div>}
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'users' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Usuarios
            {pendingCount > 0 && <span className="tab-badge tab-badge-alert">{pendingCount}</span>}
          </button>
          <button
            className={`tab-btn ${activeTab === 'matches' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('matches')}
          >
            Partidos
            <span className="tab-badge">{matches.length}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'config' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('config')}
          >
            Configuración
          </button>
        </div>

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="admin-section">
            <div className="section-note-row">
              <p className="section-note">
                {users.length} usuarios registrados · {pendingCount} pendiente{pendingCount !== 1 ? 's' : ''} de aprobación
              </p>
              <p className="section-note-warn">
                ⚠️ Al eliminar un usuario aquí se borran sus datos y predicciones. Para eliminar también su cuenta de acceso ve a <strong>Firebase Console → Authentication</strong>.
              </p>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Estado pago</th>
                    <th>Registro</th>
                    <th>Pts</th>
                    <th>Rol</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const st = PAYMENT_STATUS_LABELS[u.paymentStatus] || { label: u.paymentStatus, cls: '' }
                    return (
                      <tr key={u.id} className={u.paymentStatus === 'pending' ? 'row-highlight' : ''}>
                        <td><strong>{u.displayName}</strong></td>
                        <td className="td-email">{u.email}</td>
                        <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                        <td>{u.createdAt ? format(new Date(u.createdAt), 'dd/MM/yy HH:mm') : '—'}</td>
                        <td><strong>{u.totalPoints || 0}</strong></td>
                        <td>
                          <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                            {u.role === 'admin' ? 'Admin' : 'Usuario'}
                          </span>
                        </td>
                        <td>
                          <div className="action-row">
                            {u.paymentStatus !== 'approved' && (
                              <button
                                className="btn btn-green btn-xs"
                                onClick={() => setUserStatus(u.id, 'approved')}
                              >
                                Aprobar
                              </button>
                            )}
                            {u.paymentStatus !== 'rejected' && (
                              <button
                                className="btn btn-red btn-xs"
                                onClick={() => setUserStatus(u.id, 'rejected')}
                              >
                                Rechazar
                              </button>
                            )}
                            {u.paymentStatus !== 'pending' && (
                              <button
                                className="btn btn-outline btn-xs"
                                onClick={() => setUserStatus(u.id, 'pending')}
                              >
                                Pendiente
                              </button>
                            )}
                            {u.role !== 'admin' && (
                              <button
                                className="btn btn-blue btn-xs"
                                onClick={() => setUserRole(u.id, 'admin')}
                              >
                                Hacer Admin
                              </button>
                            )}
                            {u.id !== currentUser?.uid && (
                              <button
                                className="btn btn-red btn-xs"
                                onClick={() => deleteUser(u)}
                                disabled={saving}
                                title="Eliminar usuario y sus predicciones"
                              >
                                Eliminar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MATCHES TAB */}
        {activeTab === 'matches' && (
          <div className="admin-section">
            {/* Add/Edit form */}
            <div className="match-form-bar" style={{display:'flex', gap:12, flexWrap:'wrap'}}>
              <button
                className="btn btn-green"
                onClick={() => { setShowAddMatch(!showAddMatch); setEditingMatch(null); setNewMatch(EMPTY_MATCH) }}
              >
                {showAddMatch && !editingMatch ? '✕ Cancelar' : '+ Agregar partido'}
              </button>
              {matches.length === 0 && (
                <button className="btn btn-blue" onClick={seedAllMatches} disabled={saving}>
                  {saving ? 'Importando...' : '⚡ Importar 72 partidos del Mundial'}
                </button>
              )}
              {matches.length > 0 && (
                <button className="btn btn-outline btn-sm" onClick={seedAllMatches} disabled={saving}>
                  {saving ? 'Importando...' : '↻ Re-importar partidos de grupo'}
                </button>
              )}
            </div>

            {showAddMatch && (
              <div className="match-form card">
                <h3 className="form-section-title">
                  {editingMatch ? 'Editar partido' : 'Nuevo partido'}
                </h3>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Equipo local *</label>
                    <input className="form-input" value={newMatch.homeTeam}
                      onChange={(e) => setNewMatch(p => ({ ...p, homeTeam: e.target.value }))}
                      placeholder="Colombia" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Equipo visitante *</label>
                    <input className="form-input" value={newMatch.awayTeam}
                      onChange={(e) => setNewMatch(p => ({ ...p, awayTeam: e.target.value }))}
                      placeholder="Argentina" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bandera local (emoji)</label>
                    <input className="form-input" value={newMatch.homeFlag}
                      onChange={(e) => setNewMatch(p => ({ ...p, homeFlag: e.target.value }))}
                      placeholder="🇨🇴" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bandera visitante (emoji)</label>
                    <input className="form-input" value={newMatch.awayFlag}
                      onChange={(e) => setNewMatch(p => ({ ...p, awayFlag: e.target.value }))}
                      placeholder="🇦🇷" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fase</label>
                    <select className="form-input" value={newMatch.stage}
                      onChange={(e) => setNewMatch(p => ({ ...p, stage: e.target.value }))}>
                      {STAGES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  {newMatch.stage === 'group' && (
                    <div className="form-group">
                      <label className="form-label">Grupo</label>
                      <select className="form-input" value={newMatch.group}
                        onChange={(e) => setNewMatch(p => ({ ...p, group: e.target.value }))}>
                        {GROUPS.map(g => <option key={g} value={g}>Grupo {g}</option>)}
                      </select>
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">Fecha y hora *</label>
                    <input type="datetime-local" className="form-input" value={newMatch.date}
                      onChange={(e) => setNewMatch(p => ({ ...p, date: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Estadio</label>
                    <input className="form-input" value={newMatch.venue}
                      onChange={(e) => setNewMatch(p => ({ ...p, venue: e.target.value }))}
                      placeholder="Estadio El Campín" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ciudad</label>
                    <input className="form-input" value={newMatch.city}
                      onChange={(e) => setNewMatch(p => ({ ...p, city: e.target.value }))}
                      placeholder="Bogotá" />
                  </div>
                </div>
                <div className="form-actions">
                  <button className="btn btn-green" onClick={saveMatch} disabled={saving}>
                    {saving ? 'Guardando...' : editingMatch ? 'Actualizar' : 'Agregar'}
                  </button>
                  <button className="btn btn-outline" onClick={cancelEdit}>Cancelar</button>
                </div>
              </div>
            )}

            {/* Matches list */}
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Partido</th>
                    <th>Fase / Grupo</th>
                    <th>Fecha</th>
                    <th>Marcador</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.map((m) => {
                    const d = m.date ? (m.date?.toDate ? m.date.toDate() : new Date(m.date)) : null
                    return (
                      <tr key={m.id}>
                        <td>
                          <span className="match-cell">
                            {m.homeFlag} {m.homeTeam} <span className="vs">vs</span> {m.awayTeam} {m.awayFlag}
                          </span>
                        </td>
                        <td>
                          {m.stage === 'group' ? `Grupo ${m.group}` :
                           STAGES.find(s => s.value === m.stage)?.label || m.stage}
                        </td>
                        <td>{d ? format(d, 'dd/MM/yy HH:mm') : '—'}</td>
                        <td>
                          {m.status === 'finished'
                            ? <strong className="score-display">{m.homeScore} – {m.awayScore}</strong>
                            : '—'}
                        </td>
                        <td>
                          <span className={`badge ${m.status === 'finished' ? 'badge-approved' : 'badge-pending'}`}>
                            {m.status === 'finished' ? 'Jugado' : 'Próximo'}
                          </span>
                        </td>
                        <td>
                          <div className="action-row">
                            <button className="btn btn-blue btn-xs" onClick={() => openScoreModal(m)}>
                              Marcador
                            </button>
                            <button className="btn btn-outline btn-xs" onClick={() => startEdit(m)}>
                              Editar
                            </button>
                            {m.status === 'finished' && (
                              <button className="btn btn-outline btn-xs" onClick={() => reopenMatch(m.id)}>
                                Reabrir
                              </button>
                            )}
                            <button className="btn btn-red btn-xs" onClick={() => deleteMatch(m.id)}>
                              Borrar
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {matches.length === 0 && (
                    <tr><td colSpan={6} className="empty-state">No hay partidos. Agrega el primero.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CONFIG TAB */}
        {activeTab === 'config' && (
          <div className="admin-section">
            <div className="card config-card">
              <h2 className="section-title">Información de Pago</h2>
              <p className="section-note">
                Esta información aparece en la pantalla de espera de los usuarios no aprobados.
              </p>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Valor de participación (COP)</label>
                  <input className="form-input" type="number" value={paymentInfo.amount}
                    onChange={(e) => setPaymentInfo(p => ({ ...p, amount: e.target.value }))}
                    placeholder="50000" />
                </div>
                <div className="form-group">
                  <label className="form-label">Banco</label>
                  <input className="form-input" value={paymentInfo.bank}
                    onChange={(e) => setPaymentInfo(p => ({ ...p, bank: e.target.value }))}
                    placeholder="Bancolombia" />
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo de cuenta</label>
                  <input className="form-input" value={paymentInfo.accountType}
                    onChange={(e) => setPaymentInfo(p => ({ ...p, accountType: e.target.value }))}
                    placeholder="Ahorros / Corriente / Nequi" />
                </div>
                <div className="form-group">
                  <label className="form-label">Número de cuenta / Celular</label>
                  <input className="form-input" value={paymentInfo.accountNumber}
                    onChange={(e) => setPaymentInfo(p => ({ ...p, accountNumber: e.target.value }))}
                    placeholder="123-456789-00" />
                </div>
                <div className="form-group">
                  <label className="form-label">A nombre de</label>
                  <input className="form-input" value={paymentInfo.accountName}
                    onChange={(e) => setPaymentInfo(p => ({ ...p, accountName: e.target.value }))}
                    placeholder="Juan Pérez" />
                </div>
                <div className="form-group">
                  <label className="form-label">NIT / Cédula</label>
                  <input className="form-input" value={paymentInfo.nit}
                    onChange={(e) => setPaymentInfo(p => ({ ...p, nit: e.target.value }))}
                    placeholder="12345678" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Instrucciones adicionales</label>
                <textarea className="form-input form-textarea" value={paymentInfo.instructions}
                  onChange={(e) => setPaymentInfo(p => ({ ...p, instructions: e.target.value }))}
                  placeholder="Envía el comprobante al WhatsApp 300..." rows={3} />
              </div>
              <button className="btn btn-green" onClick={savePaymentInfo} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar información de pago'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Score Modal */}
      {scoreModal && (
        <div className="modal-backdrop" onClick={() => setScoreModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Ingresar Marcador Final</h2>
            <p className="modal-match">
              {scoreModal.homeFlag} {scoreModal.homeTeam}{' '}
              <span style={{ opacity: 0.5 }}>vs</span>{' '}
              {scoreModal.awayTeam} {scoreModal.awayFlag}
            </p>
            <div className="modal-score-row">
              <input
                type="number"
                min="0"
                max="30"
                className="modal-score-inp"
                value={scoreDraft.home}
                onChange={(e) => { const v = e.target.value.replace(/[^0-9]/g, ''); setScoreDraft(p => ({ ...p, home: v === '' ? '' : String(Math.min(99, parseInt(v))) })) }}
                placeholder="0"
              />
              <span className="modal-sep">–</span>
              <input
                type="number"
                min="0"
                max="30"
                className="modal-score-inp"
                value={scoreDraft.away}
                onChange={(e) => { const v = e.target.value.replace(/[^0-9]/g, ''); setScoreDraft(p => ({ ...p, away: v === '' ? '' : String(Math.min(99, parseInt(v))) })) }}
                placeholder="0"
              />
            </div>
            <p className="modal-note">
              Esto marcará el partido como jugado y calculará los puntos automáticamente.
            </p>
            <div className="modal-actions">
              <button className="btn btn-green" onClick={applyFinalScore} disabled={saving}>
                {saving ? 'Calculando...' : 'Confirmar marcador'}
              </button>
              <button className="btn btn-outline" onClick={() => setScoreModal(null)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

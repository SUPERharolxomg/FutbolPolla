import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/Navbar'

export default function PendingPayment() {
  const { userProfile, logout } = useAuth()
  const [paymentInfo, setPaymentInfo] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (userProfile?.paymentStatus === 'approved') navigate('/')
  }, [userProfile, navigate])

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'payment_info'), (snap) => {
      if (snap.exists()) setPaymentInfo(snap.data())
    })
    return unsub
  }, [])

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  const isRejected = userProfile?.paymentStatus === 'rejected'

  return (
    <div className="page-bg">
      <Navbar />
      <div className="pending-wrap">
        <div className="pending-icon">{isRejected ? '❌' : '⏳'}</div>

        <h1 className="pending-title">
          {isRejected
            ? 'Consignación no aprobada'
            : 'Estamos esperando tu consignación'}
        </h1>
        <p className="pending-sub">
          {isRejected
            ? 'Tu pago no pudo ser verificado. Contáctanos para más información.'
            : 'para darte acceso a esta mejor experiencia'}
        </p>

        {!isRejected && paymentInfo && (
          <div className="payment-box">
            <h3 className="payment-box-title">💳 Información de pago</h3>

            {paymentInfo.amount && (
              <div className="pay-row">
                <span className="pay-key">Valor de participación</span>
                <span className="pay-val pay-amount">
                  ${Number(paymentInfo.amount).toLocaleString('es-CO')} COP
                </span>
              </div>
            )}
            {paymentInfo.bank && (
              <div className="pay-row">
                <span className="pay-key">Banco</span>
                <span className="pay-val">{paymentInfo.bank}</span>
              </div>
            )}
            {paymentInfo.accountType && (
              <div className="pay-row">
                <span className="pay-key">Tipo de cuenta</span>
                <span className="pay-val">{paymentInfo.accountType}</span>
              </div>
            )}
            {paymentInfo.accountNumber && (
              <div className="pay-row">
                <span className="pay-key">Número de cuenta</span>
                <span className="pay-val pay-mono">{paymentInfo.accountNumber}</span>
              </div>
            )}
            {paymentInfo.accountName && (
              <div className="pay-row">
                <span className="pay-key">A nombre de</span>
                <span className="pay-val">{paymentInfo.accountName}</span>
              </div>
            )}
            {paymentInfo.nit && (
              <div className="pay-row">
                <span className="pay-key">NIT / Cédula</span>
                <span className="pay-val pay-mono">{paymentInfo.nit}</span>
              </div>
            )}
            {paymentInfo.instructions && (
              <div className="pay-instructions">
                <p>{paymentInfo.instructions}</p>
              </div>
            )}
          </div>
        )}

        {!isRejected && (
          <div className="pending-pulse">
            <span className="pulse-dot" />
            <span>El administrador verificará tu pago y te dará acceso</span>
          </div>
        )}

        <button onClick={handleLogout} className="btn btn-outline" style={{ marginTop: 32 }}>
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}

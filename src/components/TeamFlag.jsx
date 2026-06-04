import { getFlagUrl } from '../data/flagCodes'

export default function TeamFlag({ teamName, size = 32 }) {
  const url = getFlagUrl(teamName)
  if (!url) return <span style={{ fontSize: size * 0.8 }}>🏳️</span>

  return (
    <img
      src={url}
      alt={teamName}
      width={size}
      height={size * 0.67}
      style={{
        objectFit: 'cover',
        borderRadius: 3,
        display: 'block',
        flexShrink: 0,
      }}
      loading="lazy"
    />
  )
}

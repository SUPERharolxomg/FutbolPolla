// ISO 3166-1 alpha-2 codes para flagcdn.com
// flagcdn.com/w40/{code}.png  o  /w40/gb-eng.png para subdivisiones
export const FLAG_CODES = {
  // Grupo A
  'México':           'mx',
  'Sudáfrica':        'za',
  'Corea del Sur':    'kr',
  'Chequia':          'cz',
  // Grupo B
  'Canadá':           'ca',
  'Bosnia y Herz.':   'ba',
  'Catar':            'qa',
  'Suiza':            'ch',
  // Grupo C
  'Brasil':           'br',
  'Marruecos':        'ma',
  'Haití':            'ht',
  'Escocia':          'gb-sct',
  // Grupo D
  'EE.UU.':           'us',
  'Paraguay':         'py',
  'Australia':        'au',
  'Turquía':          'tr',
  // Grupo E
  'Alemania':         'de',
  'Curazao':          'cw',
  'Costa de Marfil':  'ci',
  'Ecuador':          'ec',
  // Grupo F
  'Países Bajos':     'nl',
  'Japón':            'jp',
  'Suecia':           'se',
  'Túnez':            'tn',
  // Grupo G
  'Bélgica':          'be',
  'Egipto':           'eg',
  'Irán':             'ir',
  'Nueva Zelanda':    'nz',
  // Grupo H
  'España':           'es',
  'Cabo Verde':       'cv',
  'Arabia Saudita':   'sa',
  'Uruguay':          'uy',
  // Grupo I
  'Francia':          'fr',
  'Senegal':          'sn',
  'Irak':             'iq',
  'Noruega':          'no',
  // Grupo J
  'Argentina':        'ar',
  'Argelia':          'dz',
  'Austria':          'at',
  'Jordania':         'jo',
  // Grupo K
  'Portugal':         'pt',
  'R.D. Congo':       'cd',
  'Colombia':         'co',
  'Uzbekistán':       'uz',
  // Grupo L
  'Inglaterra':       'gb-eng',
  'Croacia':          'hr',
  'Ghana':            'gh',
  'Panamá':           'pa',
}

export function getFlagUrl(teamName) {
  const code = FLAG_CODES[teamName]
  if (!code) return null
  return `https://flagcdn.com/w40/${code}.png`
}

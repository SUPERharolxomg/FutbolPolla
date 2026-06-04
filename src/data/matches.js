// ══════════════════════════════════════════════════════════════════════════════
// FIFA WORLD CUP 2026 — Calendario oficial completo
// Horas en ET (Eastern Time, UTC-4). El navegador convierte a hora local.
// Grupos confirmados por FIFA. Eliminatorias: el admin completa los equipos.
// ══════════════════════════════════════════════════════════════════════════════

function m(home, hf, away, af, group, date, stage = 'group') {
  return {
    homeTeam: home, homeFlag: hf,
    awayTeam: away, awayFlag: af,
    group, stage, date,
    venue: '', city: '',
    status: 'upcoming',
    homeScore: null, awayScore: null,
  }
}

// ─── GRUPO A: México · Sudáfrica · Corea del Sur · Chequia ───────────────────
const A = [
  m('México',       '🇲🇽','Sudáfrica',    '🇿🇦','A','2026-06-11T14:00:00-04:00'),
  m('Corea del Sur','🇰🇷','Chequia',      '🇨🇿','A','2026-06-11T21:00:00-04:00'),
  m('Chequia',      '🇨🇿','Sudáfrica',    '🇿🇦','A','2026-06-18T11:00:00-04:00'),
  m('México',       '🇲🇽','Corea del Sur','🇰🇷','A','2026-06-18T20:00:00-04:00'),
  m('Sudáfrica',    '🇿🇦','Corea del Sur','🇰🇷','A','2026-06-24T20:00:00-04:00'),
  m('Chequia',      '🇨🇿','México',       '🇲🇽','A','2026-06-24T20:00:00-04:00'),
]

// ─── GRUPO B: Canadá · Bosnia y Herz. · Catar · Suiza ───────────────────────
const B = [
  m('Canadá',             '🇨🇦','Bosnia y Herz.',     '🇧🇦','B','2026-06-12T14:00:00-04:00'),
  m('Catar',              '🇶🇦','Suiza',              '🇨🇭','B','2026-06-13T14:00:00-04:00'),
  m('Suiza',              '🇨🇭','Bosnia y Herz.',     '🇧🇦','B','2026-06-18T14:00:00-04:00'),
  m('Canadá',             '🇨🇦','Catar',              '🇶🇦','B','2026-06-18T17:00:00-04:00'),
  m('Suiza',              '🇨🇭','Canadá',             '🇨🇦','B','2026-06-24T14:00:00-04:00'),
  m('Bosnia y Herz.',     '🇧🇦','Catar',              '🇶🇦','B','2026-06-24T14:00:00-04:00'),
]

// ─── GRUPO C: Brasil · Marruecos · Haití · Escocia ──────────────────────────
const C = [
  m('Brasil',   '🇧🇷','Marruecos','🇲🇦','C','2026-06-13T17:00:00-04:00'),
  m('Haití',    '🇭🇹','Escocia',  '🏴󠁧󠁢󠁳󠁣󠁴󠁿','C','2026-06-13T20:00:00-04:00'),
  m('Escocia',  '🏴󠁧󠁢󠁳󠁣󠁴󠁿','Marruecos','🇲🇦','C','2026-06-19T17:00:00-04:00'),
  m('Brasil',   '🇧🇷','Haití',    '🇭🇹','C','2026-06-19T19:30:00-04:00'),
  m('Marruecos','🇲🇦','Haití',    '🇭🇹','C','2026-06-24T17:00:00-04:00'),
  m('Escocia',  '🏴󠁧󠁢󠁳󠁣󠁴󠁿','Brasil',   '🇧🇷','C','2026-06-24T17:00:00-04:00'),
]

// ─── GRUPO D: EE.UU. · Paraguay · Australia · Turquía ───────────────────────
const D = [
  m('EE.UU.',   '🇺🇸','Paraguay', '🇵🇾','D','2026-06-12T20:00:00-04:00'),
  m('Australia','🇦🇺','Turquía',  '🇹🇷','D','2026-06-13T23:00:00-04:00'),
  m('EE.UU.',   '🇺🇸','Australia','🇦🇺','D','2026-06-19T14:00:00-04:00'),
  m('Turquía',  '🇹🇷','Paraguay', '🇵🇾','D','2026-06-19T22:00:00-04:00'),
  m('Turquía',  '🇹🇷','EE.UU.',   '🇺🇸','D','2026-06-25T21:00:00-04:00'),
  m('Paraguay', '🇵🇾','Australia','🇦🇺','D','2026-06-25T21:00:00-04:00'),
]

// ─── GRUPO E: Alemania · Curazao · Costa de Marfil · Ecuador ────────────────
const E = [
  m('Alemania',        '🇩🇪','Curazao',         '🇨🇼','E','2026-06-14T12:00:00-04:00'),
  m('Costa de Marfil', '🇨🇮','Ecuador',         '🇪🇨','E','2026-06-14T18:00:00-04:00'),
  m('Alemania',        '🇩🇪','Costa de Marfil', '🇨🇮','E','2026-06-20T15:00:00-04:00'),
  m('Ecuador',         '🇪🇨','Curazao',         '🇨🇼','E','2026-06-20T19:00:00-04:00'),
  m('Curazao',         '🇨🇼','Costa de Marfil', '🇨🇮','E','2026-06-25T15:00:00-04:00'),
  m('Ecuador',         '🇪🇨','Alemania',        '🇩🇪','E','2026-06-25T15:00:00-04:00'),
]

// ─── GRUPO F: Países Bajos · Japón · Suecia · Túnez ────────────────────────
const F = [
  m('Países Bajos','🇳🇱','Japón', '🇯🇵','F','2026-06-14T15:00:00-04:00'),
  m('Suecia',      '🇸🇪','Túnez', '🇹🇳','F','2026-06-14T21:00:00-04:00'),
  m('Países Bajos','🇳🇱','Suecia','🇸🇪','F','2026-06-20T12:00:00-04:00'),
  m('Túnez',       '🇹🇳','Japón', '🇯🇵','F','2026-06-20T23:00:00-04:00'),
  m('Túnez',       '🇹🇳','Países Bajos','🇳🇱','F','2026-06-25T18:00:00-04:00'),
  m('Japón',       '🇯🇵','Suecia','🇸🇪','F','2026-06-25T18:00:00-04:00'),
]

// ─── GRUPO G: Bélgica · Egipto · Irán · Nueva Zelanda ───────────────────────
const G = [
  m('Bélgica',      '🇧🇪','Egipto',       '🇪🇬','G','2026-06-15T14:00:00-04:00'),
  m('Irán',         '🇮🇷','Nueva Zelanda','🇳🇿','G','2026-06-15T20:00:00-04:00'),
  m('Bélgica',      '🇧🇪','Irán',         '🇮🇷','G','2026-06-21T14:00:00-04:00'),
  m('Nueva Zelanda','🇳🇿','Egipto',       '🇪🇬','G','2026-06-21T20:00:00-04:00'),
  m('Nueva Zelanda','🇳🇿','Bélgica',      '🇧🇪','G','2026-06-26T22:00:00-04:00'),
  m('Egipto',       '🇪🇬','Irán',         '🇮🇷','G','2026-06-26T22:00:00-04:00'),
]

// ─── GRUPO H: España · Cabo Verde · Arabia Saudita · Uruguay ────────────────
const H = [
  m('España',        '🇪🇸','Cabo Verde',    '🇨🇻','H','2026-06-15T11:00:00-04:00'),
  m('Arabia Saudita','🇸🇦','Uruguay',       '🇺🇾','H','2026-06-15T17:00:00-04:00'),
  m('España',        '🇪🇸','Arabia Saudita','🇸🇦','H','2026-06-21T11:00:00-04:00'),
  m('Uruguay',       '🇺🇾','Cabo Verde',    '🇨🇻','H','2026-06-21T17:00:00-04:00'),
  m('Cabo Verde',    '🇨🇻','Arabia Saudita','🇸🇦','H','2026-06-26T19:00:00-04:00'),
  m('Uruguay',       '🇺🇾','España',        '🇪🇸','H','2026-06-26T19:00:00-04:00'),
]

// ─── GRUPO I: Francia · Senegal · Noruega · Irak ────────────────────────────
const I = [
  m('Francia', '🇫🇷','Senegal','🇸🇳','I','2026-06-16T14:00:00-04:00'),
  m('Irak',    '🇮🇶','Noruega','🇳🇴','I','2026-06-16T17:00:00-04:00'),
  m('Francia', '🇫🇷','Irak',   '🇮🇶','I','2026-06-22T16:00:00-04:00'),
  m('Noruega', '🇳🇴','Senegal','🇸🇳','I','2026-06-22T19:00:00-04:00'),
  m('Noruega', '🇳🇴','Francia','🇫🇷','I','2026-06-26T14:00:00-04:00'),
  m('Senegal', '🇸🇳','Irak',   '🇮🇶','I','2026-06-26T14:00:00-04:00'),
]

// ─── GRUPO J: Argentina · Argelia · Austria · Jordania ──────────────────────
const J = [
  m('Argentina','🇦🇷','Argelia', '🇩🇿','J','2026-06-16T20:00:00-04:00'),
  m('Austria',  '🇦🇹','Jordania','🇯🇴','J','2026-06-16T23:00:00-04:00'),
  m('Argentina','🇦🇷','Austria', '🇦🇹','J','2026-06-22T12:00:00-04:00'),
  m('Jordania', '🇯🇴','Argelia', '🇩🇿','J','2026-06-22T22:00:00-04:00'),
  m('Argelia',  '🇩🇿','Austria', '🇦🇹','J','2026-06-27T21:00:00-04:00'),
  m('Jordania', '🇯🇴','Argentina','🇦🇷','J','2026-06-27T21:00:00-04:00'),
]

// ─── GRUPO K: Portugal · R.D. Congo · Colombia · Uzbekistán ─────────────────
const K = [
  m('Portugal',   '🇵🇹','R.D. Congo', '🇨🇩','K','2026-06-17T12:00:00-04:00'),
  m('Uzbekistán', '🇺🇿','Colombia',   '🇨🇴','K','2026-06-17T21:00:00-04:00'),
  m('Portugal',   '🇵🇹','Uzbekistán', '🇺🇿','K','2026-06-23T12:00:00-04:00'),
  m('Colombia',   '🇨🇴','R.D. Congo', '🇨🇩','K','2026-06-23T21:00:00-04:00'),
  m('Colombia',   '🇨🇴','Portugal',   '🇵🇹','K','2026-06-27T18:30:00-04:00'),
  m('R.D. Congo', '🇨🇩','Uzbekistán', '🇺🇿','K','2026-06-27T18:30:00-04:00'),
]

// ─── GRUPO L: Inglaterra · Croacia · Ghana · Panamá ─────────────────────────
const L = [
  m('Inglaterra','🏴󠁧󠁢󠁥󠁮󠁧󠁿','Croacia', '🇭🇷','L','2026-06-17T15:00:00-04:00'),
  m('Ghana',     '🇬🇭','Panamá',  '🇵🇦','L','2026-06-17T18:00:00-04:00'),
  m('Inglaterra','🏴󠁧󠁢󠁥󠁮󠁧󠁿','Ghana',   '🇬🇭','L','2026-06-23T15:00:00-04:00'),
  m('Panamá',    '🇵🇦','Croacia', '🇭🇷','L','2026-06-23T18:00:00-04:00'),
  m('Panamá',    '🇵🇦','Inglaterra','🏴󠁧󠁢󠁥󠁮󠁧󠁿','L','2026-06-27T16:00:00-04:00'),
  m('Croacia',   '🇭🇷','Ghana',   '🇬🇭','L','2026-06-27T16:00:00-04:00'),
]

// ══════════════════════════════════════════════════════════════════════════════
// FASE DE GRUPOS — 72 partidos
// ══════════════════════════════════════════════════════════════════════════════
export const allGroupMatches = [...A,...B,...C,...D,...E,...F,...G,...H,...I,...J,...K,...L]

// ══════════════════════════════════════════════════════════════════════════════
// ELIMINATORIAS — el admin asigna los equipos cuando clasifiquen
// ══════════════════════════════════════════════════════════════════════════════
const TBD = { t: 'Por definir', f: '🏳️' }

export const knockoutMatches = [
  // ── Ronda de 32 (16 partidos) — Jul 4-8 ──────────────────────────────────
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-04T14:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-04T20:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-05T14:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-05T20:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-06T14:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-06T20:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-07T14:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-07T20:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-08T12:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-08T16:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-08T20:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-09T12:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-09T16:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-09T20:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-10T14:00:00-04:00','round32'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-10T20:00:00-04:00','round32'),

  // ── Octavos de Final (8 partidos) — Jul 12-15 ────────────────────────────
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-12T14:00:00-04:00','round16'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-12T20:00:00-04:00','round16'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-13T14:00:00-04:00','round16'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-13T20:00:00-04:00','round16'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-14T14:00:00-04:00','round16'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-14T20:00:00-04:00','round16'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-15T14:00:00-04:00','round16'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-15T20:00:00-04:00','round16'),

  // ── Cuartos de Final (4 partidos) — Jul 18-19 ────────────────────────────
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-18T14:00:00-04:00','quarter'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-18T20:00:00-04:00','quarter'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-19T14:00:00-04:00','quarter'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-19T20:00:00-04:00','quarter'),

  // ── Semifinales (2 partidos) — Jul 22-23 ─────────────────────────────────
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-22T20:00:00-04:00','semi'),
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-23T20:00:00-04:00','semi'),

  // ── Tercer Puesto — Jul 25 ────────────────────────────────────────────────
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-25T15:00:00-04:00','third'),

  // ── Gran Final — Jul 26, MetLife Stadium ─────────────────────────────────
  m(TBD.t,TBD.f,TBD.t,TBD.f,'','2026-07-26T18:00:00-04:00','final'),
]

export const allMatches = [...allGroupMatches, ...knockoutMatches]

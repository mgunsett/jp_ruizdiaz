import { playerData } from '../data/playerData'

// Siglas del equipo: las 3 primeras letras del nombre ("Emelec" → EME)
export const teamCode = (name = '') => name.normalize('NFD').replace(/[^\p{L}]/gu, '').slice(0, 3).toUpperCase()

// Escudo: el que se cargó en /admin; si no tiene, el del club actual
// (o el de su trayectoria en playerData.clubs, si coincide el nombre)
const norm = (s = '') => s.normalize('NFD').replace(/[^\p{L}]/gu, '').toLowerCase()
export function shieldOf(team) {
  if (team?.shield) return team.shield
  const n = norm(team?.name)
  if (!n) return null
  if (n.includes(norm(playerData.currentClub))) return playerData.logoCurrentClub
  const club = playerData.clubs.find((cl) => { const k = norm(cl.name); return k.includes(n) || n.includes(k) })
  return club?.logo || null
}

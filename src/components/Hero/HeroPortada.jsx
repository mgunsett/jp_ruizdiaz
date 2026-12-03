import { useRef, useEffect } from 'react'
import { Box } from '@chakra-ui/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'
import useMatches from '../../hooks/useMatches'
import heroPhoto from '@assets/hero-portada.webp'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

// Hero "Portada de revista" (kit claro C5, ajustado para JP):
// texto a la izquierda como la tapa de una revista (cabecera, frase, nombre
// en dos renglones, tres números y el matchbox de último / próximo partido)
// y la foto de cancha a la derecha. En mobile la foto va arriba y el texto abajo.
// Los colores salen del tema (brand.*), así sigue a PALETTE de theme.js.

const c = (t) => `var(--chakra-colors-brand-${t})`
const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

// Siglas del equipo: las 3 primeras letras del nombre ("Emelec" → EME)
const code = (name = '') => name.normalize('NFD').replace(/[^\p{L}]/gu, '').slice(0, 3).toUpperCase()

// Escudo: el que se cargó en /admin; si no tiene, el del club actual
// (o el de su trayectoria en playerData.clubs, si coincide el nombre)
const norm = (s = '') => s.normalize('NFD').replace(/[^\p{L}]/gu, '').toLowerCase()
function shieldOf(team) {
  if (team?.shield) return team.shield
  const n = norm(team?.name)
  if (!n) return null
  if (n.includes(norm(playerData.currentClub))) return playerData.logoCurrentClub
  const club = playerData.clubs.find((cl) => { const k = norm(cl.name); return k.includes(n) || n.includes(k) })
  return club?.logo || null
}

function Crest({ team }) {
  const src = shieldOf(team)
  if (src) return <img src={src} alt={`Escudo de ${team.name}`} />
  return <i aria-hidden="true">{(team?.name || '?').charAt(0)}</i>
}

function Ticket({ kind, match }) {
  if (!match) return null
  const last = kind === 'last'
  const score = last && isNum(match.homeScore) && isNum(match.awayScore)
  return (
    <div className="t">
      <header><b>{last ? 'Último' : 'Próximo'}</b><span>{match.date}</span></header>
      <div className="sc">
        <Crest team={match.home} />
        <span>{code(match.home?.name)}</span>
        {score
          ? <strong aria-label={`${match.home.name} ${match.homeScore}, ${match.away.name} ${match.awayScore}`}>{match.homeScore}<i>-</i>{match.awayScore}</strong>
          : <em>VS</em>}
        <span>{code(match.away?.name)}</span>
        <Crest team={match.away} />
      </div>
      <small>{[match.competition, last ? 'Final' : match.stadium].filter(Boolean).join(' · ')}</small>
    </div>
  )
}

const season = (label) => playerData.seasonStats.find((s) => s.label === label)?.value

export default function HeroPortada() {
  const rootRef = useRef(null)
  const { matches } = useMatches()
  const [first, ...rest] = [playerData.fullName, playerData.fullName2]
  const year = new Date().getFullYear()

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-rv]', { y: 28, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.15 })
      gsap.from('.hp-ph img', { scale: 1.1, opacity: 0, duration: 2, ease: 'expo.out' })
      gsap.from('.hp-seam', { scaleY: 0, duration: 1, ease: 'expo.out', delay: 0.4 })
    }, rootRef)
    return () => mm.revert()
  }, [])

  return (
    <Box
      as="section"
      id="hero"
      ref={rootRef}
      className="hp"
      sx={{
        '--sv': '1vh',
        '@supports (height: 1svh)': { '--sv': '1svh' },
        position: 'relative',
        height: 'calc(100 * var(--sv))',
        minHeight: '640px',
        overflow: 'clip',
        background: c('brown'),
        display: 'grid',
        gridTemplateColumns: '1fr 46%',
        fontFamily: "Nippo, 'Barlow', system-ui, sans-serif",
        color: c('bone'),

        '.hp-ph': { position: 'relative', gridColumn: 2, overflow: 'hidden', background: c('brownDark') },
        '.hp-ph img': { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '58% 50%' },
        '.hp-ph:after': { content: '""', position: 'absolute', inset: 0, background: 'linear-gradient(0deg,#0A1A3B99 0%,transparent 30%)' },

        '.hp-seam': {
          position: 'absolute', top: 0, bottom: 0, left: '54%', width: '44px', marginLeft: '-22px', zIndex: 4,
          background: c('dorado'), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transformOrigin: 'top',
        },
        '.hp-seam span': { writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: '11px', fontWeight: 700, letterSpacing: '.4em', textTransform: 'uppercase', whiteSpace: 'nowrap' },

        '.hp-txt': { position: 'relative', zIndex: 5, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '100px 70px 50px 60px', minWidth: 0 },
        '.hp-mast': {
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${c('amber')}`, paddingBottom: '12px',
          fontSize: '11px', fontWeight: 700, letterSpacing: '.28em', textTransform: 'uppercase', color: c('amber'),
        },
        '.hp-mast span:last-of-type': { color: c('gray'), fontWeight: 500 },
        '.hp-claim': { marginTop: '26px', fontSize: '13px', fontWeight: 700, letterSpacing: '.3em', textTransform: 'uppercase', color: c('dorado') },
        h1: { marginTop: '10px', fontWeight: 700, textTransform: 'uppercase', lineHeight: 0.82, color: c('amber') },
        'h1 .n1': { display: 'block', fontSize: 'clamp(40px,5vw,84px)', color: c('bone'), fontWeight: 500 },
        'h1 .n2': { display: 'block', fontSize: 'clamp(72px,8.6vw,156px)', marginLeft: '-.05em' },
        '.hp-lines': { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '22px', marginTop: '28px' },
        '.hp-lines div': { borderTop: `1px solid ${c('amberLight')}`, paddingTop: '12px' },
        '.hp-lines b': { display: 'block', fontSize: '46px', fontWeight: 700, lineHeight: 1, color: c('amber') },
        '.hp-lines div:nth-of-type(2) b': { color: c('dorado') },
        '.hp-lines small': { display: 'block', marginTop: '6px', fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase', color: c('gray'), lineHeight: 1.4 },
        '.hp-bio': { maxWidth: '460px', marginTop: '26px', color: c('gray'), fontSize: '15px', lineHeight: 1.6, fontWeight: 300 },

        // Matchbox: último y próximo partido (de /admin)
        '.hp-mb': { display: 'grid', gridTemplateColumns: '1fr 1fr', border: `1px solid ${c('amberLight')}`, borderRadius: '6px', overflow: 'hidden', marginTop: '22px' },
        '.hp-mb .t': { padding: '12px 16px 14px', minWidth: 0 },
        '.hp-mb .t + .t': { borderLeft: `1px solid ${c('amberLight')}`, background: c('bgRef') },
        '.hp-mb header': { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '10px', fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: c('gray'), whiteSpace: 'nowrap' },
        '.hp-mb header b': { color: c('amber') },
        '.hp-mb .t + .t header b': { color: c('dorado') },
        '.hp-mb .t + .t header b:before': { content: '""', display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: c('dorado'), marginRight: '6px', verticalAlign: '1px', animation: 'hpBlink 1.4s infinite' },
        '@keyframes hpBlink': { '50%': { opacity: 0.25 } },
        '.hp-mb .sc': { display: 'grid', gridTemplateColumns: 'auto 1fr auto 1fr auto', alignItems: 'center', gap: '8px', marginTop: '10px' },
        '.hp-mb .sc img, .hp-mb .sc i': { width: '34px', height: '34px', objectFit: 'contain' },
        '.hp-mb .sc i': { display: 'grid', placeItems: 'center', borderRadius: '50%', border: `1px solid ${c('amberLight')}`, fontStyle: 'normal', fontWeight: 700, fontSize: '14px', color: c('gray') },
        '.hp-mb .sc span': { fontSize: '13px', fontWeight: 700, letterSpacing: '.1em', color: c('bone') },
        '.hp-mb .sc span:nth-of-type(2)': { textAlign: 'right' },
        '.hp-mb .sc strong': { fontSize: '26px', fontWeight: 700, lineHeight: 1, color: c('bone'), fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
        '.hp-mb .sc strong i': { all: 'unset', color: c('gray'), margin: '0 4px' },
        '.hp-mb .sc em': { fontStyle: 'normal', fontSize: '12px', fontWeight: 700, letterSpacing: '.16em', color: c('dorado') },
        '.hp-mb small': { display: 'block', marginTop: '8px', fontSize: '10px', letterSpacing: '.14em', textTransform: 'uppercase', color: c('gray'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },

        '.hp-foot': { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', marginTop: '26px' },
        '.hp-who': { display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', fontWeight: 500, letterSpacing: '.12em', textTransform: 'uppercase', color: c('bone') },
        '.hp-who img': { height: '40px', width: 'auto' },
        '.hp-who em': { fontStyle: 'normal', display: 'block', color: c('gray'), fontSize: '10px', letterSpacing: '.2em' },
        '.hp-btn': { fontWeight: 700, fontSize: '12px', letterSpacing: '.2em', textTransform: 'uppercase', padding: '15px 24px', borderRadius: '4px', background: c('dorado'), color: '#fff', textDecoration: 'none', whiteSpace: 'nowrap' },
        '.hp-btn:focus-visible': { outline: `2px solid ${c('dorado')}`, outlineOffset: '3px' },
        '@media (hover: hover) and (pointer: fine)': { '.hp-btn': { transition: 'transform .25s cubic-bezier(0.23,1,0.32,1)' }, '.hp-btn:hover': { transform: 'translateY(-2px)' } },

        // Pantallas bajas de escritorio: todo un poco más chico para que entre
        '@media (max-height: 860px) and (min-width: 821px)': { '.hp-bio': { display: 'none' } },
        '@media (max-height: 780px) and (min-width: 821px)': {
          '.hp-txt': { paddingTop: '84px', paddingBottom: '36px' }, '.hp-claim': { marginTop: '16px' },
          'h1 .n1': { fontSize: 'clamp(34px,4vw,64px)' }, 'h1 .n2': { fontSize: 'clamp(64px,7.4vw,120px)' },
          '.hp-lines': { marginTop: '18px' }, '.hp-lines b': { fontSize: '36px' }, '.hp-mb': { marginTop: '14px' }, '.hp-foot': { marginTop: '14px' },
        },

        '@media (max-width: 820px)': {
          gridTemplateColumns: '1fr', gridTemplateRows: '52% 48%', minHeight: '760px',
          '.hp-ph': { gridColumn: 1, gridRow: 1 },
          '.hp-ph img': { objectPosition: '60% 50%' },
          '.hp-seam': { left: 0, right: 0, top: '52%', bottom: 'auto', width: 'auto', height: '30px', margin: '-15px 0 0', transformOrigin: 'left' },
          '.hp-seam span': { writingMode: 'horizontal-tb', transform: 'none', fontSize: '9px', letterSpacing: '.3em' },
          '.hp-txt': { gridRow: 2, padding: '28px 20px 22px' },
          '.hp-mast, .hp-bio': { display: 'none' },
          '.hp-claim': { marginTop: 0, fontSize: '10px' },
          'h1 .n1': { fontSize: '8vw' }, 'h1 .n2': { fontSize: '12.5vw', whiteSpace: 'nowrap' },
          '.hp-lines': { gap: '12px', marginTop: '16px' }, '.hp-lines b': { fontSize: '30px' }, '.hp-lines small': { fontSize: '9px', letterSpacing: '.06em' },
          '.hp-foot': { marginTop: '16px' }, '.hp-who img': { height: '30px' }, '.hp-who': { fontSize: '10px' },
          '.hp-btn': { padding: '12px 16px', fontSize: '10px' },
        },
        '@media (max-width: 600px)': {
          '.hp-mb': { marginTop: '16px' }, '.hp-mb .t': { padding: '10px 10px 12px' },
          '.hp-mb header': { fontSize: '8px', letterSpacing: '.14em' },
          '.hp-mb .sc': { gap: '5px', marginTop: '8px' },
          '.hp-mb .sc img, .hp-mb .sc i': { width: '24px', height: '24px' },
          '.hp-mb .sc span': { fontSize: '10px', letterSpacing: '.04em' },
          '.hp-mb .sc strong': { fontSize: '18px' }, '.hp-mb .sc em': { fontSize: '10px', letterSpacing: '.08em' },
          '.hp-mb small': { fontSize: '8px', letterSpacing: '.08em', marginTop: '6px' },
        },
        '@media (max-width: 380px)': {
          '.hp-mb .sc span': { display: 'none' },
          '.hp-mb .sc': { gridTemplateColumns: 'auto auto auto', justifyContent: 'space-between' },
        },
      }}
    >
      <div className="hp-txt">
        <div>
          <div className="hp-mast" data-rv><span>{playerData.displayName} {playerData.fullName2} · Edición {year}</span><span>N.º {playerData.number}</span></div>
          <p className="hp-claim" data-rv>El {playerData.number} que desborda</p>
          <h1 data-rv>
            <span className="n1">{playerData.name}</span>
            <span className="n2">{first} {rest.join(' ')}</span>
          </h1>
          <div className="hp-lines" data-rv>
            <div><b>{season('Partidos')}</b><small>Partidos en la temporada</small></div>
            <div><b>{season('Goles')}</b><small>Goles con la camiseta {playerData.number}</small></div>
            <div><b>{season('Valoración')}</b><small>Valoración promedio</small></div>
          </div>
          <p className="hp-bio" data-rv>{playerData.bio}</p>
        </div>
        <div>
          <div className="hp-mb" data-rv role="group" aria-label="Partidos">
            <Ticket kind="last" match={matches.last} />
            <Ticket kind="next" match={matches.next} />
          </div>
          <div className="hp-foot" data-rv>
            <div className="hp-who">
              <img src={playerData.logoCurrentClub} alt="" />
              <span>{playerData.currentClub}<em>{playerData.position} · {playerData.nationality}</em></span>
            </div>
            <a className="hp-btn" href="#videos">Ver jugadas</a>
          </div>
        </div>
      </div>
      <div className="hp-ph">
        <img src={heroPhoto} alt={`${playerData.shortName} conduce la pelota con la camiseta ${playerData.number} de ${playerData.currentClub}`} fetchpriority="high" />
      </div>
      <div className="hp-seam" aria-hidden="true">
        <span>{playerData.position} · {playerData.currentClub} · Temporada {year}</span>
      </div>
    </Box>
  )
}

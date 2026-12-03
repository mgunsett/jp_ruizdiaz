import { useEffect, useRef, useState } from 'react'
import { Box } from '@chakra-ui/react'
import { FaInstagram } from 'react-icons/fa'
import { playerData } from '../../data/playerData'
import useMatches from '../../hooks/useMatches'
import { teamCode, shieldOf } from '../../utils/matches'

// Navbar "Cajón con partido" (kit claro C6, elegido para JP):
// barra con el dorsal en círculo, apellido, posición y club, "Contacto" y un botón
// hamburguesa. El botón abre un cajón desde la derecha con las secciones numeradas
// (marca la activa), el próximo partido con escudos y botones a las redes.
// Transparente arriba y con fondo al bajar. Los colores salen del tema (brand.*).

const c = (t) => `var(--chakra-colors-brand-${t})`
const EASE = 'cubic-bezier(0.23,1,0.32,1)'

const LINKS = [
  { label: 'Inicio', href: '#hero' },
  { label: 'Estadísticas', href: '#estadisticas' },
  { label: 'Clubes', href: '#clubes' },
  { label: 'Videos', href: '#videos' },
  { label: 'Galería', href: '#galeria' },
  { label: 'Contacto', href: '#contact' },
]

function go(href) {
  const t = document.querySelector(href)
  if (!t) return
  if (window.__lenis) window.__lenis.scrollTo(t, { offset: href === '#hero' ? 0 : -20 })
  else t.scrollIntoView({ behavior: 'smooth' })
}

function Crest({ team }) {
  const src = shieldOf(team)
  return src ? <img src={src} alt={`Escudo de ${team.name}`} /> : <i aria-hidden="true">{(team?.name || '?').charAt(0)}</i>
}

export default function NavbarCajon() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('#hero')
  const btnRef = useRef(null)
  const { matches } = useMatches()
  const next = matches?.next
  const surname = [playerData.fullName, playerData.fullName2].filter(Boolean).join(' ')
  const ig = playerData.socialMedia.find((s) => s.label === 'Instagram')
  const tm = playerData.socialMedia.find((s) => /transfermarkt/i.test(s.label))

  // Fondo al pasar el hero
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])

  // Sección activa
  useEffect(() => {
    const seen = {}
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { seen[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0 })
      let best = 'hero', r = -1
      LINKS.forEach(({ href }) => { const id = href.slice(1); if ((seen[id] || 0) > r) { r = seen[id] || 0; best = id } })
      setActive('#' + best)
    }, { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: '-20% 0px -40% 0px' })
    LINKS.forEach(({ href }) => { const s = document.querySelector(href); if (s) io.observe(s) })
    return () => io.disconnect()
  }, [])

  // Con el cajón abierto: sin scroll de fondo y Escape cierra
  useEffect(() => {
    if (!open) return
    window.__lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    const k = (e) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() } }
    window.addEventListener('keydown', k)
    return () => {
      window.__lenis?.start()
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', k)
    }
  }, [open])

  const click = (e, href) => {
    e.preventDefault()
    setOpen(false)
    requestAnimationFrame(() => go(href))
  }

  return (
    <Box sx={css} className={`nvc${open ? ' open' : ''}${scrolled ? ' s' : ''}`}>
      <header className="bar">
        <a className="bd" href="#hero" onClick={(e) => click(e, '#hero')} aria-label={`Inicio · ${playerData.shortName}`}>
          <b>{playerData.number}</b>
          <span>{surname}<small>{playerData.position} · {playerData.currentClub}</small></span>
        </a>
        <div className="rt">
          <a className="ct" href="#contact" onClick={(e) => click(e, '#contact')}>Contacto</a>
          <button
            ref={btnRef}
            type="button"
            className="hb"
            aria-expanded={open}
            aria-controls="nv-drawer"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen((v) => !v)}
          >
            <i /><i /><i />
          </button>
        </div>
      </header>

      <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" />

      <aside id="nv-drawer" className="dr" role="dialog" aria-modal="true" aria-label="Menú" aria-hidden={!open}>
        <span className="wm" aria-hidden="true">{playerData.number}</span>
        <div className="k">Secciones</div>
        <nav className="dl" aria-label="Principal">
          {LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              tabIndex={open ? 0 : -1}
              onClick={(e) => click(e, l.href)}
              aria-current={active === l.href ? 'true' : undefined}
              style={{ transitionDelay: open ? `${0.12 + i * 0.05}s` : '0s' }}
            >
              <span>{l.label}</span><small>{String(i + 1).padStart(2, '0')}</small>
            </a>
          ))}
        </nav>

        <div className="mx">
          {next && (
            <>
              <div className="k">Próximo partido{next.competition ? ` · ${next.competition}` : ''}</div>
              <div className="mt">
                <div className="t"><Crest team={next.home} />{teamCode(next.home?.name)}</div>
                <div className="c">{next.date}<b>VS</b>{next.stadium}</div>
                <div className="t"><Crest team={next.away} />{teamCode(next.away?.name)}</div>
              </div>
            </>
          )}
          <div className="so">
            {ig && <a href={ig.url} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}><FaInstagram aria-hidden="true" /> Instagram</a>}
            {tm && <a href={tm.url} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>{tm.image && <img src={tm.image} alt="" />} Transfermarkt</a>}
          </div>
        </div>
      </aside>
    </Box>
  )
}

const label = { textTransform: 'uppercase', fontWeight: 500 }

const css = {
  fontFamily: "Nippo, 'Barlow', system-ui, sans-serif",
  '.bar': {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    p: { base: '12px 16px', lg: '18px 48px' }, color: c('bone'),
    transition: `background .45s ${EASE}, box-shadow .45s ${EASE}, padding .45s ${EASE}`,
  },
  '&.s .bar': {
    bg: c('dark3'), backdropFilter: 'blur(14px) saturate(140%)', boxShadow: `0 1px 0 ${c('amberLight')}`,
    p: { base: '10px 16px', lg: '12px 48px' },
  },
  '&.open .bar': { zIndex: 1003, bg: 'transparent', boxShadow: 'none', backdropFilter: 'none', color: 'white' },
  '&.open .bar .ct': { opacity: 0, pointerEvents: 'none' },
  '.bd': { display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: 'inherit' },
  '.bd b': {
    w: '44px', h: '44px', borderRadius: '50%', bg: c('dorado'), color: 'white', display: 'grid', placeItems: 'center',
    fontSize: '18px', fontWeight: 700,
  },
  '.bd span': {
    ...label, display: { base: 'none', md: 'block' }, fontWeight: 700, fontSize: '14px', letterSpacing: '0.12em', lineHeight: 1.1,
    small: { ...label, display: 'block', fontSize: '10px', letterSpacing: '0.2em', opacity: 0.7, mt: '2px' },
  },
  '.rt': { display: 'flex', alignItems: 'center', gap: '14px' },
  '.ct': {
    ...label, display: { base: 'none', md: 'block' }, fontSize: '11px', letterSpacing: '0.2em', textDecoration: 'none', color: 'inherit',
    p: '12px 18px', border: '1.5px solid currentColor', borderRadius: '999px', transition: 'background .3s, color .3s, opacity .3s',
  },
  '.hb': {
    position: 'relative', w: '52px', h: '52px', borderRadius: '14px', bg: c('dorado'), color: 'white', display: 'grid', placeItems: 'center',
    transition: `background .3s ${EASE}, color .3s ${EASE}, transform .14s ${EASE}`,
    '&:active': { transform: 'scale(0.96)' },
    i: { position: 'absolute', left: '15px', right: '15px', h: '2px', bg: 'currentColor', borderRadius: '2px', transition: `transform .5s ${EASE}, opacity .3s` },
    'i:nth-of-type(1)': { transform: 'translateY(-6px)' },
    'i:nth-of-type(3)': { transform: 'translateY(6px)', left: '23px' },
  },
  '&.open .hb': { bg: 'white', color: c('orangeDark') },
  '&.open .hb i:nth-of-type(1)': { transform: 'rotate(45deg)' },
  '&.open .hb i:nth-of-type(2)': { opacity: 0 },
  '&.open .hb i:nth-of-type(3)': { transform: 'rotate(-45deg)', left: '15px' },
  '.scrim': {
    position: 'fixed', inset: 0, zIndex: 1001, bg: 'rgba(5,12,26,0.6)', opacity: 0, visibility: 'hidden',
    transition: `opacity .5s ${EASE}, visibility 0s .5s`,
  },
  '&.open .scrim': { opacity: 1, visibility: 'visible', transition: `opacity .5s ${EASE}` },
  '.dr': {
    position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 1002, w: 'min(480px, 100%)', bg: c('orangeDark'), color: 'white',
    display: 'flex', flexDirection: 'column', p: { base: '86px 22px 22px', md: '100px 40px 32px' }, overflowY: 'auto', overflowX: 'hidden',
    transform: 'translateX(102%)', visibility: 'hidden', transition: `transform .7s ${EASE}, visibility 0s .7s`,
  },
  '&.open .dr': { transform: 'none', visibility: 'visible', transition: `transform .7s ${EASE}` },
  '.wm': {
    position: 'absolute', right: '-30px', top: '40px', fontWeight: 700, fontSize: { base: '260px', md: '340px' }, lineHeight: 0.8,
    color: 'white', opacity: 0.07, pointerEvents: 'none',
  },
  '.k': { ...label, fontSize: '10px', letterSpacing: '0.3em', opacity: 0.65, mb: '12px' },
  '.dl a': {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: { base: '11px', md: '12px' }, borderBottom: '1px solid rgba(255,255,255,0.18)',
    textDecoration: 'none', color: 'white', fontWeight: 700, fontSize: { base: '32px', md: '38px' }, textTransform: 'uppercase', lineHeight: 1,
    opacity: 0, transform: 'translateX(40px)', transition: `transform .7s ${EASE}, opacity .5s ${EASE}`,
    span: { flex: 1, transition: `transform .4s ${EASE}` },
    small: { ...label, fontSize: '11px', letterSpacing: '0.2em', opacity: 0.6 },
    '&[aria-current] small': { opacity: 1 },
    '&[aria-current]::before': { content: '""', w: '10px', h: '10px', borderRadius: '50%', bg: 'white', mr: '12px', flexShrink: 0 },
    '&:focus-visible': { outline: '2px solid white', outlineOffset: '2px' },
  },
  '&.open .dl a': { opacity: 1, transform: 'none' },
  '.mx': { mt: 'auto', pt: '28px', position: 'relative' },
  '.mt': {
    display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '10px', bg: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.16)', borderRadius: '16px', p: '16px',
    opacity: 0, transform: 'translateY(20px)', transition: `transform .7s ${EASE} .35s, opacity .5s ${EASE} .35s`,
  },
  '&.open .mt': { opacity: 1, transform: 'none' },
  '.mt .t': {
    ...label, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', fontSize: '11px', letterSpacing: '0.14em',
    img: { w: '42px', h: '42px', objectFit: 'contain' },
    i: { w: '42px', h: '42px', borderRadius: '50%', bg: 'rgba(255,255,255,0.15)', display: 'grid', placeItems: 'center', fontStyle: 'normal', fontSize: '18px' },
  },
  '.mt .c': {
    ...label, textAlign: 'center', fontSize: '11px', letterSpacing: '0.16em', opacity: 0.85,
    b: { display: 'block', fontWeight: 700, fontSize: '28px', letterSpacing: '0.04em', my: '2px' },
  },
  '.so': { display: 'flex', gap: '10px', mt: '16px', opacity: 0, transition: 'opacity .5s .45s' },
  '&.open .so': { opacity: 1 },
  '.so a': {
    ...label, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', p: '12px', borderRadius: '12px', fontWeight: 700,
    bg: 'white', color: '#0B2C94', textDecoration: 'none', fontSize: '11px', letterSpacing: '0.14em',
    img: { w: '16px', h: '16px' },
    transition: `transform .14s ${EASE}`,
    '&:active': { transform: 'scale(0.97)' },
  },
  '@media (hover: hover) and (pointer: fine)': {
    '.dl a:hover span': { transform: 'translateX(10px)' },
    '.ct:hover': { bg: c('dorado'), color: 'white', borderColor: c('dorado') },
  },
  '@media (prefers-reduced-motion: reduce)': {
    '.bar, .hb, .hb i, .scrim, .dr, .dl a, .mt, .so': { transition: 'none !important' },
  },
}

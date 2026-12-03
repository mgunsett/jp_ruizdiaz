import { useEffect, useRef, useState } from 'react'
import { Box } from '@chakra-ui/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'

gsap.registerPlugin(ScrollTrigger)

// Clubes "Fichas en riel" (comparador C6, referencia Ivan Colman): una ficha por
// club en un riel horizontal, del club actual hacia atrás. Banda con años y
// número de etapa, escudo en un aro (el actual iluminado), nombre, país y
// vínculo o títulos. Flechas con scrollTo (nunca scrollIntoView) y barra de avance.
// Colores del tema (brand.*), así sigue a PALETTE de theme.js.

const c = (t) => `var(--chakra-colors-brand-${t})`
const pad = (n) => String(n).padStart(2, '0')
const GAP = 16

export function ClubsFichas() {
  const clubs = playerData.clubs
  const railRef = useRef(null)
  const rootRef = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false, p: 0.2 })

  const update = () => {
    const el = railRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdge({
      start: el.scrollLeft < 4,
      end: el.scrollLeft > max - 4,
      p: max > 0 ? (el.scrollLeft + el.clientWidth) / el.scrollWidth : 1,
    })
  }

  const step = (dir) => {
    const el = railRef.current
    const card = el?.querySelector('.cf-card')
    if (!el || !card) return
    el.scrollTo({ left: el.scrollLeft + dir * (card.getBoundingClientRect().width + GAP), behavior: 'smooth' })
  }

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.cf-card', {
        y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07,
        scrollTrigger: { trigger: railRef.current, start: 'top 85%', once: true },
      })
    }, rootRef)
    return () => mm.revert()
  }, [])

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  }

  return (
    <Box
      ref={rootRef}
      id="clubes"
      mt={{ base: 14, lg: 20 }}
      overflow="clip"
      sx={{
        fontFamily: "Nippo, 'Barlow', system-ui, sans-serif",
        '.cf-top': { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '20px', marginBottom: { base: '26px', md: '40px' } },
        '.cf-k': { fontFamily: 'mono', fontSize: '10px', letterSpacing: '0.28em', textTransform: 'uppercase', color: c('bone') },
        '.cf-top h3': { fontFamily: 'heading', fontWeight: 700, fontSize: { base: '4xl', lg: '5xl' }, lineHeight: 1, color: c('amber') },
        '.cf-arr': { display: 'flex', gap: '10px' },
        '.cf-arr button': {
          width: { base: '40px', md: '44px' }, height: { base: '40px', md: '44px' }, borderRadius: '8px',
          border: `1.5px solid ${c('bone')}`, color: c('bone'), display: 'grid', placeItems: 'center',
          transition: 'opacity .25s cubic-bezier(0.23,1,0.32,1), transform .25s cubic-bezier(0.23,1,0.32,1)',
        },
        '.cf-arr button:disabled': { opacity: 0.3, cursor: 'default', borderColor: c('amberLight') },
        '.cf-rail': { display: 'flex', gap: `${GAP}px`, overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', padding: '4px 2px 6px', margin: '0 -2px' },
        '.cf-rail::-webkit-scrollbar': { display: 'none' },
        '.cf-card': {
          position: 'relative', flex: { base: '0 0 72vw', md: '0 0 clamp(230px,19vw,280px)' }, minWidth: 0, scrollSnapAlign: 'start',
          border: `1px solid ${c('amberLight')}`, borderRadius: '6px', background: c('brown'), overflow: 'hidden', display: 'flex', flexDirection: 'column',
        },
        '.cf-card header': {
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 16px', borderBottom: `1px solid ${c('amberLight')}`,
          fontSize: '11px', fontWeight: 700, letterSpacing: '.18em', textTransform: 'uppercase', color: c('gray'),
        },
        '.cf-card header span': { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        '.cf-card header b': { opacity: 0.8, flex: 'none', marginLeft: '8px' },
        '.cf-body': { position: 'relative', flex: 1, minHeight: '210px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '22px 16px 26px' },
        '.cf-wm': { position: 'absolute', left: '50%', bottom: '-40px', width: '220px', height: '220px', marginLeft: '-110px', objectFit: 'contain', filter: 'grayscale(1)', opacity: 0.07, pointerEvents: 'none' },
        '.cf-ring': { position: 'relative', width: '84px', height: '84px', borderRadius: '50%', border: `1.5px solid ${c('bone')}`, display: 'grid', placeItems: 'center', background: c('brown') },
        '.cf-ring img': { width: '52px', height: '52px', objectFit: 'contain' },
        '.cf-card h4': { position: 'relative', marginTop: '20px', fontSize: '17px', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: c('bone'), lineHeight: 1.1 },
        '.cf-ct': { position: 'relative', marginTop: '6px', fontSize: '11px', fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase', color: c('dorado') },
        '.cf-note': { position: 'relative', marginTop: '16px', display: 'flex', gap: '8px', alignItems: 'flex-start', justifyContent: 'center', fontSize: '12px', fontWeight: 500, lineHeight: 1.4, color: c('bone'), maxWidth: '22ch' },
        '.cf-note:before': { content: '""', flex: 'none', width: '9px', height: '9px', marginTop: '3px', borderRadius: '50%', border: `1.5px solid ${c('dorado')}` },
        '.cf-note.ttl:before': { background: c('dorado') },
        '.cf-card.cur': { borderColor: c('bone') },
        '.cf-card.cur header': { background: c('bgRef'), color: c('dorado') },
        '.cf-card.cur .cf-ring': { boxShadow: `0 0 0 6px ${c('bgRef')}, 0 0 30px 4px ${c('dorado')}55` },
        '.cf-card.cur .cf-wm': { opacity: 0.12 },
        '@media (hover: hover) and (pointer: fine)': {
          '.cf-card': { transition: 'border-color .3s cubic-bezier(0.23,1,0.32,1), transform .35s cubic-bezier(0.23,1,0.32,1)' },
          '.cf-card:hover': { borderColor: c('bone'), transform: 'translateY(-4px)' },
          '.cf-ring': { transition: 'transform .35s cubic-bezier(0.23,1,0.32,1)' },
          '.cf-card:hover .cf-ring': { transform: 'scale(1.06)' },
          '.cf-arr button:not(:disabled):hover': { transform: 'translateY(-2px)' },
        },
        '.cf-bar': { marginTop: '22px', height: '2px', background: c('amberLight'), position: 'relative', overflow: 'hidden' },
        '.cf-bar i': { position: 'absolute', inset: 0, background: c('dorado'), transformOrigin: 'left', transition: 'transform .3s cubic-bezier(0.23,1,0.32,1)' },
        '.cf-rail:focus-visible, .cf-arr button:focus-visible': { outline: `2px solid ${c('dorado')}`, outlineOffset: '3px' },
      }}
    >
      <div className="cf-top">
        <div>
          <div className="cf-k">Trayectoria</div>
          <h3>Clubes</h3>
        </div>
        <div className="cf-arr">
          <button type="button" aria-label="Clubes anteriores" disabled={edge.start} onClick={() => step(-1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button type="button" aria-label="Clubes siguientes" disabled={edge.end} onClick={() => step(1)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
      </div>

      <div className="cf-rail" ref={railRef} role="list" tabIndex={0} aria-label="Clubes de su carrera" onScroll={update} onKeyDown={onKey}>
        {clubs.map((club, k) => {
          const cur = k === 0
          const years = cur ? club.years.replace(/actualidad/i, 'Actualidad') : club.years
          const notes = club.titles.length ? club.titles : club.info ? [club.info] : []
          return (
            <article key={club.name} className={`cf-card${cur ? ' cur' : ''}`} role="listitem">
              <header><span>{years}</span><b>{pad(clubs.length - k)}</b></header>
              <div className="cf-body">
                <img className="cf-wm" src={club.logo} alt="" aria-hidden="true" loading="lazy" />
                <div className="cf-ring"><img src={club.logo} alt={`Escudo de ${club.name}`} loading="lazy" /></div>
                <h4>{club.name}</h4>
                <div className="cf-ct">{club.country}</div>
                {notes.map((n) => (
                  <p key={n} className={`cf-note${club.titles.length ? ' ttl' : ''}`}>{n}</p>
                ))}
              </div>
            </article>
          )
        })}
      </div>
      <div className="cf-bar" aria-hidden="true"><i style={{ transform: `scaleX(${edge.p})` }} /></div>
    </Box>
  )
}

export default ClubsFichas

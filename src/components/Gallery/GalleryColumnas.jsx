import { useEffect, useMemo, useRef, useState } from 'react'
import { Box } from '@chakra-ui/react'
import { AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'
import { Lightbox } from './GallerySection'

gsap.registerPlugin(ScrollTrigger)

// Galería "Columnas en movimiento" (comparador C6): un muro de 4 columnas de
// fotos que suben y bajan solas, cada una a su ritmo. A la izquierda, título,
// contador y filtros. Se frena con el mouse (o al tocar en el celular) y cada
// foto abre el visor. Con movimiento reducido queda quieto y se recorre con
// scroll. En el celular son 2 columnas. Colores del tema (brand.*).

const c = (t) => `var(--chakra-colors-brand-${t})`
const ease = 'cubic-bezier(0.23,1,0.32,1)'
const SPEED = [42, 56, 48, 62]
const RATIOS = ['4/5', '3/4', '1/1', '4/5', '2/3']

function useIsNarrow(q = '(max-width: 640px)') {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

export default function GalleryColumnas() {
  const photos = playerData.gallery
  const cats = useMemo(() => ['Todas', ...new Set(photos.map((p) => p.category))], [photos])
  const [filt, setFilt] = useState('Todas')
  const [paused, setPaused] = useState(false)
  const [touchHold, setTouchHold] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const narrow = useIsNarrow()
  const rootRef = useRef(null)

  const list = photos.map((p, i) => ({ ...p, i })).filter((p) => filt === 'Todas' || p.category === filt)

  // Reparto en columnas; con pocas fotos se repiten para llenar el alto sin cortes
  const columns = useMemo(() => {
    let cols = [[], [], [], []]
    list.forEach((p, j) => cols[j % 4].push(p))
    if (narrow) cols = [[...cols[0], ...cols[2]], [...cols[1], ...cols[3]]]
    return cols.map((col) => {
      let seq = col.length ? col : list
      while (seq.length && seq.length < 4) seq = seq.concat(col.length ? col : list)
      return seq
    })
  }, [list, narrow])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.gc-anim', {
        y: 36, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: rootRef.current, start: 'top 75%', once: true },
      })
    }, rootRef)
    return () => mm.revert()
  }, [])

  const total = photos.length
  const stopped = paused || touchHold

  return (
    <Box
      as="section"
      id="galeria"
      ref={rootRef}
      bg="brand.dark"
      px={{ base: 5, md: 12, lg: 20 }}
      py={{ base: 16, md: 24 }}
      overflow="clip"
      sx={{
        fontFamily: "Nippo, 'Barlow', system-ui, sans-serif",
        '.gc-lay': { display: 'grid', gridTemplateColumns: 'minmax(0,320px) minmax(0,1fr)', gap: '56px', alignItems: 'center', maxWidth: '1300px', margin: '0 auto' },
        '.gc-k': { fontFamily: 'mono', fontSize: '10px', letterSpacing: '.28em', textTransform: 'uppercase', color: c('bone') },
        '.gc-h2': { fontFamily: 'heading', fontWeight: 700, fontSize: { base: '4xl', lg: '5xl' }, lineHeight: 1, color: c('amber'), marginBottom: '22px' },
        '.gc-p': { color: c('gray'), fontSize: '15px', lineHeight: 1.6, maxWidth: '34ch' },
        '.gc-count': { marginTop: '26px', display: 'flex', alignItems: 'baseline', gap: '10px' },
        '.gc-count b': { fontSize: '72px', fontWeight: 700, lineHeight: 0.85, color: c('amber'), fontVariantNumeric: 'tabular-nums' },
        '.gc-count small': { fontSize: '11px', letterSpacing: '.2em', textTransform: 'uppercase', color: c('gray') },
        '.gc-chips': { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '26px' },
        '.gc-chip': { fontSize: '11px', fontWeight: 700, letterSpacing: '.18em', textTransform: 'uppercase', padding: '10px 14px', borderRadius: '999px', border: `1px solid ${c('amberLight')}`, color: c('gray'), transition: `background .25s ${ease}, color .25s ${ease}` },
        '.gc-chip[aria-pressed="true"]': { background: c('dorado'), borderColor: c('dorado'), color: '#fff' },
        '.gc-pause': { marginTop: '18px', fontSize: '11px', fontWeight: 700, letterSpacing: '.18em', textTransform: 'uppercase', borderBottom: `2px solid ${c('dorado')}`, color: c('bone'), paddingBottom: '4px' },
        '.gc-wall': {
          position: 'relative', height: '680px', display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '14px', overflow: 'hidden',
          WebkitMaskImage: 'linear-gradient(transparent,#000 12%,#000 88%,transparent)', maskImage: 'linear-gradient(transparent,#000 12%,#000 88%,transparent)',
        },
        '.gc-col': { minWidth: 0 },
        '.gc-trk': { display: 'flex', flexDirection: 'column', gap: '14px', animation: 'gcUp var(--d) linear infinite', willChange: 'transform' },
        '.gc-col:nth-of-type(even) .gc-trk': { animationName: 'gcDown' },
        '@keyframes gcUp': { from: { transform: 'translateY(0)' }, to: { transform: 'translateY(-50%)' } },
        '@keyframes gcDown': { from: { transform: 'translateY(-50%)' }, to: { transform: 'translateY(0)' } },
        '.gc-wall:hover .gc-trk, .gc-wall.stop .gc-trk': { animationPlayState: 'paused' },
        '.gc-it': { position: 'relative', display: 'block', width: '100%', borderRadius: '8px', overflow: 'hidden', cursor: 'zoom-in', background: c('brown') },
        '.gc-it img': { display: 'block', width: '100%', height: 'auto', objectFit: 'cover', transition: `transform .6s ${ease}, filter .4s` },
        '.gc-it span': { position: 'absolute', left: '10px', bottom: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '.18em', textTransform: 'uppercase', color: '#fff', background: '#050C1Aa6', padding: '5px 8px', borderRadius: '4px', opacity: 0, transform: 'translateY(6px)', transition: `opacity .3s, transform .4s ${ease}` },
        '.gc-it:focus-visible, .gc-chip:focus-visible, .gc-pause:focus-visible': { outline: `3px solid ${c('dorado')}`, outlineOffset: '2px' },
        '@media (hover: hover) and (pointer: fine)': {
          '.gc-wall:hover .gc-it img': { filter: 'saturate(.6) brightness(.8)' },
          '.gc-wall .gc-it:hover img': { filter: 'none', transform: 'scale(1.05)' },
          '.gc-it:hover span': { opacity: 1, transform: 'none' },
        },
        '@media (max-width: 980px)': { '.gc-lay': { gridTemplateColumns: '1fr', gap: '28px' }, '.gc-p': { maxWidth: 'none' }, '.gc-count': { marginTop: '16px' }, '.gc-count b': { fontSize: '52px' } },
        '@media (max-width: 640px)': { '.gc-wall': { height: '540px', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '10px' }, '.gc-trk': { gap: '10px' } },
        '@media (prefers-reduced-motion: reduce)': { '.gc-trk': { animation: 'none' }, '.gc-wall': { overflowY: 'auto' }, '.gc-pause': { display: 'none' } },
      }}
    >
      <div className="gc-lay">
        <div>
          <div className="gc-k gc-anim">Fotos · {playerData.currentClub}</div>
          <h2 className="gc-h2 gc-anim">Galería</h2>
          <p className="gc-p gc-anim">Partidos, festejos y el equipo, en un muro que no se queda quieto. Pasá el mouse para frenarlo y tocá una foto para verla grande.</p>
          <div className="gc-count gc-anim"><b>{String(list.length).padStart(2, '0')}</b><small>{list.length === 1 ? 'foto' : 'fotos'}</small></div>
          <div className="gc-chips gc-anim" role="group" aria-label="Filtrar fotos">
            {cats.map((k) => (
              <button key={k} type="button" className="gc-chip" aria-pressed={filt === k} onClick={() => setFilt(k)}>{k}</button>
            ))}
          </div>
          <button type="button" className="gc-pause gc-anim" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? 'Reanudar el muro' : 'Pausar el muro'}
          </button>
        </div>

        <div
          className={`gc-wall gc-anim${stopped ? ' stop' : ''}`}
          aria-label="Fotos"
          onTouchStart={() => setTouchHold(true)}
          onTouchEnd={() => setTouchHold(false)}
        >
          {columns.map((seq, ci) => (
            <div className="gc-col" key={`${filt}-${ci}`}>
              <div className="gc-trk" style={{ '--d': `${SPEED[ci]}s` }}>
                {[0, 1].map((dup) => seq.map((p, k) => (
                  <button
                    key={`${dup}-${k}-${p.id}`}
                    type="button"
                    className="gc-it"
                    tabIndex={dup ? -1 : 0}
                    aria-hidden={dup ? true : undefined}
                    aria-label={dup ? undefined : `Ver foto: ${p.alt}`}
                    onClick={() => setLightbox(p.i)}
                  >
                    <img src={p.src} alt={dup ? '' : p.alt} loading="lazy" style={{ aspectRatio: RATIOS[p.i % RATIOS.length] }} />
                    <span>{p.category}</span>
                  </button>
                )))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <Lightbox
            photo={photos[lightbox]}
            onClose={() => setLightbox(null)}
            onPrev={() => setLightbox((l) => (l - 1 + total) % total)}
            onNext={() => setLightbox((l) => (l + 1) % total)}
          />
        )}
      </AnimatePresence>
    </Box>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Box, AspectRatio } from '@chakra-ui/react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'

gsap.registerPlugin(ScrollTrigger)
const MotionBox = motion(Box)

// Videos "Mazo de reels" (comparador C5): los reels apilados como cartas 9:16.
// Se arrastra la de arriba (o se usan las flechas / el teclado) para pasar a la
// siguiente; el texto de al lado sigue a la carta activa. Play abre el reel
// embebido de Instagram en un modal. Colores del tema (brand.*).

const c = (t) => `var(--chakra-colors-brand-${t})`
const ease = 'cubic-bezier(0.23,1,0.32,1)'

// Año corto del video: "2026" → '26, "24/25" → '25
function shortYear(v) {
  const txt = `${v.season || ''} ${v.title || ''} ${v.league || ''}`
  const m = txt.match(/(\d{2})\/(\d{2})/) || txt.match(/20(\d{2})/)
  return m ? `'${m[m.length - 1]}` : ''
}

const PlayIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
)

export default function VideosMazo() {
  const videos = playerData.videos
  const n = videos.length
  const [at, setAt] = useState(0)
  const [flying, setFlying] = useState(null) // { i, dir } carta que sale volando
  const [drag, setDrag] = useState(0)
  const [openVideo, setOpenVideo] = useState(null)
  const drag0 = useRef(null)
  const moved = useRef(false)
  const rootRef = useRef(null)

  const go = (dir) => {
    if (dir > 0) {
      setFlying({ i: at, dir: 1 })
      setAt((a) => (a + 1) % n)
    } else {
      const prev = (at + n - 1) % n
      setFlying({ i: prev, dir: -1 })
      setAt(prev)
    }
  }
  useEffect(() => {
    if (!flying) return
    const t = setTimeout(() => setFlying(null), 380)
    return () => clearTimeout(t)
  }, [flying])

  useEffect(() => {
    if (!openVideo) return
    const onKey = (e) => e.key === 'Escape' && setOpenVideo(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openVideo])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.vm-anim', {
        y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1,
        scrollTrigger: { trigger: rootRef.current, start: 'top 75%', once: true },
      })
    }, rootRef)
    return () => mm.revert()
  }, [])

  // Arrastre con mouse o dedo
  const onDown = (e) => {
    if (e.target.closest('.vm-pl')) return
    drag0.current = e.clientX
    moved.current = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => {
    if (drag0.current == null) return
    const dx = e.clientX - drag0.current
    if (Math.abs(dx) > 4) moved.current = true
    setDrag(dx)
  }
  const onUp = () => {
    if (drag0.current == null) return
    drag0.current = null
    if (Math.abs(drag) > 90) go(drag < 0 ? 1 : -1)
    setDrag(0)
  }

  if (!n) return null
  const v = videos[at]

  const cardStyle = (i) => {
    const k = (i - at + n) % n
    if (flying && flying.i === i && flying.dir > 0) {
      return { zIndex: n + 1, transform: 'translate(-130%,-6%) rotate(-24deg)', opacity: 0 }
    }
    if (k === 0 && drag) {
      return { zIndex: n, transform: `translate(${drag}px,${Math.abs(drag) * -0.08}px) rotate(${drag / 18}deg)`, transition: 'none' }
    }
    return {
      zIndex: n - k,
      transform: `translate(${k * 16}px,${k * -14}px) rotate(${k * 3.5}deg) scale(${1 - k * 0.06})`,
      filter: k ? `brightness(${1 - k * 0.18})` : 'none',
      pointerEvents: k ? 'none' : 'auto',
    }
  }

  return (
    <Box
      as="section"
      id="videos"
      ref={rootRef}
      position="relative"
      bg="brand.dark"
      px={{ base: 5, md: 12, lg: 20 }}
      py={{ base: 16, md: 24 }}
      overflow="clip"
      sx={{
        fontFamily: "Nippo, 'Barlow', system-ui, sans-serif",
        '.vm-k': { fontFamily: 'mono', fontSize: '10px', letterSpacing: '.28em', textTransform: 'uppercase', color: c('bone') },
        '.vm-h2': { fontFamily: 'heading', fontWeight: 700, fontSize: { base: '4xl', lg: '5xl' }, lineHeight: 1, color: c('amber'), marginBottom: { base: '28px', md: '44px' } },
        '.vm-wrap': { display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '56px', alignItems: 'center', maxWidth: '1300px', margin: '0 auto' },
        '.vm-side h3': { fontSize: 'clamp(40px,4.6vw,76px)', fontWeight: 700, lineHeight: 0.9, textTransform: 'uppercase', color: c('amber') },
        '.vm-yr': { fontSize: 'clamp(90px,10vw,170px)', fontWeight: 700, lineHeight: 0.8, color: 'transparent', WebkitTextStroke: `2px ${c('dorado')}`, display: 'block', marginBottom: '10px' },
        '.vm-m': { display: 'flex', alignItems: 'center', gap: '12px', marginTop: '20px', fontSize: '13px', letterSpacing: '.1em', textTransform: 'uppercase', color: c('gray') },
        '.vm-m img': { width: '34px', height: '34px', objectFit: 'contain' },
        '.vm-deck': { position: 'relative', width: 'min(360px,78vw)', aspectRatio: '9/16', touchAction: 'pan-y', userSelect: 'none' },
        '.vm-card': {
          position: 'absolute', inset: 0, borderRadius: '22px', overflow: 'hidden', background: c('brownDark'), boxShadow: '0 24px 60px rgba(0,0,0,.35)',
          transition: `transform .6s ${ease}, opacity .4s, filter .6s`, willChange: 'transform', cursor: 'grab',
        },
        '.vm-card:active': { cursor: 'grabbing' },
        '.vm-card > img': { width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' },
        '.vm-card:after': { content: '""', position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0A1A3B66,transparent 26%,transparent 55%,#0A1A3Be6)', pointerEvents: 'none' },
        '.vm-tp': { position: 'absolute', top: '16px', left: '16px', right: '16px', zIndex: 2, display: 'flex', alignItems: 'center', gap: '10px', color: '#fff', fontSize: '12px', fontWeight: 700, letterSpacing: '.06em' },
        '.vm-tp img': { width: '30px', height: '30px', borderRadius: '50%', background: '#fff', objectFit: 'contain', padding: '3px' },
        '.vm-tp span': { marginLeft: 'auto', fontWeight: 500, opacity: 0.8, fontSize: '10px', letterSpacing: '.2em', textTransform: 'uppercase' },
        '.vm-bt': { position: 'absolute', left: '18px', right: '18px', bottom: '18px', zIndex: 2, color: '#fff' },
        '.vm-bt b': { display: 'block', fontSize: '22px', lineHeight: 1, textTransform: 'uppercase' },
        '.vm-bt small': { display: 'block', marginTop: '6px', fontSize: '11px', letterSpacing: '.14em', textTransform: 'uppercase', opacity: 0.75 },
        '.vm-pl': {
          position: 'absolute', left: '50%', top: '50%', zIndex: 2, width: '74px', height: '74px', margin: '-37px 0 0 -37px', borderRadius: '50%',
          display: 'grid', placeItems: 'center', background: '#ffffffe6', color: '#123FC4', boxShadow: '0 0 0 10px #ffffff33', transition: `transform .3s ${ease}`,
        },
        '.vm-pl svg': { marginLeft: '4px' },
        '.vm-stamp': { position: 'absolute', top: '44%', zIndex: 3, padding: '6px 12px', border: '3px solid', borderRadius: '6px', fontWeight: 700, fontSize: '20px', letterSpacing: '.1em', textTransform: 'uppercase', pointerEvents: 'none' },
        '.vm-stamp.l': { right: '20px', color: c('dorado'), transform: 'rotate(12deg)' },
        '.vm-stamp.r': { left: '20px', color: '#fff', transform: 'rotate(-12deg)' },
        '.vm-ctl': { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '22px' },
        '.vm-cnt': { fontSize: '12px', letterSpacing: '.24em', textTransform: 'uppercase', color: c('gray') },
        '.vm-cnt b': { fontSize: '54px', letterSpacing: 0, color: c('amber'), display: 'block', lineHeight: 1 },
        '.vm-ar': { display: 'flex', gap: '10px' },
        '.vm-ar button': { width: '56px', height: '56px', borderRadius: '50%', border: `1.5px solid ${c('dorado')}`, color: c('dorado'), fontSize: '20px', transition: 'background .25s, color .25s' },
        '.vm-ar button:last-of-type': { background: c('dorado'), color: '#fff' },
        '.vm-dots': { display: 'flex', gap: '6px' },
        '.vm-dots i': { width: '22px', height: '4px', borderRadius: '2px', background: c('amberLight'), transition: `background .3s, width .4s ${ease}` },
        '.vm-dots i.on': { background: c('dorado'), width: '42px' },
        '.vm-tip': { fontSize: '11px', letterSpacing: '.16em', textTransform: 'uppercase', color: c('gray') },
        '.vm-ig': { fontSize: '12px', fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', color: c('amber'), textDecoration: 'none', borderBottom: `2px solid ${c('dorado')}`, paddingBottom: '4px' },
        'button:focus-visible, a:focus-visible': { outline: `2px solid ${c('dorado')}`, outlineOffset: '3px' },
        '@media (hover: hover) and (pointer: fine)': {
          '.vm-pl:hover': { transform: 'scale(1.08)' },
          '.vm-ar button:hover': { background: c('amber'), borderColor: c('amber'), color: c('brownDark') },
        },
        '@media (max-width: 980px)': {
          '.vm-wrap': { gridTemplateColumns: '1fr', gap: '26px', justifyItems: 'center', textAlign: 'center' },
          '.vm-side': { order: -1 }, '.vm-m': { justifyContent: 'center' },
          '.vm-yr': { fontSize: '84px' }, '.vm-side h3': { fontSize: '38px' },
          '.vm-ctl': { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' },
          '.vm-cnt': { display: 'none' }, '.vm-tip': { width: '100%', textAlign: 'center' },
        },
        '@media (prefers-reduced-motion: reduce)': { '.vm-card': { transition: 'none' } },
      }}
    >
      <Box maxW="1300px" mx="auto">
        <div className="vm-k vm-anim">Highlights · {playerData.socialMedia[0]?.handle}</div>
        <h2 className="vm-h2 vm-anim">Videos</h2>
      </Box>

      <div className="vm-wrap">
        <div className="vm-side vm-anim" aria-live="polite">
          <span className="vm-yr">{shortYear(v)}</span>
          <h3>{v.title}</h3>
          <div className="vm-m"><img src={playerData.logoCurrentClub} alt="" /><span>{playerData.currentClub} · {v.league}</span></div>
        </div>

        <div
          className="vm-deck vm-anim"
          role="group"
          aria-roledescription="carrusel"
          aria-label="Videos"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          {videos.map((vid, i) => {
            const top = i === at
            return (
              <div key={vid.id} className="vm-card" style={cardStyle(i)} aria-hidden={!top}>
                <img src={vid.cover || vid.thumbnail} alt={vid.fullTitle} draggable={false} />
                <div className="vm-tp"><img src={playerData.logoCurrentClub} alt="" />{playerData.currentClub}<span>{shortYear(vid)}</span></div>
                <button
                  type="button"
                  className="vm-pl"
                  tabIndex={top ? 0 : -1}
                  aria-label={`Reproducir ${vid.fullTitle}`}
                  onClick={() => { if (!moved.current) setOpenVideo(vid) }}
                >
                  <PlayIcon />
                </button>
                <div className="vm-bt"><b>{vid.title}</b><small>{vid.league}</small></div>
                {top && (
                  <>
                    <span className="vm-stamp l" style={{ opacity: Math.max(0, -drag / 90) }}>Siguiente</span>
                    <span className="vm-stamp r" style={{ opacity: Math.max(0, drag / 90) }}>Anterior</span>
                  </>
                )}
              </div>
            )
          })}
        </div>

        <div className="vm-ctl vm-anim">
          <div className="vm-cnt"><b>{String(at + 1).padStart(2, '0')}</b>de {n} reels</div>
          <div className="vm-dots" aria-hidden="true">{videos.map((vid, i) => <i key={vid.id} className={i === at ? 'on' : ''} />)}</div>
          <div className="vm-ar">
            <button type="button" aria-label="Video anterior" onClick={() => go(-1)}>←</button>
            <button type="button" aria-label="Video siguiente" onClick={() => go(1)}>→</button>
          </div>
          <span className="vm-tip">Deslizá la carta o usá las flechas</span>
          <a className="vm-ig" href={`https://www.instagram.com/reel/${v.instagramId}/`} target="_blank" rel="noopener noreferrer">Ver en Instagram ↗</a>
        </div>
      </div>

      {/* Modal con el reel embebido de Instagram */}
      <AnimatePresence>
        {openVideo && (
          <MotionBox
            position="fixed" inset={0} zIndex={2000} bg="rgba(3,6,10,0.95)" backdropFilter="blur(12px)"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            display="flex" alignItems="center" justifyContent="center" p={{ base: 4, md: 12 }}
            onClick={() => setOpenVideo(null)}
            role="dialog" aria-modal="true" aria-label={openVideo.fullTitle}
          >
            <Box
              as="button" position="absolute" top={{ base: 16, md: 14 }} right={{ base: 4, md: 14 }} zIndex={2100}
              aria-label="Cerrar video" borderRadius="full" p={1} bg="brand.bgRef" color="white"
              onClick={() => setOpenVideo(null)}
            >
              <Box as={FiX} fontSize="32px" />
            </Box>
            <MotionBox
              w="100%" maxW={{ base: '100%', md: '420px' }}
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()} borderRadius="16px" overflow="hidden" bg="#000"
            >
              <AspectRatio ratio={9 / 16}>
                <Box
                  as="iframe" src={`https://www.instagram.com/reel/${openVideo.instagramId}/embed`} title={openVideo.fullTitle}
                  border="none" scrolling="no" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin" allowFullScreen w="100%" h="100%"
                />
              </AspectRatio>
            </MotionBox>
          </MotionBox>
        )}
      </AnimatePresence>
    </Box>
  )
}

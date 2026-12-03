import { useEffect, useRef, useState } from 'react'
import { Box, Flex, Grid, Heading, IconButton, Image, Link, Portal, Text } from '@chakra-ui/react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'
import { FONT, EASE, c, fine, vh } from '../../utils/ui'

gsap.registerPlugin(ScrollTrigger)
const MotionBox = motion(Box)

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

  // Con el modal abierto: Escape cierra y la página de fondo no se desplaza
  useEffect(() => {
    if (!openVideo) return
    const onKey = (e) => e.key === 'Escape' && setOpenVideo(null)
    window.addEventListener('keydown', onKey)
    window.__lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      window.__lenis?.start()
      document.documentElement.style.overflow = ''
    }
  }, [openVideo])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-anim]', {
        y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1,
        scrollTrigger: { trigger: rootRef.current, start: 'top 75%', once: true },
      })
    }, rootRef)
    return () => mm.revert()
  }, [])

  // Arrastre con mouse o dedo
  const onDown = (e) => {
    // Al tocar Play no hay arrastre: se limpia `moved` de un arrastre anterior,
    // si no, el click de Play quedaba ignorado después de deslizar una carta
    if (e.target.closest('[data-play]')) { moved.current = false; return }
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

  const cardStyle = (i) => {  // posición de cada carta en el mazo (va en `style`: cambia con el arrastre)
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

  const ring = { border: '1.5px solid', borderColor: c('dorado'), color: c('dorado') }
  const stamp = { position: 'absolute', top: '44%', zIndex: 3, px: '12px', py: '6px', border: '3px solid', borderRadius: '6px', fontWeight: 700, fontSize: '20px', letterSpacing: '.1em', textTransform: 'uppercase', pointerEvents: 'none' }

  return (
    <Box
      as="section" id="videos" ref={rootRef} position="relative" bg="brand.dark" overflow="clip" fontFamily={FONT}
      px={{ base: 5, md: 12, lg: 20 }} py={{ base: vh(48, 8, 64), md: vh(48, 9, 96) }}
    >
      <Box maxW="1300px" mx="auto" mb={vh(24, 5, 44)}>
        <Text data-anim fontFamily="mono" fontSize="10px" letterSpacing=".28em" textTransform="uppercase" color={c('bone')}>Highlights · {playerData.socialMedia[0]?.handle}</Text>
        <Heading data-anim as="h2" fontFamily="heading" fontWeight={700} fontSize={{ base: '4xl', lg: '5xl' }} lineHeight={1} color={c('amber')}>Videos</Heading>
      </Box>

      <Grid
        maxW="1300px" mx="auto" alignItems="center" justifyItems={{ base: 'center', lg: 'stretch' }} textAlign={{ base: 'center', lg: 'left' }}
        templateColumns={{ base: '1fr', lg: '1fr auto 1fr' }} gap={{ base: vh(18, 3.5, 26), lg: '56px' }}
      >
        {/* Texto que sigue a la carta activa */}
        <Box data-anim aria-live="polite" order={{ base: -1, lg: 0 }}>
          <Text as="span" display="block" mb="10px" fontSize={{ base: vh(56, 10, 84), lg: 'clamp(72px, min(10vw, calc(20 * var(--sv, 1vh))), 170px)' }} fontWeight={700} lineHeight={0.8} color="transparent" sx={{ WebkitTextStroke: `2px ${c('dorado')}` }}>
            {shortYear(v)}
          </Text>
          <Heading as="h3" fontFamily="inherit" fontSize={{ base: vh(28, 5, 38), lg: 'clamp(34px, min(4.6vw, calc(9 * var(--sv, 1vh))), 76px)' }} fontWeight={700} lineHeight={0.9} textTransform="uppercase" color={c('amber')}>
            {v.title}
          </Heading>
          <Flex align="center" justify={{ base: 'center', lg: 'flex-start' }} gap="12px" mt={vh(12, 2.4, 20)} fontSize="13px" letterSpacing=".1em" textTransform="uppercase" color={c('gray')}>
            <Image src={playerData.logoCurrentClub} alt="" boxSize="34px" objectFit="contain" />
            <span>{playerData.currentClub} · {v.league}</span>
          </Flex>
        </Box>

        {/* Mazo de cartas */}
        <Box
          // Ancho limitado también por el alto: la carta 9:16 nunca pasa del ~62% del viewport
          data-anim position="relative" w="min(360px, 78vw, calc(var(--sv, 1vh) * 62 * 9 / 16))" sx={{ aspectRatio: '9/16', touchAction: 'pan-y', userSelect: 'none' }}
          role="group" aria-roledescription="carrusel" aria-label="Videos" tabIndex={0}
          _focusVisible={{ outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' }}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        >
          {videos.map((vid, i) => {
            const top = i === at
            return (
              <Box
                key={vid.id} style={cardStyle(i)} aria-hidden={!top}
                position="absolute" inset={0} borderRadius="22px" overflow="hidden" bg={c('brownDark')} boxShadow="0 24px 60px rgba(0,0,0,.35)"
                cursor="grab" _active={{ cursor: 'grabbing' }} willChange="transform"
                transition={`transform .6s ${EASE}, opacity .4s, filter .6s`}
                sx={{ '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }}
                _after={{ content: '""', position: 'absolute', inset: 0, pointerEvents: 'none', bg: 'linear-gradient(180deg,#0A1A3B66,transparent 26%,transparent 55%,#0A1A3Be6)' }}
              >
                <Image src={vid.cover || vid.thumbnail} alt={vid.fullTitle} draggable={false} w="100%" h="100%" objectFit="cover" pointerEvents="none" />
                <Flex position="absolute" top="16px" left="16px" right="16px" zIndex={2} align="center" gap="10px" color="#fff" fontSize="12px" fontWeight={700} letterSpacing=".06em">
                  <Image src={playerData.logoCurrentClub} alt="" boxSize="30px" borderRadius="full" bg="#fff" objectFit="contain" p="3px" />
                  {playerData.currentClub}
                  <Text as="span" ml="auto" fontWeight={500} opacity={0.8} fontSize="10px" letterSpacing=".2em" textTransform="uppercase">{shortYear(vid)}</Text>
                </Flex>
                <IconButton
                  data-play variant="unstyled" display="grid" placeItems="center" minW={0}
                  position="absolute" left="50%" top="50%" zIndex={2} boxSize="74px" m="-37px 0 0 -37px" borderRadius="full"
                  bg="#ffffffe6" color="#123FC4" boxShadow="0 0 0 10px #ffffff33" transition={`transform .3s ${EASE}`}
                  tabIndex={top ? 0 : -1} aria-label={`Reproducir ${vid.fullTitle}`}
                  _focusVisible={{ outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' }}
                  sx={fine({ '&:hover': { transform: 'scale(1.08)' } })}
                  onClick={() => { if (!moved.current) setOpenVideo(vid) }}
                  icon={<Box ml="4px" display="grid"><PlayIcon /></Box>}
                />
                <Box position="absolute" left="18px" right="18px" bottom="18px" zIndex={2} color="#fff">
                  <Text as="b" display="block" fontSize="22px" lineHeight={1} textTransform="uppercase">{vid.title}</Text>
                  <Text as="small" display="block" mt="6px" fontSize="11px" letterSpacing=".14em" textTransform="uppercase" opacity={0.75}>{vid.league}</Text>
                </Box>
                {top && (
                  <>
                    <Text as="span" sx={stamp} right="20px" color={c('dorado')} transform="rotate(12deg)" style={{ opacity: Math.max(0, -drag / 90) }}>Siguiente</Text>
                    <Text as="span" sx={stamp} left="20px" color="#fff" transform="rotate(-12deg)" style={{ opacity: Math.max(0, drag / 90) }}>Anterior</Text>
                  </>
                )}
              </Box>
            )
          })}
        </Box>

        {/* Controles */}
        <Flex data-anim direction={{ base: 'row', lg: 'column' }} flexWrap="wrap" align={{ base: 'center', lg: 'flex-start' }} justify={{ base: 'center', lg: 'flex-start' }} gap={{ base: '16px', lg: '22px' }}>
          <Box display={{ base: 'none', lg: 'block' }} fontSize="12px" letterSpacing=".24em" textTransform="uppercase" color={c('gray')}>
            <Text as="b" display="block" fontSize={vh(40, 7.5, 54)} letterSpacing={0} color={c('amber')} lineHeight={1}>{String(at + 1).padStart(2, '0')}</Text>
            de {n} reels
          </Box>
          <Flex gap="6px" aria-hidden="true">
            {videos.map((vid, i) => (
              <Box key={vid.id} as="i" h="4px" borderRadius="2px" w={i === at ? '42px' : '22px'} bg={i === at ? c('dorado') : c('amberLight')} transition={`background .3s, width .4s ${EASE}`} />
            ))}
          </Flex>
          <Flex gap="10px">
            <IconButton
              variant="unstyled" display="grid" placeItems="center" minW={0} boxSize="56px" borderRadius="full" fontSize="20px" {...ring}
              aria-label="Video anterior" onClick={() => go(-1)} icon={<span>←</span>}
              transition="background .25s, color .25s" _focusVisible={{ outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' }}
              sx={fine({ '&:hover': { bg: c('amber'), borderColor: c('amber'), color: c('brownDark') } })}
            />
            <IconButton
              variant="unstyled" display="grid" placeItems="center" minW={0} boxSize="56px" borderRadius="full" fontSize="20px" {...ring} bg={c('dorado')} color="#fff"
              aria-label="Video siguiente" onClick={() => go(1)} icon={<span>→</span>}
              transition="background .25s, color .25s" _focusVisible={{ outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' }}
              sx={fine({ '&:hover': { bg: c('amber'), borderColor: c('amber'), color: c('brownDark') } })}
            />
          </Flex>
          
          <Link
            href={`https://www.instagram.com/reel/${v.instagramId}/`} isExternal fontSize="12px" fontWeight={700} letterSpacing=".16em" textTransform="uppercase" color={c('amber')}
            borderBottom="2px solid" borderColor={c('dorado')} pb="4px" _hover={{ textDecoration: 'none' }}
            _focusVisible={{ outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' }}
          >
            Ver en Instagram ↗
          </Link>
        </Flex>
      </Grid>

      {/* Modal con el reel embebido de Instagram. Va en un Portal (al final del
          body) para quedar por encima del navbar fijo y de cualquier contexto de apilado */}
      <Portal>
      <AnimatePresence>
        {openVideo && (
          <MotionBox
            position="fixed" inset={0} zIndex={2000} bg="rgba(3,6,10,0.95)" backdropFilter="blur(12px)"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap="14px" p={{ base: 4, md: 12 }} fontFamily={FONT}
            onClick={() => setOpenVideo(null)}
            role="dialog" aria-modal="true" aria-label={openVideo.fullTitle}
          >
            <Box
              as="button" position="absolute" top={{ base: 4, md: 8 }} right={{ base: 4, md: 8 }} zIndex={2100}
              aria-label="Cerrar video" borderRadius="full" p={1} bg="brand.bgRef" color="white"
              onClick={() => setOpenVideo(null)}
            >
              <Box as={FiX} fontSize="32px" />
            </Box>
            {/* El reel entra entero en el viewport: el ancho se limita por el alto disponible */}
            <MotionBox
              position="relative" w="min(420px, 100%, calc((100 * var(--sv, 1vh) - 120px) * 9 / 16))" sx={{ aspectRatio: '9 / 16' }}
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()} borderRadius="16px" overflow="hidden" bg="#fff"
            >
              <Flex position="absolute" inset={0} align="center" justify="center" color="#555" fontSize="12px" letterSpacing=".16em" textTransform="uppercase">
                Cargando video…
              </Flex>
              <Box
                as="iframe" key={openVideo.instagramId} src={`https://www.instagram.com/reel/${openVideo.instagramId}/embed/`} title={openVideo.fullTitle}
                position="absolute" inset={0} w="100%" h="100%" border="none" scrolling="no" bg="transparent"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin" allowFullScreen
              />
            </MotionBox>
            <Link
              href={`https://www.instagram.com/reel/${openVideo.instagramId}/`} isExternal onClick={(e) => e.stopPropagation()}
              fontSize="11px" fontWeight={700} letterSpacing=".16em" textTransform="uppercase" color={c('amber')} _hover={{ textDecoration: 'none', color: '#fff' }}
            >
              Ver en Instagram ↗
            </Link>
          </MotionBox>
        )}
      </AnimatePresence>
      </Portal>
    </Box>
  )
}

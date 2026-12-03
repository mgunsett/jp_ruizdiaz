import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, Flex, Grid, Heading, Image, Text, useMediaQuery } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'
import { Lightbox } from './GallerySection'
import { FONT, EASE, c, fine } from '../../utils/ui'

gsap.registerPlugin(ScrollTrigger)

// Galería "Columnas en movimiento" (comparador C6): un muro de 4 columnas de
// fotos que suben y bajan solas, cada una a su ritmo. A la izquierda, título,
// contador y filtros. Se frena con el mouse (o al tocar en el celular) y cada
// foto abre el visor. Con movimiento reducido queda quieto y se recorre con
// scroll. En el celular son 2 columnas. Colores del tema (brand.*).

const up = keyframes`from { transform: translateY(0) } to { transform: translateY(-50%) }`
const down = keyframes`from { transform: translateY(-50%) } to { transform: translateY(0) }`
const SPEED = [42, 56, 48, 62]
const RATIOS = ['4/5', '3/4', '1/1', '4/5', '2/3']

export default function GalleryColumnas() {
  const photos = playerData.gallery
  const cats = useMemo(() => ['Todas', ...new Set(photos.map((p) => p.category))], [photos])
  const [filt, setFilt] = useState('Todas')
  const [paused, setPaused] = useState(false)
  const [touchHold, setTouchHold] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [narrow] = useMediaQuery('(max-width: 640px)')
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
      gsap.from('[data-anim]', {
        y: 36, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: rootRef.current, start: 'top 75%', once: true },
      })
    }, rootRef)
    return () => mm.revert()
  }, [])

  const total = photos.length
  const stopped = paused || touchHold

  const focus = { outline: '3px solid', outlineColor: c('dorado'), outlineOffset: '2px' }

  return (
    <Box
      as="section" id="galeria" ref={rootRef} bg="brand.dark" overflow="clip" fontFamily={FONT}
      px={{ base: 5, md: 12, lg: 20 }} py={{ base: 16, md: 24 }}
    >
      <Grid maxW="1300px" mx="auto" alignItems="center" templateColumns={{ base: '1fr', lg: 'minmax(0,320px) minmax(0,1fr)' }} gap={{ base: '28px', lg: '56px' }}>
        <Box>
          <Text data-anim fontFamily="mono" fontSize="10px" letterSpacing=".28em" textTransform="uppercase" color={c('bone')}>Fotos · {playerData.currentClub}</Text>
          <Heading data-anim as="h2" fontFamily="heading" fontWeight={700} fontSize={{ base: '4xl', lg: '5xl' }} lineHeight={1} color={c('amber')} mb="22px">Galería</Heading>
          <Text data-anim color={c('gray')} fontSize="15px" lineHeight={1.6} maxW={{ base: 'none', lg: '34ch' }}>
            Partidos, festejos y el equipo, en un muro que no se queda quieto. Pasá el mouse para frenarlo y tocá una foto para verla grande.
          </Text>
          <Flex data-anim align="baseline" gap="10px" mt={{ base: '16px', lg: '26px' }}>
            <Text as="b" fontSize={{ base: '52px', lg: '72px' }} fontWeight={700} lineHeight={0.85} color={c('amber')} sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {String(list.length).padStart(2, '0')}
            </Text>
            <Text as="small" fontSize="11px" letterSpacing=".2em" textTransform="uppercase" color={c('gray')}>{list.length === 1 ? 'foto' : 'fotos'}</Text>
          </Flex>
          <Flex data-anim role="group" aria-label="Filtrar fotos" wrap="wrap" gap="8px" mt="26px">
            {cats.map((k) => (
              <Button
                key={k} type="button" variant="unstyled" h="auto" minW={0} px="14px" py="10px" borderRadius="full" border="1px solid"
                fontSize="11px" fontWeight={700} letterSpacing=".18em" textTransform="uppercase" transition={`background .25s ${EASE}, color .25s ${EASE}`}
                borderColor={filt === k ? c('dorado') : c('amberLight')} bg={filt === k ? c('dorado') : 'transparent'} color={filt === k ? '#fff' : c('gray')}
                aria-pressed={filt === k} onClick={() => setFilt(k)} _focusVisible={focus}
              >
                {k}
              </Button>
            ))}
          </Flex>
          <Button
            data-anim type="button" variant="unstyled" h="auto" minW={0} mt="18px" pb="4px" borderRadius={0} borderBottom="2px solid" borderColor={c('dorado')} color={c('bone')}
            fontSize="11px" fontWeight={700} letterSpacing=".18em" textTransform="uppercase" aria-pressed={paused} onClick={() => setPaused((p) => !p)} _focusVisible={focus}
            sx={{ '@media (prefers-reduced-motion: reduce)': { display: 'none' } }}
          >
            {paused ? 'Reanudar el muro' : 'Pausar el muro'}
          </Button>
        </Box>

        {/* Muro de columnas */}
        <Grid
          data-anim role="group" aria-label="Fotos" position="relative" overflow="hidden"
          h={{ base: '540px', mob: '680px' }} templateColumns={{ base: 'repeat(2, minmax(0,1fr))', mob: 'repeat(4, minmax(0,1fr))' }} gap={{ base: '10px', mob: '14px' }}
          onTouchStart={() => setTouchHold(true)} onTouchEnd={() => setTouchHold(false)}
          sx={{
            WebkitMaskImage: 'linear-gradient(transparent,#000 12%,#000 88%,transparent)', maskImage: 'linear-gradient(transparent,#000 12%,#000 88%,transparent)',
            '@media (prefers-reduced-motion: reduce)': { overflowY: 'auto' },
            ...fine({ '&:hover [data-track]': { animationPlayState: 'paused' }, '&:hover [data-photo] img': { filter: 'saturate(.6) brightness(.8)' } }),
          }}
        >
          {columns.map((seq, ci) => (
            <Box key={`${filt}-${ci}`} minW={0}>
              <Flex
                data-track direction="column" gap={{ base: '10px', mob: '14px' }} willChange="transform"
                animation={`${ci % 2 ? down : up} ${SPEED[ci]}s linear infinite`}
                sx={{ animationPlayState: stopped ? 'paused' : 'running', '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}
              >
                {[0, 1].map((dup) => seq.map((p, k) => (
                  <Box
                    as="button" type="button" data-photo key={`${dup}-${k}-${p.id}`} position="relative" display="block" w="100%" borderRadius="8px" overflow="hidden" cursor="zoom-in" bg={c('brown')}
                    tabIndex={dup ? -1 : 0} aria-hidden={dup ? true : undefined} aria-label={dup ? undefined : `Ver foto: ${p.alt}`}
                    onClick={() => setLightbox(p.i)} _focusVisible={focus}
                    sx={fine({
                      '&:hover img': { filter: 'none', transform: 'scale(1.05)' },
                      '&:hover [data-tag]': { opacity: 1, transform: 'none' },
                    })}
                  >
                    <Image
                      src={p.src} alt={dup ? '' : p.alt} loading="lazy" display="block" w="100%" h="auto" objectFit="cover"
                      transition={`transform .6s ${EASE}, filter .4s`} style={{ aspectRatio: RATIOS[p.i % RATIOS.length] }}
                    />
                    <Text
                      as="span" data-tag position="absolute" left="10px" bottom="10px" px="8px" py="5px" borderRadius="4px" bg="#050C1Aa6" color="#fff"
                      fontSize="10px" fontWeight={700} letterSpacing=".18em" textTransform="uppercase" opacity={0} transform="translateY(6px)" transition={`opacity .3s, transform .4s ${EASE}`}
                    >
                      {p.category}
                    </Text>
                  </Box>
                )))}
              </Flex>
            </Box>
          ))}
        </Grid>
      </Grid>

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

import { useEffect, useRef, useState } from 'react'
import { Box, Flex, Heading, IconButton, Image, Text } from '@chakra-ui/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'
import { FONT, EASE, c, fine } from '../../utils/ui'

gsap.registerPlugin(ScrollTrigger)

// Clubes "Fichas en riel" (comparador C6, referencia Ivan Colman): una ficha por
// club en un riel horizontal, del club actual hacia atrás. Banda con años y
// número de etapa, escudo en un aro (el actual iluminado), nombre, país y
// vínculo o títulos. Flechas con scrollTo (nunca scrollIntoView) y barra de avance.
// Colores del tema (brand.*), así sigue a PALETTE de theme.js.

const pad = (n) => String(n).padStart(2, '0')
const GAP = 16

const Arrow = ({ d }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={d} /></svg>
)

function Fixture({ club, k, total }) {
  const cur = k === 0
  const years = cur ? club.years.replace(/actualidad/i, 'Actualidad') : club.years
  const notes = club.titles.length ? club.titles : club.info ? [club.info] : []
  return (
    <Flex
      as="article" role="listitem" data-card direction="column" position="relative" overflow="hidden" minW={0}
      flex={{ base: '0 0 72vw', md: '0 0 clamp(230px, 19vw, 280px)' }} sx={{ scrollSnapAlign: 'start' }}
      border="1px solid" borderColor={cur ? c('bone') : c('amberLight')} borderRadius="6px" bg={c('brown')}
      __css={fine({
        transition: `border-color .3s ${EASE}, transform .35s ${EASE}`,
        '&:hover': { borderColor: c('bone'), transform: 'translateY(-4px)' },
        '&:hover [data-ring]': { transform: 'scale(1.06)' },
      })}
    >
      <Flex
        as="header" justify="space-between" align="center" px="16px" py="13px" borderBottom="1px solid" borderColor={c('amberLight')}
        fontSize="11px" fontWeight={700} letterSpacing=".18em" textTransform="uppercase" color={cur ? c('dorado') : c('gray')} bg={cur ? c('bgRef') : 'transparent'}
      >
        <Text as="span" minW={0} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">{years}</Text>
        <Text as="b" opacity={0.8} flex="none" ml="8px">{pad(total - k)}</Text>
      </Flex>

      <Flex position="relative" flex={1} minH="210px" direction="column" align="center" textAlign="center" pt="22px" px="16px" pb="26px">
        <Image
          src={club.logo} alt="" aria-hidden="true" loading="lazy" position="absolute" left="50%" bottom="-40px" boxSize="220px" ml="-110px"
          objectFit="contain" opacity={cur ? 0.12 : 0.07} pointerEvents="none" sx={{ filter: 'grayscale(1)' }}
        />
        <Flex
          data-ring position="relative" boxSize="84px" borderRadius="full" border="1.5px solid" borderColor={c('bone')} align="center" justify="center" bg={c('brown')}
          boxShadow={cur ? `0 0 0 6px ${c('bgRef')}, 0 0 30px 4px ${c('dorado')}55` : 'none'}
          transition={`transform .35s ${EASE}`}
        >
          <Image src={club.logo} alt={`Escudo de ${club.name}`} loading="lazy" boxSize="52px" objectFit="contain" />
        </Flex>
        <Heading as="h4" position="relative" mt="20px" fontFamily="inherit" fontSize="17px" fontWeight={700} letterSpacing=".06em" textTransform="uppercase" color={c('bone')} lineHeight={1.1}>
          {club.name}
        </Heading>
        <Text position="relative" mt="6px" fontSize="11px" fontWeight={700} letterSpacing=".2em" textTransform="uppercase" color={c('dorado')}>{club.country}</Text>
        {notes.map((n) => (
          <Flex
            key={n} as="p" position="relative" mt="16px" gap="8px" align="flex-start" justify="center" maxW="22ch" fontSize="12px" fontWeight={500} lineHeight={1.4} color={c('bone')}
            _before={{ content: '""', flex: 'none', w: '9px', h: '9px', mt: '3px', borderRadius: 'full', border: '1.5px solid', borderColor: c('dorado'), bg: club.titles.length ? c('dorado') : 'transparent' }}
          >
            {n}
          </Flex>
        ))}
      </Flex>
    </Flex>
  )
}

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
    const card = el?.querySelector('[data-card]')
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
      gsap.from('[data-card]', {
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

  const arrow = {
    variant: 'unstyled', display: 'grid', placeItems: 'center', minW: 0, borderRadius: '8px', border: '1.5px solid', borderColor: c('bone'), color: c('bone'),
    boxSize: { base: '40px', md: '44px' }, transition: `opacity .25s ${EASE}, transform .25s ${EASE}`,
    _disabled: { opacity: 0.3, cursor: 'default', borderColor: c('amberLight') },
    _focusVisible: { outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' },
    sx: fine({ '&:not(:disabled):hover': { transform: 'translateY(-2px)' } }),
  }

  return (
    <Box ref={rootRef} id="clubes" mt={{ base: 14, lg: 20 }} overflow="clip" fontFamily={FONT}>
      <Flex align="flex-end" justify="space-between" gap="20px" mb={{ base: '26px', md: '40px' }}>
        <Box>
          <Text fontFamily="mono" fontSize="10px" letterSpacing=".28em" textTransform="uppercase" color={c('bone')}>Trayectoria</Text>
          <Heading as="h3" fontFamily="heading" fontWeight={700} fontSize={{ base: '4xl', lg: '5xl' }} lineHeight={1} color={c('amber')}>Clubes</Heading>
        </Box>
        <Flex gap="10px">
          <IconButton {...arrow} aria-label="Clubes anteriores" isDisabled={edge.start} onClick={() => step(-1)} icon={<Arrow d="M10 3 5 8l5 5" />} />
          <IconButton {...arrow} aria-label="Clubes siguientes" isDisabled={edge.end} onClick={() => step(1)} icon={<Arrow d="m6 3 5 5-5 5" />} />
        </Flex>
      </Flex>

      <Flex
        ref={railRef} role="list" tabIndex={0} aria-label="Clubes de su carrera" onScroll={update} onKeyDown={onKey}
        gap={`${GAP}px`} overflowX="auto" pt="4px" px="2px" pb="6px" mx="-2px"
        sx={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}
        _focusVisible={{ outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' }}
      >
        {clubs.map((club, k) => <Fixture key={club.name} club={club} k={k} total={clubs.length} />)}
      </Flex>

      <Box aria-hidden="true" mt="22px" h="2px" bg={c('amberLight')} position="relative" overflow="hidden">
        <Box position="absolute" inset={0} bg={c('dorado')} transformOrigin="left" transition={`transform .3s ${EASE}`} style={{ transform: `scaleX(${edge.p})` }} />
      </Box>
    </Box>
  )
}

export default ClubsFichas

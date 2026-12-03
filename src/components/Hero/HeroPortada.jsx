import { useRef, useEffect } from 'react'
import { Box, Flex, Grid, Heading, Image, Link, Text } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'
import useMatches from '../../hooks/useMatches'
import { teamCode as code, shieldOf } from '../../utils/matches'
import { FONT, EASE, c, fine } from '../../utils/ui'
import heroPhoto from '@assets/hero-portada.webp'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

// Hero "Portada de revista" (kit claro C5, ajustado para JP):
// texto a la izquierda como la tapa de una revista (cabecera, frase, nombre
// en dos renglones, tres números y el matchbox de último / próximo partido)
// y la foto de cancha a la derecha. En mobile la foto va arriba y el texto abajo.
// Los colores salen del tema (brand.*), así sigue a PALETTE de theme.js.

const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

const blink = keyframes`50% { opacity: 0.25 }`

function Crest({ team }) {
  const src = shieldOf(team)
  const size = { base: '24px', mob: '34px' }
  if (src) return <Image src={src} alt={`Escudo de ${team.name}`} boxSize={size} objectFit="contain" />
  return (
    <Box as="i" aria-hidden="true" boxSize={size} display="grid" placeItems="center" borderRadius="full" border="1px solid" borderColor={c('amberLight')}
      fontStyle="normal" fontWeight={700} fontSize="14px" color={c('gray')}>
      {(team?.name || '?').charAt(0)}
    </Box>
  )
}

function Ticket({ kind, match }) {
  if (!match) return null
  const last = kind === 'last'
  const score = last && isNum(match.homeScore) && isNum(match.awayScore)
  const abbr = { fontSize: { base: '10px', mob: '13px' }, fontWeight: 700, letterSpacing: { base: '.04em', mob: '.1em' }, color: c('bone'), display: { base: 'none', xs: 'block' } }
  return (
    <Box
      px={{ base: '10px', mob: '16px' }} pt={{ base: '10px', mob: '12px' }} pb={{ base: '12px', mob: '14px' }} minW={0}
      borderLeft={last ? 'none' : '1px solid'} borderColor={c('amberLight')} bg={last ? 'transparent' : c('bgRef')}
    >
      <Flex as="header" justify="space-between" align="center" gap={2} color={c('gray')} whiteSpace="nowrap" fontWeight={700} textTransform="uppercase" fontSize={{ base: '8px', mob: '10px' }} letterSpacing={{ base: '.14em', mob: '.22em' }}>
        <Text
          as="b" color={last ? c('amber') : c('dorado')}
          _before={last ? undefined : { content: '""', display: 'inline-block', w: '6px', h: '6px', borderRadius: 'full', bg: c('dorado'), mr: '6px', verticalAlign: '1px', animation: `${blink} 1.4s infinite` }}
        >
          {last ? 'Último' : 'Próximo'}
        </Text>
        <span>{match.date}</span>
      </Flex>
      <Grid templateColumns={{ base: 'auto auto auto', xs: 'auto 1fr auto 1fr auto' }} justifyContent={{ base: 'space-between', xs: 'stretch' }} alignItems="center" gap={{ base: '5px', mob: '8px' }} mt={{ base: '8px', mob: '10px' }}>
        <Crest team={match.home} />
        <Text sx={abbr}>{code(match.home?.name)}</Text>
        {score ? (
          <Text as="strong" fontSize={{ base: '18px', mob: '26px' }} fontWeight={700} lineHeight={1} color={c('bone')} whiteSpace="nowrap" sx={{ fontVariantNumeric: 'tabular-nums' }}
            aria-label={`${match.home.name} ${match.homeScore}, ${match.away.name} ${match.awayScore}`}>
            {match.homeScore}<Box as="span" color={c('gray')} mx="4px">-</Box>{match.awayScore}
          </Text>
        ) : (
          <Text as="em" fontStyle="normal" fontSize={{ base: '10px', mob: '12px' }} fontWeight={700} letterSpacing={{ base: '.08em', mob: '.16em' }} color={c('dorado')}>VS</Text>
        )}
        <Text sx={abbr} textAlign="right">{code(match.away?.name)}</Text>
        <Crest team={match.away} />
      </Grid>
      <Text as="small" display="block" mt={{ base: '6px', mob: '8px' }} fontSize={{ base: '8px', mob: '10px' }} letterSpacing={{ base: '.08em', mob: '.14em' }} textTransform="uppercase" color={c('gray')} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
        {[match.competition, last ? 'Final' : match.stadium].filter(Boolean).join(' · ')}
      </Text>
    </Box>
  )
}

const season = (label) => playerData.seasonStats.find((s) => s.label === label)?.value

function Stat({ value, text, accent }) {
  return (
    <Box borderTop="1px solid" borderColor={c('amberLight')} pt="12px">
      <Text as="b" display="block" fontSize={{ base: '30px', tab: '46px' }} fontWeight={700} lineHeight={1} color={accent ? c('dorado') : c('amber')}>{value}</Text>
      <Text as="small" display="block" mt="6px" fontSize={{ base: '9px', tab: '11px' }} letterSpacing={{ base: '.06em', tab: '.12em' }} textTransform="uppercase" color={c('gray')} lineHeight={1.4}>{text}</Text>
    </Box>
  )
}

export default function HeroPortada() {
  const rootRef = useRef(null)
  const { matches } = useMatches()
  const year = new Date().getFullYear()
  const surname = [playerData.fullName, playerData.fullName2].filter(Boolean).join(' ')

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-rv]', { y: 28, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.15 })
      gsap.from('[data-photo]', { scale: 1.1, opacity: 0, duration: 2, ease: 'expo.out' })
      gsap.from('[data-seam]', { scaleY: 0, duration: 1, ease: 'expo.out', delay: 0.4 })
    }, rootRef)
    return () => mm.revert()
  }, [])

  return (
    <Grid
      as="section"
      id="hero"
      ref={rootRef}
      position="relative"
      h="calc(100 * var(--sv))"
      minH={{ base: '760px', tab: '640px' }}
      overflow="clip"
      bg={c('brown')}
      color={c('bone')}
      fontFamily={FONT}
      templateColumns={{ base: '1fr', tab: '1fr 46%' }}
      templateRows={{ base: '52% 48%', tab: 'none' }}
      sx={{ '--sv': '1vh', '@supports (height: 1svh)': { '--sv': '1svh' } }}
    >
      {/* Texto */}
      <Flex
        direction="column" justify="space-between" position="relative" zIndex={5} minW={0}
        gridRow={{ base: 2, tab: 'auto' }}
        pt={{ base: '28px', tab: '100px' }} pb={{ base: '22px', tab: '50px' }} pl={{ base: '20px', tab: '60px' }} pr={{ base: '20px', tab: '70px' }}
        sx={{ '@media (max-height: 780px) and (min-width: 821px)': { pt: '84px', pb: '36px' } }}
      >
        <Box>
          <Flex data-rv display={{ base: 'none', tab: 'flex' }} justify="space-between" align="center" borderBottom="2px solid" borderColor={c('amber')} pb="12px" color={c('amber')} fontSize="11px" fontWeight={700} letterSpacing=".28em" textTransform="uppercase">
            <span>{playerData.displayName} {playerData.fullName2} · Edición {year}</span>
            <Text as="span" color={c('gray')} fontWeight={500}>N.º {playerData.number}</Text>
          </Flex>

          <Text data-rv mt={{ base: 0, tab: '26px' }} fontSize={{ base: '10px', tab: '13px' }} fontWeight={700} letterSpacing=".3em" textTransform="uppercase" color={c('dorado')}
            sx={{ '@media (max-height: 780px) and (min-width: 821px)': { mt: '16px' } }}>
            El {playerData.number} que desborda
          </Text>

          <Heading data-rv as="h1" mt="10px" fontFamily="inherit" fontWeight={700} textTransform="uppercase" lineHeight={0.82} color={c('amber')}>
            <Text as="span" display="block" fontWeight={500} color={c('bone')}
              fontSize={{ base: '8vw', tab: 'clamp(40px,5vw,84px)' }}
              sx={{ '@media (max-height: 780px) and (min-width: 821px)': { fontSize: 'clamp(34px,4vw,64px)' } }}>
              {playerData.name}
            </Text>
            <Text as="span" display="block" ml="-.05em" whiteSpace={{ base: 'nowrap', tab: 'normal' }}
              fontSize={{ base: '12.5vw', tab: 'clamp(72px,8.6vw,156px)' }}
              sx={{ '@media (max-height: 780px) and (min-width: 821px)': { fontSize: 'clamp(64px,7.4vw,120px)' } }}>
              {surname}
            </Text>
          </Heading>

          <Grid data-rv templateColumns="repeat(3, 1fr)" gap={{ base: '12px', tab: '22px' }} mt={{ base: '16px', tab: '28px' }}>
            <Stat value={season('Partidos')} text="Partidos en la temporada" />
            <Stat value={season('Goles')} text={`Goles con la camiseta ${playerData.number}`} accent />
            <Stat value={season('Valoración')} text="Valoración promedio" />
          </Grid>

          <Text data-rv display="none" mt="26px" maxW="460px" color={c('gray')} fontSize="15px" lineHeight={1.6} fontWeight={300}
            sx={{ '@media (min-width: 821px) and (min-height: 861px)': { display: 'block' } }}>
            {playerData.bio}
          </Text>
        </Box>

        <Box>
          <Grid data-rv role="group" aria-label="Partidos" templateColumns="1fr 1fr" border="1px solid" borderColor={c('amberLight')} borderRadius="6px" overflow="hidden" mt={{ base: '16px', tab: '22px' }}>
            <Ticket kind="last" match={matches.last} />
            <Ticket kind="next" match={matches.next} />
          </Grid>

          <Flex data-rv align="center" justify="space-between" gap="20px" mt={{ base: '16px', tab: '26px' }}>
            <Flex align="center" gap="12px" fontSize={{ base: '10px', tab: '12px' }} fontWeight={500} letterSpacing=".12em" textTransform="uppercase">
              <Image src={playerData.logoCurrentClub} alt="" h={{ base: '30px', tab: '40px' }} w="auto" />
              <span>
                {playerData.currentClub}
                <Text as="em" fontStyle="normal" display="block" color={c('gray')} fontSize="10px" letterSpacing=".2em">{playerData.position} · {playerData.nationality}</Text>
              </span>
            </Flex>
            <Link
              href="#videos" bg={c('dorado')} color="#fff" borderRadius="4px" fontWeight={700} letterSpacing=".2em" textTransform="uppercase" whiteSpace="nowrap" textDecoration="none"
              fontSize={{ base: '10px', tab: '12px' }} px={{ base: '16px', tab: '24px' }} py={{ base: '12px', tab: '15px' }}
              _hover={{ textDecoration: 'none', color: '#fff' }}
              _focusVisible={{ outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '3px' }}
              sx={{ ...fine({ transition: `transform .25s ${EASE}`, '&:hover': { transform: 'translateY(-2px)' } }) }}
            >
              Ver jugadas
            </Link>
          </Flex>
        </Box>
      </Flex>

      {/* Foto */}
      <Box
        position="relative" overflow="hidden" bg={c('brownDark')}
        gridColumn={{ base: 1, tab: 2 }} gridRow={{ base: 1, tab: 'auto' }}
        _after={{ content: '""', position: 'absolute', inset: 0, bg: 'linear-gradient(0deg, #0A1A3B99 0%, transparent 30%)' }}
      >
        <Image
          data-photo src={heroPhoto} fetchpriority="high"
          alt={`${playerData.shortName} conduce la pelota con la camiseta ${playerData.number} de ${playerData.currentClub}`}
          position="absolute" inset={0} w="100%" h="100%" objectFit="cover" objectPosition={{ base: '60% 50%', tab: '58% 50%' }}
        />
      </Box>

      {/* Costura con el texto vertical (horizontal en mobile) */}
      <Flex
        data-seam aria-hidden="true" position="absolute" zIndex={4} align="center" justify="center" bg={c('dorado')} color="#fff"
        top={{ base: '52%', tab: 0 }} bottom={{ base: 'auto', tab: 0 }} left={{ base: 0, tab: '54%' }} right={{ base: 0, tab: 'auto' }}
        w={{ base: 'auto', tab: '44px' }} h={{ base: '30px', tab: 'auto' }} mt={{ base: '-15px', tab: 0 }} ml={{ base: 0, tab: '-22px' }}
        transformOrigin={{ base: 'left', tab: 'top' }}
      >
        <Text
          as="span" fontWeight={700} textTransform="uppercase" whiteSpace="nowrap"
          fontSize={{ base: '9px', tab: '11px' }} letterSpacing={{ base: '.3em', tab: '.4em' }}
          sx={{ writingMode: { base: 'horizontal-tb', tab: 'vertical-rl' }, transform: { base: 'none', tab: 'rotate(180deg)' } }}
        >
          {playerData.position} · {playerData.currentClub} · Temporada {year}
        </Text>
      </Flex>
    </Grid>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Box, Flex, Grid, IconButton, Image, Link, Text } from '@chakra-ui/react'
import { FaInstagram } from 'react-icons/fa'
import { playerData } from '../../data/playerData'
import useMatches from '../../hooks/useMatches'
import { teamCode, shieldOf } from '../../utils/matches'
import { FONT, EASE, c, fine } from '../../utils/ui'

// Navbar "Cajón con partido" (kit claro C6, elegido para JP):
// barra con el dorsal en círculo, apellido, posición y club, "Contacto" y un botón
// hamburguesa. El botón abre un cajón desde la derecha con las secciones numeradas
// (marca la activa), el próximo partido con escudos y botones a las redes.
// Transparente arriba y con fondo al bajar. Los colores salen del tema (brand.*).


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
  if (src) return <Image src={src} alt={`Escudo de ${team.name}`} boxSize="42px" objectFit="contain" />
  return <Box as="i" aria-hidden="true" boxSize="42px" borderRadius="full" bg="rgba(255,255,255,0.15)" display="grid" placeItems="center" fontStyle="normal" fontSize="18px">{(team?.name || '?').charAt(0)}</Box>
}

const caps = { textTransform: 'uppercase', fontWeight: 500 }
const Kicker = ({ children }) => <Text fontSize="10px" letterSpacing=".3em" opacity={0.65} mb="12px" sx={caps}>{children}</Text>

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

  const dur = `.7s ${EASE}`
  const bars = (i) => ({
    position: 'absolute', left: i === 2 ? (open ? '15px' : '23px') : '15px', right: '15px', h: '2px', bg: 'currentColor', borderRadius: '2px',
    transition: `transform .5s ${EASE}, opacity .3s`,
    transform: i === 1 ? (open ? 'rotate(45deg)' : 'translateY(-6px)') : i === 2 ? (open ? 'rotate(-45deg)' : 'translateY(6px)') : 'none',
    opacity: i === 3 && open ? 0 : 1,
  })

  return (
    <>
      <Flex
        as="header" position="fixed" top={0} left={0} right={0} zIndex={1003} align="center" justify="space-between"
        px={{ base: '16px', lg: '48px' }} py={{ base: scrolled ? '10px' : '12px', lg: scrolled ? '12px' : '18px' }}
        color={open ? '#fff' : c('bone')} fontFamily={FONT}
        bg={scrolled && !open ? c('dark3') : 'transparent'} backdropFilter={scrolled && !open ? 'blur(14px) saturate(140%)' : 'none'}
        boxShadow={scrolled && !open ? `0 1px 0 ${c('amberLight')}` : 'none'}
        transition={`background .45s ${EASE}, box-shadow .45s ${EASE}, padding .45s ${EASE}`}
      >
        <Link href="#hero" onClick={(e) => click(e, '#hero')} aria-label={`Inicio · ${playerData.shortName}`} display="flex" alignItems="center" gap="12px" color="inherit" _hover={{ textDecoration: 'none' }}>
          <Box as="b" boxSize="44px" borderRadius="full" bg={c('dorado')} color="#fff" display="grid" placeItems="center" fontSize="18px" fontWeight={700}>{playerData.number}</Box>
          <Box display={{ base: 'none', md: 'block' }} fontWeight={700} fontSize="14px" letterSpacing=".12em" lineHeight={1.1} textTransform="uppercase">
            {surname}
            <Text as="small" display="block" mt="2px" fontSize="10px" letterSpacing=".2em" opacity={0.7} sx={caps}>{playerData.position} · {playerData.currentClub}</Text>
          </Box>
        </Link>

        <Flex align="center" gap="14px">
          <Link
            href="#contact" onClick={(e) => click(e, '#contact')} display={{ base: 'none', md: 'block' }} color="inherit" fontSize="11px" letterSpacing=".2em" px="18px" py="12px"
            border="1.5px solid currentColor" borderRadius="full" opacity={open ? 0 : 1} pointerEvents={open ? 'none' : 'auto'} transition="background .3s, color .3s, opacity .3s" sx={caps}
            _hover={{ textDecoration: 'none' }}
            __css={fine({ '&:hover': { bg: c('dorado'), color: '#fff', borderColor: c('dorado') } })}
          >
            Contacto
          </Link>
          <IconButton
            ref={btnRef} type="button" variant="unstyled" display="grid" placeItems="center" minW={0} position="relative" boxSize="52px" borderRadius="14px"
            bg={open ? '#fff' : c('dorado')} color={open ? c('orangeDark') : '#fff'}
            transition={`background .3s ${EASE}, color .3s ${EASE}, transform .14s ${EASE}`} _active={{ transform: 'scale(0.96)' }}
            aria-expanded={open} aria-controls="nv-drawer" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setOpen((v) => !v)}
            icon={<Box as="span"><Box as="i" sx={bars(1)} /><Box as="i" sx={bars(3)} /><Box as="i" sx={bars(2)} /></Box>}
          />
        </Flex>
      </Flex>

      {/* Fondo que oscurece la página */}
      <Box
        position="fixed" inset={0} zIndex={1001} bg="rgba(5,12,26,0.6)" aria-hidden="true" onClick={() => setOpen(false)}
        opacity={open ? 1 : 0} visibility={open ? 'visible' : 'hidden'} transition={open ? `opacity .5s ${EASE}` : `opacity .5s ${EASE}, visibility 0s .5s`}
      />

      {/* Cajón */}
      <Flex
        as="aside" id="nv-drawer" role="dialog" aria-modal="true" aria-label="Menú" aria-hidden={!open}
        position="fixed" top={0} right={0} bottom={0} zIndex={1002} w="min(480px, 100%)" bg={c('orangeDark')} color="#fff" fontFamily={FONT}
        direction="column" overflowY="auto" overflowX="hidden" px={{ base: '22px', md: '40px' }} pt={{ base: '86px', md: '100px' }} pb={{ base: '22px', md: '32px' }}
        transform={open ? 'none' : 'translateX(102%)'} visibility={open ? 'visible' : 'hidden'} transition={open ? `transform ${dur}` : `transform ${dur}, visibility 0s .7s`}
        sx={{ '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }}
      >
        <Text as="span" aria-hidden="true" position="absolute" right="-30px" top="40px" fontWeight={700} lineHeight={0.8} fontSize={{ base: '260px', md: '340px' }} opacity={0.07} pointerEvents="none">
          {playerData.number}
        </Text>
        <Kicker>Secciones</Kicker>
        <Box as="nav" aria-label="Principal">
          {LINKS.map((l, i) => (
            <Flex
              key={l.href} as="a" href={l.href} tabIndex={open ? 0 : -1} onClick={(e) => click(e, l.href)} aria-current={active === l.href ? 'true' : undefined}
              align="center" justify="space-between" py={{ base: '11px', md: '12px' }} borderBottom="1px solid rgba(255,255,255,0.18)" color="#fff" textDecoration="none"
              fontWeight={700} lineHeight={1} fontSize={{ base: '32px', md: '38px' }} textTransform="uppercase"
              opacity={open ? 1 : 0} transform={open ? 'none' : 'translateX(40px)'} transition={`transform .7s ${EASE} ${open ? 0.12 + i * 0.05 : 0}s, opacity .5s ${EASE} ${open ? 0.12 + i * 0.05 : 0}s`}
              _focusVisible={{ outline: '2px solid #fff', outlineOffset: '2px' }}
              _before={active === l.href ? { content: '""', w: '10px', h: '10px', borderRadius: 'full', bg: '#fff', mr: '12px', flexShrink: 0 } : undefined}
              sx={fine({ '&:hover [data-label]': { transform: 'translateX(10px)' } })}
            >
              <Text as="span" data-label flex={1} transition={`transform .4s ${EASE}`}>{l.label}</Text>
              <Text as="small" fontSize="11px" letterSpacing=".2em" opacity={active === l.href ? 1 : 0.6} sx={caps}>{String(i + 1).padStart(2, '0')}</Text>
            </Flex>
          ))}
        </Box>

        <Box mt="auto" pt="28px" position="relative">
          {next && (
            <>
              <Kicker>Próximo partido{next.competition ? ` · ${next.competition}` : ''}</Kicker>
              <Grid
                templateColumns="1fr auto 1fr" alignItems="center" gap="10px" bg="rgba(255,255,255,0.08)" border="1px solid rgba(255,255,255,0.16)" borderRadius="16px" p="16px"
                opacity={open ? 1 : 0} transform={open ? 'none' : 'translateY(20px)'} transition={`transform .7s ${EASE} .35s, opacity .5s ${EASE} .35s`}
              >
                {[next.home, next.away].map((team, k) => (
                  <Flex key={k} direction="column" align="center" gap="6px" fontSize="11px" letterSpacing=".14em" gridColumn={k ? 3 : 1} gridRow={1} sx={caps} fontWeight={700}>
                    <Crest team={team} />{teamCode(team?.name)}
                  </Flex>
                ))}
                <Box gridColumn={2} gridRow={1} textAlign="center" fontSize="11px" letterSpacing=".16em" opacity={0.85} sx={caps}>
                  {next.date}
                  <Text as="b" display="block" fontSize="28px" fontWeight={700} letterSpacing=".04em" my="2px">VS</Text>
                  {next.stadium}
                </Box>
              </Grid>
            </>
          )}
          <Flex gap="10px" mt="16px" opacity={open ? 1 : 0} transition="opacity .5s .45s">
            {[ig && { l: 'Instagram', u: ig.url, icon: <FaInstagram aria-hidden="true" /> }, tm && { l: 'Transfermarkt', u: tm.url, icon: tm.image && <Image src={tm.image} alt="" boxSize="16px" /> }].filter(Boolean).map((b) => (
              <Link
                key={b.l} href={b.u} isExternal tabIndex={open ? 0 : -1} flex={1} display="flex" alignItems="center" justifyContent="center" gap="8px" p="12px" borderRadius="12px" bg="#fff" color="#0B2C94"
                fontSize="11px" fontWeight={700} letterSpacing=".14em" textTransform="uppercase" transition={`transform .14s ${EASE}`} _active={{ transform: 'scale(0.97)' }} _hover={{ textDecoration: 'none' }}
              >
                {b.icon} {b.l}
              </Link>
            ))}
          </Flex>
        </Box>
      </Flex>
    </>
  )
}

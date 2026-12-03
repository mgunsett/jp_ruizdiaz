import { useEffect, useRef } from 'react'
import { Box, Flex, Grid, Heading, Image, Link, List, ListItem, Text } from '@chakra-ui/react'
import { FaInstagram } from 'react-icons/fa'
import { FiArrowUpRight } from 'react-icons/fi'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playerData } from '../../data/playerData'
import { FONT, EASE, c, fine, vh } from '../../utils/ui'

gsap.registerPlugin(ScrollTrigger)

const focus = { outline: '2px solid', outlineColor: c('dorado'), outlineOffset: '2px' }
const caps = { fontWeight: 700, textTransform: 'uppercase' }

function Row({ r }) {
  const logo = { boxSize: { base: '56px', md: vh(56, 10, 72) }, borderRadius: 'full', bg: c('brown'), display: 'grid', placeItems: 'center', overflow: 'hidden' }
  return (
    <ListItem data-rv>
      <Grid
        as="a" href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`${r.role}: ${r.name} (${r.handle}), abre Instagram`}
        templateColumns={{ base: '56px 1fr', md: 'auto 1fr auto' }} gap={{ base: '16px', md: '24px' }} alignItems="center" py={vh(14, 3.2, 26)}
        borderBottom="1px solid" borderColor={c('amberLight')} color={c('bone')} textDecoration="none" transition={`transform 220ms ${EASE}`} _focusVisible={focus}
        sx={fine({ '&:hover': { transform: 'translateX(14px)' }, '&:hover [data-cta]': { bg: c('dorado'), color: '#fff' } })}
      >
        <Box {...logo} color={c('dorado')} fontSize={{ base: '24px', md: '30px' }}>
          {r.isIg ? <FaInstagram aria-hidden="true" /> : r.image ? <Image src={r.image} alt="" boxSize="80%" objectFit="contain" /> : null}
        </Box>
        <Box>
          <Text fontSize="11px" letterSpacing=".22em" color={c('dorado')} sx={caps}>{r.role}</Text>
          <Heading as="h3" mt="4px" fontFamily="inherit" fontWeight={500} textTransform="uppercase" lineHeight={1} fontSize={{ base: '26px', lg: 'clamp(26px, min(2.8vw, calc(6 * var(--sv, 1vh))), 34px)' }}>{r.name}</Heading>
          <Text mt="6px" fontSize="14px" color={c('gray')}>{[r.handle].filter(Boolean).join(' · ')}</Text>
        </Box>
        <Flex gridColumn={{ base: 2, md: 'auto' }} align="center" gap="10px" fontSize="13px" letterSpacing=".16em" color={c('dorado')} whiteSpace="nowrap" sx={caps}>
          <Box
            as="i" data-cta aria-hidden="true" boxSize="44px" borderRadius="full" border="1.5px solid" borderColor={c('dorado')} display="grid" placeItems="center" fontSize="18px" fontStyle="normal"
            transition={`background 200ms ease, color 200ms ease, transform 140ms ${EASE}`}
          >
            <FiArrowUpRight />
          </Box>
        </Flex>
      </Grid>
    </ListItem>
  )
}

export function ContactSection() {
  const ref = useRef(null)
  const ig = playerData.socialMedia.find((s) => s.label === 'Instagram')
  const tm = playerData.socialMedia.find((s) => /transfermarkt/i.test(s.label))
  const first = playerData.shortName.split(' ')[0]

  const rows = [
    ...playerData.contact.map((x) => ({ role: x.title, name: x.label, handle: x.handle, url: x.url, for: x.for, image: x.image })),
    ig && { role: `personal`, name: 'Instagram', handle: ig.handle, url: ig.url, for: 'Saludos, prensa y colaboraciones', isIg: true },
  ].filter(Boolean)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from('[data-rv]', {
        y: 16, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 75%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <Box as="section" id="contact" ref={ref} bg="brand.dark" fontFamily={FONT} px={{ base: 5, lg: 10 }} py={{ base: vh(48, 8, 64), lg: vh(40, 8, 96) }}>
      <Grid maxW="1400px" mx="auto" templateColumns={{ base: 'minmax(0,1fr)', lg: 'minmax(0,1fr) minmax(0,1.6fr)' }} gap={{ base: '28px', lg: '60px' }}>
        <Box data-rv>
          <Text fontSize="11px" letterSpacing=".24em" color={c('dorado')} sx={caps}>Redes</Text>
          <Heading as="h2" fontFamily="inherit" fontWeight={700} textTransform="uppercase" lineHeight={0.9} color={c('amber')} fontSize={{ base: '56px', lg: 'clamp(40px, min(5.4vw, calc(11 * var(--sv, 1vh))), 84px)' }}>
            Contacto
          </Heading>
          
          {tm && (
            <Flex mt={vh(16, 4, 28)} wrap="wrap" gap="10px">
              <Link
                href={tm.url} isExternal display="flex" alignItems="center" gap="8px" fontSize="13px" letterSpacing=".14em" color={c('dorado')} border="1.5px solid" borderColor={c('dorado')}
                px="16px" py="11px" borderRadius="full" transition={`transform 140ms ${EASE}, background 200ms ease, color 200ms ease`} sx={caps}
                _active={{ transform: 'scale(0.97)' }} _hover={{ textDecoration: 'none' }} _focusVisible={focus}
                __css={fine({ '&:hover': { bg: c('dorado'), color: '#fff' } })}
              >
                {tm.image && <Image src={tm.image} alt="" boxSize="16px" />}Transfermarkt <FiArrowUpRight aria-hidden="true" />
              </Link>
            </Flex>
          )}
        </Box>

        <List borderTop="1px solid" borderColor={c('amberLight')}>
          {rows.map((r) => <Row key={r.url} r={r} />)}
        </List>
      </Grid>
    </Box>
  )
}

export default ContactSection

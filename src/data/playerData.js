import { FaInstagram, FaEnvelope } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { IoMdStats } from 'react-icons/io'

//Hero
import polaco1 from '@assets/polaco1.webp'

import argentina from '@assets/argentina.webp'
import universitario from '@assets/escudo_univ.webp'
//Escudos trayectoria
import escudoCentralCordoba from '@assets/escudos/escudo_centralcordoba.webp'
import escudoBelgrano from '@assets/escudos/escudo_belgrano.webp'
import escudoBrown from '@assets/escudos/escudo_brown.webp'
import escudoCae from '@assets/escudos/escudo_cae.webp'
import escudoDelfin from '@assets/escudos/escudo_delfin.webp'
import escudoFerro from '@assets/escudos/escudo_ferro.webp'
//Gallery
import image1 from '@assets/gallery/image1.webp'
import image2 from '@assets/gallery/image2.webp'
import image3 from '@assets/gallery/image3.webp'
import image4 from '@assets/gallery/image4.webp'
import image5 from '@assets/gallery/image5.webp'
import image6 from '@assets/gallery/image6.webp'
import image7 from '@assets/gallery/image7.webp'
import image8 from '@assets/gallery/image8.webp'
import image9 from '@assets/gallery/image9.webp'
import image10 from '@assets/gallery/image10.webp'
import image12 from '@assets/gallery/image12.webp'
import image13 from '@assets/gallery/image13.webp'
import image14 from '@assets/gallery/image14.webp'
//Prensa
import logo1 from '@assets/logos/logo1.webp'
import logo2 from '@assets/logos/logo2.webp'
import logo3 from '@assets/logos/logo3.webp'
//Redes
import transfermkt from '@assets/contact2.svg'
import ledsports from '@assets/contact3.webp'
import moon from '@assets/contact4.webp'


const name = 'JUAN PABLO'
const fullName = 'RUIZ'
const fullName2 = 'GOMEZ'

export const playerData = {
  name,
  fullName,
  fullName2,
  initials: `${name[0]}${fullName[0]}`,
  displayName: `${name} ${fullName}`,
  shortName: 'Juan Pablo Ruiz Gomez',
  bio: 'Extremo derecho argentino, nacido en Buenos Aires. Debutó en Brown de Adrogué y pasó por Estudiantes, Central Córdoba, Belgrano, Ferro y Delfín. Hoy juega en Emelec.',
  number: 19,
  position: 'Extremo Derecho',
  positionShort: 'ED',
  nationality: 'Argentina',
  nationalityFlag: argentina,
  age: 32,
  height: '1.69m',
  weight: '72kg',
  foot: 'Derecho',
  birthDate: '10 / 01 / 1994',
  birthPlace: 'Buenos Aires, Argentina',
  currentClub: 'Emelec',
  logoCurrentClub: universitario,
  image: polaco1,
  

  stats: [
    { label: 'Velocidad',      value: 90 },
    { label: 'Tiros',     value: 78 },
    { label: 'Regate',         value: 86 },
    { label: 'Pases Completos',    value: 68 },
    { label: 'Presión Alta',   value: 87 },
    { label: 'Visión de Juego',value: 80 },
  ],

  seasonStats: [
    { label: 'Partidos',    value: 45 },
    { label: 'Goles',       value: 5 },
    { label: 'Pases', value: 786 },
    { label: 'Tiros al arco', value: 19  },
    { label: 'Min / Part.', value: "2,570'" },
    { label: 'Valoración', value: 7.6  },

  ],

  clubs: [
    {
      name:    'Emelec',
      country: 'Ecuador',
      years:   '2024 — Actualidad',
      logo:    universitario,
      titles:  [],
      info:    '',
    },
    {
      name:    'Delfín SC',
      country: 'Ecuador',
      years:   '2023',
      logo:    escudoDelfin,
      titles:  [],
      info:    'Préstamo',
    },
    {
      name:    'Ferro Carril Oeste',
      country: 'Argentina',
      years:   '2022',
      logo:    escudoFerro,
      titles:  [],
      info:    '',
    },
    {
      name:    'Belgrano',
      country: 'Argentina',
      years:   '2021',
      logo:    escudoBelgrano,
      titles:  [],
      info:    'Préstamo',
    },
    {
      name:    'Estudiantes (BA)',
      country: 'Argentina',
      years:   '2017 — 2018 / 2019 — 2020',
      logo:    escudoCae,
      titles:  [],
      info:    '',
    },
    {
      name:    'Central Córdoba (SdE)',
      country: 'Argentina',
      years:   '2019 — 2020',
      logo:    escudoCentralCordoba,
      titles:  [],
      info:    '',
    },
    {
      name:    'Brown de Adrogué',
      country: 'Argentina',
      years:   '2015 — 2017',
      logo:    escudoBrown,
      titles:  [],
      info:    '',
    },
  ],

  videos: [
    {
      id: 'v1',
      instagramId: 'Da37bI7R0h8',
      title: 'Gol vs Machala 2026',
      fullTitle: 'Juan Pablo Ruiz Gomez | Jugadas destacadas 2026',
      season: 'Gol vs Machala 2026',
      league: 'LIGA 1 2026',
      thumbnail: image1,
      cover: image1,
      category: 'Goles',
    },
    {
      id: 'v2',
      instagramId: 'DBcCYtnvRyF',
      title: 'Jugada Regate 2026',
      fullTitle: 'Juan Pablo Ruiz Gomez | Jugadas destacadas 2026',
      season: 'Jugada Regate 2026',
      league: 'LIGA 1 2026',
      thumbnail: image5,
      cover: image5,
      category: 'Highlights',
    },
    {
      id: 'v3',
      instagramId: 'DAP0Z4Cu8et',
      title: 'Gol temporada 24/25',
      fullTitle: 'Juan Pablo Ruiz Gomez | Asistencias y juego',
      season: 'Gol temporada 24/25',
      league: 'LIGA 1 2024',
      thumbnail: image2,
      cover: image2,
      category: 'Highlights',
    },
  ],



  // Galería: category = Partidos | Festejos | Equipo. Las primeras 4 son las que más se ven.
  gallery: [
    { id: 1, src: image10, alt: `${name} ${fullName} ${fullName2}: festeja de rodillas frente a la hinchada de Emelec`, caption: 'Emelec', category: 'Festejos', aspect: 'tall' },
    { id: 2, src: image1, alt: `${name} ${fullName} ${fullName2}: bajo las luces del estadio con la camiseta de Emelec`, caption: 'Emelec', category: 'Partidos', aspect: 'tall' },
    { id: 3, src: image6, alt: `${name} ${fullName} ${fullName2}: de espaldas con el 19, encara a un rival`, caption: 'Emelec', category: 'Partidos', aspect: 'tall' },
    { id: 4, src: image4, alt: `${name} ${fullName} ${fullName2}: sonríe en cancha con la camiseta alternativa de Emelec`, caption: 'Emelec', category: 'Festejos', aspect: 'tall' },
    { id: 5, src: image12, alt: `${name} ${fullName} ${fullName2}: conduce la pelota frente a la tribuna de Emelec`, caption: 'Emelec', category: 'Partidos', aspect: 'square' },
    { id: 6, src: image2, alt: `${name} ${fullName} ${fullName2}: disputa la pelota con un rival`, caption: 'Emelec', category: 'Partidos', aspect: 'tall' },
    { id: 7, src: image3, alt: `${name} ${fullName} ${fullName2}: arranca con la pelota frente a la tribuna`, caption: 'Emelec', category: 'Partidos', aspect: 'tall' },
    { id: 8, src: image5, alt: `${name} ${fullName} ${fullName2}: se lleva la pelota entre dos rivales`, caption: 'Emelec', category: 'Partidos', aspect: 'tall' },
    { id: 9, src: image8, alt: `${name} ${fullName} ${fullName2}: de espaldas con el 19 en el estadio de Emelec`, caption: 'Emelec', category: 'Partidos', aspect: 'tall' },
    { id: 10, src: image9, alt: `${name} ${fullName} ${fullName2}: avanza por la banda con el 19`, caption: 'Emelec', category: 'Partidos', aspect: 'tall' },
    { id: 11, src: image13, alt: `${name} ${fullName} ${fullName2}: controla la pelota con la camiseta alternativa`, caption: 'Emelec', category: 'Partidos', aspect: 'square' },
    { id: 12, src: image7, alt: `${name} ${fullName} ${fullName2}: foto del equipo titular de Emelec en la Copa Ecuador`, caption: 'Emelec', category: 'Equipo', aspect: 'tall' },
    { id: 13, src: image14, alt: `${name} ${fullName} ${fullName2}: previa de una jugada junto a un compañero`, caption: 'Emelec', category: 'Equipo', aspect: 'tall' },
  ],

  socialMedia: [
    {
      label: 'Instagram',
      icon: FaInstagram,
      iconBg: FaInstagram,
      handle: '@ruizgomezjp',
      url: 'https://www.instagram.com/ruizgomezjp/',
      hoverColor: '#E1306C',
      hoverGradient: 'insta-gradient',
    },
    {
      label: 'TransferMarkt',
      image: transfermkt,
      iconBg: IoMdStats,
      handle: '/juan-pablo-ruiz',
      url: 'https://www.transfermarkt.com.ar/juan-pablo-ruiz/profil/spieler/441856',
      hoverColor: '#2e73f2',
    },
  ],

  contact: [
    {
      title:      'Representante Deportivo',
      label:      'Moon Sports Group',
      image:       moon,
      handle:     '@moonsportsgroup_',
      url:        'https://www.instagram.com/moonsportsgroup_/',
      for:        'Clubes y transferencias',
      hoverColor: 'rgba(139,69,19,0.18)',
    },
    {
      title:      'Contacto Marketing',
      label:      'LED Sports Marketing',
      image: ledsports,
      handle:     '@_ledsports',
      url:        'https://www.instagram.com/_ledsports/',
      for:        'Marcas y acciones comerciales',
      hoverColor: 'rgba(212,168,75,0.18)',
    },
  ],
}

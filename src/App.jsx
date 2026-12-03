import { Routes, Route } from 'react-router-dom'
import { Box } from '@chakra-ui/react'
import NavbarCajon from './components/UI/NavbarCajon'
import HeroPortada from './components/Hero/HeroPortada'
import StatsSection from './components/Stats/StatsSection'
import VideosMazo from './components/Videos/VideosMazo'
import GalleryColumnas from './components/Gallery/GalleryColumnas'
import ContactDirectorio from './components/Contact/ContactDirectorio'
import FooterFirma from './components/UI/FooterFirma'
import AdminPage from './pages/AdminPage'

function Landing() {
  return (
    <Box as="main" bg="brand.dark" overflowX="hidden">
      <NavbarCajon />
      <HeroPortada />
      <Box position="relative" zIndex={21}>
        <StatsSection />
        <VideosMazo />
        <GalleryColumnas />
        <ContactDirectorio />
        <FooterFirma />
      </Box>
    </Box>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/"          element={<Landing />} />
      <Route path="/admin"     element={<AdminPage />} />
    </Routes>
  )
}

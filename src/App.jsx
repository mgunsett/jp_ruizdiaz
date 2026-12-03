import { Routes, Route } from 'react-router-dom'
import { Box } from '@chakra-ui/react'
import Navbar from './components/UI/Navbar'
import HeroPortada from './components/Hero/HeroPortada'
import StatsSection from './components/Stats/StatsSection'
import VideosMazo from './components/Videos/VideosMazo'
import GallerySection from './components/Gallery/GallerySection'
import ContactSection from './components/Contact/ContactSection'
import Footer from './components/UI/Footer'
import AdminPage from './pages/AdminPage'

function Landing() {
  return (
    <Box as="main" bg="brand.dark" overflowX="hidden">
      <Navbar />
      <HeroPortada />
      <Box position="relative" zIndex={21}>
        <StatsSection />
        <VideosMazo />
        <GallerySection />
        <ContactSection />
        <Footer />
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

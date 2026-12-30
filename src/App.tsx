import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import LandingPage from './pages/LandingPage'
import WelcomeIntro from './components/common/WelcomeIntro'
import InstallApp from './components/common/InstallApp'
import BottomNav from './components/layout/BottomNav'

const MatchingPage = lazy(() => import('./pages/MatchingPage'))
const ChatPage = lazy(() => import('./pages/ChatPage'))
const BotChatPage = lazy(() => import('./pages/BotChatPage'))
const FriendsPage = lazy(() => import('./pages/FriendsPage'))
const FacultyReviewsPage = lazy(() => import('./pages/FacultyReviewsPage'))
const AcademicCalendarPage = lazy(() => import('./pages/AcademicCalendarPage'))
const FacultyDirectoryPage = lazy(() => import('./pages/FacultyDirectoryPage'))
const ExplorePage = lazy(() => import('./pages/ExplorePage'))
const CgpaPage = lazy(() => import('./pages/CgpaPage'))
const CoverPagePage = lazy(() => import('./pages/CoverPagePage'))
const TransportPage = lazy(() => import('./pages/TransportPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const SafetyPage = lazy(() => import('./pages/SafetyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

/**
 * Route map grows phase by phase (see README roadmap):
 * /friends, /profile, /admin arrive with Phases 7-8.
 */
export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <WelcomeIntro />
        <InstallApp />
        <BottomNav />
        <Suspense fallback={<div className="min-h-svh bg-surface" aria-label="Loading" />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/matching" element={<MatchingPage />} />
            <Route path="/chat/:roomId" element={<ChatPage />} />
            <Route path="/bot" element={<BotChatPage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/faculty-reviews" element={<FacultyReviewsPage />} />
            <Route path="/academic-calendar" element={<AcademicCalendarPage />} />
            <Route path="/faculty-directory" element={<FacultyDirectoryPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/cgpa" element={<CgpaPage />} />
            <Route path="/cover-page" element={<CoverPagePage />} />
            <Route path="/transport" element={<TransportPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  )
}

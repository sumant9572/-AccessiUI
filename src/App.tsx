import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { AppProvider } from './context/AppContext'
import { AchievementsPage } from './pages/AchievementsPage'
import { ContrastPage } from './pages/ContrastPage'
import { DashboardPage } from './pages/DashboardPage'
import { GenerateReportPage } from './pages/GenerateReportPage'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { IssuesPage } from './pages/IssuesPage'
import { KeyboardPage } from './pages/KeyboardPage'
import { LearningPage, LessonPage } from './pages/LearningPage'
import { LoginPage } from './pages/LoginPage'
import { MotionPage } from './pages/MotionPage'
import { NewTestPage } from './pages/NewTestPage'
import { ReportPage } from './pages/ReportPage'
import { ResponsivePage } from './pages/ResponsivePage'
import { SettingsPage } from './pages/SettingsPage'
import { SignupPage } from './pages/SignupPage'
import { SimulatorPage } from './pages/SimulatorPage'
import { TypographyPage } from './pages/TypographyPage'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/"                   element={<HomePage />} />
            <Route path="/login"              element={<LoginPage />} />
            <Route path="/signup"             element={<SignupPage />} />
            <Route path="/dashboard"          element={<DashboardPage />} />
            <Route path="/test/new"           element={<NewTestPage />} />
            <Route path="/simulator"          element={<SimulatorPage />} />
            <Route path="/contrast"           element={<ContrastPage />} />
            <Route path="/keyboard"           element={<KeyboardPage />} />
            <Route path="/motion"             element={<MotionPage />} />
            <Route path="/typography"         element={<TypographyPage />} />
            <Route path="/responsive"         element={<ResponsivePage />} />
            <Route path="/issues/:id"         element={<IssuesPage />} />
            <Route path="/issues"             element={<IssuesPage />} />
            <Route path="/report/:id/generate" element={<GenerateReportPage />} />
            <Route path="/report/:id"         element={<ReportPage />} />
            <Route path="/report"             element={<ReportPage />} />
            <Route path="/history"            element={<HistoryPage />} />
            <Route path="/achievements"       element={<AchievementsPage />} />
            <Route path="/learning/:slug"     element={<LessonPage />} />
            <Route path="/learning"           element={<LearningPage />} />
            <Route path="/settings"           element={<SettingsPage />} />
            <Route path="*"                   element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

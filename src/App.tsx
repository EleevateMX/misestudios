import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import CoursePage from './pages/CoursePage'
import GuidePage from './pages/GuidePage'
import GuideEditor from './pages/GuideEditor'
import CourseEditor from './pages/CourseEditor'
import NotFound from './pages/NotFound'
import SetupNotice from './pages/SetupNotice'
import { IS_SUPABASE_CONFIGURED } from './lib/config'

export default function App() {
  if (!IS_SUPABASE_CONFIGURED) return <SetupNotice />

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/curso/nuevo" element={<CourseEditor />} />
          <Route path="/curso/:slug" element={<CoursePage />} />
          <Route path="/curso/:slug/editar" element={<CourseEditor />} />
          <Route path="/curso/:slug/nueva-guia" element={<GuideEditor />} />
          <Route path="/curso/:slug/:guideSlug" element={<GuidePage />} />
          <Route path="/curso/:slug/:guideSlug/editar" element={<GuideEditor />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}

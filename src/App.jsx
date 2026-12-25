import { useSelector } from 'react-redux'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import Login from '@/pages/Login'
import Home from '@/pages/Home'
import Me from '@/pages/Me'
import Agents from '@/pages/Agents'
import CreateAgent from '@/pages/CreateAgent'
import AgentChat from '@/pages/AgentChat'
import Integration from '@/pages/Integration'
import { selectUser } from '@/redux/userSlice'

function App() {
  const user = useSelector(selectUser)

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />
        <Route
          path="/login"
          element={user ? <Navigate to="/home" replace /> : <Login />}
        />
        <Route
          path="/home"
          element={user ? <Home /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/agents"
          element={user ? <Agents /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/agents/new"
          element={user ? <CreateAgent /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/agents/:id/chat"
          element={user ? <AgentChat /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/integration"
          element={user ? <Integration /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/me"
          element={user ? <Me /> : <Navigate to="/login" replace />}
        />
        <Route
          path="*"
          element={<Navigate to={user ? '/home' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App

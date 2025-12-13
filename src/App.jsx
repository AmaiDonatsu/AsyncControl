//import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { HashRouter, Routes, Route } from "react-router-dom";
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import ViteDemo from './pages/ViteDemo'
import Error404 from './pages/errors/Error404'
import Profile from './pages/Profile'
import './App.css'

import { Provider } from 'react-redux';
import { store } from './logic/redux/store';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}

const PublicRoute = ({ children }) => {
  const { user } = useAuth()
  return !user ? children : <Navigate to="/" />
}

function App() {
  return (
    <Provider store={store}>
      <HashRouter>
        <Routes>
          {/* Ruta protegida - Home */}
          <Route 
            path="/" 
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            } 
          />
          
          {/* Ruta pública - Login */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          
          {/* Ruta protegida - Perfil */}
          <Route 
            path="/profile" 
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } 
          />

          {/* Ruta demo de Vite */}
          <Route path="/demo" element={<ViteDemo />} />
          
          {/* Ruta 404 */}
          <Route path="*" element={<Error404 />} />
        </Routes>
      </HashRouter>
    </Provider>
  )
}

export default App

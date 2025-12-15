import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth, AuthProvider } from './context/AuthContext'; 

import Home from './pages/Home'
import Login from './pages/Login'
import ViteDemo from './pages/ViteDemo'
import Error404 from './pages/errors/Error404'
import Profile from './pages/Profile'
import './App.css'

import { Provider } from 'react-redux';
import { store } from './logic/redux/store';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth(); 
  
  if (loading) return <div>Cargando...</div>;

  return user ? children : <Navigate to="/login" replace />;
}

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Cargando...</div>;

  return !user ? children : <Navigate to="/" replace />;
}

function App() {
  return (
    <Provider store={store}>
      <AuthProvider> 
        <BrowserRouter>
          <Routes>
            <Route 
              path="/" 
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            
            <Route 
              path="/profile" 
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              } 
            />

            <Route path="/demo" element={<ViteDemo />} />
            
            <Route path="*" element={<Error404 />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  )
}

export default App
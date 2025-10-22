import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    
    const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };
  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.header}>
          <h1 style={styles.title}>Bienvenido a AsyncControl</h1>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Cerrar Sesión
          </button>
        </div>

        <div style={styles.card}>
          <h2 style={styles.subtitle}>Información del Usuario</h2>
          <div style={styles.userInfo}>
            <p>
              <strong>Email:</strong> {user?.email}
            </p>
            <p>
              <strong>UID:</strong> {user?.uid}
            </p>
            <p>
              <strong>Proveedor:</strong>{' '}
              {user?.providerData[0]?.providerId === 'google.com' 
                ? 'Google' 
                : 'Email/Password'}
            </p>
          </div>
        </div>

        <div style={styles.links}>
          <a href="/demo" style={styles.link}>
            🎨 Ver Demo de Vite
          </a>
        </div>
      </div>
    </div>
  );
};
export default Profile;

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px',
  },
  content: {
    maxWidth: '800px',
    margin: '0 auto',
    paddingTop: '40px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    flexWrap: 'wrap',
    gap: '20px',
  },
  title: {
    color: '#333',
    fontSize: '32px',
    margin: 0,
  },
  logoutButton: {
    padding: '10px 20px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    backgroundColor: '#dc3545',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  },
  card: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    marginBottom: '30px',
  },
  subtitle: {
    color: '#333',
    fontSize: '24px',
    marginTop: 0,
    marginBottom: '20px',
  },
  userInfo: {
    fontSize: '16px',
    color: '#555',
    lineHeight: '1.8',
  },
  links: {
    display: 'flex',
    gap: '15px',
    flexWrap: 'wrap',
  },
  link: {
    display: 'inline-block',
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#007bff',
    backgroundColor: 'white',
    border: '2px solid #007bff',
    borderRadius: '4px',
    textDecoration: 'none',
    transition: 'all 0.3s',
  },
};
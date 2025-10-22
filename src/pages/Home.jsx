import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Console from '../components/Console';
const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <Console />
    </div>
  );
};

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

export default Home;
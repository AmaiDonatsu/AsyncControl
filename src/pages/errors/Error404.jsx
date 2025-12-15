import { useNavigate } from 'react-router-dom';

const Error404 = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.title}>404</h1>
        <h2 style={styles.subtitle}>Página no encontrada</h2>
        <p style={styles.text}>
          Lo sentimos, la página que buscas no existe.
          saludos a todos por allá en electrón. 
        </p>
        <div style={styles.buttons}>
          <button 
            onClick={() => navigate('/')} 
            style={styles.button}
          >
            Ir al Inicio
          </button>
          <button 
            onClick={() => navigate(-1)} 
            style={{...styles.button, ...styles.buttonSecondary}}
          >
            Volver Atrás
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px',
  },
  content: {
    textAlign: 'center',
    maxWidth: '500px',
  },
  title: {
    fontSize: '120px',
    fontWeight: 'bold',
    color: '#007bff',
    margin: 0,
    lineHeight: 1,
  },
  subtitle: {
    fontSize: '32px',
    color: '#333',
    marginTop: '20px',
    marginBottom: '10px',
  },
  text: {
    fontSize: '18px',
    color: '#666',
    marginBottom: '40px',
  },
  buttons: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  button: {
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    backgroundColor: '#007bff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  },
  buttonSecondary: {
    backgroundColor: '#6c757d',
  },
};

export default Error404;

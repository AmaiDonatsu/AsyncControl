import { useState } from 'react'
import reactLogo from '../assets/react.svg'
import viteLogo from '/vite.svg'

function ViteDemo() {
  const [count, setCount] = useState(0)
  const [hoverVite, setHoverVite] = useState(false)
  const [hoverReact, setHoverReact] = useState(false)
  const [hoverButton, setHoverButton] = useState(false)

  return (
    <div style={styles.app}>
      <div style={styles.container}>
        <div style={styles.logosContainer}>
          <a 
            href="https://vite.dev" 
            target="_blank"
            style={styles.logoLink}
            onMouseEnter={() => setHoverVite(true)}
            onMouseLeave={() => setHoverVite(false)}
          >
            <img 
              src={viteLogo} 
              alt="Vite logo" 
              style={{
                ...styles.logo,
                ...(hoverVite ? styles.logoHover : {})
              }}
            />
          </a>
          <a 
            href="https://react.dev" 
            target="_blank"
            style={styles.logoLink}
            onMouseEnter={() => setHoverReact(true)}
            onMouseLeave={() => setHoverReact(false)}
          >
            <img 
              src={reactLogo} 
              alt="React logo" 
              style={{
                ...styles.logo,
                ...styles.logoReact,
                ...(hoverReact ? styles.logoReactHover : {})
              }}
            />
          </a>
        </div>
        <h1 style={styles.title}>Vite + React</h1>
        <div style={styles.card}>
          <button 
            onClick={() => setCount((count) => count + 1)}
            style={{
              ...styles.button,
              ...(hoverButton ? styles.buttonHover : {})
            }}
            onMouseEnter={() => setHoverButton(true)}
            onMouseLeave={() => setHoverButton(false)}
          >
            count is {count}
          </button>
          <p style={styles.cardText}>
            Edit <code style={styles.code}>src/App.jsx</code> and save to test HMR
          </p>
        </div>
        <p style={styles.readTheDocs}>
          Click on the Vite and React logos to learn more
        </p>
      </div>
    </div>
  )
}

export default ViteDemo

const styles = {
  app: {
    minHeight: '100vh',
    display: 'flex',
    placeItems: 'center',
    background: '#242424',
    color: 'rgba(255, 255, 255, 0.87)',
    fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
    fontWeight: 400,
    lineHeight: 1.5,
    fontSynthesis: 'none',
    textRendering: 'optimizeLegibility',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
  },
  container: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '2rem',
    textAlign: 'center',
    width: '100%',
  },
  logosContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '2rem',
    marginBottom: '2rem',
  },
  logoLink: {
    display: 'inline-block',
    textDecoration: 'none',
  },
  logo: {
    height: '6em',
    padding: '1.5em',
    willChange: 'filter',
    transition: 'filter 300ms',
  },
  logoHover: {
    filter: 'drop-shadow(0 0 2em #646cffaa)',
  },
  logoReact: {
    animation: 'spin 20s linear infinite',
  },
  logoReactHover: {
    filter: 'drop-shadow(0 0 2em #61dafbaa)',
  },
  title: {
    fontSize: '3.2em',
    lineHeight: 1.1,
    marginBottom: '2rem',
  },
  card: {
    padding: '2em',
  },
  button: {
    borderRadius: '8px',
    border: '1px solid transparent',
    padding: '0.6em 1.2em',
    fontSize: '1em',
    fontWeight: 500,
    fontFamily: 'inherit',
    backgroundColor: '#1a1a1a',
    color: 'white',
    cursor: 'pointer',
    transition: 'border-color 0.25s',
    marginBottom: '1em',
  },
  buttonHover: {
    borderColor: '#646cff',
  },
  cardText: {
    color: '#888',
    fontSize: '1em',
    lineHeight: 1.5,
  },
  code: {
    backgroundColor: '#1a1a1a',
    padding: '2px 6px',
    borderRadius: '4px',
    fontFamily: 'monospace',
  },
  readTheDocs: {
    color: '#888',
    marginTop: '2rem',
  },
};

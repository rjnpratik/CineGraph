import { useState } from 'react';
import axios from 'axios';

// --- DARK THEME STYLES ---
const styles = {
  container: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    maxWidth: '900px',
    margin: '0 auto',
    padding: '40px 20px',
    textAlign: 'center',
    color: '#e0e0e0', // Light text
    minHeight: '100vh',
  },
  header: {
    marginBottom: '40px',
  },
  title: {
    fontSize: '3rem',
    margin: '0',
    color: '#fff',
    letterSpacing: '2px',
    textShadow: '0 2px 10px rgba(0,0,0,0.5)'
  },
  subtitle: {
    color: '#aaa',
    fontSize: '1.2rem',
    marginTop: '10px'
  },
  searchBox: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '50px',
    gap: '10px'
  },
  input: {
    padding: '15px',
    width: '60%',
    fontSize: '18px',
    borderRadius: '30px',
    border: 'none',
    backgroundColor: '#2c2c2c',
    color: '#fff',
    outline: 'none',
    boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
  },
  button: {
    padding: '15px 30px',
    fontSize: '18px',
    cursor: 'pointer',
    backgroundColor: '#e50914', // Netflix Red
    color: '#fff',
    border: 'none',
    borderRadius: '30px',
    fontWeight: 'bold',
    transition: 'transform 0.2s',
    boxShadow: '0 4px 6px rgba(229, 9, 20, 0.4)'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '25px',
    textAlign: 'left'
  },
  card: {
    backgroundColor: '#1f1f1f',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
    transition: 'transform 0.2s',
    border: '1px solid #333'
  },
  cardTitle: {
    margin: '0 0 10px 0',
    color: '#fff',
    fontSize: '1.4rem'
  },
  cardGenre: {
    color: '#bbb',
    fontSize: '0.9rem',
    marginBottom: '15px',
    display: 'inline-block',
    backgroundColor: '#333',
    padding: '4px 8px',
    borderRadius: '4px'
  },
  score: {
    fontWeight: 'bold',
    color: '#46d369', // Bright Green
    fontSize: '1.1rem',
    marginBottom: '5px'
  },
  reason: {
    display: 'block',
    color: '#777',
    fontSize: '0.85rem',
    marginTop: '10px',
    borderTop: '1px solid #333',
    paddingTop: '10px'
  },
  error: {
    color: '#ff4b4b',
    marginTop: '20px',
    fontSize: '1.2rem'
  }
};

function App() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!query) return;
    setError('');
    setMovies([]);

    try {
      const res = await axios.get(`http://localhost:5000/api/recommend?title=${query}`);
      setMovies(res.data);
    } catch (err) {
      setError('❌ Movie not found or server error.');
    }
  };

  // Add a global background style to the body (a hack for inline styles)
  document.body.style.backgroundColor = '#121212';
  document.body.style.margin = '0';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🎬 CineGraph</h1>
        <p style={styles.subtitle}>Discover movies through connections</p>
      </div>
      
      <div style={styles.searchBox}>
        <input 
          type="text" 
          placeholder="Enter a movie (e.g., Inception)..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={styles.input}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button 
          onClick={handleSearch} 
          style={styles.button}
          onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
        >
          Search
        </button>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.grid}>
        {movies.map((movie, index) => (
          <div 
            key={index} 
            style={styles.card}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <h3 style={styles.cardTitle}>{movie.title}</h3>
            <span style={styles.cardGenre}>{movie.genre}</span>
            <div style={styles.score}>Match Score: {movie.score}</div>
            <small style={styles.reason}>{movie.reason}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
import { useEffect, useState } from 'react';
import './App.css';
import Search from './components/search.jsx';
import MovieCard from './components/moviecard.jsx';
import Spinner from './spiner.jsx';
import { getTrendingMovies, updateSearchCount } from './appwrite.js';

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const HAS_API_KEY = Boolean(API_KEY && API_KEY !== 'your_actual_tmdb_read_access_token');

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  },
};

const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState(
    HAS_API_KEY ? '' : 'failed to fetch movies',
  );
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(HAS_API_KEY);
  const [trendingMovies, setTrendingMovies] = useState([]);

  const loadTrendingMovies = async () => {
    const movies = await getTrendingMovies();
    setTrendingMovies(movies);
  };

  useEffect(() => {
    if (!HAS_API_KEY) {
      return;
    }

    let isActive = true;
    const trimmedSearchTerm = searchTerm.trim();
    const endpoint = trimmedSearchTerm
      ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(trimmedSearchTerm)}`
      : `${API_BASE_URL}/trending/movie/day`;

    const fetchMovies = async () => {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const response = await fetch(endpoint, API_OPTIONS);

        if (!response.ok) {
          throw new Error('Failed to fetch movies');
        }

        const data = await response.json();

        if (!isActive) {
          return;
        }

        if (!Array.isArray(data.results)) {
          setErrorMessage('Failed to read movies from TMDB.');
          setMovieList([]);
          return;
        }

        setMovieList(data.results);

        if (trimmedSearchTerm && data.results.length > 0) {
          await updateSearchCount(trimmedSearchTerm, data.results[0]);
          await loadTrendingMovies();
        }
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error(`Error fetching movies: ${error}`);
        setErrorMessage('Error fetching movies. Please try again later.');
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    const searchTimer = setTimeout(fetchMovies, trimmedSearchTerm ? 500 : 0);

    return () => {
      isActive = false;
      clearTimeout(searchTimer);
    };
  }, [searchTerm]);

  useEffect(() => {
    let isActive = true;

    getTrendingMovies().then((movies) => {
      if (isActive) {
        setTrendingMovies(movies);
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <main className="app-shell">
      <div className="pattern" />

      <div className="wrapper">
        <header className="hero">
          <h1>
            Find <span>movies you&apos;ll enjoy</span> without the hassle
          </h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>

        {trendingMovies.length > 0 && (
          <section className="trending" aria-labelledby="trending-title">
            <div className="section-heading">
              <h2 id="trending-title">Trending Movies</h2>
            </div>

            <ul className="trending-list">
              {trendingMovies.map((movie, index) => (
                <li className="trending-card" key={movie.$id}>
                  <span className="trending-rank">{index + 1}</span>
                  {movie.poster_url ? (
                    <img src={movie.poster_url} alt={`${movie.title} poster`} />
                  ) : (
                    <div className="trending-placeholder">No poster</div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="all-movies" aria-labelledby="all-movies-title">
          <div className="section-heading">
            <h2 id="all-movies-title">All movies</h2>
          </div>

          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className="error-message">{errorMessage}</p>
          ) : (
            <ul className="movie-grid">
              {movieList.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default App;

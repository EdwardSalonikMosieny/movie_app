const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

const MovieCard = ({ movie }) => {
  const {
    title,
    poster_path,
    vote_average,
    release_date,
    original_language,
    overview,
  } = movie;

  const rating = vote_average ? vote_average.toFixed(1) : 'N/A';
  const releaseYear = release_date ? new Date(release_date).getFullYear() : 'N/A';

  return (
    <li className="movie-card">
      {poster_path ? (
        <img src={`${IMAGE_BASE_URL}${poster_path}`} alt={title ? `${title} poster` : 'Movie poster'} />
      ) : (
        <div className="poster-placeholder">No poster</div>
      )}

      <div className="movie-content">
        <h3>{title || 'Untitled movie'}</h3>

        <div className="movie-meta" aria-label="Movie information">
          <span className="rating">Rating {rating}</span>
          <span>{releaseYear}</span>
          <span>{original_language ? original_language.toUpperCase() : 'N/A'}</span>
        </div>

        {overview && <p>{overview}</p>}
      </div>
    </li>
  );
};

export default MovieCard;

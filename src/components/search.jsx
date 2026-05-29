const Search = ({ searchTerm, setSearchTerm }) => {
  return (
    <label className="search-bar" htmlFor="movie-search">
      <span className="search-icon" aria-hidden="true">
        &#128269;
      </span>
      <input
        id="movie-search"
        type="search"
        placeholder="Search through thousands of movies"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
    </label>
  );
};

export default Search;

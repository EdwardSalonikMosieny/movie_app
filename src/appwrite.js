import { Client, ID, Query, TablesDB } from 'appwrite';

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID?.trim();
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID?.trim();
const TABLE_ID = import.meta.env.VITE_APPWRITE_TABLE_ID?.trim();
const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT?.trim() || 'https://cloud.appwrite.io/v1';

const appwriteReady = Boolean(PROJECT_ID && DATABASE_ID && TABLE_ID);

const client = new Client().setEndpoint(ENDPOINT);

if (PROJECT_ID) {
  client.setProject(PROJECT_ID);
}

const tablesDB = new TablesDB(client);

const getRows = async () => {
  if (!appwriteReady) {
    return [];
  }

  const result = await tablesDB.listRows(DATABASE_ID, TABLE_ID, [
    Query.limit(100),
  ]);

  return result.rows || [];
};

export const updateSearchCount = async (searchTerm, movie) => {
  if (!appwriteReady || !searchTerm?.trim() || !movie?.id) {
    return;
  }

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  try {
    const rows = await getRows();
    const existingMovie = rows.find(
      (row) => row.searchTerm?.toLowerCase() === normalizedSearchTerm,
    );

    if (existingMovie) {
      await tablesDB.updateRow(DATABASE_ID, TABLE_ID, existingMovie.$id, {
        count: Number(existingMovie.count || 0) + 1,
        movie_id: movie.id,
        poster_url: movie.poster_path
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : '',
        title: movie.title || movie.name || 'Untitled movie',
      });

      return;
    }

    await tablesDB.createRow(DATABASE_ID, TABLE_ID, ID.unique(), {
      searchTerm: normalizedSearchTerm,
      count: 1,
      movie_id: movie.id,
      poster_url: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : '',
      title: movie.title || movie.name || 'Untitled movie',
    });
  } catch (error) {
    console.error('Error updating search count:', error);
  }
};

export const getTrendingMovies = async () => {
  try {
    const rows = await getRows();

    return rows
      .filter((row) => Number(row.count) > 0)
      .sort((firstMovie, secondMovie) => Number(secondMovie.count) - Number(firstMovie.count))
      .slice(0, 5);
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
};

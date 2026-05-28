// ===== STATE MODULE =====
const State = (() => {
  const FAV_KEY = 'ff_favorites';

  let _state = {
    allUsers: [],       // all loaded users across pages
    loadedApiPages: new Set(), // which API pages have been fetched
    filteredUsers: [],  // after filter + sort
    displayPage: 1,     // current display page
    displayPerPage: 30,
    filters: {
      search: '',
      gender: '',
      ageMin: '',
      ageMax: '',
      birthYear: '',
      location: '',
      email: '',
    },
    sort: 'name-asc',
    viewMode: 'grid',   // 'grid' | 'list'
    showFavoritesOnly: false,
    favorites: loadFavorites(),
    isLoading: false,
    error: null,
  };

  function loadFavorites() {
    try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')); }
    catch { return new Set(); }
  }

  function saveFavorites() {
    localStorage.setItem(FAV_KEY, JSON.stringify([..._state.favorites]));
  }

  const get = () => _state;

  const set = (partial) => {
    _state = { ..._state, ...partial };
  };

  const toggleFavorite = (userId) => {
    if (_state.favorites.has(userId)) {
      _state.favorites.delete(userId);
    } else {
      _state.favorites.add(userId);
    }
    saveFavorites();
  };

  const isFavorite = (userId) => _state.favorites.has(userId);

  const getFavoritesCount = () => _state.favorites.size;

  return { get, set, toggleFavorite, isFavorite, getFavoritesCount };
})();

const Storage = (() => {
  const KEYS = {
    favorites: "sur_favorites",
    recent: "sur_recent",
    playlists: "sur_playlists",
    theme: "sur_theme",
  };

  function read(key, fallback = []) {
    try {
      const value = localStorage.getItem(key);

      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));

    return true;
  }

  function getFavorites() {
    return read(KEYS.favorites);
  }

  function isFavorite(id) {
    return getFavorites().includes(id);
  }

  function toggleFavorite(id) {
    const favorites = getFavorites();

    const updated = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];

    write(KEYS.favorites, updated);

    return updated;
  }

  function getRecent() {
    return read(KEYS.recent);
  }

  function addRecent(id) {
    const updated = [id, ...getRecent().filter((item) => item !== id)].slice(
      0,
      20,
    );

    write(KEYS.recent, updated);

    return updated;
  }

  function getPlaylists() {
    return read(KEYS.playlists, []);
  }

  function createPlaylist(name, description = "") {
    const playlists = getPlaylists();

    const playlist = {
      id: "playlist-" + Date.now(),

      name,

      description,

      songIds: [],
    };

    playlists.push(playlist);

    write(KEYS.playlists, playlists);

    return playlist;
  }

  function addSongToPlaylist(playlistId, songId) {
    const playlists = getPlaylists();

    const playlist = playlists.find((item) => item.id === playlistId);

    if (!playlist) return false;

    if (!playlist.songIds.includes(songId)) {
      playlist.songIds.push(songId);
    }

    write(KEYS.playlists, playlists);

    return true;
  }

  function removeSongFromPlaylist(playlistId, songId) {
    const playlists = getPlaylists();

    const playlist = playlists.find((item) => item.id === playlistId);

    if (!playlist) return false;

    playlist.songIds = playlist.songIds.filter((id) => id !== songId);

    write(KEYS.playlists, playlists);

    return true;
  }

  function deletePlaylist(playlistId) {
    const playlists = getPlaylists().filter(
      (playlist) => playlist.id !== playlistId,
    );

    write(KEYS.playlists, playlists);

    return true;
  }

  function getPlaylistById(playlistId) {
    return getPlaylists().find((playlist) => playlist.id === playlistId);
  }

  function getTheme() {
    return localStorage.getItem(KEYS.theme) || "light";
  }

  function saveTheme(theme) {
    localStorage.setItem(KEYS.theme, theme);
  }

  return {
    getFavorites,
    isFavorite,
    toggleFavorite,

    getRecent,
    addRecent,

    getPlaylists,
    createPlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    deletePlaylist,
    getPlaylistById,

    getTheme,
    saveTheme,
  };
})();

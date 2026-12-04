let allSongs = [];

let currentCategory = "all";
let currentView = "home";

let playlistModal = null;
let addSongModal = null;

let activePlaylistId = null;
let selectedSongId = null;

let currentLanguage = "";
let currentMood = "";
let currentGenre = "";
let currentSpecial = "";
let currentSinger = "";

async function init() {
  await DataService.loadSongs();

  allSongs = window.SONGS || [];

  playlistModal = new bootstrap.Modal(
    document.getElementById("createPlaylistModal"),
  );

  // console.log(playlistModal);

  addSongModal = new bootstrap.Modal(document.getElementById("addSongModal"));

  generateCategories();
  populateFilters();

  renderPlaylistNav();

  bindEvents();

  renderSongs();
}

function renderSongs() {
  let songs = [...allSongs];

  const search =
    document.getElementById("searchInput")?.value?.toLowerCase()?.trim() || "";

  if (search) {
    songs = songs.filter(
      (song) =>
        song.title.toLowerCase().includes(search) ||
        // song.artist.toLowerCase().includes(search),
        song.singer.join(" ").toLowerCase().includes(search),
    );
  }

  switch (currentView) {
    case "trending":
      songs = getTrendingSongs();
      break;

    case "favorites":
      songs = allSongs.filter((song) => Storage.isFavorite(song.id));

      break;

    case "recent":
      songs = Storage.getRecent()
        .map((id) => allSongs.find((song) => song.id === id))
        .filter(Boolean);

      break;
  }

  if (currentView === "home" && currentCategory !== "all") {
    songs = songs.filter((song) => song.genre === currentCategory);
  }

  if (currentLanguage) {
    songs = songs.filter((song) => song.language.includes(currentLanguage));
  }

  if (currentMood) {
    songs = songs.filter((song) => song.mood.includes(currentMood));
  }

  if (currentGenre) {
    songs = songs.filter((song) => song.genre.includes(currentGenre));
  }

  if (currentSpecial) {
    songs = songs.filter((song) => song.special.includes(currentSpecial));
  }

  if (currentSinger) {
    songs = songs.filter((song) => song.singer.includes(currentSinger));
  }

  UI.renderSongs(songs);

  document.getElementById("sectionTitle").textContent = getSectionTitle();

  document.getElementById("playlistDescription").classList.add("d-none");

  document.getElementById("deletePlaylistBtn").classList.add("d-none");
}

function getSectionTitle() {
  switch (currentView) {
    case "trending":
      return "Trending Songs";

    case "favorites":
      return "Liked Songs";

    case "recent":
      return "Recently Played";

    default:
      return "Discover Music";
  }
}

function generateCategories() {
  const container = document.getElementById("categoryChips");

  if (!container) return;

  const iconMap = {
    Trending: "bi-fire",
    Bollywood: "bi-stars",
    Romantic: "bi-heart",
    New: "bi-sparkles",
    Marathi: "bi-music-note-beamed",
    English: "bi-globe",
  };

  const categories = ["all", ...new Set(allSongs.map((song) => song.genre))];

  container.innerHTML = categories
    .map((category) => {
      const icon = iconMap[category] || "bi-music-note";

      return `
                <button
                    class="category-chip ${category === "all" ? "active" : ""}"
                    type="button"
                    data-category="${category}">

                    <i class="bi ${category === "all" ? "bi-grid" : icon}"></i>

                    ${category === "all" ? "All Music" : category}

                </button>
            `;
    })
    .join("");
}

function trackSongPlay(songId) {
  const views = JSON.parse(localStorage.getItem("sur_song_views") || "{}");

  views[songId] = (views[songId] || 0) + 1;

  localStorage.setItem("sur_song_views", JSON.stringify(views));
}

function getTrendingSongs() {
  const views = JSON.parse(localStorage.getItem("sur_song_views") || "{}");

  return [...allSongs]
    .sort((a, b) => (views[b.id] || 0) - (views[a.id] || 0))
    .slice(0, 20);
}

function renderPlaylistNav() {
  const container = document.getElementById("playlistNav");

  if (!container) return;

  const playlists = Storage.getPlaylists();

  container.innerHTML = playlists
    .map(
      (playlist) => `
                <a
                    href="#"
                    class="nav-link"
                    data-open-playlist="${playlist.id}">
                    <i class="bi bi-music-note-list"></i>
                    ${playlist.name}
                </a>
            `,
    )
    .join("");
}

function populatePlaylistSelect() {
  const select = document.getElementById("playlistSelect");

  if (!select) return;

  const playlists = Storage.getPlaylists();

  select.innerHTML = playlists
    .map(
      (playlist) => `
                <option value="${playlist.id}">
                    ${playlist.name}
                </option>
            `,
    )
    .join("");

  const noPlaylistMessage = document.getElementById("noPlaylistMessage");

  if (noPlaylistMessage) {
    if (playlists.length === 0) {
      noPlaylistMessage.classList.remove("d-none");
    } else {
      noPlaylistMessage.classList.add("d-none");
    }
  }
}

function openPlaylist(playlistId) {
  activePlaylistId = playlistId;

  currentView = "playlist";

  const playlist = Storage.getPlaylistById(playlistId);

  if (!playlist) return;

  const songs = playlist.songIds
    .map((id) => allSongs.find((song) => song.id === id))
    .filter(Boolean);

  document.getElementById("sectionTitle").textContent = playlist.name;

  const description = document.getElementById("playlistDescription");

  description.textContent = playlist.description || "";

  description.classList.remove("d-none");

  document.getElementById("deletePlaylistBtn").classList.remove("d-none");

  UI.renderSongs(songs, {
    playlistId,
  });
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const song = event.target.closest("[data-song-open]");

    const favorite = event.target.closest("[data-favorite]");

    const category = event.target.closest("[data-category]");

    const view = event.target.closest("[data-view]");

    const openPlaylistLink = event.target.closest("[data-open-playlist]");

    const addToPlaylist = event.target.closest("[data-add-to-playlist]");

    const removeSong = event.target.closest("[data-remove-playlist-song]");

    if (song) {
      const id = song.dataset.songOpen;

      const track = allSongs.find((item) => item.id === id);

      if (!track) return;

      Storage.addRecent(id);

      trackSongPlay(id);

      window.open(`https://www.youtube.com/watch?v=${track.videoId}`, "_blank");

      return;
    }

    if (favorite) {
      Storage.toggleFavorite(favorite.dataset.favorite);

      renderSongs();

      return;
    }

    if (category) {
      currentCategory = category.dataset.category;

      document
        .querySelectorAll(".category-chip")
        .forEach((btn) => btn.classList.remove("active"));

      category.classList.add("active");

      renderSongs();

      return;
    }

    if (view) {
      currentView = view.dataset.view;

      renderSongs();

      return;
    }

    if (openPlaylistLink) {
      openPlaylist(openPlaylistLink.dataset.openPlaylist);

      return;
    }

    if (addToPlaylist) {
      selectedSongId = addToPlaylist.dataset.addToPlaylist;

      populatePlaylistSelect();

      addSongModal.show();

      return;
    }

    if (removeSong) {
      Storage.removeSongFromPlaylist(
        removeSong.dataset.playlistId,

        removeSong.dataset.removePlaylistSong,
      );

      openPlaylist(removeSong.dataset.playlistId);
    }
  });

  document
    .getElementById("searchInput")
    ?.addEventListener("input", renderSongs);

  document
    .getElementById("createPlaylistBtn")
    ?.addEventListener("click", () => playlistModal.show());

  document
    .getElementById("playlistForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = document.getElementById("playlistName").value.trim();

      const description = document
        .getElementById("playlistDescriptionInput")
        .value.trim();

      if (!name) return;

      Storage.createPlaylist(name, description);

      playlistModal.hide();

      event.target.reset();

      renderPlaylistNav();
    });

  document
    .getElementById("saveSongToPlaylistBtn")
    ?.addEventListener("click", () => {
      const playlistId = document.getElementById("playlistSelect").value;

      if (!playlistId || !selectedSongId) {
        return;
      }

      Storage.addSongToPlaylist(playlistId, selectedSongId);

      addSongModal.hide();
    });

  document
    .getElementById("deletePlaylistBtn")
    ?.addEventListener("click", () => {
      if (!activePlaylistId) {
        return;
      }

      Storage.deletePlaylist(activePlaylistId);

      activePlaylistId = null;

      renderPlaylistNav();

      // renderSongs();
      currentView = "home";

      renderSongs();
    });

  document
    .getElementById("resetFiltersBtn")
    ?.addEventListener("click", resetFilters);
}

function populateFilters() {
  populateSelect("languageFilter", getUniqueValues("language"));

  populateSelect("moodFilter", getUniqueValues("mood"));

  populateSelect("genreFilter", getUniqueValues("genre"));

  populateSelect("specialFilter", getUniqueValues("special"));

  populateSelect("singerFilter", getUniqueValues("singer"));
}
function getUniqueValues(property) {
  return [...new Set(allSongs.flatMap((song) => song[property]))];
}
function populateSelect(selectId, values, selectedValue = "") {
  const select = document.getElementById(selectId);

  if (!select) return;

  select.innerHTML = '<option value="">All</option>';

  values.sort().forEach((value) => {
    const option = document.createElement("option");

    option.value = value;

    option.textContent = value;

    if (selectedValue === value) {
      option.selected = true;
    }

    select.appendChild(option);
  });
}

function getFilteredSongsForOptions() {
  let songs = [...allSongs];

  if (currentLanguage) {
    songs = songs.filter((song) => song.language.includes(currentLanguage));
  }

  if (currentMood) {
    songs = songs.filter((song) => song.mood.includes(currentMood));
  }

  if (currentGenre) {
    songs = songs.filter((song) => song.genre.includes(currentGenre));
  }

  if (currentSpecial) {
    songs = songs.filter((song) => song.special.includes(currentSpecial));
  }

  if (currentSinger) {
    songs = songs.filter((song) => song.singer.includes(currentSinger));
  }

  return songs;
}

function refreshFilters() {
  const filteredSongs = getFilteredSongsForOptions();

  populateSelect(
    "languageFilter",
    [...new Set(filteredSongs.flatMap((song) => song.language))],
    currentLanguage,
  );

  populateSelect(
    "moodFilter",
    [...new Set(filteredSongs.flatMap((song) => song.mood))],
    currentMood,
  );

  populateSelect(
    "genreFilter",
    [...new Set(filteredSongs.flatMap((song) => song.genre))],
    currentGenre,
  );

  populateSelect(
    "specialFilter",
    [...new Set(filteredSongs.flatMap((song) => song.special))],
    currentSpecial,
  );

  populateSelect(
    "singerFilter",
    [...new Set(filteredSongs.flatMap((song) => song.singer))],
    currentSinger,
  );
}

function resetFilters() {
  currentLanguage = "";
  currentMood = "";
  currentGenre = "";
  currentSpecial = "";
  currentSinger = "";

  document.getElementById("languageFilter").value = "";

  document.getElementById("moodFilter").value = "";

  document.getElementById("genreFilter").value = "";

  document.getElementById("specialFilter").value = "";

  document.getElementById("singerFilter").value = "";

  refreshFilters();
  renderSongs();
}

document.getElementById("languageFilter")?.addEventListener("change", (e) => {
  currentLanguage = e.target.value;
  refreshFilters();
  renderSongs();
});

document.getElementById("moodFilter")?.addEventListener("change", (e) => {
  currentMood = e.target.value;
  refreshFilters();
  renderSongs();
});

document.getElementById("genreFilter")?.addEventListener("change", (e) => {
  currentGenre = e.target.value;
  refreshFilters();
  renderSongs();
});

document.getElementById("specialFilter")?.addEventListener("change", (e) => {
  currentSpecial = e.target.value;
  refreshFilters();
  renderSongs();
});

document.getElementById("singerFilter")?.addEventListener("change", (e) => {
  currentSinger = e.target.value;
  refreshFilters();
  renderSongs();
});

init();

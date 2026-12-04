const UI = {

    byId: (id) =>
        document.getElementById(id),

    renderSongs: (
        songs,
        options = {}
    ) => {

        const grid =
            document.getElementById(
                "songsGrid"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        if (!grid) return;

        if (!songs.length) {

            grid.innerHTML = "";

            emptyState?.classList.remove(
                "d-none"
            );

            document.getElementById(
                "songCount"
            ).textContent =
                "0 songs";

            return;
        }

        emptyState?.classList.add(
            "d-none"
        );

        grid.innerHTML = songs.map(song => {

            const thumbnail =
                `https://img.youtube.com/vi/${song.videoId}/hqdefault.jpg`;

            const liked =
                Storage.isFavorite(
                    song.id
                );

            const accent =
                song.accent
                ? `accent-${song.accent}`
                : "accent-default";

            return `

            <div class="col-lg-3 col-md-4 col-sm-6">

                <div class="song-card ${accent}">

                    <div class="cover-wrap">

                        <button
                            type="button"
                            class="like-btn ${
                                liked
                                ? "liked"
                                : ""
                            }"
                            data-favorite="${song.id}">

                            <i class="bi ${
                                liked
                                ? "bi-heart-fill"
                                : "bi-heart"
                            }"></i>

                        </button>

                        <a
                            href="#"
                            class="cover-link"
                            data-song-open="${song.id}">

                            <img
                                src="${thumbnail}"
                                alt="${song.title}"
                                class="song-cover">

                        </a>

                    </div>

                    <div class="song-info">

                        <h3 class="song-title">
                            ${song.title}
                        </h3>

                        <div class="song-artist">
                            ${song.singer.join(", ")}
                        </div>

                        <div class="song-actions d-none">

                            <button
                                class="btn btn-primary btn-sm"
                                data-add-to-playlist="${song.id}">
                                Playlist
                            </button>

                            ${
                                options.playlistId
                                ? `
                                <button
                                    class="btn btn-outline-danger btn-sm"
                                    data-remove-playlist-song="${song.id}"
                                    data-playlist-id="${options.playlistId}">
                                    Remove
                                </button>
                                `
                                : ""
                            }

                        </div>

                    </div>

                </div>

            </div>

            `;

        }).join("");

        document.getElementById(
            "songCount"
        ).textContent =
            `${songs.length} songs`;
    }
};
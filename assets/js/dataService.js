window.SONGS = [];

const DataService = (() => {

    async function loadSongs() {

        try {

            const response =
                await fetch(
                    "assets/data/songs.json"
                );

            if (!response.ok) {

                throw new Error(
                    "Failed to load songs.json"
                );

            }

            const data =
                await response.json();

            window.SONGS = data;

            return data;

        } catch (error) {

            console.error(
                error
            );

            window.SONGS = [];

            return [];

        }

    }

    return {
        loadSongs
    };

})();

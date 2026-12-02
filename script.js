const button = document.getElementById("header_btn");
const sidebar = document.getElementById("sidebar");

let startX = 0;

button.addEventListener("click", function () {
    sidebar.classList.toggle("show");
  
});

sidebar.addEventListener("touchstart", function(event) {
    startX = event.touches[0].clientX;
});

sidebar.addEventListener("touchend", function(event) {
    let endX = event.changedTouches[0].clientX;

    if (startX - endX > 100) {
        sidebar.classList.remove("show");
    }
});

/* Close button inside the sidebar */
const closeButton = document.createElement("button");
closeButton.className = "sidebar-close";
closeButton.textContent = "✕ Close";
closeButton.setAttribute("aria-label", "Close menu");
sidebar.prepend(closeButton);

function closeSidebar() {
    sidebar.classList.remove("show");
}

closeButton.addEventListener("click", closeSidebar);

/* Close when tapping outside the sidebar */
document.addEventListener("click", function (event) {
    if (!event.target.closest("#sidebar, #header_btn")) {
        closeSidebar();
    }
});

/* Close with the Escape key */
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeSidebar();
    }
});


/* Search and filters (Filter page only) */
const novelList = document.getElementById("novel-list");

if (novelList) {
    const cards = Array.from(novelList.querySelectorAll(".novel-card"));
    const searchInput = document.getElementById("search-input");
    const statusBoxes = Array.from(document.querySelectorAll(".status-checkbox"));
    const genreButtons = Array.from(document.querySelectorAll(".genre-btn"));
    const resultCount = document.getElementById("result-count");
    const noResults = document.getElementById("no-results");
    const resetButton = document.getElementById("reset-btn");

    function genreOf(button) {
        return button.id.replace("-btn", "").toLowerCase();
    }

    function setGenre(button, on) {
        button.classList.toggle("active", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
        button.textContent = on ? "●" : "○";
    }

    function applyFilters() {
        const text = searchInput.value.trim().toLowerCase();
        const statuses = statusBoxes.filter(function (box) { return box.checked; })
            .map(function (box) { return box.id.toLowerCase(); });
        const genres = genreButtons.filter(function (button) { return button.classList.contains("active"); })
            .map(genreOf);

        let shown = 0;

        cards.forEach(function (card) {
            const title = card.querySelector(".novel-title").textContent.toLowerCase();
            const cardGenres = card.dataset.genres.split(" ");

            const matchesText = title.includes(text);
            const matchesStatus = statuses.length === 0 || statuses.includes(card.dataset.status);
            const matchesGenre = genres.every(function (genre) { return cardGenres.includes(genre); });

            const visible = matchesText && matchesStatus && matchesGenre;
            card.hidden = !visible;
            if (visible) {
                shown++;
            }
        });

        resultCount.textContent = "Showing " + shown + " manhua";
        noResults.hidden = shown !== 0;
    }

    searchInput.addEventListener("input", applyFilters);

    statusBoxes.forEach(function (box) {
        box.addEventListener("change", applyFilters);
    });

    genreButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            setGenre(button, !button.classList.contains("active"));
            applyFilters();
        });
    });

    resetButton.addEventListener("click", function () {
        searchInput.value = "";
        statusBoxes.forEach(function (box) { box.checked = false; });
        genreButtons.forEach(function (button) { setGenre(button, false); });
        applyFilters();
    });

    /* Open with a genre already selected, e.g. filter.html?genre=action */
    const wanted = new URLSearchParams(window.location.search).get("genre");
    if (wanted) {
        const match = genreButtons.find(function (button) {
            return genreOf(button) === wanted.toLowerCase();
        });
        if (match) {
            setGenre(match, true);
            document.getElementById("genre-class").open = true;
        }
    }

    applyFilters();
}

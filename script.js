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


/* ---------- Saved data (stored in the visitor's own browser) ---------- */
const CATALOG = {
    "blue-will": {
        title: "Blue Will: The Endless Path",
        cover: "BlueWill.png",
        link: "details.html",
        chapter: "Chapter 1"
    }
};

function loadData(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        /* storage blocked: the site still works, it just cannot remember */
    }
}

function getLibrary() {
    const list = loadData("mp_library", []);
    return Array.isArray(list) ? list.filter(function (id) { return CATALOG[id]; }) : [];
}

function getSettings() {
    const saved = loadData("mp_settings", {});
    return {
        remember: saved.remember !== false,
        width: saved.width === "medium" ? "medium" : "full"
    };
}

/* ---------- Details page: Back and Add to Library ---------- */
const backButton = document.querySelector(".back-btn");
if (backButton) {
    backButton.addEventListener("click", function (event) {
        if (window.history.length > 1 && document.referrer.indexOf(window.location.origin) === 0) {
            event.preventDefault();
            window.history.back();
        }
    });
}

const libraryButton = document.querySelector(".library-btn");
if (libraryButton) {
    const bookId = libraryButton.dataset.id;

    function updateLibraryButton() {
        const saved = getLibrary().includes(bookId);
        libraryButton.textContent = saved ? "Remove from Library" : "Add to Library";
    }

    libraryButton.addEventListener("click", function () {
        let library = getLibrary();
        if (library.includes(bookId)) {
            library = library.filter(function (id) { return id !== bookId; });
        } else {
            library.push(bookId);
        }
        saveData("mp_library", library);
        updateLibraryButton();
    });

    updateLibraryButton();

    const startButton = document.querySelector(".start-reading-btn");
    const progress = loadData("mp_progress", {});
    if (startButton && getSettings().remember && progress[bookId + "-ch1"] > 0) {
        startButton.textContent = "Continue Reading";
    }
}

/* ---------- Library page ---------- */
const libraryList = document.getElementById("library-list");
if (libraryList) {
    const emptyMessage = libraryList.innerHTML;

    function renderLibrary() {
        const library = getLibrary();

        if (library.length === 0) {
            libraryList.className = "empty-state";
            libraryList.innerHTML = emptyMessage;
            return;
        }

        libraryList.className = "";
        libraryList.textContent = "";
        const container = document.createElement("div");
        container.className = "home-container";

        library.forEach(function (id) {
            const item = CATALOG[id];
            const card = document.createElement("div");
            card.className = "home-card";

            const image = document.createElement("img");
            image.className = "home-img";
            image.src = item.cover;
            image.alt = item.title + " cover";

            const titleLink = document.createElement("a");
            titleLink.href = item.link;
            titleLink.className = "detail-btn";
            const title = document.createElement("h3");
            title.textContent = item.title;
            titleLink.appendChild(title);

            const chapter = document.createElement("p");
            const chapterBold = document.createElement("b");
            chapterBold.textContent = item.chapter;
            chapter.appendChild(chapterBold);

            const removeButton = document.createElement("button");
            removeButton.className = "page-btn";
            removeButton.textContent = "Remove";
            removeButton.addEventListener("click", function () {
                saveData("mp_library", getLibrary().filter(function (other) { return other !== id; }));
                renderLibrary();
            });

            card.append(image, titleLink, chapter, removeButton);
            container.appendChild(card);
        });

        libraryList.appendChild(container);
    }

    renderLibrary();
}

/* ---------- Settings page ---------- */
const clearButton = document.getElementById("clear-library");
if (clearButton) {
    const rememberBox = document.getElementById("remember-chapter");
    const widthSelect = document.getElementById("reader-width");
    const settings = getSettings();

    rememberBox.checked = settings.remember;
    widthSelect.value = settings.width;

    function saveSettings() {
        saveData("mp_settings", { remember: rememberBox.checked, width: widthSelect.value });
    }

    rememberBox.addEventListener("change", saveSettings);
    widthSelect.addEventListener("change", saveSettings);

    clearButton.addEventListener("click", function () {
        if (window.confirm("Remove everything from your library?")) {
            saveData("mp_library", []);
        }
    });
}

/* ---------- Reader page: width and remembering where you stopped ---------- */
const readerContent = document.querySelector(".reader-content");
if (readerContent) {
    const readerSettings = getSettings();
    const chapterKey = "blue-will-ch1";

    if (readerSettings.width === "medium") {
        readerContent.querySelectorAll(".reader-img").forEach(function (image) {
            image.style.maxWidth = "600px";
        });
    }

    if (readerSettings.remember) {
        window.addEventListener("load", function () {
            const saved = loadData("mp_progress", {})[chapterKey];
            if (saved > 0) {
                window.scrollTo(0, saved);
            }
        });

        let timer = null;
        window.addEventListener("scroll", function () {
            clearTimeout(timer);
            timer = setTimeout(function () {
                const progress = loadData("mp_progress", {});
                if (window.scrollY > 50) {
                    progress[chapterKey] = Math.round(window.scrollY);
                } else {
                    delete progress[chapterKey];
                }
                saveData("mp_progress", progress);
            }, 250);
        });
    }
}


/* ---------- Header buttons ---------- */
function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.setAttribute("role", "status");
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}

const headerSearchButton = document.getElementById("search-btn");
const pageSearchBox = document.getElementById("search-input");

if (headerSearchButton) {
    headerSearchButton.addEventListener("click", function () {
        if (pageSearchBox) {
            pageSearchBox.scrollIntoView({ block: "center" });
            pageSearchBox.focus();
        } else {
            window.location.href = "filter.html?focus=search";
        }
    });
}

if (pageSearchBox && new URLSearchParams(window.location.search).get("focus") === "search") {
    pageSearchBox.focus();
}

const notificationButton = document.getElementById("notification-btn");
if (notificationButton) {
    notificationButton.addEventListener("click", function () {
        showToast("Notifications are coming soon.");
    });
}

const profileButton = document.getElementById("profile-btn");
if (profileButton) {
    profileButton.addEventListener("click", function () {
        showToast("Profiles are coming soon.");
    });
}

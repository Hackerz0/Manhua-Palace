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


/* Search, order and filters (Filter page only) */
const novelList = document.getElementById("novel-list");

if (novelList) {
    const cards = Array.from(novelList.querySelectorAll(".novel-card"));
    const noResults = document.getElementById("no-results");
    const panel = document.getElementById("filter-panel");
    const editButton = document.getElementById("edit-filters");
    const chipBox = document.getElementById("filter-chips");
    const searchInput = document.getElementById("search-input");
    const orderBy = document.getElementById("order-by");
    const chapterMode = document.getElementById("chapter-mode");
    const chapterCount = document.getElementById("chapter-count");
    const minRating = document.getElementById("min-rating");
    const minReviews = document.getElementById("min-reviews");
    const resultCount = document.getElementById("result-count");
    const resetButton = document.getElementById("reset-btn");
    const genreButtons = Array.from(panel.querySelectorAll(".tri"));
    const NEXT_STATE = { off: "include", include: "exclude", exclude: "off" };
    const STATE_WORDS = { off: "not selected", include: "included", exclude: "excluded" };

    function radioValue(name) {
        return panel.querySelector('input[name="' + name + '"]:checked').value;
    }

    function radioLabel(name) {
        const radio = panel.querySelector('input[name="' + name + '"]:checked');
        return panel.querySelector('label[for="' + radio.id + '"]').textContent;
    }

    function setRadio(name, value) {
        panel.querySelector('input[name="' + name + '"][value="' + value + '"]').checked = true;
    }

    function selectedText(select) {
        return select.options[select.selectedIndex].text;
    }

    function readNumber(input) {
        if (input.value.trim() === "") {
            return null;
        }
        const number = Number(input.value);
        return isNaN(number) || number < 0 ? null : number;
    }

    function genreName(button) {
        return button.querySelector(".tri-name").textContent;
    }

    function setGenreState(button, state) {
        button.dataset.state = state;
        button.setAttribute("aria-label", genreName(button) + ": " + STATE_WORDS[state]);
    }

    function genresIn(state) {
        return genreButtons.filter(function (button) { return button.dataset.state === state; });
    }

    function applyFilters() {
        const text = searchInput.value.trim().toLowerCase();
        const status = radioValue("status");
        const direction = radioValue("order");
        const sortKey = orderBy.value;
        const chapterLimit = readNumber(chapterCount);
        const ratingMin = Number(minRating.value);
        const reviewsMin = Number(minReviews.value);
        const genreMode = radioValue("genre-mode");
        const included = genresIn("include").map(function (button) { return button.dataset.genre; });
        const excluded = genresIn("exclude").map(function (button) { return button.dataset.genre; });

        let shown = 0;

        cards.forEach(function (card) {
            const title = card.querySelector(".novel-title").textContent.toLowerCase();
            const cardGenres = card.dataset.genres.split(" ");

            let visible = title.includes(text);

            if (visible && status !== "all") {
                visible = card.dataset.status === status;
            }
            if (visible && chapterLimit !== null) {
                const chapters = Number(card.dataset.chapters);
                visible = chapterMode.value === "min" ? chapters >= chapterLimit : chapters <= chapterLimit;
            }
            if (visible) {
                visible = Number(card.dataset.rating) >= ratingMin && Number(card.dataset.reviews) >= reviewsMin;
            }
            if (visible && included.length > 0) {
                visible = genreMode === "and"
                    ? included.every(function (genre) { return cardGenres.includes(genre); })
                    : included.some(function (genre) { return cardGenres.includes(genre); });
            }
            if (visible && excluded.length > 0) {
                visible = !excluded.some(function (genre) { return cardGenres.includes(genre); });
            }

            card.hidden = !visible;
            if (visible) {
                shown++;
            }
        });

        /* Sort every card, then keep the "No manhua found" message last */
        cards
            .map(function (card, index) {
                return { card: card, index: index, time: Date.parse(card.dataset[sortKey]) || 0 };
            })
            .sort(function (a, b) {
                const difference = direction === "asc" ? a.time - b.time : b.time - a.time;
                return difference !== 0 ? difference : a.index - b.index;
            })
            .forEach(function (item) {
                novelList.insertBefore(item.card, noResults);
            });

        resultCount.textContent = "Showing " + shown + " manhua";
        noResults.hidden = shown !== 0;
        buildChips();
    }

    let pendingChips = [];

    function addChip(label, clear) {
        pendingChips.push({ label: label, clear: clear });
    }

    /* Only redraw the chips when they changed, so a tap on a chip is never lost */
    function renderChips() {
        const signature = pendingChips.map(function (item) { return item.label; }).join("|");
        if (chipBox.dataset.signature === signature) {
            return;
        }
        chipBox.dataset.signature = signature;
        chipBox.textContent = "";

        pendingChips.forEach(function (item) {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "chip";
            chip.textContent = item.label + " ✕";
            chip.setAttribute("aria-label", "Remove filter: " + item.label);
            chip.addEventListener("click", function () {
                item.clear();
                applyFilters();
            });
            chipBox.appendChild(chip);
        });
    }

    function buildChips() {
        pendingChips = [];

        const text = searchInput.value.trim();
        if (text !== "") {
            addChip('Search: "' + text + '"', function () { searchInput.value = ""; });
        }
        if (radioValue("status") !== "all") {
            addChip("Status: " + radioLabel("status"), function () { setRadio("status", "all"); });
        }
        if (orderBy.value !== "added" || radioValue("order") !== "desc") {
            addChip("Order: " + selectedText(orderBy) + ", " + radioLabel("order"), function () {
                orderBy.value = "added";
                setRadio("order", "desc");
            });
        }
        if (readNumber(chapterCount) !== null) {
            addChip("Chapters: " + selectedText(chapterMode) + " " + readNumber(chapterCount), function () {
                chapterCount.value = "";
            });
        }
        if (minRating.value !== "0") {
            addChip("Rating: " + selectedText(minRating), function () { minRating.value = "0"; });
        }
        if (minReviews.value !== "0") {
            addChip("Reviews: " + selectedText(minReviews), function () { minReviews.value = "0"; });
        }

        const included = genresIn("include");
        if (included.length > 0) {
            const joiner = radioValue("genre-mode") === "and" ? " and " : " or ";
            addChip("Genres: " + included.map(genreName).join(joiner), function () {
                included.forEach(function (button) { setGenreState(button, "off"); });
            });
        }
        const excluded = genresIn("exclude");
        if (excluded.length > 0) {
            addChip("Not: " + excluded.map(genreName).join(", "), function () {
                excluded.forEach(function (button) { setGenreState(button, "off"); });
            });
        }

        renderChips();
    }

    function setPanel(open) {
        panel.hidden = !open;
        editButton.setAttribute("aria-expanded", open ? "true" : "false");
        editButton.textContent = open ? "Close Filters" : "Edit Filters";
    }

    function clearAll() {
        searchInput.value = "";
        setRadio("status", "all");
        orderBy.value = "added";
        setRadio("order", "desc");
        chapterMode.value = "min";
        chapterCount.value = "";
        minRating.value = "0";
        minReviews.value = "0";
        setRadio("genre-mode", "and");
        genreButtons.forEach(function (button) { setGenreState(button, "off"); });
    }

    editButton.addEventListener("click", function () {
        setPanel(panel.hidden);
    });

    panel.addEventListener("input", applyFilters);
    panel.addEventListener("change", applyFilters);

    panel.addEventListener("submit", function (event) {
        event.preventDefault();
        setPanel(false);
        resultCount.scrollIntoView({ block: "start" });
    });

    genreButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            setGenreState(button, NEXT_STATE[button.dataset.state]);
            applyFilters();
        });
    });

    resetButton.addEventListener("click", function () {
        clearAll();
        applyFilters();
    });

    /* Open with a genre already included, e.g. filter.html?genre=action */
    const wanted = new URLSearchParams(window.location.search).get("genre");
    if (wanted) {
        const match = genreButtons.find(function (button) {
            return button.dataset.genre === wanted.toLowerCase();
        });
        if (match) {
            setGenreState(match, "include");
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

function focusSearchBox() {
    const panel = document.getElementById("filter-panel");
    if (panel && panel.hidden) {
        document.getElementById("edit-filters").click();
    }
    pageSearchBox.scrollIntoView({ block: "center" });
    pageSearchBox.focus();
}

if (headerSearchButton) {
    headerSearchButton.addEventListener("click", function () {
        if (pageSearchBox) {
            focusSearchBox();
        } else {
            window.location.href = "filter.html?focus=search";
        }
    });
}

if (pageSearchBox && new URLSearchParams(window.location.search).get("focus") === "search") {
    focusSearchBox();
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

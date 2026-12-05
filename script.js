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

/* The menu closes when you tap outside it, press Escape or swipe it away */
function closeSidebar() {
    sidebar.classList.remove("show");
}

/* Side menu: site name, a line, then the links (built here so every page shares one list) */
const SIDEBAR_ICON = function (paths) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
};
const SIDEBAR_LINKS = [
    { label: "Home", href: "index.html", icon: SIDEBAR_ICON('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>') },
    { label: "News", href: "profile.html#notifications", icon: SIDEBAR_ICON('<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 01-3.4 0"/>') },
    { label: "Library", href: "library.html", icon: SIDEBAR_ICON('<path d="M5 3h14v18l-7-4-7 4z"/>') },
    { label: "Finder", href: "filter.html?focus=search", icon: SIDEBAR_ICON('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>') },
    { label: "FAQ", href: "faq.html", icon: SIDEBAR_ICON('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 3.5"/><path d="M12 17h.01"/>') }
];

sidebar.textContent = "";

const sidebarHead = document.createElement("div");
sidebarHead.className = "sidebar-head";
sidebarHead.innerHTML = '<img src="favicon.svg" alt="" width="28" height="28"><span>Panel Atlas</span>';
sidebar.appendChild(sidebarHead);

const thisPage = window.location.pathname.split("/").pop() || "index.html";
SIDEBAR_LINKS.forEach(function (item) {
    const link = document.createElement("a");
    link.className = "sidebar-link";
    link.href = item.href;
    link.innerHTML = item.icon + "<span></span>";
    link.lastChild.textContent = item.label;
    if (item.href.split("?")[0] === thisPage) {
        link.classList.add("current");
        link.setAttribute("aria-current", "page");
    }
    if (item.label === "Finder") {
        /* Finder opens the search bar, the same as the search button in the header */
        link.addEventListener("click", function (event) {
            if (document.getElementById("search-input")) {
                event.preventDefault();
                closeSidebar();
                focusSearchBox();
            }
        });
    }
    sidebar.appendChild(link);
});

/* Light | Dark choice inside the menu */
const menuThemeRow = document.createElement("div");
menuThemeRow.className = "sidebar-theme";
menuThemeRow.setAttribute("role", "group");
menuThemeRow.setAttribute("aria-label", "Theme");

const menuLightButton = document.createElement("button");
menuLightButton.type = "button";
menuLightButton.className = "theme-side";
menuLightButton.textContent = "Light";

const menuDarkButton = document.createElement("button");
menuDarkButton.type = "button";
menuDarkButton.className = "theme-side";
menuDarkButton.textContent = "Dark";

menuThemeRow.appendChild(menuLightButton);
menuThemeRow.appendChild(menuDarkButton);
sidebar.appendChild(menuThemeRow);

/* Colour themes: these appear only while Dark is chosen */
const MENU_COLOURS = [
    { value: "", name: "Black", from: "#1E1E1E", to: "#3A3A3A" },
    { value: "blue", name: "Ocean", from: "#3B82F6", to: "#22D3EE" },
    { value: "green", name: "Forest", from: "#22C55E", to: "#14B8A6" },
    { value: "purple", name: "Royal", from: "#8B5CF6", to: "#EC4899" },
    { value: "red", name: "Crimson", from: "#F43F5E", to: "#F97316" },
    { value: "orange", name: "Sunset", from: "#FBBF24", to: "#F97316" }
];
const menuColourRow = document.createElement("div");
menuColourRow.className = "sidebar-colours";
menuColourRow.setAttribute("role", "group");
menuColourRow.setAttribute("aria-label", "Colour theme");
menuColourRow.hidden = true;

const menuColourLabel = document.createElement("div");
menuColourLabel.className = "sidebar-colours-label";
menuColourLabel.textContent = "Colour";
menuColourRow.appendChild(menuColourLabel);

const menuSwatches = document.createElement("div");
menuSwatches.className = "sidebar-swatches";
MENU_COLOURS.forEach(function (colour) {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "swatch";
    swatch.dataset.accent = colour.value;
    swatch.style.setProperty("--sw1", colour.from);
    swatch.style.setProperty("--sw2", colour.to);
    swatch.setAttribute("aria-label", colour.name);
    swatch.title = colour.name;
    swatch.addEventListener("click", function () {
        try {
            const current = JSON.parse(localStorage.getItem("mp_settings") || "{}");
            current.accent = colour.value;
            localStorage.setItem("mp_settings", JSON.stringify(current));
        } catch (error) {}
        chooseMenuTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
    });
    menuSwatches.appendChild(swatch);
});
menuColourRow.appendChild(menuSwatches);
sidebar.appendChild(menuColourRow);

function savedMenuAccent() {
    try {
        return JSON.parse(localStorage.getItem("mp_settings") || "{}").accent || "";
    } catch (error) {
        return "";
    }
}

function showThemeSide() {
    const actual = document.documentElement.getAttribute("data-theme");
    menuLightButton.classList.toggle("active", actual === "light");
    menuDarkButton.classList.toggle("active", actual === "dark");
    menuLightButton.setAttribute("aria-pressed", actual === "light" ? "true" : "false");
    menuDarkButton.setAttribute("aria-pressed", actual === "dark" ? "true" : "false");

    menuColourRow.hidden = actual !== "dark" && actual !== "light";
    const accent = savedMenuAccent();
    menuSwatches.querySelectorAll(".swatch").forEach(function (swatch) {
        const on = swatch.dataset.accent === accent;
        swatch.classList.toggle("active", on);
        swatch.setAttribute("aria-pressed", on ? "true" : "false");
    });
}
showThemeSide();

/* Keeps the choice right when the Settings page or the device changes the theme */
new MutationObserver(showThemeSide).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent"] });

function chooseMenuTheme(name) {
    try {
        const current = JSON.parse(localStorage.getItem("mp_settings") || "{}");
        current.theme = name;
        localStorage.setItem("mp_settings", JSON.stringify(current));
    } catch (error) {}
    if (window.applyTheme) {
        window.applyTheme(name);
    }
    const pageThemeSelect = document.getElementById("theme-select");
    if (pageThemeSelect) {
        pageThemeSelect.value = name;
    }
}

menuLightButton.addEventListener("click", function () { chooseMenuTheme("light"); });
menuDarkButton.addEventListener("click", function () { chooseMenuTheme("dark"); });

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



/* ---------- Build the Home sections and Filter cards from titles.js ---------- */
function statusText(item) {
    return item.status.charAt(0).toUpperCase() + item.status.slice(1);
}
function slugOf(name) {
    return name.toLowerCase().replace(/ /g, "-");
}
function lastChapter(item) {
    return item.chapters[item.chapters.length - 1];
}
function textEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) { el.className = className; }
    el.textContent = text;
    return el;
}
function detailsHref(item) {
    return item.chapters.length ? "details.html?title=" + item.id : "#";
}
/* Wrap a cover or name in a link to the details page (only when the series has chapters) */
function linkToDetails(el, item) {
    if (!item.chapters.length) { return el; }
    const a = document.createElement("a");
    a.href = detailsHref(item);
    a.className = "cover-link";
    a.appendChild(el);
    return a;
}

document.querySelectorAll("[data-home]").forEach(function (box) {
    const all = (window.TITLES || []).slice();
    const by = box.dataset.home;
    let list;
    if (by === "new") {
        list = all.sort(function (a, b) { return b.added.localeCompare(a.added); });
    } else if (by === "popular") {
        list = all.sort(function (a, b) { return b.reviews - a.reviews; });
    } else if (by === "updated") {
        list = all.sort(function (a, b) { return b.updated.localeCompare(a.updated); });
    } else {
        list = all.filter(function (item) { return item.status.toLowerCase() === "completed"; });
    }
    list.slice(0, 2).forEach(function (item) {
        const card = document.createElement("div");
        card.className = "home-card";
        if (item.cover) {
            const image = document.createElement("img");
            image.src = item.cover;
            image.className = "home-img";
            image.alt = "";
            card.appendChild(linkToDetails(image, item));
        } else {
            card.appendChild(textEl("div", "cover-placeholder", "No Cover"));
        }
        const name = document.createElement("h3");
        name.textContent = item.name;
        const label = document.createElement("p");
        const bold = document.createElement("b");
        const last = lastChapter(item);
        bold.textContent = by === "completed" ? "Completed" : "Ch-" + (last ? last.number : 0);
        label.appendChild(bold);
        if (item.chapters.length) {
            const link = document.createElement("a");
            link.href = detailsHref(item);
            link.className = "detail-btn";
            link.appendChild(name);
            card.appendChild(link);
            const read = document.createElement("a");
            read.href = last ? chapterHref(item.id, last.number) : "#";
            read.className = "reader-btn";
            read.appendChild(label);
            card.appendChild(read);
        } else {
            card.appendChild(name);
            card.appendChild(label);
        }
        box.appendChild(card);
    });
});

const filterListBox = document.getElementById("novel-list");
if (filterListBox) {
    const holder = document.getElementById("no-results");
    (window.TITLES || []).forEach(function (item) {
        const card = document.createElement("div");
        card.className = "novel-card";
        card.dataset.status = item.status.toLowerCase();
        card.dataset.type = item.type.toLowerCase();
        card.dataset.genres = item.genres.map(slugOf).join(" ");
        card.dataset.added = item.added;
        card.dataset.updated = item.updated;
        card.dataset.chapters = String(item.chapters.length);
        card.dataset.rating = String(item.rating);
        card.dataset.reviews = String(item.reviews);
        const first = item.chapters[0];
        const rating = item.rating ? Number(item.rating).toFixed(1) + " ★" + (item.reviews ? " (" + item.reviews + ")" : "") : "N/A";
        card.innerHTML = '<h2 class="novel-title"></h2><hr><div class="novel-top"></div><div class="main-bottom"><div class="genres"></div><p><b>Description:</b> <span class="desc"></span></p></div>';
        const titleEl = card.querySelector(".novel-title");
        titleEl.appendChild(linkToDetails(document.createTextNode(item.name), item));
        const top = card.querySelector(".novel-top");
        if (item.cover) {
            const image = document.createElement("img");
            image.className = "img-placeholder";
            image.src = item.cover;
            image.alt = "Cover";
            top.appendChild(linkToDetails(image, item));
        } else {
            top.appendChild(textEl("div", "cover-box", "No Cover"));
        }
        const info = document.createElement("div");
        info.className = "novel-info";
        [["Status: " + statusText(item)], ["Views: " + item.views], ["Chapters: " + item.chapters.length], ["Rating: " + rating]].forEach(function (row) {
            info.appendChild(textEl("div", "stat-box", row[0]));
        });
        const buttons = document.createElement("div");
        buttons.className = "button-box";
        const details = textEl("a", "details-btn", " Details");
        details.href = detailsHref(item);
        const resumeAt = resumeFor(item.id);
        const start = textEl("a", "details-btn", resumeAt ? " Continue " + resumeAt.ch + "/" + resumeAt.total : " Start Reading");
        start.href = resumeAt ? chapterHref(item.id, resumeAt.ch) : (first ? chapterHref(item.id, first.number) : "#");
        buttons.appendChild(details);
        buttons.appendChild(start);
        info.appendChild(buttons);
        top.appendChild(info);
        card.querySelector(".genres").textContent = "Genres: " + item.genres.join(", ");
        card.querySelector(".desc").textContent = item.summary;
        filterListBox.insertBefore(card, holder);
    });
}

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
    const typeSelect = document.getElementById("type-select");
    const resultCount = document.getElementById("result-count");
    const resetButton = document.getElementById("reset-btn");
    const genreButtons = Array.from(panel.querySelectorAll(".tri"));
    const NEXT_STATE = { off: "include", include: "exclude", exclude: "off" };
    const STATE_WORDS = { off: "not selected", include: "included", exclude: "excluded" };
    const EMPTY_STATE = {
        text: "", status: "all", type: "all", sort: "added", direction: "desc",
        chapterMode: "min", chapterCount: "", rating: "0", reviews: "0",
        genreMode: "and", genres: {}
    };

    /* The filters that are currently applied to the list */
    let applied = EMPTY_STATE;

    function radioValue(name) {
        return panel.querySelector('input[name="' + name + '"]:checked').value;
    }

    function setRadio(name, value) {
        panel.querySelector('input[name="' + name + '"][value="' + value + '"]').checked = true;
    }

    function radioText(name, value) {
        return panel.querySelector('label[for="' + name + "-" + value + '"]').textContent;
    }

    function optionText(select, value) {
        return Array.from(select.options).find(function (option) { return option.value === value; }).text;
    }

    function readNumber(text) {
        if (text.trim() === "") {
            return null;
        }
        const number = Number(text);
        return isNaN(number) || number < 0 ? null : number;
    }

    function genreButton(slug) {
        return genreButtons.find(function (button) { return button.dataset.genre === slug; });
    }

    function genreName(slug) {
        return genreButton(slug).querySelector(".tri-name").textContent;
    }

    function setGenreState(button, state) {
        button.dataset.state = state;
        button.setAttribute("aria-label", genreName(button.dataset.genre) + ": " + STATE_WORDS[state]);
    }

    /* Read the form into a plain object, and write an object back into the form */
    function readState() {
        const genres = {};
        genreButtons.forEach(function (button) {
            if (button.dataset.state !== "off") {
                genres[button.dataset.genre] = button.dataset.state;
            }
        });
        return {
            text: searchInput.value.trim(),
            status: radioValue("status"),
            type: typeSelect.value,
            sort: orderBy.value,
            direction: radioValue("order"),
            chapterMode: chapterMode.value,
            chapterCount: chapterCount.value.trim(),
            rating: minRating.value,
            reviews: minReviews.value,
            genreMode: radioValue("genre-mode"),
            genres: genres
        };
    }

    function writeState(state) {
        searchInput.value = state.text;
        setRadio("status", state.status);
        typeSelect.value = state.type;
        orderBy.value = state.sort;
        setRadio("order", state.direction);
        chapterMode.value = state.chapterMode;
        chapterCount.value = state.chapterCount;
        minRating.value = state.rating;
        minReviews.value = state.reviews;
        setRadio("genre-mode", state.genreMode);
        genreButtons.forEach(function (button) {
            setGenreState(button, state.genres[button.dataset.genre] || "off");
        });
    }

    function genresWith(state, wanted) {
        return Object.keys(state.genres).filter(function (slug) { return state.genres[slug] === wanted; });
    }

    /* The only place the list is filtered: runs when Apply Filters is pressed */
    function applyState(state) {
        applied = state;

        const text = state.text.toLowerCase();
        const chapterLimit = readNumber(state.chapterCount);
        const ratingMin = Number(state.rating);
        const reviewsMin = Number(state.reviews);
        const included = genresWith(state, "include");
        const excluded = genresWith(state, "exclude");

        let shown = 0;

        cards.forEach(function (card) {
            const title = card.querySelector(".novel-title").textContent.toLowerCase();
            const cardGenres = card.dataset.genres.split(" ");

            let visible = title.includes(text);

            if (visible && state.status !== "all") {
                visible = card.dataset.status === state.status;
            }
            if (visible && state.type !== "all") {
                visible = card.dataset.type === state.type;
            }
            if (visible && chapterLimit !== null) {
                const chapters = Number(card.dataset.chapters);
                visible = state.chapterMode === "min" ? chapters >= chapterLimit : chapters <= chapterLimit;
            }
            if (visible) {
                visible = Number(card.dataset.rating) >= ratingMin && Number(card.dataset.reviews) >= reviewsMin;
            }
            if (visible && included.length > 0) {
                visible = state.genreMode === "and"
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

        /* Sort every card, then keep the "No titles found" message last */
        cards
            .map(function (card, index) {
                return { card: card, index: index, time: Date.parse(card.dataset[state.sort]) || 0 };
            })
            .sort(function (a, b) {
                const difference = state.direction === "asc" ? a.time - b.time : b.time - a.time;
                return difference !== 0 ? difference : a.index - b.index;
            })
            .forEach(function (item) {
                novelList.insertBefore(item.card, noResults);
            });

        resultCount.textContent = "Showing " + shown + " titles";
        noResults.hidden = shown !== 0;
        buildChips(state);
    }

    function commit() {
        applyState(readState());
    }

    function addChip(label, clear) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip";
        chip.textContent = label + " ✕";
        chip.setAttribute("aria-label", "Remove filter: " + label);
        chip.addEventListener("click", function () {
            writeState(applied);
            clear();
            commit();
        });
        chipBox.appendChild(chip);
    }

    function buildChips(state) {
        chipBox.textContent = "";

        if (state.text !== "") {
            addChip('Search: "' + state.text + '"', function () { searchInput.value = ""; });
        }
        if (state.status !== "all") {
            addChip("Status: " + radioText("status", state.status), function () { setRadio("status", "all"); });
        }
        if (state.type !== "all") {
            addChip("Type: " + optionText(typeSelect, state.type), function () { typeSelect.value = "all"; });
        }
        if (state.sort !== "added" || state.direction !== "desc") {
            addChip("Order: " + optionText(orderBy, state.sort) + ", " + radioText("order", state.direction), function () {
                orderBy.value = "added";
                setRadio("order", "desc");
            });
        }
        if (readNumber(state.chapterCount) !== null) {
            addChip("Chapters: " + optionText(chapterMode, state.chapterMode) + " " + readNumber(state.chapterCount), function () {
                chapterCount.value = "";
            });
        }
        if (state.rating !== "0") {
            addChip("Rating: " + optionText(minRating, state.rating), function () { minRating.value = "0"; });
        }
        if (state.reviews !== "0") {
            addChip("Reviews: " + optionText(minReviews, state.reviews), function () { minReviews.value = "0"; });
        }

        const included = genresWith(state, "include");
        if (included.length > 0) {
            const joiner = state.genreMode === "and" ? " and " : " or ";
            addChip("Genres: " + included.map(genreName).join(joiner), function () {
                included.forEach(function (slug) { setGenreState(genreButton(slug), "off"); });
            });
        }
        const excluded = genresWith(state, "exclude");
        if (excluded.length > 0) {
            addChip("Not: " + excluded.map(genreName).join(", "), function () {
                excluded.forEach(function (slug) { setGenreState(genreButton(slug), "off"); });
            });
        }
    }

    function setPanel(open) {
        panel.hidden = !open;
        editButton.setAttribute("aria-expanded", open ? "true" : "false");
        editButton.textContent = open ? "Close Filters" : "Edit Filters";
    }

    /* Closing the panel without pressing Apply drops the unapplied changes */
    editButton.addEventListener("click", function () {
        if (!panel.hidden) {
            writeState(applied);
        }
        setPanel(panel.hidden);
    });

    genreButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            setGenreState(button, NEXT_STATE[button.dataset.state]);
        });
    });

    panel.addEventListener("submit", function (event) {
        event.preventDefault();
        commit();
        setPanel(false);
        resultCount.scrollIntoView({ block: "start" });
    });

    resetButton.addEventListener("click", function () {
        writeState(EMPTY_STATE);
        commit();
    });

    /* Open with a genre already included, e.g. filter.html?genre=action */
    const wanted = new URLSearchParams(window.location.search).get("genre");
    if (wanted && genreButton(wanted.toLowerCase())) {
        const genres = {};
        genres[wanted.toLowerCase()] = "include";
        writeState(Object.assign({}, EMPTY_STATE, { genres: genres }));
    }

    /* Or with a type already chosen, e.g. filter.html?type=manhwa */
    const wantedType = new URLSearchParams(window.location.search).get("type");
    if (wantedType && Array.from(typeSelect.options).some(function (o) { return o.value === wantedType.toLowerCase(); })) {
        writeState(Object.assign({}, applied === EMPTY_STATE ? EMPTY_STATE : readState(), { type: wantedType.toLowerCase() }));
    }

    commit();
}


/* ---------- Saved data (stored in the visitor's own browser) ---------- */
const CATALOG = {};
(window.TITLES || []).forEach(function (item) {
    const last = item.chapters[item.chapters.length - 1];
    CATALOG[item.id] = {
        title: item.name,
        cover: item.cover,
        link: "details.html?title=" + item.id,
        chapter: last ? last.title : ""
    };
});

/* Which title and chapter this page is about (from the address, e.g. ?title=blue-will&ch=2) */
const PAGE_PARAMS = new URLSearchParams(window.location.search);
const ACTIVE_TITLE = (window.TITLES || []).find(function (item) { return item.id === PAGE_PARAMS.get("title"); }) || (window.TITLES || [])[0];
const ACTIVE_CHAPTER = ACTIVE_TITLE
    ? (ACTIVE_TITLE.chapters.find(function (c) { return String(c.number) === PAGE_PARAMS.get("ch"); }) || ACTIVE_TITLE.chapters[0])
    : null;
function chapterHref(titleId, number) {
    return "reader.html?title=" + titleId + "&ch=" + number;
}


function loadData(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
        return fallback;
    }
}

var dataSyncTimer = null;
const ACCOUNT_KEYS = ["mp_history", "mp_stats", "mp_progress", "mp_lib_meta", "mp_folders"];
function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        /* storage blocked: the site still works, it just cannot remember */
    }
    if (key === "mp_library" && typeof scheduleLibraryPush === "function") {
        scheduleLibraryPush();
    }
    if (ACCOUNT_KEYS.indexOf(key) >= 0 && typeof scheduleDataSync === "function") {
        scheduleDataSync();
    }
}

const BASE_CATS = [["all", "All"], ["reading", "Reading"], ["later", "Read Later"], ["completed", "Completed"], ["trash", "Trash"]];
function getLibrary() {
    const list = loadData("mp_library", []);
    return Array.isArray(list) ? list.filter(function (id) { return CATALOG[id]; }) : [];
}

function getSettings() {
    const saved = loadData("mp_settings", {});
    return {
        remember: saved.remember !== false,
        width: saved.width === "medium" ? "medium" : "full",
        theme: ["grey", "dark", "light", "system"].includes(saved.theme) ? saved.theme : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").media !== "not all" ? "system" : "light"),
        readerType: saved.readerType === "single" ? "single" : "infinite",
        accent: ["blue", "green", "purple", "red", "orange"].includes(saved.accent) ? saved.accent : ""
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
        libraryButton.textContent = saved ? "In Library: " + categoryName(bookId) : "Add to Library";
    }

    libraryButton.addEventListener("click", function () {
        openLibrarySheet(bookId, updateLibraryButton);
    });

    updateLibraryButton();

    const startButton = document.querySelector(".start-reading-btn");
    const progress = loadData("mp_progress", {});
    if (startButton && getSettings().remember && progress[bookId + "-ch1"] > 0) {
        startButton.textContent = "Continue Reading";
    }
}

/* Where did you stop in a title? Uses your history, or the furthest chapter you finished. */
function resumeFor(id) {
    const item = (window.TITLES || []).find(function (t) { return t.id === id; });
    if (!item || !item.chapters.length) { return null; }
    const hist = getHistory()[id];
    let ch = hist ? hist.ch : 0;
    if (!ch) {
        getStats().read.forEach(function (key) {
            if (key.indexOf(id + "-ch") === 0) { ch = Math.max(ch, Number(key.slice((id + "-ch").length)) || 0); }
        });
    }
    if (!ch || !item.chapters.some(function (c) { return c.number === ch; })) { return null; }
    return { ch: ch, total: item.chapters.length };
}

/* Send a row to a public table (reports, messages). Signed-in people send as themselves, guests send anonymously. */
function sendToServer(table, row) {
    if (!window.SUPABASE) { return Promise.reject(new Error("No server")); }
    if (isSignedIn()) { return sbUser("POST", table, row, "return=minimal"); }
    return fetch(window.SUPABASE.url + "/rest/v1/" + table, {
        method: "POST",
        headers: { apikey: window.SUPABASE.key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(row)
    }).then(function (response) {
        if (!response.ok) { throw new Error("Server answered " + response.status); }
        return null;
    });
}

/* ---------- Library page ---------- */

function getFolders() {
    const list = loadData("mp_folders", []);
    return Array.isArray(list) ? list.slice(0, 3) : [];
}
function getMeta() {
    const meta = loadData("mp_lib_meta", {});
    return meta && typeof meta === "object" ? meta : {};
}
function getHistory() {
    const hist = loadData("mp_history", {});
    return hist && typeof hist === "object" ? hist : {};
}
function agoText(ms) {
    if (!ms || isNaN(ms)) { return "unknown"; }
    const s = (Date.now() - ms) / 1000;
    if (s < 60) { return "just now"; }
    function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s") + " ago"; }
    if (s < 3600) { return Math.floor(s / 60) + " min ago"; }
    if (s < 86400) { return plural(Math.floor(s / 3600), "hour"); }
    if (s < 86400 * 30) { return plural(Math.floor(s / 86400), "day"); }
    return plural(Math.floor(s / (86400 * 30)), "month");
}
function readCount(titleId) {
    return getStats().read.filter(function (key) { return key.indexOf(titleId + "-ch") === 0; }).length;
}
function titleItem(id) {
    return (window.TITLES || []).find(function (t) { return t.id === id; });
}

const libraryTabs = document.getElementById("lib-tabs");
if (libraryTabs) {
    let activeCat = "all";
    const catBox = document.getElementById("lib-cats");
    const listBox = document.getElementById("lib-list");

    function categoryOf(id) {
        const meta = getMeta()[id] || "reading";
        const valid = BASE_CATS.some(function (c) { return c[0] === meta; }) || getFolders().some(function (f) { return f.id === meta; });
        return valid ? meta : "reading";
    }
    function allCats() {
        return BASE_CATS.concat(getFolders().map(function (f) { return [f.id, f.name]; }));
    }

    function makeCover(item) {
        if (item && item.cover) {
            const image = document.createElement("img");
            image.className = "lib-cover";
            image.src = item.cover;
            image.alt = "";
            return image;
        }
        const box = document.createElement("div");
        box.className = "lib-cover lib-nocover";
        box.textContent = "No Cover";
        return box;
    }

    function renderCats() {
        catBox.textContent = "";
        allCats().forEach(function (c) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "lib-cat" + (c[0] === activeCat ? " active" : "");
            button.textContent = c[1];
            button.addEventListener("click", function () { activeCat = c[0]; renderLibrary(); });
            catBox.appendChild(button);
        });
        if (getFolders().length < 3) {
            const add = document.createElement("button");
            add.type = "button";
            add.className = "lib-cat";
            add.textContent = "+ Add New Folder";
            add.addEventListener("click", function () {
                const name = (window.prompt("Folder name (up to 20 letters):") || "").trim().slice(0, 20);
                if (!name) { return; }
                const folders = getFolders();
                folders.push({ id: "f" + Date.now(), name: name });
                saveData("mp_folders", folders);
                renderLibrary();
            });
            catBox.appendChild(add);
        }
    }

    function renderLibrary() {
        renderCats();
        listBox.textContent = "";
        const ids = getLibrary().filter(function (id) {
            const cat = categoryOf(id);
            return activeCat === "all" ? cat !== "trash" : cat === activeCat;
        });

        const folder = getFolders().find(function (f) { return f.id === activeCat; });
        if (folder) {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "page-btn";
            del.textContent = "Delete folder \"" + folder.name + "\"";
            del.addEventListener("click", function () {
                if (!window.confirm("Delete this folder? Its titles move to Reading.")) { return; }
                saveData("mp_folders", getFolders().filter(function (f) { return f.id !== folder.id; }));
                activeCat = "all";
                renderLibrary();
            });
            listBox.appendChild(del);
        }

        if (ids.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.innerHTML = "<p><b>Nothing here.</b></p><p>Open a title and press \"Add to Library\" to save it.</p>";
            const browse = document.createElement("a");
            browse.href = "filter.html";
            browse.className = "page-btn";
            browse.textContent = "Browse Series";
            empty.appendChild(browse);
            listBox.appendChild(empty);
            return;
        }

        ids.forEach(function (id) {
            const item = titleItem(id);
            const hist = getHistory()[id];
            const total = item ? item.chapters.length : 0;
            const done = readCount(id);
            const card = document.createElement("div");
            card.className = "lib-card";

            const top = document.createElement("div");
            top.className = "lib-top";
            top.appendChild(makeCover(item));

            const info = document.createElement("div");
            info.className = "lib-info";
            const name = document.createElement("a");
            name.href = CATALOG[id].link;
            name.className = "lib-title";
            name.textContent = CATALOG[id].title;
            info.appendChild(name);
            if (item && item.rating) {
                info.appendChild(textEl("span", "lib-rating", Number(item.rating).toFixed(1) + " ★"));
            }
            info.appendChild(textEl("div", "lib-line", "Last Read At: " + (hist ? agoText(hist.time) : "never")));
            info.appendChild(textEl("div", "lib-line", "Novel Updated: " + (item ? agoText(Date.parse(item.updated)) : "unknown")));
            const progress = textEl("div", "lib-progress", "Progress: " + done + "/" + total);
            const bar = document.createElement("div");
            bar.className = "pf-bar";
            const fill = document.createElement("div");
            fill.className = "lib-fill";
            fill.style.width = total ? Math.min(100, Math.round(done / total * 100)) + "%" : "0%";
            bar.appendChild(fill);
            info.appendChild(progress);
            info.appendChild(bar);
            top.appendChild(info);
            card.appendChild(top);

            const row = document.createElement("div");
            row.className = "lib-row";
            const go = document.createElement("a");
            go.className = "lib-go";
            const resume = resumeFor(id);
            const startAt = resume ? resume.ch : (item && item.chapters[0] ? item.chapters[0].number : 1);
            go.href = item && item.chapters.length ? chapterHref(id, startAt) : CATALOG[id].link;
            go.textContent = resume ? "Continue " + resume.ch + "/" + resume.total : "Start reading";
            row.appendChild(go);

            const select = document.createElement("select");
            select.className = "lib-select";
            allCats().filter(function (c) { return c[0] !== "all"; }).forEach(function (c) {
                const option = document.createElement("option");
                option.value = c[0];
                option.textContent = c[1];
                option.selected = c[0] === categoryOf(id);
                select.appendChild(option);
            });
            const removeOption = document.createElement("option");
            removeOption.value = "__remove";
            removeOption.textContent = "Remove from library";
            select.appendChild(removeOption);
            select.addEventListener("change", function () {
                if (select.value === "__remove") {
                    saveData("mp_library", getLibrary().filter(function (other) { return other !== id; }));
                } else {
                    const meta = getMeta();
                    meta[id] = select.value;
                    saveData("mp_lib_meta", meta);
                }
                renderLibrary();
                renderUpdates();
            });
            row.appendChild(select);
            card.appendChild(row);
            listBox.appendChild(card);
        });
    }

    function renderUpdates() {
        const box = document.getElementById("lib-updates");
        box.textContent = "";
        const stats = getStats();
        let any = false;
        getLibrary().forEach(function (id) {
            if (categoryOf(id) === "trash") { return; }
            const item = titleItem(id);
            if (!item) { return; }
            const unread = item.chapters.filter(function (c) { return stats.read.indexOf(id + "-ch" + c.number) === -1; });
            if (!unread.length) { return; }
            any = true;
            const card = document.createElement("div");
            card.className = "lib-card";
            const top = document.createElement("div");
            top.className = "lib-top";
            top.appendChild(makeCover(item));
            const info = document.createElement("div");
            info.className = "lib-info";
            const name = document.createElement("a");
            name.href = CATALOG[id].link;
            name.className = "lib-title";
            name.textContent = item.name;
            info.appendChild(name);
            info.appendChild(textEl("div", "lib-line", unread.length + (unread.length === 1 ? " chapter" : " chapters") + " you have not read"));
            info.appendChild(textEl("div", "lib-line", "Updated: " + agoText(Date.parse(item.updated))));
            const next = document.createElement("a");
            next.className = "lib-go lib-go-solo";
            next.href = chapterHref(id, unread[0].number);
            next.textContent = "Read " + unread[0].title;
            info.appendChild(next);
            top.appendChild(info);
            card.appendChild(top);
            box.appendChild(card);
        });
        if (!any) {
            box.innerHTML = '<div class="empty-state"><p><b>You are all caught up.</b></p><p>Titles in your library with chapters you have not read show here.</p></div>';
        }
    }

    function renderHistory() {
        const box = document.getElementById("lib-history");
        const clear = document.getElementById("lib-clear-history");
        box.textContent = "";
        const hist = getHistory();
        const ids = Object.keys(hist).filter(function (id) { return titleItem(id); }).sort(function (a, b) { return hist[b].time - hist[a].time; });
        clear.hidden = ids.length === 0;
        if (!ids.length) {
            box.innerHTML = '<div class="empty-state"><p><b>No history yet.</b></p><p>Series you read show up here.</p></div>';
            return;
        }
        ids.forEach(function (id) {
            const item = titleItem(id);
            const card = document.createElement("div");
            card.className = "lib-card";
            const top = document.createElement("div");
            top.className = "lib-top";
            top.appendChild(makeCover(item));
            const info = document.createElement("div");
            info.className = "lib-info";
            const name = document.createElement("a");
            name.href = CATALOG[id].link;
            name.className = "lib-title";
            name.textContent = item.name;
            info.appendChild(name);
            info.appendChild(textEl("div", "lib-line", "Last read chapter " + hist[id].ch + ", " + agoText(hist[id].time)));
            const go = document.createElement("a");
            go.className = "lib-go lib-go-solo";
            go.href = chapterHref(id, hist[id].ch);
            go.textContent = "Continue";
            info.appendChild(go);
            top.appendChild(info);
            card.appendChild(top);
            box.appendChild(card);
        });
    }

    document.getElementById("lib-clear-history").addEventListener("click", function () {
        if (window.confirm("Clear your reading history?")) {
            saveData("mp_history", {});
            renderHistory();
            renderLibrary();
        }
    });

    const libTabButtons = Array.from(libraryTabs.querySelectorAll(".pf-tab"));
    libTabButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            libTabButtons.forEach(function (other) { other.classList.toggle("active", other === button); });
            document.querySelectorAll("[data-libpanel]").forEach(function (panel) { panel.hidden = panel.dataset.libpanel !== button.dataset.lib; });
            if (button.dataset.lib === "updates") { renderUpdates(); }
            if (button.dataset.lib === "history") { renderHistory(); }
        });
    });

    renderLibrary();
}

/* ---------- Settings page ---------- */
const clearButton = document.getElementById("clear-library");
if (clearButton) {
    const rememberBox = document.getElementById("remember-chapter");
    const widthSelect = document.getElementById("reader-width");
    const themeSelect = document.getElementById("theme-select");
    const typeSelect = document.getElementById("reader-type");
    const settings = getSettings();

    rememberBox.checked = settings.remember;
    widthSelect.value = settings.width;
    themeSelect.value = settings.theme;
    typeSelect.value = settings.readerType;

    function saveSettings() {
        const current = loadData("mp_settings", {});
        current.remember = rememberBox.checked;
        current.width = widthSelect.value;
        current.theme = themeSelect.value;
        current.readerType = typeSelect.value;
        saveData("mp_settings", current);
    }

    rememberBox.addEventListener("change", saveSettings);
    widthSelect.addEventListener("change", saveSettings);
    typeSelect.addEventListener("change", saveSettings);
    themeSelect.addEventListener("change", function () {
        saveSettings();
        if (window.applyTheme) {
            window.applyTheme(themeSelect.value);
        }
    });

    clearButton.addEventListener("click", function () {
        if (window.confirm("Remove everything from your library?")) {
            saveData("mp_library", []);
        }
    });
}

/* ---------- Reader page: fill the page from titles.js ---------- */
if (document.querySelector(".reader-content") && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const list = ACTIVE_TITLE.chapters;
    const at = list.indexOf(ACTIVE_CHAPTER);
    document.title = ACTIVE_CHAPTER.title + " - " + ACTIVE_TITLE.name + " - Panel Atlas";
    const historyNow = loadData("mp_history", {});
    historyNow[ACTIVE_TITLE.id] = { ch: ACTIVE_CHAPTER.number, time: Date.now() };
    saveData("mp_history", historyNow);
    const titleLink = document.getElementById("reader-title-link");
    titleLink.textContent = ACTIVE_TITLE.name;
    titleLink.href = "details.html?title=" + ACTIVE_TITLE.id;
    const content = document.querySelector(".reader-content");
    ACTIVE_CHAPTER.pages.forEach(function (src, index) {
        const image = document.createElement("img");
        image.className = "reader-img";
        image.src = src;
        image.alt = ACTIVE_CHAPTER.title + " page " + (index + 1);
        content.appendChild(image);
    });
    document.querySelectorAll(".chapter-nav").forEach(function (bar) {
        const links = bar.querySelectorAll("a");
        const steps = [list[at - 1], list[at + 1]];
        [0, 1].forEach(function (n) {
            if (steps[n]) {
                links[n].href = chapterHref(ACTIVE_TITLE.id, steps[n].number);
                links[n].classList.remove("disabled");
                links[n].removeAttribute("aria-disabled");
            }
        });
        bar.querySelector("span").textContent = "Chapter " + ACTIVE_CHAPTER.number;
    });
    document.querySelector(".reader-end p").textContent = "End of " + ACTIVE_CHAPTER.title;
    document.querySelector(".reader-end a").href = "details.html?title=" + ACTIVE_TITLE.id;
    const card = document.querySelector(".rp-card");
    if (card) {
        card.href = "details.html?title=" + ACTIVE_TITLE.id;
        card.querySelector("img").src = ACTIVE_TITLE.cover;
        card.querySelector("b").textContent = ACTIVE_TITLE.name;
        card.querySelector("small").textContent = ACTIVE_TITLE.type.toUpperCase();
    }
    const libraryBtn = document.getElementById("rp-library");
    if (libraryBtn) { libraryBtn.dataset.id = ACTIVE_TITLE.id; }
}

/* ---------- Reader page: width and remembering where you stopped ---------- */
const readerContent = document.querySelector(".reader-content");
if (readerContent) {
    const chapterKey = ACTIVE_TITLE.id + "-ch" + ACTIVE_CHAPTER.number;

    window.applyReaderWidth = function () {
        const medium = getSettings().width === "medium";
        readerContent.querySelectorAll(".reader-img").forEach(function (image) {
            image.style.maxWidth = medium ? "600px" : "";
        });
    };
    window.applyReaderWidth();

    if (getSettings().remember) {
        window.addEventListener("load", function () {
            const saved = loadData("mp_progress", {})[chapterKey];
            if (saved > 0 && getSettings().readerType === "infinite") {
                window.scrollTo(0, saved);
            }
        });
    }

    let timer = null;
    window.addEventListener("scroll", function () {
        if (!getSettings().remember || getSettings().readerType !== "infinite") {
            return;
        }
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

/* ---------- Header popups: Notifications and Profile ---------- */
const headerBar = document.querySelector("header");
let openPopup = null;

function closePopup() {
    if (openPopup) {
        openPopup.popup.hidden = true;
        openPopup.button.setAttribute("aria-expanded", "false");
        openPopup = null;
    }
}

function makePopup(button, popup) {
    popup.className = "header-popup";
    popup.hidden = true;
    document.body.appendChild(popup);
    button.setAttribute("aria-haspopup", "true");
    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", function () {
        const wasOpen = openPopup && openPopup.popup === popup;
        closePopup();
        if (wasOpen) {
            return;
        }
        popup.style.top = (headerBar.getBoundingClientRect().bottom + 6) + "px";
        popup.hidden = false;
        button.setAttribute("aria-expanded", "true");
        openPopup = { popup: popup, button: button };
    });
}

document.addEventListener("click", function (event) {
    if (openPopup && !event.target.closest(".header-popup, .right-buttons button")) {
        closePopup();
    }
});
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closePopup();
    }
});

const ICON_PROFILE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>';
const ICON_SETTINGS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>';

function getNotifications() {
    const list = loadData("mp_notifications", []);
    return Array.isArray(list) ? list.filter(function (item) {
        return item && typeof item.text === "string" && item.text;
    }) : [];
}

function notificationTime(item) {
    const date = new Date(item.time);
    return isNaN(date.getTime()) ? "" : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

const notificationButton = document.getElementById("notification-btn");
if (notificationButton) {
    const notificationPopup = document.createElement("div");
    notificationPopup.id = "notification-popup";

    const notificationTitle = document.createElement("div");
    notificationTitle.className = "popup-title";
    notificationTitle.textContent = "Notifications";
    notificationPopup.appendChild(notificationTitle);

    const latest = getNotifications().slice(0, 3);
    if (latest.length === 0) {
        const empty = document.createElement("p");
        empty.className = "popup-empty";
        empty.textContent = "No new notifications.";
        notificationPopup.appendChild(empty);
    } else {
        latest.forEach(function (item) {
            const line = document.createElement("p");
            line.className = "popup-note";
            line.textContent = item.text;
            notificationPopup.appendChild(line);
        });
    }

    const seeAll = document.createElement("a");
    seeAll.href = "profile.html#notifications";
    seeAll.className = "popup-link popup-all";
    seeAll.textContent = "See all notifications";
    notificationPopup.appendChild(seeAll);

    makePopup(notificationButton, notificationPopup);
}

function getProfile() {
    const saved = loadData("mp_profile", {});
    return {
        name: typeof saved.name === "string" ? saved.name.trim().slice(0, 24) : "",
        bio: typeof saved.bio === "string" ? saved.bio.trim().slice(0, 120) : ""
    };
}

const profileButton = document.getElementById("profile-btn");
if (profileButton) {
    const profilePopup = document.createElement("div");
    profilePopup.id = "profile-popup";

    const popupName = document.createElement("div");
    popupName.className = "popup-title";
    popupName.innerHTML = levelIcon(levelNow(currentXp(getStats()))) + " ";
    popupName.appendChild(document.createTextNode(getProfile().name || "Guest reader"));
    profilePopup.appendChild(popupName);

    [["profile.html", ICON_PROFILE, "Profile"], ["profile.html#settings", ICON_SETTINGS, "Settings"]].forEach(function (item) {
        const link = document.createElement("a");
        link.href = item[0];
        link.className = "popup-link";
        link.innerHTML = item[1];
        const label = document.createElement("span");
        label.textContent = item[2];
        link.appendChild(label);
        profilePopup.appendChild(link);
    });
    const authLink = document.createElement("a");
    authLink.className = "popup-link";
    authLink.href = "profile.html#settings";
    const authLabel = document.createElement("span");
    authLabel.textContent = isSignedIn() ? "Account and log out" : "Log in or sign up";
    authLink.appendChild(authLabel);
    profilePopup.appendChild(authLink);
    makePopup(profileButton, profilePopup);
}


/* ---------- Reading stats and levels ---------- */
function getStats() {
    const saved = loadData("mp_stats", {});
    return {
        seconds: Number(saved.seconds) > 0 ? Number(saved.seconds) : 0,
        read: Array.isArray(saved.read) ? saved.read : [],
        days: saved.days && typeof saved.days === "object" ? saved.days : {}
    };
}

/* Levels. Level 0 is a guest (not signed in). Signing in starts you at level 1. */
function isSignedIn() {
    return !!loadData("mp_user", null) && !!loadData("mp_session", null);
}
function levelFloors() {
    return [0, 0, 100, 500, 1500, 3000];
}
/* XP from reading: 10 XP for each day on which you read 10 or more chapters */
function readingXp(stats) {
    let xp = 0;
    Object.keys(stats.days).forEach(function (day) {
        if (Array.isArray(stats.days[day]) && stats.days[day].length >= 10) { xp += 10; }
    });
    return xp;
}
/* Author XP is a separate track. It opens when you upload your first series:
   1 XP for every 100 views on your own works, with no limit.
   Later this comes from the server; for now there are no uploads. */
function authorData() {
    return loadData("mp_author", null);
}
function isAuthor() {
    const data = authorData();
    return isSignedIn() && !!data && Number(data.titles) > 0;
}
function authorXp() {
    const data = authorData();
    return isAuthor() ? Math.floor((Number(data.views) || 0) / 100) : 0;
}
function currentXp(stats) {
    return readingXp(stats);
}
function levelFor(xp) {
    const floors = levelFloors();
    let level = 1;
    for (let n = 2; n <= 5; n += 1) {
        if (xp >= floors[n]) { level = n; }
    }
    return level;
}
function levelNow(xp) {
    if (!isSignedIn()) { return 0; }
    return levelFor(xp);
}
function levelColour(level) {
    return ["#8a8a8a", "#3b82f6", "#22c55e", "#a855f7", "#f97316", "#eab308"][level] || "#8a8a8a";
}
function levelIcon(level) {
    return '<svg class="lv-icon" viewBox="0 0 24 24" width="22" height="22" role="img" aria-label="Level ' + level + '">' +
        '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" fill="' + levelColour(level) + '"/>' +
        '<text x="12" y="15.5" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="sans-serif">' + level + '</text></svg>';
}
/* How many chapters of a series must be read before a review (series with fewer chapters: all of them) */
function reviewNeeds(level) {
    return { 1: 15, 2: 10, 3: 7, 4: 5, 5: 3 }[level] || 0;
}
function canReview(level, chaptersInSeries, readInSeries) {
    if (level < 1) { return false; }
    return readInSeries >= Math.min(reviewNeeds(level), chaptersInSeries);
}

/* Count reading time and finished chapters (reader page only) */
if (document.getElementById("reader-bar") && typeof ACTIVE_TITLE !== "undefined" && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    setInterval(function () {
        if (document.visibilityState !== "visible") { return; }
        const stats = getStats();
        stats.seconds += 10;
        saveData("mp_stats", stats);
    }, 10000);

    function markRead(key) {
        const stats = getStats();
        let changed = false;
        if (stats.read.indexOf(key) === -1) {
            stats.read.push(key);
            changed = true;
        }
        const today = new Date().toISOString().slice(0, 10);
        if (!Array.isArray(stats.days[today])) { stats.days[today] = []; }
        if (stats.days[today].indexOf(key) === -1) {
            stats.days[today].push(key);
            changed = true;
        }
        if (changed) { saveData("mp_stats", stats); }
    }
    const endBox = document.querySelector(".reader-end");
    if (endBox && "IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                const label = document.querySelector(".chapter-nav span");
                const number = label ? label.textContent.replace(/\D/g, "") : ACTIVE_CHAPTER.number;
                markRead(ACTIVE_TITLE.id + "-ch" + number);
            }
        }).observe(endBox);
    }
}

/* ---------- Profile page ---------- */
const profileForm = document.getElementById("profile-form");
if (profileForm) {
    const nameInput = document.getElementById("profile-name");
    const bioInput = document.getElementById("profile-bio");
    const avatar = document.getElementById("profile-avatar");
    const shownName = document.getElementById("profile-shown-name");
    const profile = getProfile();

    nameInput.value = profile.name;
    bioInput.value = profile.bio;

    function showProfile() {
        const name = nameInput.value.trim() || "Guest reader";
        shownName.textContent = name;
        avatar.textContent = nameInput.value.trim() ? nameInput.value.trim().charAt(0).toUpperCase() : "?";
    }
    showProfile();
    nameInput.addEventListener("input", showProfile);


    profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const old = loadData("mp_profile", {});
        saveData("mp_profile", { name: nameInput.value.trim(), bio: bioInput.value.trim(), joined: old.joined || new Date().toISOString() });
        if (typeof pushProfileName === "function") { pushProfileName(); }
        showToast("Saved.");
        showProfile();
        fillBio();
    });

    /* First visit: remember the day the profile started */
    const stored = loadData("mp_profile", {});
    if (!stored.joined) {
        stored.joined = new Date().toISOString();
        saveData("mp_profile", stored);
    }
    document.getElementById("pf-joined").textContent = "Joined " + new Date(stored.joined).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

    function fillBio() {
        const bio = bioInput.value.trim();
        document.getElementById("pf-bio").textContent = bio || "Nothing here yet. Add a few words in Settings.";
    }
    fillBio();

    /* Stats, level and badges */
    const stats = getStats();
    const xp = currentXp(stats);
    const level = levelNow(xp);
    const floors = levelFloors();
    const hours = stats.seconds / 3600;
    document.getElementById("pf-hours").textContent = hours < 10 ? hours.toFixed(1) : String(Math.round(hours));
    document.getElementById("pf-chapters").textContent = String(stats.read.length);
    document.getElementById("pf-name-icon").innerHTML = levelIcon(level);
    document.getElementById("pf-badge").textContent = level === 0 ? "Guest" : "Level " + level;
    const fill = document.getElementById("pf-bar-fill");
    if (level === 0) {
        document.getElementById("pf-level").textContent = "LV 0 (Guest)";
        document.getElementById("pf-xp").textContent = "Sign in to start";
        fill.style.width = "0%";
        document.getElementById("pf-perk-level").textContent = "Level 0 (Guest)";
        document.getElementById("pf-perk-next").textContent = "Sign in to start at level 1. Guests can read chapters but cannot comment or review.";
    } else if (level === 5) {
        document.getElementById("pf-level").textContent = "LV 5";
        document.getElementById("pf-xp").textContent = xp + " XP (max level)";
        fill.style.width = "100%";
        document.getElementById("pf-perk-level").textContent = "Level 5";
        document.getElementById("pf-perk-next").textContent = "(max level)";
    } else {
        document.getElementById("pf-level").textContent = "LV " + level;
        document.getElementById("pf-xp").textContent = xp + " / " + floors[level + 1] + " XP";
        fill.style.width = Math.min(100, Math.round((xp - floors[level]) / (floors[level + 1] - floors[level]) * 100)) + "%";
        document.getElementById("pf-perk-level").textContent = "Level " + level;
        document.getElementById("pf-perk-next").textContent = "(" + (floors[level + 1] - xp) + " XP to level " + (level + 1) + ")";
    }

    const authorBox = document.getElementById("pf-author-box");
    if (isAuthor()) {
        const axp = authorXp();
        const alevel = levelFor(axp);
        authorBox.hidden = false;
        document.getElementById("pf-author-level").textContent = "CREATOR LV " + alevel;
        document.getElementById("pf-author-xp").textContent = alevel === 5 ? axp + " XP (max level)" : axp + " / " + floors[alevel + 1] + " XP";
        document.getElementById("pf-author-fill").style.width = alevel === 5 ? "100%" : Math.min(100, Math.round((axp - floors[alevel]) / (floors[alevel + 1] - floors[alevel]) * 100)) + "%";
    }

    const badgeBox = document.getElementById("pf-badges");
    [["First chapter", stats.read.length >= 1], ["10 chapters", stats.read.length >= 10], ["1 hour reader", stats.seconds >= 3600], ["Collector", getLibrary().length >= 3]].forEach(function (b) {
        const chip = document.createElement("span");
        chip.className = "pf-chip" + (b[1] ? " on" : "");
        chip.textContent = b[0];
        badgeBox.appendChild(chip);
    });

    /* Reports saved on this device */
    const reportList = document.getElementById("pf-report-list");
    const reportEmpty = document.getElementById("pf-report-empty");
    const mine = loadData("mp_reports", []);
    const reports = Array.isArray(mine) ? mine.slice().reverse() : [];
    reports.forEach(function (r) {
        const row = document.createElement("div");
        row.className = "setting-row notification-item";
        const what = r.title ? "Series: " + r.title : "Chapter: " + (r.chapter || "");
        const text = document.createElement("span");
        text.textContent = r.reason + " (" + what + ")" + (r.note ? " - " + r.note : "");
        row.appendChild(text);
        if (r.time) {
            const time = document.createElement("small");
            time.textContent = new Date(r.time).toLocaleDateString();
            row.appendChild(time);
        }
        reportList.appendChild(row);
    });
    reportEmpty.hidden = reports.length > 0;

    /* Sliding tabs, and the address (#settings) opens a tab directly */
    const tabButtons = Array.from(document.querySelectorAll(".pf-tab"));
    const tabPanels = Array.from(document.querySelectorAll(".pf-panel"));
    function openTab(name, scrollTab) {
        const exists = tabButtons.some(function (b) { return b.dataset.pf === name; });
        if (!exists) { name = "profile"; }
        tabButtons.forEach(function (b) {
            const on = b.dataset.pf === name;
            b.classList.toggle("active", on);
            if (on && scrollTab) { b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }
        });
        tabPanels.forEach(function (p) { p.hidden = p.dataset.pfpanel !== name; });
    }
    tabButtons.forEach(function (b) {
        b.addEventListener("click", function () {
            history.replaceState(null, "", "#" + b.dataset.pf);
            openTab(b.dataset.pf, true);
        });
    });
    window.addEventListener("hashchange", function () { openTab(window.location.hash.slice(1), true); });
    openTab(window.location.hash.slice(1), true);
}

/* ---------- Notifications page ---------- */
const notificationList = document.getElementById("notification-list");
if (notificationList) {
    const emptyBox = document.getElementById("notification-empty");
    const clearNotifications = document.getElementById("clear-notifications");

    function renderNotifications() {
        const items = getNotifications();
        notificationList.textContent = "";
        items.forEach(function (item) {
            const row = document.createElement("div");
            row.className = "setting-row notification-item";
            const text = document.createElement("span");
            text.textContent = item.text;
            row.appendChild(text);
            const when = notificationTime(item);
            if (when) {
                const time = document.createElement("small");
                time.textContent = when;
                row.appendChild(time);
            }
            notificationList.appendChild(row);
        });
        emptyBox.hidden = items.length > 0;
        clearNotifications.hidden = items.length === 0;
    }
    renderNotifications();

    clearNotifications.addEventListener("click", function () {
        if (window.confirm("Clear all notifications?")) {
            saveData("mp_notifications", []);
            renderNotifications();
        }
    });
}

/* ---------- Header hides when you scroll down and comes back when you scroll up ---------- */
if (headerBar) {
    let lastScrollY = window.scrollY;
    let scrollTicking = false;

    function updateHeader() {
        const y = window.scrollY;
        const headerHeight = headerBar.offsetHeight;
        if (y <= headerHeight) {
            headerBar.classList.remove("header-hidden");
        } else if (y > lastScrollY + 8) {
            headerBar.classList.add("header-hidden");
            closePopup();
        } else if (y < lastScrollY - 8) {
            headerBar.classList.remove("header-hidden");
        }
        if (Math.abs(y - lastScrollY) > 8 || y <= headerHeight) {
            lastScrollY = y;
        }
        scrollTicking = false;
    }

    window.addEventListener("scroll", function () {
        if (!scrollTicking) {
            scrollTicking = true;
            window.requestAnimationFrame(updateHeader);
        }
    }, { passive: true });
}

/* ---------- Reader page: bottom bar and sliding panel ---------- */
const readerBar = document.getElementById("reader-bar");
if (readerBar) {
    const readerPanel = document.getElementById("reader-panel");
    const readerOverlay = document.getElementById("reader-overlay");
    const readerTabs = Array.from(readerBar.querySelectorAll("button[data-tab]"));
    const panelTabs = Array.from(readerPanel.querySelectorAll(".rp-tab"));
    const percentText = document.getElementById("rp-percent");
    let activeTab = null;

    /* The chapters of this title come from titles.js */
    const CHAPTERS = ACTIVE_TITLE.chapters.map(function (chapter) {
        return { number: chapter.number, title: chapter.title, href: chapterHref(ACTIVE_TITLE.id, chapter.number) };
    });
    const CURRENT_CHAPTER = ACTIVE_CHAPTER.number;
    const currentIndex = CHAPTERS.findIndex(function (chapter) { return chapter.number === CURRENT_CHAPTER; });

    document.getElementById("rp-chapter").textContent = "Ch. " + CURRENT_CHAPTER + " / " + CHAPTERS.length;

    /* Prev and Next work as soon as there is another chapter */
    function setupStep(id, chapter) {
        const link = document.getElementById(id);
        if (chapter) {
            link.href = chapter.href;
            link.classList.remove("disabled");
            link.removeAttribute("aria-disabled");
        }
    }
    setupStep("rp-prev", CHAPTERS[currentIndex - 1]);
    setupStep("rp-next", CHAPTERS[currentIndex + 1]);

    /* Contents drawer: slides in from the left */
    const contentsDrawer = document.getElementById("contents-drawer");
    const contentsOverlay = document.getElementById("contents-overlay");
    const contentsList = document.getElementById("contents-list");

    CHAPTERS.forEach(function (chapter) {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = chapter.href;
        link.textContent = chapter.title;
        if (chapter.number === CURRENT_CHAPTER) {
            link.className = "current";
            link.setAttribute("aria-current", "page");
            link.addEventListener("click", function (event) {
                event.preventDefault();
                closeContents();
            });
        }
        item.appendChild(link);
        contentsList.appendChild(item);
    });

    function openContents() {
        closeReaderPanel();
        contentsDrawer.classList.add("open");
        contentsDrawer.setAttribute("aria-hidden", "false");
        contentsOverlay.classList.add("open");
    }

    function closeContents() {
        contentsDrawer.classList.remove("open");
        contentsDrawer.setAttribute("aria-hidden", "true");
        contentsOverlay.classList.remove("open");
    }

    document.getElementById("rp-contents-btn").addEventListener("click", openContents);
    document.getElementById("contents-close").addEventListener("click", closeContents);
    contentsOverlay.addEventListener("click", closeContents);

    const hideButton = document.getElementById("rp-hide");
    const progressBar = document.getElementById("rp-bar");
    let lastTab = "read";

    function updatePercent() {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        const percent = range > 0 ? Math.min(100, Math.max(0, Math.round(window.scrollY / range * 100))) : 0;
        percentText.textContent = percent + "%";
        progressBar.style.width = percent + "%";
    }

    function showTab(name) {
        lastTab = name;
        activeTab = name;
        panelTabs.forEach(function (tab) {
            tab.hidden = tab.dataset.panel !== name;
        });
        readerTabs.forEach(function (tab) {
            const on = tab.dataset.tab === name;
            tab.classList.toggle("active", on);
            tab.setAttribute("aria-expanded", on ? "true" : "false");
        });
        if (name === "read") {
            updatePercent();
        }
    }

    /* The menu is hidden while you read. Tapping the page slides it up from below. */
    function openReaderPanel(name) {
        showTab(name || lastTab);
        readerPanel.classList.add("open");
        readerPanel.setAttribute("aria-hidden", "false");
        readerBar.classList.add("open");
        readerOverlay.classList.add("open");
    }

    function closeReaderPanel() {
        activeTab = null;
        readerPanel.classList.remove("open");
        readerPanel.setAttribute("aria-hidden", "true");
        readerBar.classList.remove("open");
        readerOverlay.classList.remove("open");
    }

    window.readerMenu = { open: openReaderPanel, close: closeReaderPanel };

    readerTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            showTab(tab.dataset.tab);
        });
    });
    hideButton.addEventListener("click", closeReaderPanel);

    /* Tap outside the panel (on the dimmed page) to close it */
    readerOverlay.addEventListener("click", closeReaderPanel);
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeReaderPanel();
            closeContents();
        }
    });

    /* A greyed-out Prev or Next does nothing */
    readerPanel.querySelectorAll(".rp-nav .rp-btn").forEach(function (link) {
        link.addEventListener("click", function (event) {
            if (link.classList.contains("disabled")) {
                event.preventDefault();
            }
        });
    });

    /* Add to Library */
    const panelLibraryButton = document.getElementById("rp-library");
    function updatePanelLibraryButton() {
        const saved = getLibrary().includes(panelLibraryButton.dataset.id);
        panelLibraryButton.textContent = saved ? "\u2713 " + categoryName(panelLibraryButton.dataset.id) : "+ Add to Library";
        panelLibraryButton.title = saved ? "Change or remove" : "Add to Library";
        panelLibraryButton.classList.toggle("saved", saved);
    }
    panelLibraryButton.addEventListener("click", function () {
        openLibrarySheet(panelLibraryButton.dataset.id, updatePanelLibraryButton);
    });
    updatePanelLibraryButton();

    window.addEventListener("scroll", function () {
        if (activeTab === "read") {
            updatePercent();
        }
    }, { passive: true });
}

/* ---------- Reader page: Display and Settings tabs, Single page or Infinite scrolling ---------- */
if (document.getElementById("reader-bar") && readerContent) {
    const panelBox = document.getElementById("reader-panel");
    const pageImages = Array.from(readerContent.querySelectorAll(".reader-img"));
    let pageIndex = 0;

    function saveReaderSetting(key, value) {
        const current = loadData("mp_settings", {});
        current[key] = value;
        saveData("mp_settings", current);
    }

    /* Page buttons for Single page mode */
    const pageNav = document.createElement("div");
    pageNav.className = "page-nav";
    pageNav.hidden = true;
    pageNav.innerHTML = '<button type="button" class="page-btn" id="pn-prev"></button><span id="pn-count"></span><button type="button" class="page-btn" id="pn-next"></button>';
    readerContent.insertAdjacentElement("afterend", pageNav);
    const pnPrev = document.getElementById("pn-prev");
    const pnNext = document.getElementById("pn-next");
    const pnCount = document.getElementById("pn-count");

    function chapterLink(id) {
        const link = document.getElementById(id);
        return link && !link.classList.contains("disabled") ? link.getAttribute("href") : null;
    }

    function showPage() {
        pageImages.forEach(function (image, index) {
            image.hidden = index !== pageIndex;
        });
        pnCount.textContent = "Page " + (pageIndex + 1) + " / " + pageImages.length;

        const prevChapter = chapterLink("rp-prev");
        const nextChapter = chapterLink("rp-next");
        pnPrev.textContent = pageIndex > 0 ? "‹ Prev page" : "‹ Prev chapter";
        pnPrev.disabled = pageIndex === 0 && !prevChapter;
        pnNext.textContent = pageIndex < pageImages.length - 1 ? "Next page ›" : "Next chapter ›";
        pnNext.disabled = pageIndex === pageImages.length - 1 && !nextChapter;
    }

    function goPage(step) {
        const target = pageIndex + step;
        if (target >= 0 && target < pageImages.length) {
            pageIndex = target;
            showPage();
            readerContent.scrollIntoView({ block: "start" });
        } else {
            const link = chapterLink(step < 0 ? "rp-prev" : "rp-next");
            if (link) {
                window.location.href = link;
            }
        }
    }
    pnPrev.addEventListener("click", function () { goPage(-1); });
    pnNext.addEventListener("click", function () { goPage(1); });

    /* Tap the page to show the menu. In Single page mode the left side goes back a page, the right side goes forward, and the middle shows the menu. */
    readerContent.addEventListener("click", function (event) {
        if (getSettings().readerType === "single") {
            const box = readerContent.getBoundingClientRect();
            const across = (event.clientX - box.left) / box.width;
            if (across < 0.3) {
                goPage(-1);
                return;
            }
            if (across > 0.7) {
                goPage(1);
                return;
            }
        }
        window.readerMenu.open();
    });

    function applyReaderType() {
        const single = getSettings().readerType === "single";
        document.body.classList.toggle("reader-single", single);
        pageNav.hidden = !single;
        if (single) {
            showPage();
        } else {
            pageImages.forEach(function (image) { image.hidden = false; });
        }
    }
    applyReaderType();

    /* Segmented choices (Light | Dark, Single page | Infinite scrolling, Full | Medium) */
    function currentChoice(name) {
        if (name === "theme") {
            return document.documentElement.getAttribute("data-theme");
        }
        return getSettings()[name];
    }

    function showChoices() {
        panelBox.querySelectorAll(".seg").forEach(function (group) {
            const now = currentChoice(group.dataset.seg);
            group.querySelectorAll(".seg-btn").forEach(function (button) {
                const on = button.dataset.value === now;
                button.classList.toggle("active", on);
                button.setAttribute("aria-pressed", on ? "true" : "false");
            });
        });
        const darkNow = document.documentElement.getAttribute("data-theme") !== "grey";
        panelBox.querySelectorAll(".swatch").forEach(function (swatch) {
            const on = darkNow && swatch.dataset.accent === getSettings().accent;
            swatch.classList.toggle("active", on);
            swatch.setAttribute("aria-pressed", on ? "true" : "false");
        });
        panelBox.querySelectorAll("input[data-setting]").forEach(function (box) {
            box.checked = getSettings()[box.dataset.setting];
        });
    }
    showChoices();
    new MutationObserver(showChoices).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent"] });

    panelBox.addEventListener("click", function (event) {
        const swatch = event.target.closest(".swatch");
        if (swatch) {
            /* A colour theme is a Dark mode with a colour, so picking one switches to Dark */
            saveReaderSetting("accent", swatch.dataset.accent);
            chooseMenuTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
            showChoices();
            return;
        }
        const button = event.target.closest(".seg-btn");
        if (!button) {
            return;
        }
        const name = button.closest(".seg").dataset.seg;
        if (name === "theme") {
            chooseMenuTheme(button.dataset.value);
        } else {
            saveReaderSetting(name, button.dataset.value);
            if (name === "readerType") {
                applyReaderType();
            } else if (name === "width") {
                window.applyReaderWidth();
            }
        }
        showChoices();
    });

    panelBox.addEventListener("change", function (event) {
        const box = event.target.closest("input[data-setting]");
        if (box) {
            saveReaderSetting(box.dataset.setting, box.checked);
        }
    });
}

/* ---------- Reader page: More tab (Report, Share link, Back to top, Novel page) ---------- */
if (document.getElementById("reader-bar")) {
    const moreGrid = document.getElementById("more-grid");
    const reportForm = document.getElementById("report-form");
    const reportDone = document.getElementById("report-done");
    const reportNote = document.getElementById("report-note");
    const reportSend = document.getElementById("report-send");
    const reasonButtons = Array.from(reportForm.querySelectorAll(".rep-reason"));
    let chosenReason = "";

    function showMoreView(view) {
        moreGrid.hidden = view !== "grid";
        reportForm.hidden = view !== "form";
        reportDone.hidden = view !== "done";
    }

    function resetReport() {
        chosenReason = "";
        reasonButtons.forEach(function (button) {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
        });
        reportNote.value = "";
        reportSend.disabled = true;
        showMoreView("grid");
    }

    /* Go back to the four buttons whenever the menu is closed or another tab is used */
    ["rp-hide", "reader-overlay"].forEach(function (id) {
        document.getElementById(id).addEventListener("click", resetReport);
    });
    document.querySelectorAll("#reader-bar button[data-tab]").forEach(function (tab) {
        tab.addEventListener("click", resetReport);
    });

    document.getElementById("more-report").addEventListener("click", function () {
        showMoreView("form");
    });
    document.getElementById("report-back").addEventListener("click", resetReport);
    document.getElementById("report-ok").addEventListener("click", function () {
        resetReport();
        window.readerMenu.close();
    });

    reasonButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            chosenReason = button.textContent;
            reasonButtons.forEach(function (other) {
                const on = other === button;
                other.classList.toggle("active", on);
                other.setAttribute("aria-pressed", on ? "true" : "false");
            });
            reportSend.disabled = false;
        });
    });

    reportForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!chosenReason) {
            return;
        }
        const saved = loadData("mp_reports", []);
        const list = Array.isArray(saved) ? saved : [];
        list.push({
            chapter: ACTIVE_TITLE.id + "-ch" + ACTIVE_CHAPTER.number,
            reason: chosenReason,
            note: reportNote.value.trim().slice(0, 300),
            time: new Date().toISOString()
        });
        saveData("mp_reports", list.slice(-50));
        sendToServer("reports", { title_id: ACTIVE_TITLE.id, chapter: ACTIVE_CHAPTER.number, reason: chosenReason.slice(0, 100), note: reportNote.value.trim().slice(0, 300) || null })
            .catch(function () { showToast("Report saved on this device only. Could not reach the server."); });
        showMoreView("done");
    });

    document.getElementById("more-top").addEventListener("click", function () {
        window.readerMenu.close();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("more-share").addEventListener("click", function () {
        const address = window.location.href;
        if (navigator.share) {
            navigator.share({ title: document.title, url: address }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(address).then(function () {
                showToast("Link copied.");
            }, function () {
                window.prompt("Copy this link:", address);
            });
        } else {
            window.prompt("Copy this link:", address);
        }
    });
}

/* ---------- Details page: tabs and Report ---------- */
if (document.getElementById("details-report-btn")) {
    const dTabs = Array.from(document.querySelectorAll(".d-tab"));
    const dPanels = Array.from(document.querySelectorAll(".d-panel"));
    dTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            dTabs.forEach(function (other) { other.classList.toggle("active", other === tab); });
            dPanels.forEach(function (panel) { panel.hidden = panel.dataset.dpanel !== tab.dataset.dtab; });
        });
    });

    const dForm = document.getElementById("d-report");
    const dNote = document.getElementById("d-report-note");
    const dSend = document.getElementById("d-report-send");
    const dReasons = Array.from(dForm.querySelectorAll(".rep-reason"));
    let dChosen = "";

    function closeDetailsReport() {
        dChosen = "";
        dReasons.forEach(function (b) { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
        dNote.value = "";
        dSend.disabled = true;
        dForm.hidden = true;
    }
    document.getElementById("details-report-btn").addEventListener("click", function () {
        dForm.hidden = !dForm.hidden;
    });
    document.getElementById("d-report-cancel").addEventListener("click", closeDetailsReport);
    dReasons.forEach(function (button) {
        button.addEventListener("click", function () {
            dChosen = button.textContent;
            dReasons.forEach(function (other) {
                const on = other === button;
                other.classList.toggle("active", on);
                other.setAttribute("aria-pressed", on ? "true" : "false");
            });
            dSend.disabled = false;
        });
    });
    dForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!dChosen) { return; }
        const saved = loadData("mp_reports", []);
        const list = Array.isArray(saved) ? saved : [];
        list.push({ title: ACTIVE_TITLE.id, reason: dChosen, note: dNote.value.trim().slice(0, 300), time: new Date().toISOString() });
        saveData("mp_reports", list.slice(-50));
        const sendReason = dChosen.slice(0, 100);
        const sendNote = dNote.value.trim().slice(0, 300) || null;
        closeDetailsReport();
        sendToServer("reports", { title_id: ACTIVE_TITLE.id, chapter: null, reason: sendReason, note: sendNote })
            .then(function () { showToast("Report sent. Thank you."); })
            .catch(function () { showToast("Report saved on this device only. Could not reach the server."); });
    });
}

/* ---------- Details page: fill from titles.js ---------- */
if (document.getElementById("details-report-btn") && ACTIVE_TITLE) {
    const item = ACTIVE_TITLE;
    function fill(name, text) {
        const el = document.querySelector('[data-f="' + name + '"]');
        if (el) { el.textContent = text; }
    }
    document.title = item.name + " - Panel Atlas";
    fill("name", item.name);
    fill("status", item.status);
    fill("count", String(item.chapters.length));
    fill("summary", item.summary);
    ["type", "status", "author", "artist", "released", "language"].forEach(function (key) { fill("i-" + key, item[key]); });
    fill("i-count", String(item.chapters.length));
    fill("i-license", item.license || "Not stated");
    const sourceBox = document.querySelector('[data-f="i-source"]');
    if (item.source && /^https?:\/\//.test(item.source)) {
        const link = document.createElement("a");
        link.href = item.source;
        link.textContent = "Open source";
        link.rel = "noopener noreferrer";
        link.target = "_blank";
        sourceBox.textContent = "";
        sourceBox.appendChild(link);
    } else {
        sourceBox.textContent = item.source || "Not stated";
    }
    const cover = document.querySelector('[data-f="cover"]');
    cover.src = item.cover;
    cover.alt = item.name + " cover";
    if (item.chapters.length) {
        const startBtn = document.querySelector('[data-f="start"]');
        const resumeHere = resumeFor(item.id);
        startBtn.href = chapterHref(item.id, resumeHere ? resumeHere.ch : item.chapters[0].number);
        startBtn.textContent = resumeHere ? "Continue " + resumeHere.ch + "/" + resumeHere.total : "Start Reading";
    }
    document.querySelector(".library-btn").dataset.id = item.id;
    const chips = document.querySelector('[data-f="genres"]');
    item.genres.forEach(function (name) {
        const chip = document.createElement("span");
        chip.textContent = name;
        chips.appendChild(chip);
    });
    const links = document.getElementById("chapter-links");
    item.chapters.slice().reverse().forEach(function (chapter) {
        const link = document.createElement("a");
        link.href = chapterHref(item.id, chapter.number);
        link.textContent = chapter.title;
        links.appendChild(link);
    });
}

/* ---------- Reader page: Infinite scrolling loads the next chapter below ---------- */
if (document.getElementById("reader-bar") && readerContent && ACTIVE_TITLE && ACTIVE_CHAPTER) {
    const allChapters = ACTIVE_TITLE.chapters;
    let loadedIndex = allChapters.indexOf(ACTIVE_CHAPTER);

    function showChapterEnd(chapter) {
        const at = allChapters.indexOf(chapter);
        const before = allChapters[at - 1];
        const after = allChapters[at + 1];
        document.querySelector(".reader-end p").textContent = "End of " + chapter.title;
        document.querySelectorAll(".chapter-nav").forEach(function (bar) {
            const links = bar.querySelectorAll("a");
            [before, after].forEach(function (step, n) {
                if (step) {
                    links[n].href = chapterHref(ACTIVE_TITLE.id, step.number);
                    links[n].classList.remove("disabled");
                    links[n].removeAttribute("aria-disabled");
                } else {
                    links[n].removeAttribute("href");
                    links[n].classList.add("disabled");
                    links[n].setAttribute("aria-disabled", "true");
                }
            });
            bar.querySelector("span").textContent = "Chapter " + chapter.number;
        });
        const menuPrev = document.getElementById("rp-prev");
        const menuNext = document.getElementById("rp-next");
        [[menuPrev, before], [menuNext, after]].forEach(function (pair) {
            if (pair[1]) {
                pair[0].href = chapterHref(ACTIVE_TITLE.id, pair[1].number);
                pair[0].classList.remove("disabled");
                pair[0].removeAttribute("aria-disabled");
            } else {
                pair[0].removeAttribute("href");
                pair[0].classList.add("disabled");
                pair[0].setAttribute("aria-disabled", "true");
            }
        });
        document.getElementById("rp-chapter").textContent = "Ch. " + chapter.number + " / " + allChapters.length;
    }

    function loadNextChapter() {
        const next = allChapters[loadedIndex + 1];
        if (!next) {
            return;
        }
        loadedIndex += 1;
        const block = document.createElement("div");
        block.className = "next-chapter";
        const heading = document.createElement("div");
        heading.className = "chapter-divider";
        heading.textContent = next.title;
        block.appendChild(heading);
        next.pages.forEach(function (src, index) {
            const image = document.createElement("img");
            image.className = "reader-img";
            image.src = src;
            image.alt = next.title + " page " + (index + 1);
            block.appendChild(image);
        });
        readerContent.appendChild(block);
        if (window.applyReaderWidth) {
            window.applyReaderWidth();
        }
        blocks.push({ chapter: next, el: block });
        showVisibleChapter();
    }

    /* The top bar, the address and your history follow the chapter that is on screen, not the last one loaded */
    const blocks = [{ chapter: ACTIVE_CHAPTER, el: readerContent.querySelector(".reader-img") || readerContent }];
    let shownChapter = ACTIVE_CHAPTER;
    function showVisibleChapter() {
        let current = blocks[0];
        const line = window.innerHeight * 0.4;
        blocks.forEach(function (entry) {
            if (entry.el.getBoundingClientRect().top <= line) { current = entry; }
        });
        if (current.chapter === shownChapter) { return; }
        shownChapter = current.chapter;
        showChapterEnd(shownChapter);
        const historyNext = loadData("mp_history", {});
        historyNext[ACTIVE_TITLE.id] = { ch: shownChapter.number, time: Date.now() };
        saveData("mp_history", historyNext);
        history.replaceState(null, "", chapterHref(ACTIVE_TITLE.id, shownChapter.number));
    }

    window.addEventListener("scroll", function () {
        if (getSettings().readerType !== "infinite") {
            return;
        }
        showVisibleChapter();
        const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
        if (left < 1500) {
            loadNextChapter();
        }
    }, { passive: true });
}

/* ---------- Connection test: open any page with ?sbtest=1 ---------- */
if (new URLSearchParams(window.location.search).get("sbtest") && window.sbGet) {
    window.sbGet("titles?select=id,name,approved").then(function (rows) {
        showToast("Connected. Titles on the server: " + rows.length + ". Using: " + (window.TITLES_SOURCE || "backup"));
    }, function (error) {
        showToast("Not connected: " + error.message);
    });
}

/* ---------- Creator tab: upload form (layout and checks only; sending comes with sign in) ---------- */
const creatorForm = document.getElementById("cr-form");
if (creatorForm) {
    const MIN_PAGES = 1; /* the 10-page minimum is switched off for now */
    const MAX_PAGES = 80;
    const MAX_PAGE_BYTES = 10 * 1024 * 1024; /* before we shrink it */
    const MAX_COVER_BYTES = 10 * 1024 * 1024;
    const OK_TYPES = ["image/webp", "image/jpeg", "image/png"];
    const GENRES = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Full Color", "Historical", "Horror", "Isekai", "Martial Arts", "Mystery", "Psychological", "Romance", "School Life", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Tragedy", "Wuxia", "Xianxia", "Xuanhuan"];
    const chosen = new Set();
    const genreBox = document.getElementById("cr-genres");
    const submit = document.getElementById("cr-submit");
    const problems = document.getElementById("cr-problems");
    const signInNote = document.getElementById("cr-signin-note");

    GENRES.forEach(function (name) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "rep-reason";
        chip.setAttribute("aria-pressed", "false");
        chip.textContent = name;
        chip.addEventListener("click", function () {
            if (chosen.has(name)) { chosen.delete(name); } else { chosen.add(name); }
            chip.classList.toggle("active", chosen.has(name));
            chip.setAttribute("aria-pressed", chosen.has(name) ? "true" : "false");
            check();
        });
        genreBox.appendChild(chip);
    });

    function badFiles(list, limit) {
        return Array.from(list).filter(function (f) { return OK_TYPES.indexOf(f.type) === -1 || f.size > limit; });
    }

    function check() {
        const list = [];
        const val = function (id) { return document.getElementById(id).value.trim(); };
        const needsArtist = document.getElementById("cr-license").value !== "I made it and I own it";
        document.getElementById("cr-artist-box").hidden = !needsArtist;
        if (!val("cr-title")) { list.push("Add a title."); }
        if (needsArtist && !val("cr-artist")) { list.push("Write the creator's name."); }
        if (chosen.size === 0) { list.push("Pick at least one genre."); }
        if (val("cr-summary").length < 20) { list.push("Write a summary of at least 20 letters."); }
        const cover = document.getElementById("cr-cover").files;
        if (cover.length !== 1) { list.push("Add one cover image."); }
        else if (badFiles(cover, MAX_COVER_BYTES).length) { list.push("The cover must be WebP, JPG or PNG, up to 10 MB."); }
        const pages = document.getElementById("cr-pages").files;
        const pageTotal = pieceTotal === null ? pages.length : pieceTotal;
        document.getElementById("cr-page-count").textContent = pages.length + (pages.length === 1 ? " file" : " files") + " added = " + pageTotal + (pageTotal === 1 ? " page" : " pages") + " (tall pictures are cut into pages)";
        if (pageTotal < MIN_PAGES) { list.push("Chapter 1 needs at least " + MIN_PAGES + " pages (you have " + pageTotal + ")."); }
        else if (pageTotal > MAX_PAGES) { list.push("A chapter can have at most " + MAX_PAGES + " pages."); }
        else if (badFiles(pages, MAX_PAGE_BYTES).length) { list.push("Every page must be WebP, JPG or PNG, up to 10 MB."); }
        if (!document.getElementById("cr-rights").checked) { list.push("Confirm that you own this work or have permission."); }
        problems.textContent = "";
        list.forEach(function (text) {
            const line = document.createElement("li");
            line.textContent = text;
            problems.appendChild(line);
        });
        const signedIn = isSignedIn();
        signInNote.hidden = signedIn;
        submit.disabled = !(signedIn && list.length === 0);
    }

    let pieceTotal = null;
    document.getElementById("cr-pages").addEventListener("change", function () {
        pieceTotal = null;
        countPieces(this.files).then(function (n) { pieceTotal = n; check(); });
    });
    creatorForm.addEventListener("input", check);
    creatorForm.addEventListener("change", check);
    creatorForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (submit.disabled) { return; }
        const val = function (id) { return document.getElementById(id).value.trim(); };
        const session = currentSession();
        if (!session || !session.user) { return; }
        const uid = session.user.id;
        const who = getProfile().name || (session.user.email || "").split("@")[0] || "Reader";
        const needsArtist = val("cr-license") !== "I made it and I own it";
        const slug = (val("cr-title").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "series") + "-" + Math.random().toString(36).slice(2, 6);
        const cover = document.getElementById("cr-cover").files[0];
        const pages = sortedFiles(document.getElementById("cr-pages").files);
        submit.disabled = true;
        const progress = function (done, total) { submit.textContent = "Uploading " + done + " of " + total + "..."; };
        const total = (pieceTotal === null ? pages.length : pieceTotal) + 1;
        shrinkImage(cover, 700, 1024 * 1024).then(function (small) {
            return uploadToStorage(uid + "/" + slug + "/cover" + fileExt(small), small);
        }).then(function (coverUrl) {
            progress(1, total);
            return uploadPages(uid + "/" + slug + "/ch-1", pages, function (n) { progress(n + 1, total); }).then(function (urls) {
                return sbUser("POST", "titles", {
                    id: slug, name: val("cr-title"), type: val("cr-type"), status: val("cr-status"),
                    author: who, artist: needsArtist ? val("cr-artist") : who,
                    released: String(new Date().getFullYear()), genres: Array.from(chosen), summary: val("cr-summary"),
                    license: val("cr-license"), source: val("cr-source") || null, cover: coverUrl,
                    approved: false, uploaded_by: uid
                }, "return=minimal").then(function () {
                    return sbUser("POST", "chapters", { title_id: slug, number: 1, title: "Chapter 1", pages: urls }, "return=minimal");
                });
            });
        }).then(function () {
            showToast("Sent! We will check it before it goes live.");
            creatorForm.reset();
            chosen.clear();
            genreBox.querySelectorAll(".rep-reason").forEach(function (chip) { chip.classList.remove("active"); chip.setAttribute("aria-pressed", "false"); });
            submit.textContent = "Submit for approval";
            check();
            loadMyUploads();
        }).catch(function (error) {
            submit.textContent = "Submit for approval";
            problems.textContent = "";
            const line = document.createElement("li");
            line.textContent = "Upload failed: " + error.message;
            problems.appendChild(line);
            check();
        });
    });
    check();
}

/* ---------- Creator uploads: storage helpers and "My uploads" ---------- */
function fileExt(file) { return file.type === "image/webp" ? ".webp" : (file.type === "image/png" ? ".png" : ".jpg"); }
/* Shrink a picture in the browser before uploading: at most maxWidth wide, saved as WebP, under maxBytes. */
function shrinkImage(file, maxWidth, maxBytes) {
    return new Promise(function (resolve, reject) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = function () {
            URL.revokeObjectURL(url);
            const scale = Math.min(1, maxWidth / img.naturalWidth);
            const w = Math.max(1, Math.round(img.naturalWidth * scale));
            const h = Math.max(1, Math.round(img.naturalHeight * scale));
            if (h > 16000) { /* too tall for the browser to redraw safely */
                if (file.size <= maxBytes) { resolve(file); } else { reject(new Error(file.name + " is too tall and too big. Cut it into smaller pages.")); }
                return;
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            canvas.getContext("2d").drawImage(img, 0, 0, w, h);
            const qualities = [0.82, 0.7, 0.58, 0.46];
            function attempt(i) {
                canvas.toBlob(function (blob) {
                    if (blob && blob.type === "image/webp" && (blob.size <= maxBytes || i === qualities.length - 1)) {
                        if (blob.size > maxBytes) { reject(new Error(file.name + " is still too big after shrinking.")); return; }
                        if (file.type === "image/webp" && file.size <= blob.size && file.size <= maxBytes) { resolve(file); return; }
                        resolve(new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" }));
                    } else if (!blob || blob.type !== "image/webp") {
                        if (file.size <= maxBytes) { resolve(file); } else { reject(new Error("This browser cannot shrink " + file.name + ".")); }
                    } else {
                        attempt(i + 1);
                    }
                }, "image/webp", qualities[i]);
            }
            attempt(0);
        };
        img.onerror = function () {
            URL.revokeObjectURL(url);
            if (file.size <= maxBytes) { resolve(file); } else { reject(new Error("Could not read " + file.name + ".")); }
        };
        img.src = url;
    });
}
/* Long pictures (like a whole comic in one tall strip) are cut into pages automatically */
const SLICE_HEIGHT = 1500;
const PAGE_WIDTH = 1000;
function imageSize(file) {
    return new Promise(function (resolve) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = function () { URL.revokeObjectURL(url); resolve({ w: img.naturalWidth, h: img.naturalHeight }); };
        img.onerror = function () { URL.revokeObjectURL(url); resolve({ w: 1, h: 1 }); };
        img.src = url;
    });
}
function piecesFor(size) {
    const scale = Math.min(1, PAGE_WIDTH / size.w);
    const scaledHeight = Math.round(size.h * scale);
    return scaledHeight > SLICE_HEIGHT * 1.25 ? Math.ceil(scaledHeight / SLICE_HEIGHT) : 1;
}
function countPieces(files) {
    return Promise.all(Array.from(files).map(imageSize)).then(function (sizes) {
        return sizes.reduce(function (sum, size) { return sum + piecesFor(size); }, 0);
    });
}
/* Shrink one picture to WebP. A tall one comes back as several pieces, cut at fixed heights. */
function shrinkToPieces(file, maxBytes) {
    return imageSize(file).then(function (size) {
        const count = piecesFor(size);
        if (count === 1) { return shrinkImage(file, PAGE_WIDTH, maxBytes).then(function (small) { return [small]; }); }
        return new Promise(function (resolve, reject) {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("Could not read " + file.name + ".")); };
            img.onload = function () {
                URL.revokeObjectURL(url);
                const scale = Math.min(1, PAGE_WIDTH / img.naturalWidth);
                const width = Math.round(img.naturalWidth * scale);
                const total = Math.round(img.naturalHeight * scale);
                const base = file.name.replace(/\.[^.]+$/, "");
                const out = [];
                function piece(i) {
                    if (i === count) { resolve(out); return; }
                    const top = i * SLICE_HEIGHT;
                    const height = Math.min(SLICE_HEIGHT, total - top);
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;
                    canvas.getContext("2d").drawImage(img, 0, top / scale, img.naturalWidth, height / scale, 0, 0, width, height);
                    const qualities = [0.82, 0.7, 0.58, 0.46];
                    (function attempt(q) {
                        canvas.toBlob(function (blob) {
                            if (!blob || blob.type !== "image/webp") { reject(new Error("This browser cannot shrink " + file.name + ".")); return; }
                            if (blob.size > maxBytes && q < qualities.length - 1) { attempt(q + 1); return; }
                            if (blob.size > maxBytes) { reject(new Error(file.name + " is too big even after shrinking.")); return; }
                            out.push(new File([blob], base + "-" + String(i + 1).padStart(2, "0") + ".webp", { type: "image/webp" }));
                            piece(i + 1);
                        }, "image/webp", qualities[q]);
                    })(0);
                }
                piece(0);
            };
            img.src = url;
        });
    });
}
function sortedFiles(list) {
    return Array.from(list).sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });
}
function uploadToStorage(path, file) {
    const session = currentSession();
    if (!session) { return Promise.reject(new Error("Not signed in")); }
    return fetch(window.SUPABASE.url + "/storage/v1/object/comics/" + path, {
        method: "POST",
        headers: { apikey: window.SUPABASE.key, Authorization: "Bearer " + session.access_token, "Content-Type": file.type, "x-upsert": "false" },
        body: file
    }).then(function (response) {
        if (!response.ok) { return response.text().then(function (t) { throw new Error("Storage answered " + response.status + " " + t.slice(0, 120)); }); }
        return window.SUPABASE.url + "/storage/v1/object/public/comics/" + path;
    });
}
/* Upload pages one by one, in order (tall pictures are cut into pieces first). Returns the list of public addresses. */
function uploadPages(folder, files, onEach) {
    const urls = [];
    let chain = Promise.resolve();
    files.forEach(function (file) {
        chain = chain.then(function () {
            return shrinkToPieces(file, 2 * 1024 * 1024).then(function (pieces) {
                let inner = Promise.resolve();
                pieces.forEach(function (piece) {
                    inner = inner.then(function () {
                        const name = String(urls.length + 1).padStart(3, "0") + fileExt(piece);
                        return uploadToStorage(folder + "/" + name, piece).then(function (url) { urls.push(url); onEach(urls.length); });
                    });
                });
                return inner;
            });
        });
    });
    return chain.then(function () { return urls; });
}

function loadMyUploads() {
    const box = document.getElementById("cr-mine");
    const session = currentSession();
    if (!box || !isSignedIn() || !session || !session.user) { return; }
    sbUser("GET", "titles?uploaded_by=eq." + session.user.id + "&select=id,name,approved,views,chapters(number)&order=added.desc").then(function (rows) {
        if (!rows || !rows.length) { return; }
        box.textContent = "";
        rows.forEach(function (row) {
            const card = document.createElement("div");
            card.className = "pf-box";
            const title = document.createElement("p");
            const bold = document.createElement("b");
            bold.textContent = row.name;
            title.appendChild(bold);
            card.appendChild(title);
            const info = document.createElement("p");
            info.className = "note";
            info.textContent = (row.approved ? "Live" : "Waiting for approval") + " · " + row.chapters.length + (row.chapters.length === 1 ? " chapter" : " chapters") + " · " + (row.views || 0) + " views";
            card.appendChild(info);
            const next = row.chapters.reduce(function (m, c) { return Math.max(m, c.number); }, 0) + 1;
            const picker = document.createElement("input");
            picker.type = "file";
            picker.className = "pf-input";
            picker.multiple = true;
            picker.accept = "image/webp,image/jpeg,image/png";
            const go = document.createElement("button");
            go.type = "button";
            go.className = "page-btn";
            go.textContent = "Add chapter " + next;
            go.disabled = true;
            const msg = document.createElement("p");
            msg.className = "note";
            picker.addEventListener("change", function () {
                const files = Array.from(picker.files);
                const bad = files.filter(function (f) { return ["image/webp", "image/jpeg", "image/png"].indexOf(f.type) === -1 || f.size > 10 * 1024 * 1024; });
                msg.textContent = "Counting...";
                go.disabled = true;
                countPieces(files).then(function (n) {
                    msg.textContent = files.length + " files = " + n + " pages";
                    go.disabled = !(n >= 1 && n <= 80 && !bad.length);
                    if (n < 1) { msg.textContent += ". Add at least 1 page."; }
                    if (n > 80) { msg.textContent += ". At most 80 pages."; }
                    if (bad.length) { msg.textContent += ". Pages must be WebP, JPG or PNG, up to 10 MB."; }
                });
            });
            go.addEventListener("click", function () {
                const files = sortedFiles(picker.files);
                go.disabled = true;
                uploadPages(session.user.id + "/" + row.id + "/ch-" + next, files, function (n) { msg.textContent = "Uploading page " + n + "..."; }).then(function (urls) {
                    return sbUser("POST", "chapters", { title_id: row.id, number: next, title: "Chapter " + next, pages: urls }, "return=minimal");
                }).then(function () {
                    showToast("Chapter " + next + " added.");
                    loadMyUploads();
                }).catch(function (error) {
                    msg.textContent = "Upload failed: " + error.message;
                    go.disabled = false;
                });
            });
            card.appendChild(picker);
            card.appendChild(go);
            card.appendChild(msg);
            box.appendChild(card);
        });
    }).catch(function () {});
}
if (document.getElementById("cr-mine")) { loadMyUploads(); }

/* ---------- Sign up, log in and log out (Supabase Auth) ---------- */
function authRequest(path, body, token) {
    return fetch(window.SUPABASE.url + "/auth/v1/" + path, {
        method: "POST",
        headers: {
            apikey: window.SUPABASE.key,
            "Content-Type": "application/json",
            Authorization: "Bearer " + (token || window.SUPABASE.key)
        },
        body: JSON.stringify(body || {})
    }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
            if (!response.ok) {
                const text = data.msg || data.error_description || data.message || "Something went wrong.";
                throw new Error(text);
            }
            return data;
        });
    });
}
function saveSession(data) {
    const now = Math.floor(Date.now() / 1000);
    const user = { id: data.user.id, email: data.user.email };
    saveData("mp_session", {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at || now + (data.expires_in || 3600),
        user: user
    });
    saveData("mp_user", user);
}
function clearSession() {
    try {
        localStorage.removeItem("mp_session");
        localStorage.removeItem("mp_user");
        localStorage.removeItem("mp_library");
        localStorage.removeItem("mp_lib_synced");
        ACCOUNT_KEYS.forEach(function (key) { localStorage.removeItem(key); });
        localStorage.removeItem("mp_author");
    } catch (error) {}
}
function currentSession() {
    return loadData("mp_session", null);
}
/* Keep the session fresh: renew it shortly before it ends, and log out if it cannot be renewed */
(function () {
    const session = currentSession();
    if (!session || !window.SUPABASE) { return; }
    if (session.expires_at - Math.floor(Date.now() / 1000) > 120) { return; }
    authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token }).then(saveSession, function (error) {
        if (!/network|fetch|failed/i.test(error.message)) { clearSession(); }
    });
})();

const authForm = document.getElementById("auth-form");
if (authForm) {
    let mode = "login";
    const authOut = document.getElementById("auth-out");
    const authIn = document.getElementById("auth-in");
    const authMsg = document.getElementById("auth-msg");
    const authSubmit = document.getElementById("auth-submit");
    const passwordBox = document.getElementById("auth-password");

    if (isSignedIn()) {
        authOut.hidden = true;
        authIn.hidden = false;
        document.getElementById("auth-who").textContent = currentSession().user.email;
        const emailLine = document.getElementById("pf-email");
        if (emailLine) { emailLine.textContent = currentSession().user.email; }
    }

    document.querySelectorAll(".pf-switch-btn").forEach(function (button) {
        button.addEventListener("click", function () {
            mode = button.dataset.mode;
            document.querySelectorAll(".pf-switch-btn").forEach(function (other) { other.classList.toggle("active", other === button); });
            authSubmit.textContent = mode === "login" ? "Log in" : "Create account";
            passwordBox.autocomplete = mode === "login" ? "current-password" : "new-password";
            authMsg.textContent = "";
        });
    });

    authForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const email = document.getElementById("auth-email").value.trim();
        const password = passwordBox.value;
        if (!/^\S+@\S+\.\S+$/.test(email)) { authMsg.textContent = "Type a real email address."; return; }
        if (password.length < 6) { authMsg.textContent = "The password needs at least 6 letters."; return; }
        authSubmit.disabled = true;
        authMsg.textContent = "Please wait...";
        const request = mode === "login"
            ? authRequest("token?grant_type=password", { email: email, password: password })
            : authRequest("signup", { email: email, password: password });
        request.then(function (data) {
            if (data.access_token && data.user) {
                saveSession(data);
                const profile = loadData("mp_profile", {});
                if (!profile.name) {
                    profile.name = email.split("@")[0].slice(0, 24);
                    saveData("mp_profile", profile);
                }
                window.location.reload();
            } else {
                authMsg.textContent = "Account made. Check your email to confirm it, then log in.";
                authSubmit.disabled = false;
            }
        }, function (error) {
            authMsg.textContent = error.message;
            authSubmit.disabled = false;
        });
    });

    document.getElementById("auth-logout").addEventListener("click", function () {
        const session = currentSession();
        const done = function () {
            clearSession();
            window.location.reload();
        };
        const logoutNow = function () {
            if (session) { authRequest("logout", {}, session.access_token).then(done, done); } else { done(); }
        };
        /* save your progress to the account first, then clear this device */
        const saving = session && typeof syncAccountData === "function" ? syncAccountData(false) : Promise.resolve();
        saving.then(logoutNow, logoutNow);
    });
}

/* ---------- Library saved to your account ---------- */
/* Talk to the database as the signed in user. Renews the session once if it was refused. */
function sbUser(method, path, body, prefer) {
    function send(token) {
        const headers = { apikey: window.SUPABASE.key, Authorization: "Bearer " + token, "Content-Type": "application/json" };
        if (prefer) { headers.Prefer = prefer; }
        return fetch(window.SUPABASE.url + "/rest/v1/" + path, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined });
    }
    const session = currentSession();
    if (!session) { return Promise.reject(new Error("Not signed in")); }
    return send(session.access_token).then(function (response) {
        if (response.status !== 401) { return response; }
        return authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token }).then(function (data) {
            saveSession(data);
            return send(data.access_token);
        });
    }).then(function (response) {
        if (!response.ok) {
            return response.text().then(function (body) { throw new Error("Server answered " + response.status + " " + body.slice(0, 160)); });
        }
        return response.status === 204 ? null : response.text().then(function (body) { try { return body ? JSON.parse(body) : null; } catch (e) { return null; } });
    });
}

function setLibraryQuietly(list) {
    try { localStorage.setItem("mp_library", JSON.stringify(list)); } catch (error) {}
}

var libraryPushTimer = null;
function scheduleLibraryPush() {
    if (!isSignedIn() || !window.SUPABASE) { return; }
    clearTimeout(libraryPushTimer);
    libraryPushTimer = setTimeout(pushLibrary, 400);
}

/* Make the account match this device after you add or remove a title */
function pushLibrary() {
    const local = getLibrary();
    sbUser("GET", "library?select=title_id").then(function (rows) {
        const server = (rows || []).map(function (row) { return row.title_id; });
        const adds = local.filter(function (id) { return server.indexOf(id) === -1; });
        const removes = server.filter(function (id) { return local.indexOf(id) === -1 && CATALOG[id]; });
        const jobs = [];
        if (adds.length) {
            jobs.push(sbUser("POST", "library", adds.map(function (id) { return { title_id: id }; }), "resolution=ignore-duplicates,return=minimal"));
        }
        if (removes.length) {
            jobs.push(sbUser("DELETE", "library?title_id=in.(" + removes.map(encodeURIComponent).join(",") + ")", null, "return=minimal"));
        }
        return Promise.all(jobs);
    }).catch(function () {
        showToast("Could not save your library to your account. It is kept on this device.");
    });
}

/* On every page: bring the account library to this device */
(function () {
    if (!isSignedIn() || !window.SUPABASE) { return; }
    const user = currentSession().user;
    sbUser("GET", "library?select=title_id").then(function (rows) {
        const server = (rows || []).map(function (row) { return row.title_id; }).filter(function (id) { return CATALOG[id]; });
        const local = getLibrary();
        let wanted;
        if (loadData("mp_lib_synced", "") !== user.id) {
            /* first time on this device after signing in: keep both lists */
            wanted = server.slice();
            local.forEach(function (id) { if (wanted.indexOf(id) === -1) { wanted.push(id); } });
            saveData("mp_lib_synced", user.id);
            const adds = wanted.filter(function (id) { return server.indexOf(id) === -1; });
            if (adds.length) {
                sbUser("POST", "library", adds.map(function (id) { return { title_id: id }; }), "resolution=ignore-duplicates,return=minimal").catch(function () {});
            }
        } else {
            wanted = server;
        }
        const same = wanted.length === local.length && wanted.every(function (id) { return local.indexOf(id) !== -1; });
        if (!same) {
            setLibraryQuietly(wanted);
            window.location.reload();
        }
    }).catch(function () {});
})();

/* ---------- Add to Library: a list slides up to choose where to save ---------- */
function categoryName(id) {
    const meta = getMeta()[id] || "reading";
    const all = BASE_CATS.concat(getFolders().map(function (f) { return [f.id, f.name]; }));
    const found = all.find(function (c) { return c[0] === meta; });
    return found ? found[1] : "Reading";
}

function openLibrarySheet(id, done) {
    if (document.getElementById("lib-sheet")) { return; }
    const inLibrary = getLibrary().includes(id);
    const current = getMeta()[id] || "reading";
    const overlay = document.createElement("div");
    overlay.id = "lib-sheet";
    overlay.className = "lib-sheet-overlay";
    const panel = document.createElement("div");
    panel.className = "lib-sheet";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Save to");
    panel.appendChild(textEl("div", "lib-sheet-title", "Save to"));

    function close() {
        panel.classList.remove("open");
        overlay.classList.remove("open");
        setTimeout(function () { overlay.remove(); }, 250);
        document.removeEventListener("keydown", onKey);
    }
    function onKey(event) { if (event.key === "Escape") { close(); } }
    document.addEventListener("keydown", onKey);

    const choices = BASE_CATS.filter(function (c) { return c[0] !== "all" && c[0] !== "trash"; }).concat(getFolders().map(function (f) { return [f.id, f.name]; }));
    choices.forEach(function (c) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "lib-sheet-row" + (inLibrary && current === c[0] ? " on" : "");
        row.textContent = (inLibrary && current === c[0] ? "✓ " : "") + c[1];
        row.addEventListener("click", function () {
            const meta = getMeta();
            meta[id] = c[0];
            saveData("mp_lib_meta", meta);
            if (!inLibrary) { saveData("mp_library", getLibrary().concat([id])); }
            showToast("Saved to " + c[1] + ".");
            close();
            if (done) { done(); }
        });
        panel.appendChild(row);
    });

    if (inLibrary) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "lib-sheet-row lib-sheet-remove";
        remove.textContent = "Remove from library";
        remove.addEventListener("click", function () {
            saveData("mp_library", getLibrary().filter(function (other) { return other !== id; }));
            showToast("Removed from your library.");
            close();
            if (done) { done(); }
        });
        panel.appendChild(remove);
    }

    overlay.addEventListener("click", function (event) { if (event.target === overlay) { close(); } });
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    requestAnimationFrame(function () {
        overlay.classList.add("open");
        panel.classList.add("open");
    });
}

/* ---------- Reviews: stats, list (likes, replies, names) and rating form ---------- */
if (document.getElementById("rv-stats") && ACTIVE_TITLE) {
    (function () {
        const id = ACTIVE_TITLE.id;
        const box = document.getElementById("rv-stats");
        const form = document.getElementById("rv-form");
        const starsBox = document.getElementById("rv-stars");
        const text = document.getElementById("rv-text");
        const send = document.getElementById("rv-send");
        const note = document.getElementById("rv-note");
        const BAR_COLOURS = { 5: "#22c55e", 4: "#84cc16", 3: "#eab308", 2: "#f97316", 1: "#ef4444" };
        let onlyComments = false;
        let sortBy = "best";
        let picked = 0;
        let rows = [];
        const openReplies = {};

        function myId() { const s = currentSession(); return s && s.user ? s.user.id : null; }
        function myName() { return getProfile().name; }
        function localAll() { return loadData("mp_reviews", {}); }
        function mine() { return localAll()[id] || null; }
        function starText(n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
        function online() { return !!window.SUPABASE; }
        function pretty(ms) { return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

        function nameLink(uid, name) {
            const el = uid ? textEl("a", "rv-card-name", name) : textEl("span", "rv-card-name", name);
            if (uid) { el.href = "user.html?u=" + encodeURIComponent(uid); }
            return el;
        }

        function showAverage() {
            const el = document.querySelector('[data-f="rating"]');
            if (!el) { return; }
            if (rows.length) {
                let t = 0;
                rows.forEach(function (r) { t += r.rating; });
                el.textContent = (t / rows.length).toFixed(1) + " ★";
            } else {
                el.textContent = ACTIVE_TITLE.rating ? Number(ACTIVE_TITLE.rating).toFixed(1) + " ★" : "N/A";
            }
        }

        function summary(list, idAvg, idStars, idN) {
            let t = 0;
            list.forEach(function (r) { t += r.rating; });
            const avg = list.length ? t / list.length : 0;
            document.getElementById(idAvg).textContent = avg.toFixed(1);
            document.getElementById(idStars).textContent = starText(Math.round(avg));
            document.getElementById(idN).textContent = list.length + (list.length === 1 ? " rating" : " ratings");
        }

        function toast(message) { if (typeof showToast === "function") { showToast(message); } }

        function toggleLike(r) {
            if (!isSignedIn()) { toast("Sign in to like."); return; }
            if (!r.id) { return; }
            const me = myId();
            const liked = r.likes.indexOf(me) >= 0;
            r.likes = liked ? r.likes.filter(function (u) { return u !== me; }) : r.likes.concat(me);
            draw();
            const call = liked
                ? sbUser("DELETE", "review_likes?review_id=eq." + r.id + "&user_id=eq." + me)
                : sbUser("POST", "review_likes", { review_id: r.id });
            call.catch(function () { load(); });
        }

        function sendReply(r, input) {
            const body = input.value.trim();
            if (!body) { return; }
            if (!isSignedIn()) { toast("Sign in to reply."); return; }
            input.value = "";
            sbUser("POST", "review_replies", { review_id: r.id, body: body }).then(load).catch(function () { toast("Could not send."); });
        }

        function editReply(rep) {
            const next = window.prompt("Edit your reply", rep.body);
            if (next === null) { return; }
            const body = next.trim();
            if (!body) { return; }
            sbUser("PATCH", "review_replies?id=eq." + rep.id, { body: body }).then(load).catch(function () { toast("Could not save."); });
        }

        function replyBlock(r) {
            const wrap = textEl("div", "rv-replies", "");
            r.replies.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (rep) {
                const line = textEl("div", "rv-reply", "");
                const head = textEl("div", "rv-card-head", "");
                head.appendChild(nameLink(rep.uid, rep.mine ? (myName() || rep.name) : rep.name));
                head.appendChild(textEl("span", "rv-card-date", pretty(rep.ts)));
                line.appendChild(head);
                line.appendChild(textEl("p", "rv-card-body", rep.body));
                if (rep.mine) {
                    const edit = textEl("button", "rv-more", "Edit");
                    edit.type = "button";
                    edit.addEventListener("click", function () { editReply(rep); });
                    line.appendChild(edit);
                }
                wrap.appendChild(line);
            });
            if (isSignedIn() && r.id) {
                const row = textEl("div", "rv-reply-form", "");
                const input = document.createElement("input");
                input.type = "text";
                input.maxLength = 500;
                input.placeholder = "Write a reply";
                const go = textEl("button", "rv-send", "Reply");
                go.type = "button";
                go.addEventListener("click", function () { sendReply(r, input); });
                row.appendChild(input);
                row.appendChild(go);
                wrap.appendChild(row);
            }
            return wrap;
        }

        function draw() {
            const withComment = rows.filter(function (r) { return !!r.body; });
            summary(rows, "rv-avg-all", "rv-st-all", "rv-n-all");
            summary(withComment, "rv-avg-com", "rv-st-com", "rv-n-com");
            box.textContent = "";
            for (let s = 5; s >= 1; s -= 1) {
                const all = rows.filter(function (r) { return r.rating === s; }).length;
                const com = withComment.filter(function (r) { return r.rating === s; }).length;
                const row = textEl("div", "rv-row", "");
                row.appendChild(textEl("span", "rv-lvl", s + " ★"));
                const bar = textEl("span", "rv-bar", "");
                const light = document.createElement("i");
                light.style.width = (rows.length ? all * 100 / rows.length : 0) + "%";
                light.style.background = BAR_COLOURS[s];
                light.style.opacity = "0.35";
                const dark = document.createElement("i");
                dark.style.width = (rows.length ? com * 100 / rows.length : 0) + "%";
                dark.style.background = BAR_COLOURS[s];
                bar.appendChild(light);
                bar.appendChild(dark);
                row.appendChild(bar);
                row.appendChild(textEl("span", "rv-pct", (rows.length ? Math.round(all * 100 / rows.length) : 0) + "%"));
                row.appendChild(textEl("span", "rv-cnt", String(all)));
                box.appendChild(row);
            }
            showAverage();
            const list = rows.filter(function (r) { return onlyComments ? !!r.body : true; }).sort(function (a, b) {
                if (!!a.mine !== !!b.mine) { return a.mine ? -1 : 1; }
                if (sortBy === "best" && a.likes.length !== b.likes.length) { return b.likes.length - a.likes.length; }
                return (b.ts || 0) - (a.ts || 0);
            });
            const out = document.getElementById("rv-list");
            out.textContent = "";
            if (!list.length) { out.appendChild(textEl("p", "d-empty", onlyComments ? "No comments yet." : "No ratings yet.")); }
            const me = myId();
            list.forEach(function (r) {
                const card = textEl("div", "rv-card", "");
                const head = textEl("div", "rv-card-head", "");
                head.appendChild(nameLink(r.uid, r.mine ? (myName() || r.name || "Reader") : (r.name || "Reader")));
                if (r.ts) { head.appendChild(textEl("span", "rv-card-date", pretty(r.ts))); }
                card.appendChild(head);
                card.appendChild(textEl("div", "rv-card-stars", starText(r.rating)));
                if (r.body) {
                    const body = textEl("p", "rv-card-body clamp", r.body);
                    card.appendChild(body);
                    if (r.body.length > 160) {
                        const more = textEl("button", "rv-more", "Show more");
                        more.type = "button";
                        more.addEventListener("click", function () {
                            const open = body.classList.toggle("clamp");
                            more.textContent = open ? "Show more" : "Show less";
                        });
                        card.appendChild(more);
                    }
                }
                if (r.id) {
                    const actions = textEl("div", "rv-actions", "");
                    const like = textEl("button", "rv-act" + (me && r.likes.indexOf(me) >= 0 ? " on" : ""), "👍 " + r.likes.length);
                    like.type = "button";
                    like.addEventListener("click", function () { toggleLike(r); });
                    const rep = textEl("button", "rv-act", r.replies.length ? "View " + r.replies.length + (r.replies.length === 1 ? " reply" : " replies") : "Reply");
                    rep.type = "button";
                    rep.addEventListener("click", function () { openReplies[r.id] = !openReplies[r.id]; draw(); });
                    actions.appendChild(like);
                    actions.appendChild(rep);
                    if (!r.mine) {
                        const report = textEl("button", "rv-report", "Report");
                        report.type = "button";
                        report.addEventListener("click", function () {
                            if (report.disabled || !window.SUPABASE) { return; }
                            report.disabled = true;
                            report.textContent = "Reported";
                            fetch(window.SUPABASE.url + "/rest/v1/reports", {
                                method: "POST",
                                headers: { apikey: window.SUPABASE.key, "Content-Type": "application/json" },
                                body: JSON.stringify({ title_id: id, reason: "Bad review or comment", note: ("user " + (r.uid || "?") + ": " + (r.body || "")).slice(0, 300) })
                            }).catch(function () {});
                        });
                        actions.appendChild(report);
                    }
                    card.appendChild(actions);
                    if (openReplies[r.id]) { card.appendChild(replyBlock(r)); }
                }
                out.appendChild(card);
            });
        }

        function drawStars() {
            starsBox.textContent = "";
            for (let s = 1; s <= 5; s += 1) {
                const b = textEl("button", "rv-star" + (s <= picked ? " on" : ""), "★");
                b.type = "button";
                b.setAttribute("aria-label", s + " star");
                b.addEventListener("click", function () {
                    picked = s;
                    drawStars();
                    text.disabled = false;
                    text.placeholder = "Write a comment (optional)";
                    send.disabled = false;
                });
                starsBox.appendChild(b);
            }
        }

        function lockForm(message) {
            form.querySelectorAll("button, textarea").forEach(function (el) { el.disabled = true; });
            note.textContent = message;
        }

        function setup() {
            const stats = getStats();
            const level = levelNow(currentXp(stats));
            const total = ACTIVE_TITLE.chapters.length;
            let read = 0;
            stats.read.forEach(function (key) { if (key.indexOf(id + "-ch") === 0) { read += 1; } });
            const old = mine();
            if (!isSignedIn()) { lockForm("Sign in to rate this series."); return; }
            if (!canReview(level, total, read)) {
                lockForm("Read " + Math.min(reviewNeeds(level), total) + " chapters to rate (you read " + read + ").");
                return;
            }
            if (old) {
                picked = old.rating;
                text.value = old.body || "";
                text.disabled = false;
                send.disabled = false;
                note.textContent = "You rated this. You can change it.";
            } else {
                note.textContent = "A star rating is needed. The comment is optional.";
            }
            drawStars();
        }

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!picked) { return; }
            const entry = { rating: picked, body: text.value.trim(), ts: Date.now() };
            const all = localAll();
            all[id] = entry;
            saveData("mp_reviews", all);
            note.textContent = "Saved.";
            load();
            if (isSignedIn() && window.SUPABASE) {
                sbUser("POST", "reviews?on_conflict=title_id,user_id", { title_id: id, rating: entry.rating, body: entry.body || null }, "resolution=merge-duplicates").then(function () { note.textContent = "Saved."; load(); }).catch(function (error) { note.textContent = "Saved on this device only. " + error.message; });
            }
        });

        document.getElementById("rv-only").addEventListener("click", function () {
            onlyComments = !onlyComments;
            this.classList.toggle("active", onlyComments);
            draw();
        });
        document.querySelectorAll(".rv-sw").forEach(function (btn) {
            btn.addEventListener("click", function () {
                sortBy = btn.dataset.sort;
                document.querySelectorAll(".rv-sw").forEach(function (b) { b.classList.toggle("active", b === btn); });
                draw();
            });
        });

        function load() {
            const own = mine();
            rows = own ? [{ id: null, rating: own.rating, body: own.body, ts: own.ts, mine: true, likes: [], replies: [] }] : [];
            draw();
            if (!online()) { return; }
            const select = "id,rating,body,created_at,updated_at,user_id,profiles!reviews_profile_fk(username),review_likes(user_id),review_replies(id,user_id,body,created_at,updated_at,profiles!review_replies_user_id_fkey(username))";
            fetch(window.SUPABASE.url + "/rest/v1/reviews?title_id=eq." + encodeURIComponent(id) + "&select=" + encodeURIComponent(select), { headers: { apikey: window.SUPABASE.key } })
                .then(function (r) {
                    if (r.ok) { return r.json(); }
                    return r.text().then(function (body) { throw new Error(r.status + " " + body.slice(0, 160)); });
                })
                .then(function (data) {
                    if (!data) { return; }
                    document.getElementById("rv-status").textContent = "";
                    const me = myId();
                    rows = data.map(function (r) {
                        return {
                            id: r.id,
                            rating: r.rating,
                            body: r.body,
                            uid: r.user_id,
                            name: r.profiles ? r.profiles.username : "",
                            ts: Date.parse(r.updated_at || r.created_at) || 0,
                            mine: !!me && r.user_id === me,
                            likes: (r.review_likes || []).map(function (l) { return l.user_id; }),
                            replies: (r.review_replies || []).map(function (p) {
                                return { id: p.id, uid: p.user_id, name: p.profiles ? p.profiles.username : "Reader", body: p.body, ts: Date.parse(p.updated_at || p.created_at) || 0, mine: !!me && p.user_id === me };
                            })
                        };
                    });
                    draw();
                })
                .catch(function (error) { document.getElementById("rv-status").textContent = "Could not load reviews from the server: " + error.message; });
        }

        setup();
        load();
    })();
}

/* Keep the profile name on your account so other readers see it */
function pushProfileName() {
    const session = currentSession();
    if (!isSignedIn() || !window.SUPABASE || !session || !session.user) { return; }
    const name = getProfile().name;
    if (!name) { return; }
    sbUser("PATCH", "profiles?id=eq." + session.user.id, { username: name }).catch(function () {});
}

/* Send your profile name to your account once per name, so other readers see it instead of the email name */
(function () {
    try {
        const name = getProfile().name;
        if (!name || !isSignedIn() || localStorage.getItem("mp_name_pushed") === name) { return; }
        const session = currentSession();
        if (!session || !session.user || !window.SUPABASE) { return; }
        sbUser("PATCH", "profiles?id=eq." + session.user.id, { username: name })
            .then(function () { localStorage.setItem("mp_name_pushed", name); })
            .catch(function () {});
    } catch (error) { /* ignore */ }
})();

/* ---------- Save progress, history, chapters read and folders to the account ---------- */
function mergeAccountData(server, local) {
    const out = {};
    server = server || {};
    /* history: the newest entry for each title wins */
    const hs = server.mp_history || {};
    const hl = local.mp_history || {};
    out.mp_history = Object.assign({}, hs);
    Object.keys(hl).forEach(function (id) {
        if (!out.mp_history[id] || (hl[id].time || 0) >= (out.mp_history[id].time || 0)) { out.mp_history[id] = hl[id]; }
    });
    /* stats: most seconds, all chapters read, best count for each day */
    const ss = server.mp_stats || { seconds: 0, read: [], days: {} };
    const sl = local.mp_stats || { seconds: 0, read: [], days: {} };
    const read = (ss.read || []).slice();
    (sl.read || []).forEach(function (key) { if (read.indexOf(key) === -1) { read.push(key); } });
    const days = Object.assign({}, ss.days || {});
    Object.keys(sl.days || {}).forEach(function (day) { days[day] = Math.max(days[day] || 0, sl.days[day] || 0); });
    out.mp_stats = { seconds: Math.max(ss.seconds || 0, sl.seconds || 0), read: read, days: days };
    out.mp_progress = Object.assign({}, server.mp_progress || {}, local.mp_progress || {});
    out.mp_lib_meta = Object.assign({}, server.mp_lib_meta || {}, local.mp_lib_meta || {});
    const folders = (server.mp_folders || []).slice();
    (local.mp_folders || []).forEach(function (f) { if (!folders.some(function (g) { return g.id === f.id; })) { folders.push(f); } });
    out.mp_folders = folders.slice(0, 3);
    return out;
}

function localAccountData() {
    const out = {};
    ACCOUNT_KEYS.forEach(function (key) {
        const fallback = key === "mp_folders" ? [] : (key === "mp_stats" ? { seconds: 0, read: [], days: {} } : {});
        out[key] = loadData(key, fallback);
    });
    return out;
}

/* Download, merge with this device, upload. Returns true when this device changed. */
function syncAccountData(reloadWhenChanged) {
    if (!isSignedIn() || !window.SUPABASE) { return Promise.resolve(false); }
    return sbUser("GET", "user_data?select=data").then(function (rows) {
        const server = rows && rows[0] ? rows[0].data : null;
        const local = localAccountData();
        const merged = mergeAccountData(server, local);
        const changedHere = JSON.stringify(merged) !== JSON.stringify(local);
        const changedThere = !server || JSON.stringify(merged) !== JSON.stringify(mergeAccountData(null, server));
        if (changedHere) {
            ACCOUNT_KEYS.forEach(function (key) { try { localStorage.setItem(key, JSON.stringify(merged[key])); } catch (error) {} });
        }
        const upload = changedThere ? sbUser("POST", "user_data?on_conflict=user_id", { data: merged, updated_at: new Date().toISOString() }, "resolution=merge-duplicates,return=minimal") : Promise.resolve();
        return upload.then(function () {
            if (changedHere && reloadWhenChanged) { window.location.reload(); }
            return changedHere;
        });
    });
}

function scheduleDataSync() {
    if (!isSignedIn() || !window.SUPABASE || dataSyncTimer) { return; }
    dataSyncTimer = setTimeout(function () {
        dataSyncTimer = null;
        syncAccountData(false).catch(function () {});
    }, 4000);
}

/* On every page: bring your progress from the account to this device */
syncAccountData(true).catch(function () {});

/* ---------- Contact form: sends the message to the site owner ---------- */
const contactForm = document.querySelector(".contact-form");
if (contactForm) {
    const status = document.getElementById("contact-status");
    const sendBtn = contactForm.querySelector("button");
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("contact-name").value.trim().slice(0, 100);
        const email = document.getElementById("contact-email").value.trim().slice(0, 200);
        const body = document.getElementById("contact-message").value.trim();
        if (!body) { status.textContent = "Write a message first."; return; }
        if (body.length > 2000) { status.textContent = "The message is too long (2000 letters at most)."; return; }
        if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = "That email does not look right."; return; }
        const last = Number(loadData("mp_contact_time", 0)) || 0;
        if (Date.now() - last < 30000) { status.textContent = "Please wait a little before sending another message."; return; }
        sendBtn.disabled = true;
        status.textContent = "Sending...";
        sendToServer("messages", { name: name || null, email: email || null, body: body }).then(function () {
            saveData("mp_contact_time", Date.now());
            contactForm.reset();
            status.textContent = "Message sent. Thank you!";
        }).catch(function () {
            status.textContent = "Could not send. Please try again later.";
        }).then(function () { sendBtn.disabled = false; });
    });
}

/* ---------- Views and Creator XP ---------- */
/* Count one view per title per device per day. Never count your own works. */
if (document.getElementById("reader-bar") && ACTIVE_TITLE && window.SUPABASE && window.TITLES_SOURCE !== "backup") {
    (function () {
        try {
            const today = new Date().toISOString().slice(0, 10);
            const seen = loadData("mp_views", {});
            const session = currentSession();
            const me = session && session.user ? session.user.id : null;
            if (seen[ACTIVE_TITLE.id] === today || (me && ACTIVE_TITLE.uploaded_by === me)) { return; }
            seen[ACTIVE_TITLE.id] = today;
            saveData("mp_views", seen);
            fetch(window.SUPABASE.url + "/rest/v1/rpc/add_view", {
                method: "POST",
                headers: { apikey: window.SUPABASE.key, "Content-Type": "application/json" },
                body: JSON.stringify({ t: ACTIVE_TITLE.id })
            }).catch(function () {});
        } catch (error) { /* ignore */ }
    })();
}

/* Creator XP: add up the views on the works you uploaded, from the server */
if (document.getElementById("pf-perk-level") && isSignedIn() && window.SUPABASE) {
    (function () {
        const session = currentSession();
        if (!session || !session.user) { return; }
        sbUser("GET", "titles?uploaded_by=eq." + session.user.id + "&approved=eq.true&select=views").then(function (rows) {
            const next = { titles: rows.length, views: rows.reduce(function (sum, r) { return sum + (Number(r.views) || 0); }, 0) };
            const old = authorData() || { titles: 0, views: 0 };
            if (old.titles !== next.titles || old.views !== next.views) {
                saveData("mp_author", next);
                window.location.reload();
            }
        }).catch(function () {});
    })();
}

/* Applies the saved theme before the page is drawn, so there is no flash of the wrong colours */
(function () {
    var THEMES = ["grey", "dark", "light", "system"];
    var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

    /* No choice saved yet: follow the device if it can tell us, otherwise Light */
    var FIRST_THEME = media && media.media !== "not all" ? "system" : "light";

    function savedTheme() {
        try {
            var settings = JSON.parse(localStorage.getItem("mp_settings") || "{}");
            return THEMES.indexOf(settings.theme) >= 0 ? settings.theme : FIRST_THEME;
        } catch (error) {
            return FIRST_THEME;
        }
    }

    var ACCENTS = ["blue", "green", "purple", "red", "orange"];

    function savedAccent() {
        try {
            var settings = JSON.parse(localStorage.getItem("mp_settings") || "{}");
            return ACCENTS.indexOf(settings.accent) >= 0 ? settings.accent : "";
        } catch (error) {
            return "";
        }
    }

    function applyTheme(name) {
        var actual = name === "system" ? (media && media.matches ? "dark" : "light") : name;
        var root = document.documentElement;
        root.setAttribute("data-theme", actual);
        /* The colour themes (Ocean, Forest, Royal, Crimson, Sunset) tint Dark and Light mode */
        var accent = savedAccent();
        if ((actual === "dark" || actual === "light") && accent) {
            root.setAttribute("data-accent", accent);
        } else {
            root.removeAttribute("data-accent");
        }
        window.currentTheme = name;
    }

    window.applyTheme = applyTheme;
    applyTheme(savedTheme());

    /* "Follow my device" keeps up when the phone switches between day and night */
    if (media && media.addEventListener) {
        media.addEventListener("change", function () {
            if (window.currentTheme === "system") {
                applyTheme("system");
            }
        });
    }
})();

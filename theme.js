/* Applies the saved theme before the page is drawn, so there is no flash of the wrong colours */
(function () {
    var THEMES = ["grey", "dark", "light", "system"];
    var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

    function savedTheme() {
        try {
            var settings = JSON.parse(localStorage.getItem("mp_settings") || "{}");
            return THEMES.indexOf(settings.theme) >= 0 ? settings.theme : "grey";
        } catch (error) {
            return "grey";
        }
    }

    function applyTheme(name) {
        var actual = name === "system" ? (media && media.matches ? "dark" : "light") : name;
        document.documentElement.setAttribute("data-theme", actual);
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

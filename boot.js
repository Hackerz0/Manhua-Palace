/* Loads the titles from Supabase, then starts script.js.
   If Supabase is slow or down, the built-in list in titles.js is used instead.
   The last good answer is kept in this browser, so later visits start at once. */
(function () {
    var CACHE_KEY = "mp_titles_cache";
    var version = (document.currentScript.src.split("?v=")[1] || "");

    function start() {
        var script = document.createElement("script");
        script.src = "script.js" + (version ? "?v=" + version : "");
        document.body.appendChild(script);
    }

    function shape(rows) {
        return rows.map(function (row) {
            return {
                id: row.id, name: row.name, type: row.type, status: row.status,
                author: row.author || "Unknown", artist: row.artist || "Unknown",
                released: row.released || "", language: row.language || "",
                genres: row.genres || [], summary: row.summary || "",
                license: row.license || "", source: row.source || "",
                cover: row.cover || null, uploaded_by: row.uploaded_by || null,
                added: row.added, updated: row.updated,
                rating: Number(row.rating) || 0, reviews: row.reviews || 0, views: row.views || 0,
                chapters: (row.chapters || []).slice().sort(function (a, b) { return a.number - b.number; })
            };
        });
    }

    function fetchTitles(ms) {
        var stop = new AbortController();
        var timer = setTimeout(function () { stop.abort(); }, ms);
        return fetch(window.SUPABASE.url + "/rest/v1/titles?select=*,chapters(number,title,pages)&order=added.desc", {
            headers: { apikey: window.SUPABASE.key, Authorization: "Bearer " + window.SUPABASE.key },
            signal: stop.signal
        }).then(function (response) {
            clearTimeout(timer);
            if (!response.ok) { throw new Error("status " + response.status); }
            return response.json();
        }).then(function (rows) {
            var list = shape(rows);
            try { localStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch (e) {}
            return list;
        });
    }

    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE_KEY)); } catch (e) {}

    if (Array.isArray(cached)) {
        window.TITLES = cached;
        window.TITLES_SOURCE = "cache";
        start();
        fetchTitles(8000).catch(function () {});
    } else if (window.sbGet) {
        fetchTitles(3000).then(function (list) {
            window.TITLES = list;
            window.TITLES_SOURCE = "server";
        }).catch(function () {
            window.TITLES_SOURCE = "backup";
        }).then(start);
    } else {
        start();
    }
})();

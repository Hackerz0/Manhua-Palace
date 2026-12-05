/* Read-only reader profile. Nothing here can be edited. */
(function () {
    var uid = new URLSearchParams(location.search).get("u");
    var nameEl = document.getElementById("u-name");
    var info = document.getElementById("u-info");
    if (!uid || !window.SUPABASE) { info.textContent = "Profile not found."; return; }
    fetch(window.SUPABASE.url + "/rest/v1/profiles?id=eq." + encodeURIComponent(uid) + "&select=username,created_at", { headers: { apikey: window.SUPABASE.key } })
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) {
            if (!rows.length) { info.textContent = "Profile not found."; return; }
            nameEl.textContent = rows[0].username || "Reader";
            document.title = nameEl.textContent + " - Panel Atlas";
            info.textContent = "Joined " + new Date(rows[0].created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" });
        })
        .catch(function () { info.textContent = "Could not load this profile."; });
})();

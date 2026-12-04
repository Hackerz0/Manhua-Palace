/* Connection to Supabase. The URL and the publishable key are safe to be public.
   Never put a "secret" or "service_role" key in this file. */
window.SUPABASE = {
  url: "https://byuonjoysjtzvztcsuuc.supabase.co",
  key: "sb_publishable_0dsEGEeOjKm2wCz68w8NUg_rCi6O_Nc"
};

/* Read from a table, e.g. sbGet("titles?select=id,name") */
window.sbGet = function (path) {
  return fetch(window.SUPABASE.url + "/rest/v1/" + path, {
    headers: { apikey: window.SUPABASE.key, Authorization: "Bearer " + window.SUPABASE.key }
  }).then(function (response) {
    if (!response.ok) {
      throw new Error("Supabase answered " + response.status);
    }
    return response.json();
  });
};

/* Send a new row to a table, e.g. sbInsert("reports", { reason: "..." }) */
window.sbInsert = function (table, row) {
  return fetch(window.SUPABASE.url + "/rest/v1/" + table, {
    method: "POST",
    headers: {
      apikey: window.SUPABASE.key,
      Authorization: "Bearer " + window.SUPABASE.key,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify(row)
  }).then(function (response) {
    if (!response.ok) {
      throw new Error("Supabase answered " + response.status);
    }
  });
};

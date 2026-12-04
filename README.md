# Panel Atlas

A mobile-friendly website for browsing and reading Manga, Manhwa, Manhua and Comics. It is built with plain HTML, CSS and JavaScript, so it needs no installation and no server.

![Home, Filter, Details and Reader pages](screenshots/preview.jpg)

## Features

- **Browse and filter:** search by name, order by Addition Date or Update Date, and filter by status, number of chapters, minimum rating, minimum review count and genre. Each genre can be included or excluded, and included genres can match All (And) or Any (Or). Filters are applied when you press Apply Filters, and the active ones show as chips you can remove.
- **Genre shortcuts:** the genre buttons on the Home and Genres pages open the Filter page with that genre already selected.
- **Details page:** cover, status, chapters, genres, description and a chapter list, with a Back button.
- **Reader:** pages are read by scrolling. The site remembers where you stopped, and the Details page then shows "Continue Reading".
- **Library:** save a title with "Add to Library" and see it on the Library page. Remove a title from the Library page, or clear everything from Settings.
- **Profile:** the person icon in the header opens a small menu with Profile and Settings. The Profile page saves a display name and a short bio in your browser (no login yet). The bell icon opens a small Notifications box with a link to the Notifications page (it says "No new notifications" until the site has some to show).
- **Settings:** theme (Grey, Dark, Light or Follow my device), reader width and "remember where I stopped reading".
- **Navigation:** a sidebar menu that closes with its Close button, by tapping outside it, by pressing Escape or by swiping left.
- **Extra pages:** Genres, About, Contact and Privacy Policy.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| Browse and filter | `filter.html` |
| Details | `details.html` |
| Reader | `reader.html` |
| Library | `library.html` |
| Genres | `genres.html` |
| Profile | `profile.html` |
| Notifications (News) | `notifications.html` |
| FAQ | `faq.html` |
| Page not found (404) | `404.html` |
| Settings | `settings.html` |
| About | `about.html` |
| Contact | `contact.html` |
| Privacy Policy | `privacy.html` |

## Run it

Open `index.html` in a web browser.

To run it from a local web server instead, run this in the project folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

It can also be hosted on any static host, for example GitHub Pages.

## How saving works

Your library, settings and reading position are saved in your own browser (`localStorage`). They are not sent anywhere, and clearing your browser data removes them. If the browser blocks storage, the site still works but cannot remember anything.

## Files

- `style.css`: all the styles for every page.
- `theme.js`: applies the saved theme before the page is drawn.
- `script.js`: the sidebar, search and filters, library, settings, reader memory and header buttons.
- `titles.js`: one data file with every title and its chapters.
- `titles/<id>/`: cover and chapter page images (WebP) for each title.
- `Dark.jpg`: sample image used while the site is being built.
- `screenshots/`: the preview image above.

## Not finished yet

- Only one title (Blue Will) has a real Details page and chapter. The other titles are placeholders.
- Ratings, review counts and dates on the sample titles are made-up numbers used to test the filters.
- The Contact form is not connected, so messages cannot be sent.
- Notifications and Profile show a "coming soon" message.
- The Privacy Policy is a draft.

## License

Copyright (c) 2026 Ansh Agrawal. All rights reserved. You may not copy, reuse or redistribute this site or its code without written permission. See the `LICENSE` file. Comics added by creators keep their own licenses.

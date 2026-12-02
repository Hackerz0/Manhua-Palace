# Manhua Palace

A mobile-friendly website for browsing and reading Manga, Manhwa and Manhua. It is built with plain HTML, CSS and JavaScript, so it needs no installation and no server.

![Home, Filter, Details and Reader pages](screenshots/preview.jpg)

## Features

- **Browse and filter:** search by title, filter by status (Completed, Ongoing, Hiatus, Cancelled) and by genre. When several genres are selected, a title must match all of them.
- **Genre shortcuts:** the genre buttons on the Home and Genres pages open the Filter page with that genre already selected.
- **Details page:** cover, status, chapters, genres, description and a chapter list, with a Back button.
- **Reader:** pages are read by scrolling. The site remembers where you stopped, and the Details page then shows "Continue Reading".
- **Library:** save a title with "Add to Library" and see it on the Library page. Remove a title from the Library page, or clear everything from Settings.
- **Settings:** reader width and "remember where I stopped reading".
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
- `script.js`: the sidebar, search and filters, library, settings, reader memory and header buttons.
- `BlueWill.png`, `Dark.jpg`, `page_01.png`: sample images used while the site is being built.
- `screenshots/`: the preview image above.

## Not finished yet

- Only one title (Blue Will) has a real Details page and chapter. The other titles are placeholders.
- The Contact form is not connected, so messages cannot be sent.
- The Theme setting is turned off for now.
- Notifications and Profile show a "coming soon" message.
- The Privacy Policy is a draft.

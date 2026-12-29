# Building the dictionary site

The root README supplies the entries, categories and source links. The site also uses the SVGs in `icons/` and `art/`. Edit those inputs or the files in `website/`, then run these commands from the repository root with Node.js 20 or newer.

```sh
npm --prefix website ci --ignore-scripts
npm --prefix website run build
```

Open `docs/index.html` locally to check the result. Try searching for "folder with arrow" and opening both matches. Commit the generated file alongside the source changes. GitHub Pages publishes `/docs` from `main`.

The build embeds the artwork, icons, font and licences. The browser handles searches and stores bookmarks and preferences locally. A shared link on Pages uses the entry ID in the URL fragment.

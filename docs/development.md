# How Navbar Link works and how to change it

## How it works

- `octoprint_navbar_link/__init__.py` holds the default settings, converts settings from versions 0.1 and 0.2, and tells OctoPrint where to look for updates.
- `static/js/navbar_link.js` does the rest in the browser: it shows the links, runs the settings page, and handles export and import.
- `templates` has the settings page and the links on the right.

OctoPrint puts everything a plugin adds to the navbar on the right. For the left and center, the plugin adds its own lists to the navbar once OctoPrint has finished setting the page up. Doing it earlier breaks OctoPrint's own navbar.

The icon list is read from the Font Awesome stylesheet that OctoPrint loads, so it matches the installed version.

*Reuse tab* gives each link's tab a name made from its URL. Opening a window with that name returns the open tab if there is one. A web page can't see other tabs, so a tab opened any other way isn't found.

## Try your changes

Needs OctoPrint and Node.

```
pip install .
npm install
npx playwright install chromium
npm test
```

The test starts its own OctoPrint with throwaway settings, so it doesn't touch yours. Set `OCTOPRINT` if the `octoprint` program isn't on your PATH, and `CHROME` to use a Chrome you already have. For another browser, run `node tests/browser.js firefox`.

## Release a version

1. Change `plugin_version` in `setup.py`, and add that version to [CHANGELOG.md](../CHANGELOG.md).
2. Run `pip install .`, then `npm run pictures`. It retakes the README pictures, which show the version.
3. Update [testing.md](testing.md) with anything newly tested, then commit it all to `main`.
4. Open the [Release workflow](../../../actions/workflows/release.yml) and press *Run workflow*.

It runs the tests, then publishes the release with its part of the changelog. The release's tag is the bare version, such as `0.7.4`.

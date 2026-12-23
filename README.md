# OctoPrint-NavbarLink

Add your own links to OctoPrint's top navigation bar, such as a camera page,
a dashboard, a wiki, or any other service on your network, and manage them
from the plugin's settings page.

## Features

- Multiple links, each with its own text and URL
- Left, center, or right alignment per link
- Optional Font Awesome icon per link, with a type-to-search picker
- Enable or disable links without deleting them
- Reorder links with up/down buttons
- Export and import your link list as JSON
- Optional "reuse tab": focus the tab a link opened earlier instead of
  opening another one (best effort, depends on the browser)

## Installation

In OctoPrint, go to **Settings > Plugin Manager > Get More > ...from URL** and enter:

```
https://github.com/Gergith/OctoPrint-NavBarLink/archive/main.zip
```

Restart OctoPrint afterward.

## Configuration

Open **Settings > Navbar Link**. Click **Add link**, fill in the text and URL,
choose an alignment, and click **Save**.

Each link has these options:

| Option | What it does |
| --- | --- |
| Text | The label shown in the navbar |
| Icon | A Font Awesome icon; click the field and type to search |
| URL | Where the link goes. Links with an empty URL are hidden |
| Enabled | Untick to hide a link without deleting it |
| Alignment | Left, center, or right |
| New tab | Open the link in a new tab |
| Reuse tab | Focus the tab this link opened earlier instead of opening another |

Use the arrow buttons to reorder links. Order only matters among links that
share an alignment. **Export** saves your list as a JSON file, and **Import**
adds links from one (tick "Replace current list on import" to replace instead).
Imported links only take effect after you click **Save**.

## Notes

- Tested on OctoPrint 2.0.0, in Chromium only. Other browsers are untested.
- "Reuse tab" relies on named browser windows, so behavior varies by browser.
  Some browsers forget a tab's name once you browse to a different site in it,
  and tabs opened before the feature existed can't be detected.
- Links using "Reuse tab" don't use `noopener`, so a page opened that way can
  reach the OctoPrint tab that opened it. Untick "Reuse tab" for links to sites
  you don't trust.
- Links starting with `javascript:`, `data:`, or `vbscript:` are never shown.
- Upgrading from the original single-link version converts your existing link
  automatically.

## License

AGPLv3

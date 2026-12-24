# What has been tested

Navbar Link was written by Claude, an AI, with Gergith directing and testing it. This page shows what has been tried, by whom, and what hasn't.

- **Person**: Gergith, on a real OctoPi at home, with Firefox. The number is the plugin version he used.
- **Claude**: on Linux in a cloud machine, with a real OctoPrint and Chrome.
- **Automatic**: GitHub's own machines, after every change and before every release, with a real OctoPrint. A failure stops the release.

✅ means it worked. A dash means nobody has tried it that way yet.

Last updated for version 0.7.4.

## Systems

| System | Person | Claude | Automatic |
| --- | --- | --- | --- |
| OctoPi with OctoPrint 2.0 and Python 3.11 | ✅ 0.7.0 | – | – |
| OctoPrint 2.0 on Linux | – | ✅ | ✅ |
| OctoPrint 1.11 on Linux | – | ✅ | ✅ |
| OctoPrint 1.10 on Linux | – | – | ✅ |
| OctoPrint 1.9 or older | – | – | – |
| OctoPrint on Windows or macOS | – | – | – |

## Browsers

| Browser | Person | Claude | Automatic |
| --- | --- | --- | --- |
| Firefox | ✅ 0.7.0 | – | ✅ |
| Chrome | – | ✅ | ✅ Chromium |
| Safari | – | – | ✅ Its engine (WebKit) on Linux, not Safari itself |
| Phones and tablets | – | – | – |

## Features

| Feature | Person | Claude | Automatic |
| --- | --- | --- | --- |
| Adding links, with text and URL | ✅ 0.5.0 | ✅ | ✅ |
| Left, center and right | ✅ 0.5.0 | ✅ | ✅ |
| Links on the right side by side | – | ✅ | ✅ |
| Reordering | ✅ 0.5.0 | ✅ | ✅ |
| Disabling and removing | – | ✅ | ✅ |
| Searching for an icon | ✅ 0.7.0 | ✅ | ✅ |
| Export and import | – | ✅ | ✅ |
| Clearing unsafe addresses in an imported file | – | ✅ | ✅ |
| Opening in the same tab or a new one | – | ✅ | ✅ |
| Reuse tab: going back to the open tab | – | ✅ | ✅ |
| Reuse tab: the browser bringing that tab to the front | – | – | – |
| Keeping links after a reload | – | ✅ | ✅ |
| Converting the single link of versions 0.1 and 0.2 | – | ✅ | ✅ |
| Installing from GitHub's address | – | ✅ From the Plugin Manager | – |
| Updating from OctoPrint's notice, keeping the links | – | ✅ On 1.10, 1.11 and 2.0 | – |

## Help fill in the gaps

Tried something that has a dash? [Open an issue](../../../issues) and say which OctoPrint version and browser you used, and whether it worked.

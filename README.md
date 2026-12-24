<div align="center">

# Navbar Link

**Your own links in OctoPrint's top bar.**

[Install](#install) · [Set up](#set-up) · [What's new](CHANGELOG.md) · [Report a problem](../../issues)

</div>

Do you keep a camera page, a dashboard or a wiki open next to OctoPrint? This OctoPrint plugin puts them one click away, in the bar at the top of every page.

![OctoPrint's top bar with four added links: Dashboard on the left, Camera in the center, Spools and Wiki on the right.](docs/images/navbar.png)

- **As many links as you like**, each with its own text and URL.
- **Left, center or right**, chosen for each link.
- **Icons.** Type to search the ones OctoPrint already has.
- **Reuse tab.** Go back to the tab a link opened earlier instead of opening another.
- **Disable a link** without deleting it.
- **Export and import** your list as a file.

## Install

1. In OctoPrint, open *Settings*, then *Plugin Manager*, and press *Get More*.
2. Under *… from URL*, paste this address and press *Install*:

   ```
   https://github.com/Gergith/OctoPrint-NavBarLink/archive/main.zip
   ```

3. Restart OctoPrint when it asks, then reload the page.

It's tested with OctoPrint 1.10, 1.11 and 2.0.

## Set up

Open *Settings*, then *Navbar Link*. Press *Add link*, fill in the text and URL, and press *Save*. The link appears right away.

![The Navbar Link settings, with four links. Typing "cam" in an icon field lists matching icons.](docs/images/settings.png)

| Option | What it does |
| --- | --- |
| Text | The words shown in the bar. Leave it empty to show only the icon. |
| Icon | Click the field and type to search. Leave it empty for no icon. |
| URL | Where the link goes. A link without a URL is hidden. |
| Enabled | Untick it to hide the link and keep it in your list. |
| Left, Center, Right | Where in the bar the link goes. |
| New tab | Opens the link in a new tab. |
| Reuse tab | Goes back to the tab this link opened earlier, if it's still open. |

The arrows change the order of links that are in the same part of the bar.

## Questions

**Reuse tab opened another tab anyway. Why?**
It only finds tabs that the link itself opened. Some browsers also forget the tab once you go to a different site in it.

**Is Reuse tab safe for any site?**
Use it for sites you trust, such as your own. A page opened that way can send the OctoPrint tab to another address. Untick *Reuse tab* for other sites.

**Does importing replace my list?**
No, it adds to it, unless you tick *Replace current list on import*. Nothing changes until you press *Save*.

**An imported link lost its URL. Why?**
Addresses that could run code inside OctoPrint, such as ones starting with `javascript:`, are cleared.

## What has been tested

A person uses it on an OctoPi with OctoPrint 2.0 and Firefox. Automatic tests use it in a real OctoPrint with Firefox, Chromium and Safari's engine after every change. Some things haven't been tried yet, such as phones and updating from inside OctoPrint.

[See the full chart](docs/testing.md) of what has been tested, how, and by whom.

## More

- [What changed in each version](CHANGELOG.md)
- [How it works, and how to change it](docs/development.md)

Something wrong, or an idea? [Open an issue](../../issues). Navbar Link is written with the help of AI and tested on a real OctoPi.

## License

[AGPLv3](LICENSE)

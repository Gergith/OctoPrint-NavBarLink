import octoprint.plugin


class NavbarLinkPlugin(
    octoprint.plugin.SettingsPlugin,
    octoprint.plugin.TemplatePlugin,
    octoprint.plugin.AssetPlugin,
):
    # --- SettingsPlugin ---
    def get_settings_defaults(self):
        return {
            "links": [
                {
                    "text": "My Link",
                    "url": "https://octoprint.org",
                    "icon": "",
                    "enabled": True,
                    "new_tab": True,
                    "reuse_tab": True,
                    "alignment": "right",  # left | center | right
                }
            ]
        }

    def get_settings_version(self):
        return 1

    def on_settings_migrate(self, target, current=None):
        # v0.1/0.2 stored a single link as url/text/new_tab/alignment.
        # Convert it into the new "links" list.
        if current is None:
            old_url = self._settings.get(["url"])
            old_text = self._settings.get(["text"])
            if old_url is not None or old_text is not None:
                links = []
                if old_url:
                    new_tab = self._settings.get(["new_tab"])
                    links.append(
                        {
                            "text": old_text or "Link",
                            "url": old_url,
                            "new_tab": True if new_tab is None else bool(new_tab),
                            "alignment": self._settings.get(["alignment"]) or "right",
                        }
                    )
                self._settings.set(["links"], links)
            for key in ("url", "text", "new_tab", "alignment"):
                self._settings.remove([key])

    # --- TemplatePlugin ---
    def get_template_configs(self):
        return [
            {"type": "navbar", "custom_bindings": True},
            {"type": "settings", "custom_bindings": True},
        ]

    def is_template_autoescaped(self):
        return True

    # --- AssetPlugin ---
    def get_assets(self):
        return {"js": ["js/navbar_link.js"], "css": ["css/navbar_link.css"]}

    # --- Software update info (edit once hosted on GitHub) ---
    def get_update_information(self):
        return {
            "navbar_link": {
                "displayName": "Navbar Link",
                "displayVersion": self._plugin_version,
                # Update checks use GitHub releases: tag each release with the
                # plugin version (for example 0.7.4).
                "type": "github_release",
                "user": "Gergith",
                "repo": "OctoPrint-NavBarLink",
                "current": self._plugin_version,
                "pip": "https://github.com/Gergith/OctoPrint-NavBarLink/archive/{target_version}.zip",
            }
        }


__plugin_name__ = "Navbar Link"
__plugin_pythoncompat__ = ">=3.7,<4"
__plugin_implementation__ = NavbarLinkPlugin()
__plugin_hooks__ = {
    "octoprint.plugin.softwareupdate.check_config": __plugin_implementation__.get_update_information
}

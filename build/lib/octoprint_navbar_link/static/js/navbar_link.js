$(function () {
    function NavbarLinkViewModel(parameters) {
        var self = this;
        self.settingsViewModel = parameters[0];

        // Saved links, shown in the navbar
        self.links = ko.observableArray([]);
        // Working copy edited in the settings dialog
        self.editLinks = ko.observableArray([]);
        self.importReplace = ko.observable(false);
        var editLoaded = false;

        var ALIGNMENTS = ["left", "center", "right"];

        // ---------- helpers ----------

        function isUnsafeUrl(url) {
            return /^\s*(javascript|data|vbscript):/i.test(url || "");
        }

        // Accepts "camera", "fa-camera", "fas fa-camera", "fa-solid fa-camera"
        function normalizeIcon(raw) {
            var s = String(raw || "").replace(/[^A-Za-z0-9_\- ]/g, " ").replace(/\s+/g, " ").trim();
            if (!s) return "";
            var first = s.split(" ")[0];
            if (/^(fa|fas|far|fab|fal|fad|fa-solid|fa-regular|fa-brands)$/.test(first)) return s;
            if (first.indexOf("fa-") === 0) return "fa " + s;
            return "fa fa-" + s;
        }

        function notify(type, title, text) {
            if (typeof PNotify !== "undefined") {
                new PNotify({title: title, text: text, type: type, hide: true});
            } else {
                window.alert(title + ": " + text);
            }
        }

        function linksFor(alignment) {
            return ko.pureComputed(function () {
                return ko.utils.arrayFilter(self.links(), function (l) {
                    return l.enabled !== false &&
                        l.url && l.url.length > 0 && !isUnsafeUrl(l.url) &&
                        (l.alignment || "right") === alignment;
                });
            });
        }
        self.leftLinks = linksFor("left");
        self.centerLinks = linksFor("center");
        self.rightLinks = linksFor("right");

        function pluginSettings() {
            var s = self.settingsViewModel.settings;
            if (!s || !s.plugins || !s.plugins.navbar_link) return null;
            return s.plugins.navbar_link;
        }

        function makeEditable(l) {
            return {
                text: ko.observable(l.text || ""),
                url: ko.observable(l.url || ""),
                icon: ko.observable(l.icon || ""),
                enabled: ko.observable(l.enabled !== false),
                new_tab: ko.observable(l.new_tab !== false),
                reuse_tab: ko.observable(l.reuse_tab !== false),
                alignment: ko.observable(ALIGNMENTS.indexOf(l.alignment) >= 0 ? l.alignment : "right")
            };
        }

        // ---------- navbar display ----------

        self.refreshDisplay = function () {
            var p = pluginSettings();
            if (!p) return;
            var raw = ko.toJS(p.links) || [];
            self.links(ko.utils.arrayMap(raw, function (l) {
                var c = $.extend({}, l);
                c.icon_class = normalizeIcon(l.icon);
                return c;
            }));
        };

        function hashString(str) {
            var h = 0;
            for (var i = 0; i < str.length; i++) {
                h = ((h << 5) - h + str.charCodeAt(i)) | 0;
            }
            return Math.abs(h).toString(36);
        }

        // Reuse an already-open tab for this link instead of opening another.
        // window.open("", name) returns the existing window with that name, or
        // opens a blank one if none exists. If it is blank, we load the URL;
        // if it already holds a page (cross-origin access throws), we leave it
        // untouched and just bring it to the front.
        self.openLink = function (link, event) {
            if (!link.new_tab || link.reuse_tab === false) return true;
            if (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1)) {
                return true; // let modifier-clicks behave normally
            }
            var w = null;
            try {
                w = window.open("", "navbar_link_" + hashString(link.url));
            } catch (e) {
                w = null;
            }
            if (!w) return true; // blocked: fall back to the normal link behaviour

            var isBlank = false;
            try {
                isBlank = (w.location.href === "about:blank");
            } catch (e) {
                isBlank = false;
            }
            if (isBlank) {
                w.location.href = link.url;
            }
            try { w.focus(); } catch (e) { /* ignore */ }
            return false;
        };

        // Left and center links live in their own lists next to OctoPrint's
        // right-floated one, so we create them here and bind them manually.
        function createContainers() {
            var collapse = $("#navbar .nav-collapse");
            if (!collapse.length || $("#navbar_link_left").length) return;

            var inner =
                '<!-- ko foreach: LIST -->' +
                '<li><a data-bind="click: $root.openLink, attr: {href: url, target: new_tab ? \'_blank\' : \'_self\', ' +
                'rel: new_tab ? \'noopener noreferrer\' : null}">' +
                '<!-- ko if: icon_class --><i data-bind="attr: {\'class\': \'navbar-link-icon \' + icon_class}"></i><!-- /ko --> ' +
                '<span data-bind="text: text"></span></a></li>' +
                '<!-- /ko -->';

            var center = $('<ul class="nav" id="navbar_link_center" data-bind="visible: centerLinks().length > 0">' +
                inner.replace("LIST", "centerLinks") + '</ul>');
            var left = $('<ul class="nav" id="navbar_link_left" data-bind="visible: leftLinks().length > 0">' +
                inner.replace("LIST", "leftLinks") + '</ul>');

            collapse.addClass("navbar-link-has-center");
            collapse.prepend(center);
            collapse.prepend(left);
            ko.applyBindings(self, left[0]);
            ko.applyBindings(self, center[0]);
        }

        // ---------- icon search ----------

        // Icons that live in Font Awesome's separate "brands" font (only used when
        // the installed stylesheet actually defines .fab)
        var BRANDS = {};
        ("github github-alt gitlab bitbucket docker raspberry-pi linux windows apple android " +
         "youtube twitter facebook instagram discord slack telegram whatsapp reddit twitch steam " +
         "google microsoft amazon paypal patreon python js node npm html5 css3 git stack-overflow " +
         "linkedin dropbox chrome firefox edge safari opera spotify vimeo wordpress ubuntu debian " +
         "fedora redhat suse centos mastodon tiktok bluesky usb bluetooth wifi-brand").split(" ").forEach(function (n) {
            BRANDS[n] = true;
        });

        // Used only if the installed stylesheet can't be read
        var FALLBACK_ICONS = ("camera video image home wrench cog cogs tools toolbox hammer print cube cubes " +
            "server database hdd microchip memory laptop desktop tv mobile plug bolt lightbulb fire " +
            "thermometer-half tachometer-alt chart-line chart-bar chart-area clock calendar bell envelope " +
            "comment comments globe link external-link-alt cloud download upload folder folder-open file " +
            "file-alt book info-circle question-circle exclamation-triangle heart star bookmark search " +
            "user users lock unlock key shield-alt power-off play pause stop sync redo undo list th " +
            "terminal code bug rocket robot map-marker-alt compass wifi network-wired fan snowflake").split(" ");

        var iconNames = null;
        var hasBrands = false;

        // Read the icon names from the Font Awesome stylesheet OctoPrint loaded, so the
        // list always matches the installed version.
        function getIconNames() {
            if (iconNames) return iconNames;
            var seen = {};
            var re = /\.fa-([a-z0-9][a-z0-9-]*)::?before/g;

            function scan(rules) {
                for (var i = 0; i < rules.length; i++) {
                    var r = rules[i];
                    if (r.selectorText) {
                        var sel = r.selectorText;
                        if (/\.fab(?![a-z0-9-])/.test(sel)) hasBrands = true;
                        re.lastIndex = 0;
                        var m;
                        while ((m = re.exec(sel))) seen[m[1]] = true;
                    } else if (r.cssRules) {
                        scan(r.cssRules);
                    }
                }
            }

            try {
                for (var s = 0; s < document.styleSheets.length; s++) {
                    try {
                        var rules = document.styleSheets[s].cssRules;
                        if (rules) scan(rules);
                    } catch (e) { /* cross-origin sheet, skip */ }
                }
            } catch (e) { /* ignore */ }

            var names = Object.keys(seen).sort();
            iconNames = names.length >= 50 ? names : FALLBACK_ICONS.slice().sort();
            return iconNames;
        }

        // Class string for showing a picked name in the list
        self.iconClass = function (value) {
            var v = ko.unwrap(value);
            if (v && hasBrands && BRANDS[v]) return "fab fa-" + v;
            return normalizeIcon(v);
        };

        // What gets stored when a name is picked from the list
        function iconValue(name) {
            getIconNames();
            return (hasBrands && BRANDS[name]) ? "fab fa-" + name : name;
        }

        function iconQuery(value) {
            var s = String(value || "").toLowerCase().trim();
            if (!s) return "";
            var last = s.split(/\s+/).pop();
            return last.replace(/^fa-/, "");
        }

        self.activeIcon = ko.observable(null); // the link whose icon field is focused
        self.iconIndex = ko.observable(-1);    // keyboard-highlighted match

        self.iconMatches = ko.pureComputed(function () {
            var link = self.activeIcon();
            if (!link) return [];
            var q = iconQuery(link.icon());
            var names = getIconNames();
            if (!q) return names.slice(0, 40);
            var starts = [], contains = [];
            for (var i = 0; i < names.length; i++) {
                var pos = names[i].indexOf(q);
                if (pos === 0) starts.push(names[i]);
                else if (pos > 0) contains.push(names[i]);
            }
            return starts.concat(contains).slice(0, 40);
        });

        self.iconFocus = function (link) {
            self.activeIcon(link);
            self.iconIndex(-1);
        };
        self.iconBlur = function () {
            self.activeIcon(null);
        };
        self.iconInput = function (link) {
            self.activeIcon(link);
            self.iconIndex(-1);
            return true;
        };

        // mousedown (not click) so it fires before the input loses focus
        self.pickIconFromList = function (name, event) {
            if (event) event.preventDefault();
            var link = self.activeIcon();
            if (link) link.icon(iconValue(name));
            self.activeIcon(null);
        };

        var swallowEscapeKeyup = false;
        self.iconKeyup = function (link, event) {
            if (event.keyCode === 27 && swallowEscapeKeyup) {
                swallowEscapeKeyup = false;
                event.stopPropagation();
                return false;
            }
            return true;
        };

        self.iconKeydown = function (link, event) {
            var matches = self.iconMatches();
            var open = self.activeIcon() === link && matches.length > 0;
            var idx = self.iconIndex();

            function scrollToActive() {
                setTimeout(function () {
                    var li = $(event.target).closest("div.navbar-link-icon-cell").find("li.active")[0];
                    if (li && li.scrollIntoView) li.scrollIntoView({block: "nearest"});
                }, 0);
            }

            switch (event.keyCode) {
                case 40: // down
                    if (self.activeIcon() !== link) self.activeIcon(link);
                    self.iconIndex(Math.min(idx + 1, self.iconMatches().length - 1));
                    scrollToActive();
                    return false;
                case 38: // up
                    if (!open) return true;
                    self.iconIndex(Math.max(idx - 1, 0));
                    scrollToActive();
                    return false;
                case 13: // enter
                    if (open && idx >= 0 && matches[idx]) {
                        link.icon(iconValue(matches[idx]));
                        self.activeIcon(null);
                        return false;
                    }
                    return true;
                case 27: // escape
                    if (open) {
                        self.activeIcon(null);
                        swallowEscapeKeyup = true; // the dialog closes on keyup, so swallow that too
                        event.stopPropagation();
                        return false;
                    }
                    return true;
            }
            return true;
        };

        // ---------- settings editor ----------

        self.loadEditor = function () {
            var p = pluginSettings();
            if (!p) return;
            var saved = ko.toJS(p.links) || [];
            self.editLinks(ko.utils.arrayMap(saved, makeEditable));
            editLoaded = true;
        };

        self.addLink = function () {
            self.editLinks.push(makeEditable({
                text: "New link", url: "", icon: "", enabled: true,
                new_tab: true, reuse_tab: true, alignment: "right"
            }));
        };

        self.moveUp = function (link) {
            var arr = self.editLinks();
            var i = arr.indexOf(link);
            if (i > 0) {
                var a = arr[i - 1], b = arr[i];
                self.editLinks.splice(i - 1, 2, b, a);
            }
        };

        self.moveDown = function (link) {
            var arr = self.editLinks();
            var i = arr.indexOf(link);
            if (i >= 0 && i < arr.length - 1) {
                var a = arr[i], b = arr[i + 1];
                self.editLinks.splice(i, 2, b, a);
            }
        };

        self.removeLink = function (link) {
            self.editLinks.remove(link);
        };

        // ---------- export / import ----------

        self.exportLinks = function () {
            var data = {
                plugin: "navbar_link",
                version: 1,
                links: ko.toJS(self.editLinks)
            };
            var json = JSON.stringify(data, null, 2);
            var blob = new Blob([json], {type: "application/json"});
            var url = URL.createObjectURL(blob);
            var d = new Date();
            var pad = function (n) { return (n < 10 ? "0" : "") + n; };
            var name = "navbar-links-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + ".json";

            var a = document.createElement("a");
            a.href = url;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            setTimeout(function () {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 0);
        };

        self.chooseImportFile = function () {
            $("#navbar_link_import_file").click();
        };

        function sanitizeImported(l) {
            if (!l || typeof l !== "object") return null;
            var url = String(l.url || "").trim();
            var unsafe = isUnsafeUrl(url);
            return {
                unsafe: unsafe,
                link: {
                    text: String(l.text || ""),
                    url: unsafe ? "" : url,
                    icon: String(l.icon || ""),
                    enabled: l.enabled !== false,
                    new_tab: l.new_tab !== false,
                    reuse_tab: l.reuse_tab !== false,
                    alignment: ALIGNMENTS.indexOf(l.alignment) >= 0 ? l.alignment : "right"
                }
            };
        }

        self.importLinks = function (data, event) {
            var input = event.target;
            var file = input.files && input.files[0];
            if (!file) return;

            var reader = new FileReader();
            reader.onload = function () {
                try {
                    var parsed = JSON.parse(reader.result);
                    var list = Array.isArray(parsed) ? parsed : (parsed && parsed.links);
                    if (!Array.isArray(list)) throw new Error("No link list found in file");

                    var imported = [];
                    var skipped = 0;
                    ko.utils.arrayForEach(list, function (item) {
                        var r = sanitizeImported(item);
                        if (!r) { skipped++; return; }
                        if (r.unsafe) skipped++;
                        imported.push(makeEditable(r.link));
                    });

                    if (self.importReplace()) {
                        self.editLinks(imported);
                    } else {
                        ko.utils.arrayPushAll(self.editLinks, imported);
                    }

                    var msg = "Imported " + imported.length + " link(s). Click Save to apply.";
                    if (skipped) msg += " " + skipped + " entry(ies) had an invalid or unsafe URL and were cleared or skipped.";
                    notify("success", "Navbar Link", msg);
                } catch (e) {
                    notify("error", "Navbar Link", "Import failed: " + e.message);
                }
            };
            reader.onerror = function () {
                notify("error", "Navbar Link", "Could not read the file.");
            };
            reader.readAsText(file);
            input.value = ""; // allow re-importing the same file
        };

        // ---------- OctoPrint hooks ----------

        self.onBeforeBinding = self.refreshDisplay;

        // The left/center lists sit inside #navbar, which OctoPrint's own
        // NavigationViewModel binds to. They must be created and bound only
        // AFTER all view models are bound, or Knockout complains about
        // binding the same element twice.
        self.onAllBound = function () {
            createContainers();
            self.refreshDisplay();
        };
        self.onStartupComplete = function () {
            createContainers();
            self.refreshDisplay();
        };
        self.onEventSettingsUpdated = self.refreshDisplay;

        self.onSettingsShown = self.loadEditor;

        self.onSettingsBeforeSave = function () {
            var p = pluginSettings();
            if (!p || !editLoaded) return;
            p.links(ko.toJS(self.editLinks));
        };

        self.onSettingsHidden = function () {
            editLoaded = false;
            self.activeIcon(null);
            self.refreshDisplay();
        };
    }

    OCTOPRINT_VIEWMODELS.push({
        construct: NavbarLinkViewModel,
        dependencies: ["settingsViewModel"],
        elements: ["#navbar_plugin_navbar_link", "#settings_plugin_navbar_link"]
    });
});

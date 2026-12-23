import setuptools

plugin_identifier = "navbar_link"
plugin_package = "octoprint_navbar_link"
plugin_name = "OctoPrint-NavbarLink"
plugin_version = "0.7.4"
plugin_description = "Adds a configurable link to the OctoPrint navbar."
plugin_author = "Gergith"
plugin_author_email = "8602344+Gergith@users.noreply.github.com"
plugin_url = "https://github.com/Gergith/OctoPrint-NavBarLink"
plugin_license = "AGPLv3"
plugin_additional_data = []

setuptools.setup(
    name=plugin_name,
    version=plugin_version,
    description=plugin_description,
    author=plugin_author,
    author_email=plugin_author_email,
    url=plugin_url,
    license=plugin_license,
    packages=[plugin_package],
    include_package_data=True,
    package_data={plugin_package: ["templates/*", "static/*/*"]},
    install_requires=[],
    python_requires=">=3.7,<4",
    entry_points={"octoprint.plugin": [f"{plugin_identifier} = {plugin_package}"]},
)

# Overview

This is the code used to create the website at <a href="https://kingcopeland.com/" target="_blank">https://kingcopeland.com/</a>.

# Preview

## Locally

From the repository root, run this command and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## In VS Code

Open the project in the dev container. Right-click an HTML file in Explorer and select **Show Preview** to open it in an editor tab with Microsoft Live Preview. If the container already exists, run **Dev Containers: Rebuild Container** from the Command Palette to install the extension.

## GitHub Codespaces

On GitHub, open **Code → Codespaces** and create a codespace from the branch containing `.devcontainer/devcontainer.json`. The preview server starts automatically. In the **Ports** tab, open **Site preview** on port **8000**.

If you already have a codespace for this branch, pull the changes and run **Codespaces: Rebuild Container** from the Command Palette.

## Shared navigation

Add this line once in the HTML head of each tutorial or presentation on kingcopeland.com. For generated pages, put it in the source template or header include so it survives rebuilding.

```html
<script defer src="https://kingcopeland.com/js/navigation.js"></script>
```

The script loads its stylesheet automatically. Keep the profile links in the homepage header and add new links to the relevant list in index.html. The script reads those lists by their data-section attributes. Register any new section names in the groups object in js/navigation.js.

For local testing on the same server, use /js/navigation.js. Check full-screen slide layouts separately since the header adds height above the content.

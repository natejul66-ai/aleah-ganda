# Gmail-inspired page, GitHub Pages setup

This is a Vite + React + TypeScript project scaffolded around the Floot page source.

## Publish

1. Extract this ZIP.
2. Upload **all files and folders inside** the extracted folder to the root of your GitHub repository.
3. Commit the files to the `main` branch.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **GitHub Actions** as the source.
6. Open the **Actions** tab and wait for “Deploy to GitHub Pages” to finish.
7. Open the Pages URL shown in the deployment.

The root `index.html` is the entry point. GitHub Actions installs the React/Vite dependencies, compiles the TSX files, and publishes the generated site.

This is a local demo. It does not connect to Google accounts or send real email.

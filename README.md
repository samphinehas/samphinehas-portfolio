# Samphinehas S. — Portfolio

## Run locally
Just open `index.html` in a browser — no build step needed.
For live-reload while editing, use VS Code's "Live Server" extension (right-click `index.html` → "Open with Live Server").

## Deploy
This is a static site (HTML/CSS/JS, no framework, no build step). Deploy it as-is to any static host:

**Vercel**
1. Push this folder to a GitHub repo
2. Import the repo at vercel.com → deploy with default settings (no build command needed, output directory = root)

**Netlify**
1. Drag and drop this whole folder onto app.netlify.com/drop, or
2. Connect the GitHub repo → build command: (leave blank) → publish directory: `/`

**GitHub Pages**
1. Push to a repo → Settings → Pages → set source to your main branch, root folder

## Structure
```
index.html   — all markup + styles
app.js       — cursor, magnetic buttons, tilt, scroll reveals, 3D hero scene
photos/      — hero.jpg, about.jpg, contact.jpg
```

## Notes
- The 3D hero particle scene and scroll animations load Three.js and GSAP from cdnjs at runtime — an internet connection is needed for those specifically. Everything else (text, layout, photos, buttons) works fully offline.
- Project GitHub links, LinkedIn, and LeetCode links are already wired to the real profile URLs from the resume.

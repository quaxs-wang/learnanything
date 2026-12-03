# Preserve static HTML lessons alongside Vite

We decided to keep existing and future **Lesson** and **Reference Sheet** files as standalone static HTML documents using `../../assets/` rather than migrating them into framework components or Markdown/MDX.

- **Considered Options**: Migrating all lessons to React/Vue components or MDX for unified bundling; rejected because the existing AI teaching workflow in `AGENTS.md` writes self-contained HTML with local KaTeX and interactive scripts directly, and migrating would break authoring simplicity.
- **Consequences**: The Vite **Portal** must index and serve these static HTML files and preserve the `assets/` relative paths in the built GitHub Pages output.

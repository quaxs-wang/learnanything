# Inject Portal navigation into static HTML at serve/build time

We decided to link directly from the **Portal** index to each standalone **Lesson** and **Reference Sheet** HTML URL and inject a lightweight navigation bar (`Back to Portal`, Topic context, and `Previous` / `Next` **Lesson** links) during Vite dev serving and production bundling, keeping the source HTML files untouched on disk.

- **Considered Options**: Rendering **Lesson**s and **Reference Sheet**s inside an `<iframe>` reader shell (`?view=...`); dropped because browser extensions, "View Page Source", and AI web extractors inspect the top-level document and saw only the `<iframe>` wrapper instead of the full lesson HTML and math content.
- **Consequences**: Every **Lesson** and **Reference Sheet** opens as a top-level HTML document whose full source and content are directly readable by browsers and extensions while retaining **Portal** navigation.

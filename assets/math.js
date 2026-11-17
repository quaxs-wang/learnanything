// Renders LaTeX in the page with KaTeX auto-render.
//
// Load order in each page (all deferred, in this order):
//   1. KaTeX CSS in <head>
//   2. katex.min.js
//   3. contrib/auto-render.min.js
//   4. math.js (this file)
//
// Delimiters: $$...$$ and \[...\] for display math, $...$ and \(...\) for inline.
document.addEventListener("DOMContentLoaded", function () {
  if (typeof renderMathInElement !== "function") return;

  renderMathInElement(document.body, {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\[", right: "\\]", display: true },
      { left: "$", right: "$", display: false },
      { left: "\\(", right: "\\)", display: false }
    ],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option", "svg"],
    throwOnError: false
  });
});

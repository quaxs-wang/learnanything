// Scrollytelling controller. See scrolly.css for the markup.
// As a step crosses the middle of the viewport, its matching figure becomes visible
// and the step is highlighted. Figures stay put while the reader scrolls within a step.
(function () {
  var roots = document.querySelectorAll("[data-scrolly]");
  if (!roots.length) return;

  roots.forEach(function (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll(".scrolly-step"));
    var figs = Array.prototype.slice.call(root.querySelectorAll(".scrolly-art"));
    var count = root.querySelector(".scrolly-count");

    root.classList.add("is-ready");

    function show(i) {
      steps.forEach(function (s) {
        s.classList.toggle("is-current", s.dataset.step === i);
      });
      figs.forEach(function (f) {
        f.classList.toggle("is-active", f.dataset.step === i);
      });
      if (count) {
        count.textContent = (Number(i) + 1) + " / " + steps.length;
      }
    }

    show("0");

    if (!("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) show(e.target.dataset.step);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );

    steps.forEach(function (s) {
      io.observe(s);
    });
  });
})();

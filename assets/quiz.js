// Reusable multiple-choice quiz with immediate feedback.
//
// Markup:
//   <div class="quiz">
//     <div class="q" data-answer="2">
//       <p>Question text</p>
//       <div class="opts">
//         <button type="button">Option 0</button>
//         <button type="button">Option 1</button>
//         <button type="button">Option 2</button>
//         <button type="button">Option 3</button>
//       </div>
//       <p class="feedback" aria-live="polite"></p>
//       <p class="explain" hidden>Why the answer is right.</p>
//     </div>
//   </div>
//
// data-answer is the zero-based index of the correct button.
(function () {
  document.querySelectorAll(".q[data-answer]").forEach(function (q) {
    var answer = Number(q.dataset.answer);
    var buttons = q.querySelectorAll("button");
    var feedback = q.querySelector(".feedback");
    var explain = q.querySelector(".explain");

    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        if (q.dataset.done) return;
        q.dataset.done = "true";

        buttons.forEach(function (b, j) {
          b.disabled = true;
          if (j === answer) b.classList.add("correct");
        });

        if (i === answer) {
          feedback.textContent = "Correct. 正确。";
          feedback.classList.add("ok");
        } else {
          btn.classList.add("wrong");
          feedback.textContent = "Not quite. The correct answer is highlighted. 不对，正确答案已标出。";
          feedback.classList.add("bad");
        }

        if (explain) explain.hidden = false;
      });
    });
  });
})();

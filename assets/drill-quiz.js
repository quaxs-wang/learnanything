// Batch drill quiz with Check button, Your-vs-Correct comparison table, and One-Click Copy report.
//
// Markup:
//   <div class="drill-quiz" data-title="Day 1 Reading & Grammar Quiz">
//     <div class="dq-item" data-answer="1" data-tag="Grammar: Indirect Question">
//       <p class="dq-prompt">1. Question text</p>
//       <div class="dq-opts">
//         <button type="button">Option A</button>
//         <button type="button">Option B</button>
//         <button type="button">Option C</button>
//         <button type="button">Option D</button>
//       </div>
//     </div>
//   </div>
(function () {
  var LETTERS = ["A", "B", "C", "D", "E", "F"];

  function cleanText(el) {
    return (el ? el.textContent : "").replace(/\s+/g, " ").trim();
  }

  function copyText(text, btn, defaultLabel) {
    function onSuccess() {
      btn.textContent = "Copied! 已复制，可直接粘贴发给导师";
      btn.classList.add("copied");
      setTimeout(function () {
        btn.textContent = defaultLabel;
        btn.classList.remove("copied");
      }, 2400);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess, function () {
        fallbackCopy(text, onSuccess);
      });
    } else {
      fallbackCopy(text, onSuccess);
    }
  }

  function fallbackCopy(text, onSuccess) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onSuccess();
    } finally {
      document.body.removeChild(ta);
    }
  }

  document.querySelectorAll(".drill-quiz").forEach(function (quiz) {
    var title = quiz.dataset.title || "TOEFL Drill Quiz";
    var items = Array.prototype.slice.call(quiz.querySelectorAll(".dq-item[data-answer]"));
    var checked = false;

    items.forEach(function (item, idx) {
      var buttons = Array.prototype.slice.call(item.querySelectorAll(".dq-opts button"));
      buttons.forEach(function (btn, optIdx) {
        if (!btn.dataset.label) {
          btn.dataset.label = cleanText(btn);
        }
        btn.addEventListener("click", function () {
          if (checked) return;
          item.dataset.selected = String(optIdx);
          buttons.forEach(function (b, j) {
            b.classList.toggle("selected", j === optIdx);
          });
        });
      });
    });

    var actions = document.createElement("div");
    actions.className = "dq-actions";

    var checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "dq-primary-btn";
    checkBtn.textContent = "Check Answers · 提交判分";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    var defaultCopyLabel = "📋 一键复制结果报告 · Copy Report";
    copyBtn.textContent = defaultCopyLabel;
    copyBtn.hidden = true;

    actions.appendChild(checkBtn);
    actions.appendChild(copyBtn);
    quiz.appendChild(actions);

    var summaryBox = document.createElement("div");
    summaryBox.className = "dq-summary";
    summaryBox.hidden = true;
    quiz.appendChild(summaryBox);

    var lastReportText = "";

    checkBtn.addEventListener("click", function () {
      if (checked) return;
      checked = true;
      checkBtn.disabled = true;

      var correctCount = 0;
      var rowsHtml = [];
      var wrongLines = [];
      var correctNums = [];

      items.forEach(function (item, idx) {
        var qNum = idx + 1;
        var answerIdx = Number(item.dataset.answer);
        var selectedRaw = item.dataset.selected;
        var selectedIdx = selectedRaw !== undefined ? Number(selectedRaw) : -1;
        var buttons = Array.prototype.slice.call(item.querySelectorAll(".dq-opts button"));
        var promptText = cleanText(item.querySelector(".dq-prompt"));
        var tagText = item.dataset.tag || "";

        buttons.forEach(function (b, j) {
          b.disabled = true;
          b.classList.remove("selected");
          if (j === answerIdx) b.classList.add("correct");
          if (j === selectedIdx && selectedIdx !== answerIdx) b.classList.add("wrong");
        });

        var yourLabel = selectedIdx >= 0
          ? LETTERS[selectedIdx] + ". " + buttons[selectedIdx].dataset.label
          : "Unanswered (未作答)";
        var rightLabel = LETTERS[answerIdx] + ". " + buttons[answerIdx].dataset.label;
        var isOk = selectedIdx === answerIdx;

        if (isOk) {
          correctCount += 1;
          correctNums.push("Q" + qNum);
        } else {
          wrongLines.push(
            "- Q" + qNum + (tagText ? " [" + tagText + "]" : "") + ": " + promptText + "\n" +
            "  - 我的答案: " + yourLabel + "\n" +
            "  - 正确答案: " + rightLabel
          );
        }

        var statusBadge = isOk
          ? '<span class="dq-badge ok">Correct ✓</span>'
          : '<span class="dq-badge bad">Wrong ✗</span>';

        rowsHtml.push(
          '<tr class="' + (isOk ? "dq-row-ok" : "dq-row-bad") + '">' +
            "<td><strong>Q" + qNum + "</strong>" + (tagText ? '<br><span class="dq-tag">' + tagText + "</span>" : "") + "</td>" +
            "<td>" + escapeHtml(yourLabel) + "</td>" +
            "<td>" + escapeHtml(rightLabel) + "</td>" +
            "<td>" + statusBadge + "</td>" +
          "</tr>"
        );
      });

      var total = items.length;
      var pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      summaryBox.innerHTML =
        '<div class="dq-score-bar">' +
          "<strong>Score 得分：" + correctCount + " / " + total + " (" + pct + "%)</strong>" +
          '<span class="dq-score-hint">请点击下方「一键复制结果报告」发给导师做深度错因分析。</span>' +
        "</div>" +
        '<table class="dq-compare-table">' +
          "<thead><tr><th>#</th><th>Your Answer 你的答案</th><th>Correct Answer 正确答案</th><th>Result</th></tr></thead>" +
          "<tbody>" + rowsHtml.join("") + "</tbody>" +
        "</table>";

      summaryBox.hidden = false;
      copyBtn.hidden = false;

      lastReportText =
        "### " + title + "\n" +
        "- 得分: " + correctCount + " / " + total + " (" + pct + "%)\n" +
        "- 做对题号: " + (correctNums.length ? correctNums.join(", ") : "无") + "\n\n" +
        (wrongLines.length
          ? "#### 错题详情（请导师深度分析）\n" + wrongLines.join("\n")
          : "全部答对！无错题。");
    });

    copyBtn.addEventListener("click", function () {
      if (!lastReportText) return;
      copyText(lastReportText, copyBtn, defaultCopyLabel);
    });
  });

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();

// Timed locked writing box:
// - Textarea is locked until user clicks Start Timer.
// - Automatically locks (readOnly + disabled) when time hits 00:00 or when Submit & Lock is clicked.
// - Once locked, user cannot edit and can only click Copy Essay to send to tutor.
//
// Markup:
//   <div class="timed-writing" data-minutes="7" data-title="Day 1 Email: Library Room Conflict">
//     <div class="tw-prompt">...</div>
//   </div>
(function () {
  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return pad(m) + ":" + pad(s);
  }

  function countWords(text) {
    var trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function copyText(text, btn, defaultLabel) {
    function onSuccess() {
      btn.textContent = "Copied! 已复制，请粘贴发给导师批注";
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

  document.querySelectorAll(".timed-writing").forEach(function (box) {
    var minutes = Number(box.dataset.minutes || 7);
    var totalSeconds = Math.max(1, Math.round(minutes * 60));
    var remaining = totalSeconds;
    var title = box.dataset.title || "Timed Writing";
    var state = "idle"; // idle | running | locked
    var timerId = null;

    var bar = document.createElement("div");
    bar.className = "tw-bar";

    var startBtn = document.createElement("button");
    startBtn.type = "button";
    startBtn.className = "dq-primary-btn";
    startBtn.textContent = "▶ 开始写作 · Start (" + minutes + " min)";

    var lockBtn = document.createElement("button");
    lockBtn.type = "button";
    lockBtn.className = "tw-secondary-btn";
    lockBtn.textContent = "提前交卷并锁定 · Finish & Lock";
    lockBtn.disabled = true;

    var timerEl = document.createElement("span");
    timerEl.className = "tw-timer";
    timerEl.textContent = formatTime(remaining);

    var wordsEl = document.createElement("span");
    wordsEl.className = "tw-words";
    wordsEl.textContent = "0 words";

    bar.appendChild(startBtn);
    bar.appendChild(lockBtn);
    bar.appendChild(timerEl);
    bar.appendChild(wordsEl);

    var editor = document.createElement("textarea");
    editor.className = "tw-editor";
    editor.rows = 11;
    editor.disabled = true;
    editor.readOnly = true;
    editor.setAttribute("spellcheck", "false");
    editor.setAttribute("autocomplete", "off");
    editor.setAttribute("autocorrect", "off");
    editor.placeholder = "点击上方「开始写作」按钮后才能输入；倒计时结束会自动锁死，届时只能复制发给导师。";

    var footer = document.createElement("div");
    footer.className = "tw-footer";

    var statusEl = document.createElement("span");
    statusEl.className = "tw-status";
    statusEl.textContent = "未开始（输入框已锁定）";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    var defaultCopyLabel = "📋 一键复制作文 · Copy Essay";
    copyBtn.textContent = defaultCopyLabel;
    copyBtn.hidden = true;

    footer.appendChild(statusEl);
    footer.appendChild(copyBtn);

    box.appendChild(bar);
    box.appendChild(editor);
    box.appendChild(footer);

    function lockEditor(reasonText) {
      if (state === "locked") return;
      state = "locked";
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      editor.readOnly = true;
      editor.disabled = true;
      editor.classList.add("tw-locked");
      startBtn.disabled = true;
      lockBtn.disabled = true;
      copyBtn.hidden = false;
      statusEl.textContent = reasonText;
      statusEl.classList.add("locked");
    }

    editor.addEventListener("input", function () {
      wordsEl.textContent = countWords(editor.value) + " words";
    });

    startBtn.addEventListener("click", function () {
      if (state !== "idle") return;
      state = "running";
      startBtn.disabled = true;
      lockBtn.disabled = false;
      editor.disabled = false;
      editor.readOnly = false;
      editor.placeholder = "Timer running... Write your response here.";
      editor.focus();
      statusEl.textContent = "计时进行中 · Writing...";

      timerId = setInterval(function () {
        remaining -= 1;
        timerEl.textContent = formatTime(Math.max(0, remaining));
        if (remaining <= 30 && remaining > 0) {
          timerEl.classList.add("urgent");
        }
        if (remaining <= 0) {
          lockEditor("时间到 · 输入框已永久锁定，请点击一键复制发给导师批改");
        }
      }, 1000);
    });

    lockBtn.addEventListener("click", function () {
      if (state !== "running") return;
      lockEditor("已交卷锁定 · 无法修改，请点击一键复制发给导师批改");
    });

    copyBtn.addEventListener("click", function () {
      var usedSec = totalSeconds - remaining;
      var wc = countWords(editor.value);
      var payload =
        "### " + title + "\n" +
        "- 用时: " + formatTime(usedSec) + " / " + minutes + ":00\n" +
        "- 字数: " + wc + " words\n\n" +
        (editor.value.trim() || "(空白未作答)");
      copyText(payload, copyBtn, defaultCopyLabel);
    });
  });
})();

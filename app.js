(function () {
  "use strict";

  var STORAGE_KEY = "inclusive_training_app_v1";

  var DEFAULT_STATE = {
    steps: { 1: false, 2: false, 3: false, 4: false, 5: false },
    rawPlan: "",
    summary: "",
    mode: "standard",
    school: "",
    name: "",
    manualSummaryEdit: false
  };

  var state = loadState();
  var toastTimer = null;
  var summarizeTimer = null;

  var els = {
    progressCount: document.getElementById("progressCount"),
    progressBarTrack: document.getElementById("progressBarTrack"),
    progressBarFill: document.getElementById("progressBarFill"),
    completionBanner: document.getElementById("completionBanner"),
    stepCheckboxes: document.querySelectorAll(".step-checkbox"),
    stepChips: document.querySelectorAll(".step-chip"),
    stepCards: document.querySelectorAll("[data-step-card]"),
    externalLinks: document.querySelectorAll(".external-step-link"),
    copyUrlBtns: document.querySelectorAll(".copy-url-btn"),
    rawPlanInput: document.getElementById("rawPlanInput"),
    summaryOutput: document.getElementById("summaryOutput"),
    rawCharCount: document.getElementById("rawCharCount"),
    summaryCharCount: document.getElementById("summaryCharCount"),
    summaryStatusNote: document.getElementById("summaryStatusNote"),
    authorSchoolInput: document.getElementById("authorSchoolInput"),
    authorNameInput: document.getElementById("authorNameInput"),
    modeBtns: document.querySelectorAll(".mode-btn"),
    pastePlanBtn: document.getElementById("pastePlanBtn"),
    loadSampleBtn: document.getElementById("loadSampleBtn"),
    clearPlanBtn: document.getElementById("clearPlanBtn"),
    resummarizeBtn: document.getElementById("resummarizeBtn"),
    copySummaryBtn: document.getElementById("copySummaryBtn"),
    resetAllBtn: document.getElementById("resetAllBtn"),
    step5Card: document.getElementById("step-5"),
    toast: document.getElementById("toast")
  };

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaultState();
      var parsed = JSON.parse(raw);
      var base = cloneDefaultState();
      base.steps = Object.assign(base.steps, parsed.steps || {});
      base.rawPlan = typeof parsed.rawPlan === "string" ? parsed.rawPlan : "";
      base.summary = typeof parsed.summary === "string" ? parsed.summary : "";
      var rawMode = parsed.mode === "bullets" ? "detailed" : parsed.mode;
      base.mode = ["standard", "compact", "detailed"].indexOf(rawMode) !== -1 ? rawMode : "standard";
      base.school = typeof parsed.school === "string" ? parsed.school : "";
      base.name = typeof parsed.name === "string" ? parsed.name : "";
      base.manualSummaryEdit = Boolean(parsed.manualSummaryEdit);
      return base;
    } catch (e) {
      return cloneDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ストレージ制限環境ではメモリ内のみで継続
    }
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove("show");
    }, 2800);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function setStepDone(stepNum, done) {
    state.steps[stepNum] = Boolean(done);
    saveState();
    renderProgress();
  }

  function renderProgress() {
    var doneCount = 0;
    for (var s = 1; s <= 5; s++) {
      if (state.steps[s]) doneCount++;
    }

    els.progressCount.textContent = doneCount + " / 5 完了";
    var pct = Math.round((doneCount / 5) * 100);
    els.progressBarFill.style.width = pct + "%";
    els.progressBarTrack.setAttribute("aria-valuenow", String(doneCount));

    els.stepCheckboxes.forEach(function (cb) {
      var step = cb.getAttribute("data-step");
      cb.checked = Boolean(state.steps[step]);
    });

    els.stepChips.forEach(function (chip) {
      var step = chip.getAttribute("data-step");
      chip.classList.toggle("is-done", Boolean(state.steps[step]));
    });

    els.stepCards.forEach(function (card) {
      var step = card.getAttribute("data-step-card");
      card.classList.toggle("is-done", Boolean(state.steps[step]));
    });

    els.completionBanner.classList.toggle("hidden", doneCount < 5);
  }

  function updateCharCounts() {
    els.rawCharCount.textContent = state.rawPlan.length.toLocaleString() + " 文字";
    els.summaryCharCount.textContent = state.summary.length.toLocaleString() + " 文字";
    if (state.manualSummaryEdit) {
      els.summaryStatusNote.textContent = "手動編集済み（↻ 再抽出 で元に戻せます）";
    } else if (state.summary) {
      els.summaryStatusNote.textContent = "4項目を自動抽出済み・このまま微調整できます";
    } else {
      els.summaryStatusNote.textContent = "手動で微調整もできます";
    }
  }

  function renderModeButtons() {
    els.modeBtns.forEach(function (btn) {
      var mode = btn.getAttribute("data-mode");
      btn.classList.toggle("active", mode === state.mode);
    });
  }

  function runSummarize(force) {
    if (!force && state.manualSummaryEdit) {
      updateCharCounts();
      return;
    }

    if (!state.rawPlan.trim()) {
      state.summary = "";
      els.summaryOutput.value = "";
      state.manualSummaryEdit = false;
      saveState();
      updateCharCounts();
      return;
    }

    var summarized = window.LessonSummarizer.summarizeLessonPlan(state.rawPlan, {
      mode: state.mode,
      meta: {
        school: state.school,
        name: state.name
      }
    });

    state.summary = summarized;
    state.manualSummaryEdit = false;
    els.summaryOutput.value = summarized;
    saveState();
    updateCharCounts();
  }

  function scheduleSummarize() {
    if (summarizeTimer) clearTimeout(summarizeTimer);
    summarizeTimer = setTimeout(function () {
      runSummarize(false);
    }, 180);
  }

  function initValues() {
    els.rawPlanInput.value = state.rawPlan;
    els.summaryOutput.value = state.summary;
    els.authorSchoolInput.value = state.school;
    els.authorNameInput.value = state.name;
    renderModeButtons();
    renderProgress();
    updateCharCounts();

    if (state.rawPlan.trim() && !state.summary.trim() && !state.manualSummaryEdit) {
      runSummarize(true);
    }
  }

  function bindEvents() {
    els.stepCheckboxes.forEach(function (cb) {
      cb.addEventListener("change", function () {
        var step = cb.getAttribute("data-step");
        setStepDone(step, cb.checked);
      });
    });

    els.externalLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        var step = link.getAttribute("data-auto-step");
        if (step) {
          setStepDone(step, true);
        }
      });
    });

    els.copyUrlBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = btn.getAttribute("data-url");
        var label = btn.getAttribute("data-label") || "URL";
        copyTextToClipboard(url)
          .then(function () {
            showToast(label + "をコピーしました");
          })
          .catch(function () {
            showToast("URLのコピーに失敗しました。リンクボタンから開いてください");
          });
      });
    });

    els.rawPlanInput.addEventListener("input", function () {
      state.rawPlan = els.rawPlanInput.value;
      if (state.rawPlan.trim().length >= 20 && !state.steps[3]) {
        setStepDone(3, true);
      } else if (state.rawPlan.trim().length === 0 && state.steps[3]) {
        setStepDone(3, false);
      } else {
        saveState();
      }
      updateCharCounts();
      scheduleSummarize();
    });

    els.summaryOutput.addEventListener("input", function () {
      state.summary = els.summaryOutput.value;
      state.manualSummaryEdit = true;
      saveState();
      updateCharCounts();
    });

    els.authorSchoolInput.addEventListener("input", function () {
      state.school = els.authorSchoolInput.value;
      saveState();
      if (!state.manualSummaryEdit) {
        scheduleSummarize();
      }
    });

    els.authorNameInput.addEventListener("input", function () {
      state.name = els.authorNameInput.value;
      saveState();
      if (!state.manualSummaryEdit) {
        scheduleSummarize();
      }
    });

    els.modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-mode");
        if (!mode) return;
        state.mode = mode;
        renderModeButtons();
        runSummarize(true);
      });
    });

    els.resummarizeBtn.addEventListener("click", function () {
      if (!state.rawPlan.trim()) {
        showToast("先にSTEP 3へ授業案を貼り付けてください");
        els.rawPlanInput.focus();
        return;
      }
      runSummarize(true);
      showToast("要約を再生成しました");
    });

    els.pastePlanBtn.addEventListener("click", function () {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        els.rawPlanInput.focus();
        showToast("入力欄で Ctrl+V（または長押し→ペースト）してください");
        return;
      }
      navigator.clipboard
        .readText()
        .then(function (text) {
          if (!text || !text.trim()) {
            showToast("クリップボードにテキストがありません");
            return;
          }
          els.rawPlanInput.value = text;
          state.rawPlan = text;
          state.manualSummaryEdit = false;
          setStepDone(3, true);
          runSummarize(true);
          showToast("授業案を貼り付けて要約しました");
        })
        .catch(function () {
          els.rawPlanInput.focus();
          showToast("入力欄で Ctrl+V（または長押し→ペースト）してください");
        });
    });

    els.loadSampleBtn.addEventListener("click", function () {
      var sample = window.LessonSummarizer.SAMPLE_PLAN;
      els.rawPlanInput.value = sample;
      state.rawPlan = sample;
      state.manualSummaryEdit = false;
      setStepDone(3, true);
      runSummarize(true);
      showToast("サンプル授業案を読み込みました");
    });

    els.clearPlanBtn.addEventListener("click", function () {
      els.rawPlanInput.value = "";
      els.summaryOutput.value = "";
      state.rawPlan = "";
      state.summary = "";
      state.manualSummaryEdit = false;
      setStepDone(3, false);
      setStepDone(4, false);
      updateCharCounts();
      showToast("入力内容を消去しました");
    });

    els.copySummaryBtn.addEventListener("click", function () {
      var text = els.summaryOutput.value.trim();
      if (!text) {
        showToast("コピーする要約がありません。先にSTEP 3へ授業案を貼り付けてください");
        els.rawPlanInput.focus();
        return;
      }
      copyTextToClipboard(text)
        .then(function () {
          setStepDone(4, true);
          showToast("要約をコピーしました！STEP 5からPadletに貼り付けましょう");
          if (els.step5Card) {
            els.step5Card.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        })
        .catch(function () {
          els.summaryOutput.select();
          showToast("選択したテキストを Ctrl+C でコピーしてください");
        });
    });

    els.resetAllBtn.addEventListener("click", function () {
      if (!window.confirm("入力した授業案・要約・進捗チェックをすべてリセットしますか？")) {
        return;
      }
      state = cloneDefaultState();
      saveState();
      initValues();
      showToast("初期状態にリセットしました");
    });
  }

  initValues();
  bindEvents();
})();

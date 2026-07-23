(() => {
  /* ---- DOM refs ---- */
  const form = document.getElementById("predict-form");
  const titleInput = document.getElementById("title");
  const textInput = document.getElementById("text");
  const urlInput = document.getElementById("url");
  const fieldError = document.getElementById("field-error");
  const serverError = document.getElementById("server-error");
  const serverErrorText = document.getElementById("server-error-text");
  const btn = document.getElementById("predict-btn");
  const btnLabel = document.getElementById("btn-label");
  const clearBtn = document.getElementById("clear-btn");
  const result = document.getElementById("result");
  const skeletonResult = document.getElementById("skeleton-result");
  const needle = document.getElementById("gauge-needle");
  const gaugeValue = document.getElementById("gauge-value");
  const stamp = document.getElementById("stamp");
  const stampSub = document.getElementById("stamp-sub");
  const extractedInfo = document.getElementById("extracted-info");
  const extractedTitle = document.getElementById("extracted-title");
  const extractedPreview = document.getElementById("extracted-preview");

  const panelPaste = document.getElementById("panel-paste");
  const panelUrl = document.getElementById("panel-url");
  const modeRadios = document.querySelectorAll('input[name="mode"]');

  /* Character counter refs */
  const titleCounter = document.getElementById("title-counter");
  const textCounter = document.getElementById("text-counter");

  /* History refs */
  const historySection = document.getElementById("history");
  const historyToggle = document.getElementById("history-toggle");
  const historyChevron = document.getElementById("history-chevron");
  const historyList = document.getElementById("history-list");

  let dotsTimer = null;
  let currentMode = "paste";

  const LIMITS = { title: 1000, text: 200000, url: 2048 };
  const HISTORY_KEY = "aletheia_history";
  const HISTORY_MAX = 5;

  /* ---- Character counter ---- */

  function updateCounter(input, counterEl, maxLen) {
    const len = input.value.length;
    const threshold = maxLen * 0.9;

    if (len >= threshold) {
      counterEl.textContent = `${len.toLocaleString()} / ${maxLen.toLocaleString()}`;
      counterEl.classList.add("visible");
      counterEl.classList.toggle("warn", len >= maxLen);
    } else {
      counterEl.classList.remove("visible", "warn");
    }
  }

  titleInput.addEventListener("input", () => {
    updateCounter(titleInput, titleCounter, LIMITS.title);
    fieldError.classList.remove("show");
  });

  textInput.addEventListener("input", () => {
    updateCounter(textInput, textCounter, LIMITS.text);
    fieldError.classList.remove("show");
  });

  urlInput.addEventListener("input", () => fieldError.classList.remove("show"));

  /* ---- Mode switching ---- */

  modeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      currentMode = radio.value;
      hideMessages();
      result.classList.remove("show");
      skeletonResult.classList.remove("show");
      extractedInfo.classList.remove("show");

      if (currentMode === "paste") {
        panelPaste.classList.add("active");
        panelUrl.classList.remove("active");
      } else {
        panelPaste.classList.remove("active");
        panelUrl.classList.add("active");
      }
    });
  });

  /* ---- Loading state ---- */

  function startLoading() {
    btn.disabled = true;
    btnLabel.classList.add("loading");
    let n = 0;
    dotsTimer = setInterval(() => {
      n = (n + 1) % 4;
      btnLabel.setAttribute("data-dots", ".".repeat(n));
    }, 350);
    needle.classList.add("scanning");
    needle.style.transform = "";

    /* Show skeleton, hide previous result */
    result.classList.remove("show");
    skeletonResult.classList.add("show");
  }

  function stopLoading() {
    btn.disabled = false;
    btnLabel.classList.remove("loading");
    btnLabel.setAttribute("data-dots", "");
    clearInterval(dotsTimer);
    needle.classList.remove("scanning");

    skeletonResult.classList.remove("show");
  }

  function hideMessages() {
    fieldError.classList.remove("show");
    serverError.classList.remove("show");
  }

  function restartAnimation(el) {
    el.style.animation = "none";
    // eslint-disable-next-line no-unused-expressions
    el.offsetHeight; // force reflow so the animation can replay
    el.style.animation = "";
  }

  /* ---- Display result ---- */

  function showResult(prediction, confidence, extractedData) {
    const isReal = prediction.toLowerCase().includes("real");

    const clamped = Math.max(0, Math.min(100, confidence));
    const angle = -90 + (clamped / 100) * 180;
    needle.style.transform = `rotate(${angle}deg)`;
    gaugeValue.textContent = `${confidence.toFixed(2)}%`;

    stamp.textContent = prediction;
    stamp.classList.toggle("real", isReal);
    stamp.classList.toggle("fake", !isReal);
    stampSub.textContent = `Model confidence ${confidence.toFixed(2)}%`;

    // Show extracted article info for URL predictions
    if (extractedData && (extractedData.title || extractedData.preview)) {
      extractedTitle.textContent = extractedData.title || "Untitled article";
      extractedPreview.textContent = extractedData.preview || "";
      extractedInfo.classList.add("show");
    } else {
      extractedInfo.classList.remove("show");
    }

    result.classList.add("show");
    restartAnimation(result);
    restartAnimation(stamp);

    // Auto-scroll to results
    setTimeout(() => {
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);
  }

  /* ---- Clear / Reset ---- */

  clearBtn.addEventListener("click", () => {
    titleInput.value = "";
    textInput.value = "";
    urlInput.value = "";
    hideMessages();
    result.classList.remove("show");
    skeletonResult.classList.remove("show");
    extractedInfo.classList.remove("show");
    titleCounter.classList.remove("visible", "warn");
    textCounter.classList.remove("visible", "warn");
  });

  /* ---- Keyboard shortcut: Ctrl+Enter to submit ---- */

  form.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  /* ---- Prediction history (localStorage) ---- */

  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveHistory(entries) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  }

  function addToHistory(label, prediction, confidence) {
    const entries = loadHistory();
    entries.unshift({
      label,
      prediction,
      confidence,
      time: Date.now(),
    });
    if (entries.length > HISTORY_MAX) entries.length = HISTORY_MAX;
    saveHistory(entries);
    renderHistory();
  }

  function renderHistory() {
    const entries = loadHistory();
    historyList.innerHTML = "";

    if (entries.length === 0) {
      historySection.classList.remove("show");
      return;
    }

    historySection.classList.add("show");

    entries.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "history-item";

      const isReal = entry.prediction.toLowerCase().includes("real");

      li.innerHTML = `
        <span class="history-label" title="${entry.label}">${entry.label}</span>
        <span class="history-verdict ${isReal ? "real" : "fake"}">${entry.prediction} · ${entry.confidence.toFixed(1)}%</span>
      `;
      historyList.appendChild(li);
    });
  }

  historyToggle.addEventListener("click", () => {
    historyList.classList.toggle("open");
    historyChevron.classList.toggle("open");
  });

  // Render history on load
  renderHistory();

  /* ---- Form submission ---- */

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessages();

    if (currentMode === "paste") {
      await handlePasteSubmit();
    } else {
      await handleUrlSubmit();
    }
  });

  async function handlePasteSubmit() {
    const title = titleInput.value.trim();
    const text = textInput.value.trim();

    if (!title && !text) {
      fieldError.textContent = "Enter a title or paste the article text before submitting.";
      fieldError.classList.add("show");
      textInput.focus();
      return;
    }

    startLoading();

    try {
      const response = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text }),
      });

      if (response.status === 400) {
        const data = await response.json().catch(() => ({}));
        fieldError.textContent = data.detail || "Please check your input and try again.";
        fieldError.classList.add("show");
        return;
      }

      if (!response.ok) {
        throw new Error(`Unexpected server response (${response.status})`);
      }

      const data = await response.json();
      showResult(data.prediction, data.confidence, null);
      addToHistory(title || text.slice(0, 60) + "…", data.prediction, data.confidence);
    } catch (err) {
      serverErrorText.textContent =
        "Aletheia's server is unreachable right now. Please try again shortly.";
      serverError.classList.add("show");
    } finally {
      stopLoading();
    }
  }

  async function handleUrlSubmit() {
    const url = urlInput.value.trim();

    if (!url) {
      fieldError.textContent = "Enter an article URL to analyze.";
      fieldError.classList.add("show");
      urlInput.focus();
      return;
    }

    // Basic client-side URL check
    try {
      new URL(url);
    } catch {
      fieldError.textContent = "Please enter a valid URL (e.g. https://example.com/article).";
      fieldError.classList.add("show");
      urlInput.focus();
      return;
    }

    startLoading();

    try {
      const response = await fetch("/predict-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (response.status === 422) {
        const data = await response.json().catch(() => ({}));
        fieldError.textContent = data.detail || "Could not extract article content from this URL.";
        fieldError.classList.add("show");
        return;
      }

      if (response.status === 502) {
        const data = await response.json().catch(() => ({}));
        serverErrorText.textContent = data.detail || "Could not reach the article. The site may be down or blocking requests.";
        serverError.classList.add("show");
        return;
      }

      if (response.status === 400) {
        const data = await response.json().catch(() => ({}));
        fieldError.textContent = data.detail || "The extracted content was insufficient for analysis.";
        fieldError.classList.add("show");
        return;
      }

      if (!response.ok) {
        throw new Error(`Unexpected server response (${response.status})`);
      }

      const data = await response.json();
      showResult(data.prediction, data.confidence, {
        title: data.extracted_title || "",
        preview: data.extracted_preview || "",
      });

      const histLabel = data.extracted_title || new URL(url).hostname;
      addToHistory(histLabel, data.prediction, data.confidence);
    } catch (err) {
      serverErrorText.textContent =
        "Aletheia's server is unreachable right now. Please try again shortly.";
      serverError.classList.add("show");
    } finally {
      stopLoading();
    }
  }
})();

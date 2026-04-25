(function () {
  const data = window.TRAINING_DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const state = {
    scenarios: [],
    currentScenario: 0,
    progress: new Set(JSON.parse(localStorage.getItem("rk-progress") || "[]"))
  };

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function list(items) {
    return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  }

  function ordered(items) {
    return `<ol>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>`;
  }

  function slug(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function render() {
    const toolCount = data.modules.reduce((sum, module) => sum + module.tools.length, 0);
    const scenarioCount = data.modules.reduce(
      (sum, module) => sum + module.tools.reduce((inner, tool) => inner + tool.scenarios.length, 0),
      0
    );

    $("#toolCount").textContent = toolCount;
    $("#scenarioCount").textContent = scenarioCount;

    renderNav();
    renderModules();
    renderScenarioLab();
    renderQuiz();
    renderGlossary();
    renderSources();
    updateProgress();
    startCanvas();
  }

  function renderNav() {
    $("#moduleNav").innerHTML = data.modules
      .map(
        (module, index) =>
          `<a class="module-link" href="#${module.id}">${String(index + 1).padStart(2, "0")} ${escapeHtml(module.title)}</a>`
      )
      .join("");
  }

  function renderModules() {
    $("#modulesRoot").innerHTML = data.modules
      .map((module, moduleIndex) => {
        const lessons = module.lessons
          .map(
            (lesson) => `
              <article class="lesson">
                <h3>${escapeHtml(lesson.title)}</h3>
                <p>${escapeHtml(lesson.body)}</p>
                ${lesson.points ? list(lesson.points) : ""}
              </article>
            `
          )
          .join("");

        const tools = module.tools.map((tool) => renderTool(module, tool)).join("");

        return `
          <details class="module" id="${module.id}" ${moduleIndex === 0 ? "open" : ""}>
            <summary class="module-summary">
              <div>
                <span class="summary-kicker">${escapeHtml(module.kicker)}</span>
                <h2>${escapeHtml(module.title)}</h2>
                <p>${escapeHtml(module.summary)}</p>
              </div>
              <span class="chevron" aria-hidden="true">›</span>
            </summary>
            <div class="module-body">
              <div class="lesson-grid">${lessons}</div>
              <div class="tool-list">${tools}</div>
            </div>
          </details>
        `;
      })
      .join("");

    $$(".progress-check").forEach((input) => {
      input.checked = state.progress.has(input.value);
      input.addEventListener("click", (event) => event.stopPropagation());
      input.addEventListener("change", () => {
        if (input.checked) {
          state.progress.add(input.value);
        } else {
          state.progress.delete(input.value);
        }
        localStorage.setItem("rk-progress", JSON.stringify([...state.progress]));
        updateProgress();
      });
    });
  }

  function renderTool(module, tool) {
    const id = `${module.id}-${slug(tool.name)}`;
    const tags = [tool.category, tool.fullForm].filter(Boolean);
    const scenarios = tool.scenarios
      .map(
        (scenario, index) => `
          <div class="scenario-row">
            <h4>Scenario ${index + 1}: ${escapeHtml(scenario.title)}</h4>
            <p><strong>Signal:</strong> ${escapeHtml(scenario.signal)}</p>
            ${ordered(scenario.steps)}
            <p><strong>Answer:</strong> ${escapeHtml(scenario.result)}</p>
          </div>
        `
      )
      .join("");

    state.scenarios.push(...tool.scenarios.map((scenario) => ({ ...scenario, tool: tool.name })));

    return `
      <details class="tool-card" data-search="${escapeHtml(
        [tool.name, tool.category, tool.fullForm, tool.what, tool.does, tool.features.join(" "), tool.remember].join(" ")
      ).toLowerCase()}">
        <summary class="tool-summary">
          <label class="check-wrap" title="Mark complete">
            <input class="progress-check" type="checkbox" value="${escapeHtml(id)}" aria-label="Mark ${escapeHtml(tool.name)} complete" />
          </label>
          <span class="tool-title">
            <h3>${escapeHtml(tool.name)}</h3>
            <small>${escapeHtml(tool.fullForm || tool.category)}</small>
          </span>
          <span class="tag-row">${tags.map((tag, index) => `<span class="pill ${index === 0 ? "green" : "amber"}">${escapeHtml(tag)}</span>`).join("")}</span>
          <span class="chevron" aria-hidden="true">›</span>
        </summary>
        <div class="tool-body">
          <div class="tool-columns">
            <div class="info-block">
              <h4>What It Is</h4>
              <p>${escapeHtml(tool.what)}</p>
            </div>
            <div class="info-block">
              <h4>What It Does</h4>
              <p>${escapeHtml(tool.does)}</p>
            </div>
            <div class="info-block">
              <h4>Best Features</h4>
              ${list(tool.features)}
            </div>
          </div>
          <div class="interview-card">
            <h4>Remember This</h4>
            <p>${escapeHtml(tool.remember)}</p>
          </div>
          <div class="interview-card">
            <h4>Interview Answer</h4>
            <p>${escapeHtml(tool.interview)}</p>
          </div>
          <div class="scenario-list">${scenarios}</div>
        </div>
      </details>
    `;
  }

  function renderScenarioLab() {
    if (!state.scenarios.length) return;
    state.currentScenario = Math.floor(Math.random() * state.scenarios.length);
    showScenario();
    $("#nextScenario").addEventListener("click", () => {
      state.currentScenario = (state.currentScenario + 1 + Math.floor(Math.random() * 7)) % state.scenarios.length;
      showScenario();
      $(".answer-box").open = false;
    });
  }

  function showScenario() {
    const scenario = state.scenarios[state.currentScenario];
    $("#scenarioTool").textContent = scenario.tool;
    $("#scenarioTitle").textContent = scenario.title;
    $("#scenarioSignal").textContent = scenario.signal;
    $("#scenarioSteps").innerHTML = scenario.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
    $("#scenarioResult").textContent = scenario.result;
  }

  function renderQuiz() {
    $("#quizRoot").innerHTML = data.interviewCards
      .map(
        (card) => `
          <details class="quiz-card">
            <summary><h3>${escapeHtml(card.question)}</h3></summary>
            <p>${escapeHtml(card.answer)}</p>
          </details>
        `
      )
      .join("");
  }

  function renderGlossary() {
    $("#glossaryRoot").innerHTML = data.glossary
      .map(
        (item) => `
          <article class="glossary-item">
            <h3>${escapeHtml(item.term)}</h3>
            <p>${escapeHtml(item.meaning)}</p>
          </article>
        `
      )
      .join("");
  }

  function renderSources() {
    $("#sourcesRoot").innerHTML = data.sources
      .map(
        (source) => `
          <article class="source-item">
            <h3>${escapeHtml(source.name)}</h3>
            <p>${escapeHtml(source.note)}</p>
            <p><a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(source.url)}</a></p>
          </article>
        `
      )
      .join("");
  }

  function updateProgress() {
    const total = $$(".progress-check").length;
    const done = $$(".progress-check").filter((input) => input.checked).length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    $("#progressText").textContent = `${percent}% complete`;
    $("#progressBar").style.width = `${percent}%`;
  }

  function bindSearch() {
    $("#searchInput").addEventListener("input", (event) => {
      const query = event.target.value.trim().toLowerCase();
      $$(".tool-card").forEach((card) => {
        const match = !query || card.dataset.search.includes(query);
        card.classList.toggle("hidden-by-search", !match);
        if (match && query) {
          card.open = true;
          const module = card.closest(".module");
          if (module) module.open = true;
        }
      });
    });

    $("#resetProgress").addEventListener("click", () => {
      state.progress.clear();
      localStorage.removeItem("rk-progress");
      $$(".progress-check").forEach((input) => {
        input.checked = false;
      });
      updateProgress();
    });
  }

  function startCanvas() {
    const canvas = $("#meshCanvas");
    const context = canvas.getContext("2d");
    const colors = ["#46e0b5", "#f5b84b", "#f06aa3", "#8ed1ff"];
    let points = [];
    let width = 0;
    let height = 0;

    function resize() {
      width = canvas.width = window.innerWidth * devicePixelRatio;
      height = canvas.height = window.innerHeight * devicePixelRatio;
      const count = Math.max(36, Math.floor(window.innerWidth / 32));
      points = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18 * devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.18 * devicePixelRatio,
        color: colors[index % colors.length]
      }));
    }

    function frame() {
      context.clearRect(0, 0, width, height);
      points.forEach((point, index) => {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;

        for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
          const other = points[otherIndex];
          const dx = point.x - other.x;
          const dy = point.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 180 * devicePixelRatio) {
            context.globalAlpha = 0.16 * (1 - distance / (180 * devicePixelRatio));
            context.strokeStyle = point.color;
            context.lineWidth = 1 * devicePixelRatio;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(other.x, other.y);
            context.stroke();
          }
        }

        context.globalAlpha = 0.55;
        context.fillStyle = point.color;
        context.beginPath();
        context.arc(point.x, point.y, 2.2 * devicePixelRatio, 0, Math.PI * 2);
        context.fill();
      });
      context.globalAlpha = 1;
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    frame();
  }

  document.addEventListener("DOMContentLoaded", () => {
    render();
    bindSearch();
  });
})();

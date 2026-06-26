(function () {
  "use strict";

  const timeEl = document.getElementById("time");
  const toggleBtn = document.getElementById("toggleBtn");
  const lapBtn = document.getElementById("lapBtn");
  const resetBtn = document.getElementById("resetBtn");
  const lapsEl = document.getElementById("laps");

  let running = false;
  let startTime = 0; // performance.now() at last start
  let elapsed = 0; // ms accumulated before current run
  let rafId = null;
  let laps = []; // array of split durations in ms
  let lastLapTotal = 0;

  function format(ms) {
    const total = Math.max(0, Math.floor(ms));
    const minutes = Math.floor(total / 60000);
    const seconds = Math.floor((total % 60000) / 1000);
    const centis = Math.floor((total % 1000) / 10);
    return {
      main:
        String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0"),
      ms: "." + String(centis).padStart(2, "0"),
    };
  }

  function render() {
    const now = running ? performance.now() : startTime;
    const total = elapsed + (running ? now - startTime : 0);
    const f = format(total);
    timeEl.firstChild.nodeValue = f.main;
    timeEl.querySelector(".ms").textContent = f.ms;
    if (running) rafId = requestAnimationFrame(render);
  }

  function currentTotal() {
    return elapsed + (running ? performance.now() - startTime : 0);
  }

  function start() {
    if (running) return;
    running = true;
    startTime = performance.now();
    toggleBtn.textContent = "Pause";
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    rafId = requestAnimationFrame(render);
  }

  function pause() {
    if (!running) return;
    elapsed += performance.now() - startTime;
    running = false;
    cancelAnimationFrame(rafId);
    toggleBtn.textContent = "Resume";
    render();
  }

  function toggle() {
    running ? pause() : start();
  }

  function reset() {
    running = false;
    cancelAnimationFrame(rafId);
    elapsed = 0;
    startTime = 0;
    laps = [];
    lastLapTotal = 0;
    lapsEl.innerHTML = "";
    toggleBtn.textContent = "Start";
    lapBtn.disabled = true;
    resetBtn.disabled = true;
    const f = format(0);
    timeEl.firstChild.nodeValue = f.main;
    timeEl.querySelector(".ms").textContent = f.ms;
  }

  function lap() {
    const total = currentTotal();
    if (total <= 0) return;
    const split = total - lastLapTotal;
    lastLapTotal = total;
    laps.push({ split, total });
    renderLaps();
  }

  function renderLaps() {
    lapsEl.innerHTML = "";
    if (laps.length === 0) return;

    let bestIdx = 0;
    let worstIdx = 0;
    if (laps.length > 1) {
      laps.forEach((l, i) => {
        if (l.split < laps[bestIdx].split) bestIdx = i;
        if (l.split > laps[worstIdx].split) worstIdx = i;
      });
    }

    laps.forEach((l, i) => {
      const li = document.createElement("li");
      if (laps.length > 1 && i === bestIdx) li.classList.add("best");
      if (laps.length > 1 && i === worstIdx) li.classList.add("worst");
      const splitF = format(l.split);
      const totalF = format(l.total);
      li.innerHTML =
        "<span>#" +
        String(laps.length - i).padStart(2, "0") +
        "</span>" +
        "<span>" +
        splitF.main +
        splitF.ms +
        "</span>" +
        "<span>" +
        totalF.main +
        totalF.ms +
        "</span>";
      lapsEl.prepend(li);
    });
  }

  toggleBtn.addEventListener("click", toggle);
  resetBtn.addEventListener("click", reset);
  lapBtn.addEventListener("click", lap);

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Space") {
      e.preventDefault();
      toggle();
    } else if (e.key === "Escape") {
      reset();
    } else if (e.key === "l" || e.key === "L") {
      if (!lapBtn.disabled) lap();
    }
  });

  // initial render
  const f = format(0);
  timeEl.firstChild.nodeValue = f.main;
  timeEl.querySelector(".ms").textContent = f.ms;
})();

const PI_DIGITS =
  "14159265358979323846264338327950288419716939937510582097494459230781640628620899";

const state = {
  mode: "learn",
  chunkIndex: 0,
  bestQuiz: Number(localStorage.getItem("pi-best-quiz")) || 0,
  streak: Number(localStorage.getItem("pi-streak")) || 0,
  challengeBest: Number(localStorage.getItem("pi-challenge-best")) || 0,
  challengeRunning: false,
  challengePos: 0,
  timeLeft: 60,
  timer: null
};

const els = {
  stats: document.getElementById("stats"),
  tabs: [...document.querySelectorAll(".tab")],
  learnPanel: document.getElementById("learn-panel"),
  quizPanel: document.getElementById("quiz-panel"),
  challengePanel: document.getElementById("challenge-panel"),
  chunkValue: document.getElementById("chunk-value"),
  nextChunk: document.getElementById("next-chunk"),
  quizForm: document.getElementById("quiz-form"),
  quizInput: document.getElementById("quiz-input"),
  quizFeedback: document.getElementById("quiz-feedback"),
  challengeForm: document.getElementById("challenge-form"),
  challengeInput: document.getElementById("challenge-input"),
  challengeFeedback: document.getElementById("challenge-feedback"),
  challengeScore: document.getElementById("challenge-score"),
  challengeStart: document.getElementById("challenge-start"),
  timeLeft: document.getElementById("time-left")
};

function chunkAt(index, size = 5) {
  const start = index * size;
  const end = start + size;
  return PI_DIGITS.slice(start, end) || PI_DIGITS.slice(0, size);
}

function renderStats() {
  els.stats.innerHTML = [
    `Best quiz: ${state.bestQuiz} digits`,
    `Quiz streak: ${state.streak}`,
    `Best challenge: ${state.challengeBest}`
  ]
    .map((s) => `<span class="stat-pill">${s}</span>`)
    .join("");
}

function setMode(mode) {
  state.mode = mode;
  els.tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mode === mode);
  });

  els.learnPanel.classList.toggle("hidden", mode !== "learn");
  els.quizPanel.classList.toggle("hidden", mode !== "quiz");
  els.challengePanel.classList.toggle("hidden", mode !== "challenge");
}

function nextChunk() {
  state.chunkIndex += 1;
  const totalChunks = Math.floor(PI_DIGITS.length / 5);
  if (state.chunkIndex > totalChunks) {
    state.chunkIndex = 0;
  }
  els.chunkValue.textContent = chunkAt(state.chunkIndex);
}

function runQuiz(answer) {
  const clean = (answer || "").replace(/\D/g, "");
  if (!clean.length) {
    els.quizFeedback.textContent = "Enter at least one digit.";
    return;
  }

  let correct = 0;
  for (let i = 0; i < clean.length; i += 1) {
    if (clean[i] === PI_DIGITS[i]) {
      correct += 1;
    } else {
      break;
    }
  }

  if (correct === clean.length) {
    state.streak += 1;
    state.bestQuiz = Math.max(state.bestQuiz, correct);
    els.quizFeedback.textContent = `Perfect for ${correct} digit${correct === 1 ? "" : "s"}!`;
  } else {
    state.streak = 0;
    els.quizFeedback.textContent = `Matched ${correct}. Expected next digit: ${PI_DIGITS[correct]}.`;
  }

  localStorage.setItem("pi-best-quiz", String(state.bestQuiz));
  localStorage.setItem("pi-streak", String(state.streak));
  renderStats();
}

function startChallenge() {
  state.challengeRunning = true;
  state.challengePos = 0;
  state.timeLeft = 60;
  els.challengeStart.textContent = "Submit";
  els.challengeFeedback.textContent = "Go! Type the digits in exact order.";
  els.challengeScore.textContent = "0";
  els.timeLeft.textContent = String(state.timeLeft);

  if (state.timer) {
    clearInterval(state.timer);
  }

  state.timer = setInterval(() => {
    state.timeLeft -= 1;
    els.timeLeft.textContent = String(state.timeLeft);
    if (state.timeLeft <= 0) {
      finishChallenge();
    }
  }, 1000);
}

function finishChallenge() {
  clearInterval(state.timer);
  state.timer = null;
  state.challengeRunning = false;
  state.challengeBest = Math.max(state.challengeBest, state.challengePos);
  localStorage.setItem("pi-challenge-best", String(state.challengeBest));
  renderStats();
  els.challengeStart.textContent = "Start";
  els.challengeFeedback.textContent = `Time! Final score: ${state.challengePos}.`;
}

function submitChallengeDigit(digit) {
  if (!state.challengeRunning) {
    startChallenge();
    return;
  }

  if (!/^[0-9]$/.test(digit)) {
    els.challengeFeedback.textContent = "Enter one digit from 0 to 9.";
    return;
  }

  const expected = PI_DIGITS[state.challengePos];
  if (digit === expected) {
    state.challengePos += 1;
    els.challengeScore.textContent = String(state.challengePos);
    els.challengeFeedback.textContent = "Correct.";
  } else {
    els.challengeFeedback.textContent = `Wrong. Expected ${expected}.`;
  }
}

function wireEvents() {
  els.tabs.forEach((tab) => {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
  });

  els.nextChunk.addEventListener("click", nextChunk);

  els.quizForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    runQuiz(els.quizInput.value);
    els.quizInput.select();
  });

  els.challengeForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    submitChallengeDigit(els.challengeInput.value.trim());
    els.challengeInput.value = "";
    els.challengeInput.focus();
  });
}

function init() {
  renderStats();
  els.chunkValue.textContent = chunkAt(0);
  setMode("learn");
  wireEvents();
}

init();

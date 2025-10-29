document.addEventListener("DOMContentLoaded", () => {
  const stackContainer = document.getElementById("stackContainer");
  const pushBtn = document.getElementById("pushBtn");
  const popBtn = document.getElementById("popBtn");
  const resetBtn = document.getElementById("resetBtn");
  const autoBtn = document.getElementById("autoBtn");
  const logList = document.getElementById("logList");
  const clearLogs = document.getElementById("clearLogs");

  let stack = [];
  const MAX_SIZE = 6;
  let autoRunning = false;

  // ---------- LOGGING ----------
  function nowStamp() {
    const t = new Date();
    return t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function logAction(msg) {
    const entry = document.createElement("div");
    entry.className = "log-item";
    entry.textContent = `[${nowStamp()}] ${msg}`;
    logList.appendChild(entry);
    logList.scrollTop = logList.scrollHeight;
  }

  clearLogs.addEventListener("click", () => (logList.innerHTML = ""));

  // ---------- STACK OPERATIONS ----------
  function pushElement(value) {
    if (stack.length >= MAX_SIZE) {
      logAction("❌ Stack Overflow");
      anime({ targets: stackContainer, translateY: [0, -6, 6, -3, 3, 0], duration: 420, easing: 'easeInOutSine' });
      return;
    }
    stack.push(value);

    const el = document.createElement("div");
    el.className = "stack-item";
    el.textContent = value;

    stackContainer.appendChild(el);
    anime({
      targets: el,
      translateY: [50, 0],
      opacity: [0, 1],
      duration: 600,
      easing: "easeOutBack",
    });

    logAction(`🟢 PUSH ${value}`);
  }

  function popElement() {
    if (stack.length === 0) {
      logAction("⚠️ Stack Underflow");
      anime({ targets: stackContainer, translateY: [-6, 6, -3, 3, 0], duration: 420, easing: 'easeInOutSine' });
      return;
    }
    const el = stackContainer.lastChild;
    const popped = stack.pop();
    anime({
      targets: el,
      translateY: -50,
      opacity: 0,
      duration: 500,
      easing: "easeInBack",
      complete: () => el.remove(),
    });
    logAction(`🔴 POP ${popped}`);
  }

  function resetStack() {
    stack = [];
    stackContainer.innerHTML = "";
    autoRunning = false;
    logAction("♻️ Stack Reset");
  }

  async function autoSim() {
    if (autoRunning) return;
    autoRunning = true;
    logAction("▶️ Auto Simulation Started");

    const actions = ["push", "push", "push", "pop", "push", "pop"];
    for (let act of actions) {
      if (!autoRunning) break;
      if (act === "push") pushElement(Math.floor(Math.random() * 100));
      else popElement();
      await new Promise((r) => setTimeout(r, 1000));
    }
    logAction("✅ Auto Simulation Complete");
    autoRunning = false;
  }

  // ---------- BUTTON EVENTS ----------
  pushBtn.addEventListener("click", () => pushElement(Math.floor(Math.random() * 100)));
  popBtn.addEventListener("click", popElement);
  resetBtn.addEventListener("click", resetStack);
  autoBtn.addEventListener("click", autoSim);

  // ---------- EXPLANATION TAB SWITCH ----------
  const tabs = document.querySelectorAll(".explain-tab");
  const sections = document.querySelectorAll(".explain-section");

  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      sections.forEach((s) => s.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.section).classList.add("active");
    })
  );

  // ---------- QUIZ SECTION WITH TIMER + PIE CHART ----------
  const quizQuestions = [
    { q: "What does LIFO stand for?", options: ["Last In First Out", "List In First Out", "Load In Fast Order", "Least In Fast Out"], answer: 0 },
    { q: "Which operation adds an element to the stack?", options: ["Insert", "Push", "Pop", "Append"], answer: 1 },
    { q: "Which operation removes the top element?", options: ["Peek", "Pop", "Push", "RemoveFirst"], answer: 1 },
    { q: "If stack is empty and you pop, it's called?", options: ["Overflow", "Underflow", "Break", "Segfault"], answer: 1 },
    { q: "Stacks are used in?", options: ["Recursion", "Queue Scheduling", "Breadth First Search", "Database Joins"], answer: 0 },
  ];

  const quizArea = document.getElementById("QuizArea");
  const startQuiz = document.getElementById("StartQuiz");
  const quizResult = document.getElementById("QuizResult");
  const resultText = document.getElementById("ResultText");
  const retryQuiz = document.getElementById("RetryQuiz");
  const timerDisplay = document.createElement("div");

  timerDisplay.id = "QuizTimer";
  timerDisplay.className = "timer";
  timerDisplay.textContent = "Time: 0s";
  document.querySelector(".quiz-footer").prepend(timerDisplay);

  let currentQ = 0, score = 0, timer = 0, timerInterval;

  function startTimer() {
    timer = 0;
    timerInterval = setInterval(() => {
      timer++;
      timerDisplay.textContent = `Time: ${timer}s`;
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
  }

  function renderQuestion() {
    const q = quizQuestions[currentQ];
    quizArea.innerHTML = `
      <div class="quiz-question">${q.q}</div>
      <div class="quiz-options">
        ${q.options.map((opt, i) => `<button class="quiz-option" data-index="${i}">${opt}</button>`).join("")}
      </div>`;
  }

  function showResult() {
    quizArea.innerHTML = "";
    quizResult.hidden = false;
    resultText.innerHTML = `<h4>You scored ${score}/${quizQuestions.length}</h4>`;
    
    new Chart(document.getElementById("ResultChart"), {
      type: "doughnut",
      data: {
        labels: ["Correct", "Wrong"],
        datasets: [{
          data: [score, quizQuestions.length - score],
          backgroundColor: ["#4CAF50", "#FF5252"],
        }],
      },
    });
  }

  startQuiz.addEventListener("click", () => {
    startQuiz.style.display = "none";
    quizResult.hidden = true;
    score = 0;
    currentQ = 0;
    startTimer();
    renderQuestion();
  });

  quizArea.addEventListener("click", (e) => {
    if (!e.target.classList.contains("quiz-option")) return;
    const selected = parseInt(e.target.dataset.index);
    if (selected === quizQuestions[currentQ].answer) score++;
    currentQ++;
    if (currentQ < quizQuestions.length) renderQuestion();
    else {
      stopTimer();
      showResult();
      startQuiz.style.display = "block";
    }
  });

  retryQuiz.addEventListener("click", () => {
    quizResult.hidden = true;
    startQuiz.click();
  });
});

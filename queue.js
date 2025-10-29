document.addEventListener("DOMContentLoaded", () => {
  const queueContainer = document.getElementById("queueContainer");
  const enqueueBtn = document.getElementById("enqueueBtn");
  const dequeueBtn = document.getElementById("dequeueBtn");
  const autoBtn = document.getElementById("autoQueueBtn");
  const resetBtn = document.getElementById("resetQueueBtn");
  const logList = document.getElementById("queueLogList");
  const clearLogs = document.getElementById("clearQueueLogs");

  let queue = [];
  const MAX_SIZE = 7;
  let autoRunning = false;
  let count = 0;

  // --- Logs ---
  function logAction(msg) {
    const entry = document.createElement("div");
    entry.className = "log-item";
    entry.textContent = msg;
    logList.appendChild(entry);
    logList.scrollTop = logList.scrollHeight;
  }

  clearLogs.addEventListener("click", () => (logList.innerHTML = ""));

  // --- Queue Operations ---
  function enqueueElement(value) {
    if (queue.length >= MAX_SIZE) {
      logAction("❌ Queue Overflow");
      anime({ targets: queueContainer, translateY: [-3, 3, -2, 2, 0], duration: 400 });
      return;
    }

    queue.push(value);
    const el = document.createElement("div");
    el.className = "queue-item";
    el.textContent = value;
    queueContainer.appendChild(el);

    anime({
      targets: el,
      translateX: [-100, 0],
      opacity: [0, 1],
      duration: 600,
      easing: "easeOutBack",
    });

    logAction(`Enqueued ${value}`);
  }

  function dequeueElement() {
    if (queue.length === 0) {
      logAction("⚠️ Queue Underflow");
      anime({ targets: queueContainer, translateY: [-3, 3, -2, 2, 0], duration: 400 });
      return;
    }

    const el = queueContainer.firstElementChild;
    const dequeued = queue.shift();

    anime({
      targets: el,
      translateX: [0, 100],
      opacity: [1, 0],
      duration: 500,
      easing: "easeInBack",
      complete: () => el.remove(),
    });

    logAction(`Dequeued ${dequeued}`);
  }

  function resetQueue() {
    queue = [];
    queueContainer.innerHTML = "";
    autoRunning = false;
    logAction("♻️ Queue Reset");
  }

  // --- Auto Simulation ---
  async function autoSimQueue() {
    if (autoRunning) return;
    autoRunning = true;
    logAction("Auto Simulation Started");

    const actions = ["enqueue", "enqueue", "dequeue", "enqueue", "dequeue", "enqueue"];
    for (let act of actions) {
      if (!autoRunning) break;
      if (act === "enqueue") enqueueElement(`Item ${++count}`);
      else dequeueElement();
      await new Promise((r) => setTimeout(r, 1000));
    }

    logAction("✅ Auto Simulation Complete");
    autoRunning = false;
  }

  // --- Button Events ---
  enqueueBtn.addEventListener("click", () => enqueueElement(`Item ${++count}`));
  dequeueBtn.addEventListener("click", dequeueElement);
  resetBtn.addEventListener("click", resetQueue);
  autoBtn.addEventListener("click", autoSimQueue);

  // --- Tabs ---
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

  // --- Quiz ---
  const quizQuestions = [
    { q: "What does FIFO stand for?", options: ["First In First Out", "Fast In Fast Out", "First Input Fast Output", "Last In First Out"], answer: 0 },
    { q: "Which operation adds an element?", options: ["Push", "Enqueue", "Pop", "Insert"], answer: 1 },
    { q: "Which operation removes front element?", options: ["Dequeue", "Pop", "Peek", "Shift"], answer: 0 },
    { q: "If queue is empty and you dequeue, it’s called?", options: ["Overflow", "Underflow", "Segfault", "Error"], answer: 1 },
    { q: "Queues are used in?", options: ["CPU Scheduling", "Undo History", "Recursion", "Parsing"], answer: 0 },
  ];

  const quizArea = document.getElementById("queueQuizArea");
  const startQuiz = document.getElementById("queueStartQuiz");
  const quizResult = document.getElementById("queueQuizResult");
  const resultText = document.getElementById("queueResultText");
  const retryQuiz = document.getElementById("queueRetryQuiz");
  const timerDisplay = document.getElementById("queueQuizTimer");

  let timer = 0,
    interval,
    currentQ = 0,
    score = 0;

  function startTimer() {
    timer = 0;
    interval = setInterval(() => {
      timer++;
      timerDisplay.textContent = `Time: ${timer}s`;
    }, 1000);
  }

  function stopTimer() {
    clearInterval(interval);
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
    new Chart(document.getElementById("queueResultChart"), {
      type: "doughnut",
      data: {
        labels: ["Correct", "Wrong"],
        datasets: [{ data: [score, quizQuestions.length - score], backgroundColor: ["#4CAF50", "#FF5252"] }],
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

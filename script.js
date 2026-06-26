// ---------- State ----------
let habits = [
  { id: crypto.randomUUID(), text: "Drink 2L water", done: false },
  { id: crypto.randomUUID(), text: "30 min walk", done: false },
  { id: crypto.randomUUID(), text: "Read 10 pages", done: false },
  { id: crypto.randomUUID(), text: "No phone after 11pm", done: false },
];

let streak = parseInt(localStorageSafeGet("focusStreak")) || 0;

// ---------- Element refs ----------
const habitList = document.getElementById("habitList");
const addForm = document.getElementById("addForm");
const addInput = document.getElementById("addInput");
const formHint = document.getElementById("formHint");
const resetBtn = document.getElementById("resetBtn");

const dialProgress = document.getElementById("dialProgress");
const dialPercent = document.getElementById("dialPercent");
const doneCount = document.getElementById("doneCount");
const totalCount = document.getElementById("totalCount");
const streakCount = document.getElementById("streakCount");
const statusLine = document.getElementById("statusLine");

const DIAL_CIRCUMFERENCE = 527.8; // 2 * π * r (r=84)

// ---------- Render ----------
function renderHabits() {
  habitList.innerHTML = "";

  if (habits.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No habits yet — add one below to get started.";
    habitList.appendChild(empty);
    updateProgress();
    return;
  }

  habits.forEach((habit) => {
    const li = document.createElement("li");
    li.className = "habit-row" + (habit.done ? " done" : "");
    li.dataset.id = habit.id;

    li.innerHTML = `
      <label class="switch">
        <input type="checkbox" ${habit.done ? "checked" : ""} aria-label="Toggle ${escapeHtml(habit.text)}">
        <span class="slider"></span>
      </label>
      <span class="habit-text">${escapeHtml(habit.text)}</span>
      <button class="del-btn" title="Remove habit" aria-label="Remove ${escapeHtml(habit.text)}">✕</button>
    `;

    const checkbox = li.querySelector("input");
    checkbox.addEventListener("change", () => toggleHabit(habit.id));

    const delBtn = li.querySelector(".del-btn");
    delBtn.addEventListener("click", () => removeHabit(habit.id));

    habitList.appendChild(li);
  });

  updateProgress();
}

function updateProgress() {
  const total = habits.length;
  const done = habits.filter((h) => h.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  doneCount.textContent = done;
  totalCount.textContent = total;
  dialPercent.textContent = `${percent}%`;

  const offset = DIAL_CIRCUMFERENCE - (DIAL_CIRCUMFERENCE * percent) / 100;
  dialProgress.style.strokeDashoffset = offset;

  if (total > 0 && done === total) {
    dialProgress.classList.add("complete");
    dialPercent.style.color = "var(--mint)";
    bumpStreak();
    statusLine.textContent = "All switches flipped. Nice work today.";
  } else {
    dialProgress.classList.remove("complete");
    dialPercent.style.color = "";
    if (done === 0) {
      statusLine.textContent = total === 0
        ? "Add a habit to start tracking."
        : "Flip a switch to begin.";
    } else {
      statusLine.textContent = `${total - done} habit${total - done === 1 ? "" : "s"} left today.`;
    }
  }

  streakCount.textContent = streak;
}

let streakBumpedToday = false;
function bumpStreak() {
  if (streakBumpedToday) return;
  streak += 1;
  streakBumpedToday = true;
  localStorageSafeSet("focusStreak", streak);
}

// ---------- Actions ----------
function toggleHabit(id) {
  const habit = habits.find((h) => h.id === id);
  if (!habit) return;
  habit.done = !habit.done;

  if (!habit.done) {
    streakBumpedToday = false;
  }

  renderHabits();
}

function removeHabit(id) {
  habits = habits.filter((h) => h.id !== id);
  renderHabits();
}

function addHabit(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    formHint.textContent = "Type something before adding.";
    return;
  }
  if (habits.some((h) => h.text.toLowerCase() === trimmed.toLowerCase())) {
    formHint.textContent = "That habit is already on your list.";
    return;
  }
  formHint.textContent = "";
  habits.push({ id: crypto.randomUUID(), text: trimmed, done: false });
  renderHabits();
}

function resetAll() {
  habits.forEach((h) => (h.done = false));
  streakBumpedToday = false;
  renderHabits();
}

// ---------- Helpers ----------
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function localStorageSafeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function localStorageSafeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore (e.g. private browsing) */
  }
}

// ---------- Event listeners ----------
addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addHabit(addInput.value);
  addInput.value = "";
  addInput.focus();
});

addInput.addEventListener("input", () => {
  formHint.textContent = "";
});

resetBtn.addEventListener("click", resetAll);

// ---------- Init ----------
renderHabits();

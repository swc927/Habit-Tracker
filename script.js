// Pulse Habits with colours, quotes, today highlight, and auto-advance
const habitNameEl = document.getElementById("habitName");
const dateSelect = document.getElementById("dateSelect");
const newHabitBtn = document.getElementById("newHabit");
const boards = document.getElementById("boards");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const fileInput = document.getElementById("fileInput");
const toast = document.getElementById("toast");

const STORE_KEY = "pulse_habits_v3";

// helpers
// NEW: colour helpers
function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return { r: 22, g: 255, b: 227 }; // fallback to your first colour
  return {
    r: parseInt(m[1], 16),
    g: parseInt(m[2], 16),
    b: parseInt(m[3], 16),
  };
}
function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
// WCAG like contrast pick black or white depending on background brightness
function contrastText(hex) {
  const { r, g, b } = hexToRgb(hex);
  // relative luminance
  const sr = r / 255;
  const sg = g / 255;
  const sb = b / 255;
  const toLinear = (v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  const L =
    0.2126 * toLinear(sr) + 0.7152 * toLinear(sg) + 0.0722 * toLinear(sb);
  return L > 0.5 ? "#111111" : "#ffffff";
}

// NEW: apply theme to the quote box
function themeQuoteBox(quoteEl, colour) {
  const text = contrastText(colour);
  quoteEl.style.setProperty("--quote-text", text);
  quoteEl.style.setProperty("--quote-border", rgba(colour, 0.55));
  quoteEl.style.setProperty("--quote-bg", rgba(colour, 0.12));
  quoteEl.style.setProperty("--quote-glow", rgba(colour, 0.35));
  quoteEl.style.color = "var(--quote-text)";
  quoteEl.style.backgroundColor = "var(--quote-bg)";
  quoteEl.style.borderColor = "var(--quote-border)";
  quoteEl.style.boxShadow = `0 6px 18px rgba(0,0,0,0.2), 0 0 0 2px var(--quote-border) inset, 0 8px 26px var(--quote-glow)`;
}

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
function sameYM(aYear, aMonth, bDate) {
  return aYear === bDate.getFullYear() && aMonth === bDate.getMonth();
}

// colour palette
const COLOURS = [
  "#16ffe3",
  "#8a2be2",
  "#33ff99",
  "#ffcc00",
  "#ff6699",
  "#66ccff",
  "#ffaa33",
];

// CHANGED: make QUOTES a let so we can extend it later
let QUOTES = [
  "Small steps build big habits.",
  "Discipline is the bridge between goals and success.",
  "A little progress each day adds up to big results.",
  "Consistency is more important than intensity.",
  "Show up today. Future you will thank you.",
  "You do not need perfect. You need momentum.",
  "Stack the tiny wins and let them snowball.",
  "Dream big, start small, act now.",
  "Success is the sum of small efforts repeated daily.",
  "Action cures fear.",
  "Energy flows where attention goes.",
  "Done is better than perfect.",
  "Progress, not perfection.",
  "Your future is created by what you do today.",
  "The secret to getting ahead is getting started.",
  "Do not break the chain.",
  "One day or day one. You decide.",
  "Habits define destiny.",
  "Your only limit is your mind.",
  "Sweat more in practice, bleed less in battle.",
  "Tiny changes, remarkable results.",
  "Win the morning, win the day.",
  "Slow progress is still progress.",
  "Excellence is not an act, but a habit.",
  "Be stronger than your excuses.",
  "Consistency beats intensity every time.",
  "A river cuts through rock by persistence.",
  "Discipline is remembering what you want.",
  "The journey of a thousand miles begins with one step.",
  "Motivation gets you going, habits keep you growing.",
  "Success is built on daily discipline.",
  "Keep moving forward, no matter how small.",
  "Do something today that your future self will thank you for.",
  "Nothing changes if nothing changes.",
  "Fall in love with the process.",
  "Build habits, not goals.",
  "Little by little, a little becomes a lot.",
  "If it is important, you will make time.",
  "Your habits decide your tomorrow.",
  "Momentum is magic.",
  "Direction is more important than speed.",
  "Small wins compound.",
  "Do it now, sometimes later becomes never.",
  "One step at a time is still progress.",
  "Trust the process.",
  "The effort you put in today is the future you.",
  "The earlier you start, the earlier you win.",
  "Self discipline is self love.",
  "Make each day your masterpiece.",
  "Hard things become easy when done consistently.",
  "Keep promises to yourself.",
  "Habits are the compound interest of self improvement.",
  "Push yourself, no one else will.",
  "Daily effort builds extraordinary results.",
  "One brick a day builds a house.",
  "Little effort daily is better than bursts rarely.",
  "A goal without a habit is just a wish.",
  "Routine creates results.",
  "Your habits shape your identity.",
  "Do it daily, or it will not stick.",
  "Perseverance turns impossible into inevitable.",
  "The future depends on what you do today.",
  "Discipline equals freedom.",
  "Turn intention into action.",
  "Show up, even when you do not feel like it.",
  "Sow daily actions, reap success.",
  "Chains of habit are too light to be felt until too heavy to break.",
  "Do it scared. Do it tired. Just do it.",
  "Build streaks, not excuses.",
  "Greatness is consistency applied.",
  "Today’s effort is tomorrow’s reward.",
  "Make consistency your superpower.",
  "The best time was yesterday. The next best time is today.",
  "If you want it, prove it daily.",
  "Every small win is a deposit in success.",
  "Discipline is destiny.",
  "Courage grows by taking action.",
  "The more you do, the easier it gets.",
  "Habits outlive motivation.",
  "Routine is resistance training for life.",
  "Do not strive for perfect days, strive for done days.",
  "Repetition builds resilience.",
  "Compounding effort is unstoppable.",
  "Motivation fades, discipline stays.",
  "Build the habit, the habit builds you.",
  "Small victories are big momentum.",
  "Do not wait, the time will never be just right.",
  "Consistency turns average into excellent.",
  "Effort is the currency of success.",
  "Tiny effort is better than no effort.",
  "Your habits write your story.",
  "Do not quit. Reset, refocus, restart.",
  "Patience plus persistence equals progress.",
  "A little a day keeps procrastination away.",
  "Success is doing ordinary things extraordinarily well.",
  "Discipline fuels freedom.",
  "You are what you repeatedly do.",
  "Consistency is the ultimate hack.",
  "Keep the streak alive.",
  "Focus on daily wins, the future takes care of itself.",
  "Step by step, day by day.",
  "Winners are built on routines.",
  "Never miss twice.",
  "Routine is a superpower in disguise.",
  "Practice makes progress.",
  "The habit is the goal.",
  "Tiny actions, mighty outcomes.",
  "Aim for better, not perfect.",
  "Improve one percent today.",
  "Frequency before intensity.",
  "Progress hides in repetition.",
  "Repeat until it is boring, then repeat more.",
  "A small daily tax pays off big.",
  "Systems beat willpower.",
  "Make it obvious, easy, attractive, satisfying.",
  "Lower the barrier, raise the consistency.",
  "Environment shapes behaviour.",
  "You do not rise to goals, you fall to systems.",
  "Start shorter than you think.",
  "Do the first minute, the rest will follow.",
  "Show up ugly.",
  "Motion is lotion for your goals.",
  "The streak protects the habit.",
  "Schedule it or it will not happen.",
  "Opportunity favours prepared routines.",
  "Keep the promise to future you.",
  "Tiny yes today, bigger yes tomorrow.",
  "Repeat the basics brilliantly.",
  "Cut friction, grow action.",
  "Make it so small you cannot say no.",
  "Make default choices your ally.",
  "Turn distractions into distance.",
  "Let consistency carry you on lazy days.",
  "Be reliable to yourself.",
  "Plant effort. Harvest confidence.",
  "Today is a new chance to try again.",
  "Silence the inner critic with action.",
  "Do the thing and you will have the power.",
  "Brick by brick, you rise.",
  "Trust tiny upgrades daily.",
  "Precision beats passion long term.",
  "Rituals rewrite your reality.",
  "Simplicity unlocks consistency.",
  "Repeat good choices calmly.",
  "Quiet effort, loud results.",
  "Keep the bar reachable.",
  "Short sessions, sharp progress.",
  "Show up, shorten excuses.",
  "Micro steps, macro change.",
  "Habits make hard things light.",
  "Return to the next rep.",
  "Win the boring minutes.",
  "Masters master the mundane.",
  "Progress loves quiet rooms.",
  "Keep tapping the stone.",
  "Routine turns storms gentle.",
  "Small ranges, strong gains.",
  "Tiny loops beat lofty leaps.",
  "Start where your feet are.",
  "Hold the line today.",
  "Less drama, more doing.",
  "Make the next choice easy.",
  "Keep the promise tiny.",
  "Do less, but daily.",
  "Momentum begins microscopic.",
  "Today deserves one tick.",
  "Collect completions, not complaints.",
  "Trim the friction first.",
  "Rinse, repeat, improve.",
  "Consistency makes confidence compound.",
  "Little disciplines, big dividends.",
  "Quiet grind, bright future.",
  "Repeat until natural.",
  "Train the default, not the mood.",
  "Progress likes punctual people.",
  "Accumulate yeses, ignore noise.",
  "Nudge the needle now.",
  "Keep the streak breathing.",
  "Tiny targets, true traction.",
  "Make progress embarrassingly easy.",
  "Let systems steer you.",
  "Do the minimum magnificently.",
  "Fewer goals, firmer habits.",
  "Practice the next minute.",
  "Work small, think long.",
  "Show up before you glow up.",
  "Make your start non negotiable.",
  "Today’s inch beats tomorrow’s mile.",
  "Consistency is quiet courage.",
  "Loop the basics kindly.",
  "Do the obvious consistently.",
  "Choose effort over outcome.",
  "Streaks survive off kindness.",
  "Forgive, then proceed.",
  "Your pace is still progress.",
  "Reduce, repeat, refine.",
  "Keep improvement laughably small.",
  "Finish the tiny task.",
  "Temper ambition with rhythm.",
  "Let habits hold hope.",
  "Stable beats spectacular.",
  "Aim smaller, arrive sooner.",
  "Win the next decision.",
  "Tidy inputs, tidy outcomes.",
  "Today’s tick fuels tomorrow.",
  "Lay one honest brick.",
  "Repeat what works more.",
  "Schedule wins like meetings.",
  "Consistency is self respect.",
  "Focus on your reps.",
  "Keep goals out of reach, habits within reach.",
  "Make the path smoother.",
  "Attach actions to anchors.",
  "Name it, nudge it.",
  "Carry the candle daily.",
  "Your tiny plan matters.",
  "Reps repair self belief.",
  "Let repetition do therapy.",
  "Start gentle, stay steady.",
  "Progress begins with presence.",
  "Nudge beats surge.",
  "Practice the pause, then proceed.",
  "Make hard choices routine.",
  "Return without drama.",
  "Reset fast, resume flow.",
  "Your baseline becomes brilliance.",
  "Collect quiet victories.",
  "Shorten the start up.",
  "Keep tools within reach.",
  "Prepare the night before.",
  "Friction kills follow through.",
  "Automate the first move.",
  "Cues create consistency.",
  "Place the bar on the floor.",
  "Make quitting awkward.",
  "Reward the repetition.",
  "Celebrate the click, not the climax.",
  "Keep it obvious and easy.",
  "Sow reps, reap results.",
  "Your calendar shapes character.",
  "A streak is a tutor.",
  "Tiny goals protect giants.",
  "Let systems babysit willpower.",
  "Habit now, hero later.",
  "Quit later, do now.",
  "Start with seconds, not hours.",
  "Progress respects preparation.",
  "Reduce choices, raise chances.",
  "Anchor behaviour to context.",
  "Make the next step visible.",
  "Lower the lid on effort.",
  "Trim the task to fit.",
  "Consistency is kind discipline.",
  "Make progress feel playful.",
  "Start before you are ready.",
  "Win the first minute.",
  "Push the pebble daily.",
  "Repeat kindly, improve quietly.",
  "Let the clock coach you.",
  "Keep promises painfully small.",
  "Today needs one true move.",
  "Begin with what is easy.",
  "Teach your body the rhythm.",
  "Keep rituals realistic.",
  "Feed the habit, starve the excuse.",
  "Routines rescue focus.",
  "Be the person who returns.",
  "Progress prefers predictability.",
  "Hold the habit lightly.",
  "Consistency is compound character.",
  "Practise presence, produce progress.",
  "Your systems are your safety net.",
  "Make the win inevitable.",
  "Progress hides in preparation.",
  "Do it poorly, then polish.",
  "Practice wins arguments with doubt.",
  "Keep the loop unbroken.",
  "Habits harvest hope.",
  "Mood follows movement.",
  "Process over performance today.",
  "Reduce resistance ruthlessly.",
  "Less weight, more reps.",
  "Keep the doorway wide.",
  "Stack cues on cues.",
  "Make it easy to restart.",
  "Your environment is a script.",
  "Design tomorrow this evening.",
  "Preload the first action.",
  "Micro wins change identity.",
  "Identity shapes the next choice.",
  "Be consistent at being consistent.",
  "Your diary declares destiny.",
  "Repeat small, reap tall.",
  "Tiny ticks train trust.",
  "Keep success unsexy.",
  "Quiet work, loud life.",
  "Show up imperfectly.",
  "Gentle efforts, giant effects.",
  "Move the needle kindly.",
  "Simplicity keeps stamina.",
  "Get good at starting.",
  "Protect the first five minutes.",
  "Habit first, intensity later.",
  "Make the task smaller again.",
  "Win today’s simplest version.",
  "A tidy path invites steps.",
  "Place progress on autopilot.",
  "Let cues carry you.",
  "Keep it light, keep it likely.",
  "Repeat what you can repeat.",
  "Train the tiny tolerance.",
  "Standards before streak length.",
  "Patience is practice in disguise.",
  "Make the habit obvious to future you.",
  "If it is simple, you will sample.",
  "The easier it starts, the further it goes.",
  "Shrink the gap, start now.",
  "Choose rhythm over rush.",
  "Practice presence over pressure.",
  "Small is sustainable.",
  "Sustainability scales success.",
  "Progress needs predictability.",
  "Predictability breeds progress.",
  "Consistency is kindness to ambition.",
  "Build the baseline bravely.",
  "Make tomorrow thank today.",
  "Your next rep writes history.",
  "Routines reduce regret.",
  "One honest rep counts.",
  "Do the least that moves you forward.",
  "Return on routine is real.",
  "Your habit is a promise.",
  "Promises kept become pride.",
  "Protect the plan from perfection.",
  "Perfection poisons progress.",
  "Fewer decisions, firmer doing.",
  "Let repetition do the lifting.",
  "Show up for five minutes.",
  "Stop when you still want more.",
  "Leave a breadcrumb for tomorrow.",
  "Tomorrow begins tonight.",
  "Make the habit visible.",
  "Visibility invites viability.",
  "Your life is loops.",
  "Tune the loop today.",
  "Keep practice playful.",
  "Play creates staying power.",
  "Be loyal to the routine.",
  "Your effort is enough today.",
  "Ease in, level up later.",
  "Level up by showing up.",
  "Make discipline feel gentle.",
  "Gentleness grows grit.",
  "Choose doable over dramatic.",
  "Drama drains discipline.",
  "Water the seed daily.",
  "Seeds cannot sprint.",
  "Quiet progress is real progress.",
  "Track the tick, not time.",
  "Your default builds destiny.",
  "Defaults decide days.",
  "Streaks survive simplicity.",
  "Simplicity saves streaks.",
  "Keep the action atomic.",
  "Atoms assemble achievements.",
  "Be early for yourself.",
  "Be patient with the process.",
  "You do not need more time, just more tries.",
  "Tries teach faster than theory.",
  "Habits hold the ladder.",
  "Climb one rung today.",
  "Leave room for tomorrow.",
  "Tomorrow loves tidy tools.",
  "Pack the path with prompts.",
  "Prompts pull performance.",
  "Today’s micro move matters.",
  "Make the next step kind.",
  "Kind steps carry further.",
  "Progress is a practice.",
  "Practice beats pressure.",
  "Rituals reduce resistance.",
  "Calm repetition changes everything.",
  "Keep the next step near.",
  "Near steps feel natural.",
  "Make effort ordinary.",
  "Ordinary effort makes extraordinary outcomes.",
  "Win small and often.",
  "Often beats occasional.",
  "A little order helps action.",
  "Order your cues, not your feelings.",
  "Consistency is quiet bravery.",
  "Bravery is showing up.",
  "Keep goals quiet, habits loud.",
  "Standards sustain streaks.",
  "Be somebody you can rely on.",
  "Reliability breeds results.",
  "Progress respects constraints.",
  "Constraints create creativity.",
  "Repeat with curiosity.",
  "Curiosity keeps you coming back.",
  "Progress is patient practice.",
  "Patience protects progress.",
  "Carry on kindly.",
  "Kindness keeps continuity.",
  "Small steps soothe fear.",
  "Fear fades with familiarity.",
  "Make the next rep inevitable.",
  "Inevitable beats inspirational.",
  "Reduce scope, retain pride.",
  "Pride follows persistence.",
  "Be consistent at returning.",
  "Returns compound courage.",
  "Habits are quiet votes.",
  "Vote for future you today.",
  "Tune the task to your energy.",
  "Energy favours easy entry.",
  "Keep your kit ready.",
  "Ready kit reduces quitting.",
  "Let the clock cue action.",
  "Clocks coach consistency.",
  "One choice changes the chapter.",
  "Chapters change with choices.",
  "Progress loves preparation.",
  "Prepared people progress.",
  "Do the smallest honest thing.",
  "Honesty outlasts hype.",
  "Keep the rules few and clear.",
  "Clarity reduces quitting.",
];

function randomQuote() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}

function showToast(t) {
  toast.textContent = t;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1200);
}

function save(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || { habits: [] };
  } catch {
    return { habits: [] };
  }
}

function monthLength(year, month) {
  // month 0..11
  return new Date(year, month + 1, 0).getDate();
}

function initDatePicker() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  dateSelect.value = `${yyyy}-${mm}-${dd}`;
}

function createBoard(h, idx) {
  const { name, year, month, colour } = h;
  const days = monthLength(year, month);
  const el = document.createElement("section");
  const boardId = `board-${slug(h.name)}-${h.year}-${h.month}`;
  el.className = "board";
  el.id = boardId;
  el.style.setProperty(
    "--habit-colour",
    colour || COLOURS[idx % COLOURS.length]
  );

  const head = document.createElement("div");
  head.className = "head";

  const nameEl = document.createElement("div");
  nameEl.className = "name";
  nameEl.textContent = `${name}  ${new Date(year, month, 1).toLocaleString(
    undefined,
    { month: "long" }
  )} ${year}`;

  const stats = document.createElement("div");
  stats.className = "stats";

  const actions = document.createElement("div");
  actions.className = "actions";
  const clearBtn = document.createElement("button");
  clearBtn.className = "btn ghost";
  clearBtn.textContent = "Clear month";
  actions.appendChild(clearBtn);

  const delBoardBtn = document.createElement("button");
  delBoardBtn.className = "btn ghost";
  delBoardBtn.textContent = "Delete board";

  const delHabitBtn = document.createElement("button");
  delHabitBtn.className = "btn ghost";
  delHabitBtn.textContent = "Delete habit";

  actions.appendChild(delBoardBtn);
  actions.appendChild(delHabitBtn);

  head.appendChild(nameEl);
  head.appendChild(stats);
  head.appendChild(actions);

  const quoteEl = document.createElement("div");
  quoteEl.className = "quote box";
  quoteEl.textContent = randomQuote();

  const themeColour = colour || COLOURS[idx % COLOURS.length];
  themeQuoteBox(quoteEl, themeColour);

  const grid = document.createElement("div");
  grid.className = "grid";

  for (let d = 1; d <= days; d++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.day = d;
    const dt = new Date(year, month, d);
    cell.title = dt.toDateString();
    cell.textContent = d;
    grid.appendChild(cell);
  }

  const legend = document.createElement("div");
  legend.className = "legend";
  legend.textContent = "Tap to toggle done";

  el.appendChild(head);
  el.appendChild(grid);
  el.appendChild(legend);
  el.appendChild(quoteEl);

  return { el, grid, stats, clearBtn, quoteEl, delBoardBtn, delHabitBtn };
}

function recalcStats(daysSet, daysInMonth) {
  const done = daysSet.size;
  let best = 0,
    current = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    if (daysSet.has(d)) {
      current++;
      best = Math.max(best, current);
    } else {
      current = 0;
    }
  }
  return { done, best };
}

function render() {
  const state = load();
  boards.innerHTML = "";
  state.habits.forEach((h, idx) => {
    const { el, grid, stats, clearBtn, quoteEl, delBoardBtn, delHabitBtn } =
      createBoard(h, idx);

    const daysSet = new Set(h.days || []);
    const days = monthLength(h.year, h.month);

    function updateCells() {
      const today = new Date();
      const isCurrentMonth = sameYM(h.year, h.month, today);
      [...grid.children].forEach((cell) => {
        const d = +cell.dataset.day;
        cell.classList.toggle("done", daysSet.has(d));
        if (isCurrentMonth && d === today.getDate()) {
          cell.classList.add("today");
        } else {
          cell.classList.remove("today");
        }
      });
    }

    function updateStats() {
      const { done, best } = recalcStats(daysSet, days);
      stats.textContent = `Done ${done} days  Best streak ${best}`;
    }

    grid.addEventListener("click", (e) => {
      const cell = e.target.closest(".cell");
      if (!cell) return;
      const d = +cell.dataset.day;
      if (daysSet.has(d)) daysSet.delete(d);
      else daysSet.add(d);
      h.days = [...daysSet];
      save(state);
      updateCells();
      updateStats();

      // refresh quote on every tap
      if (quoteEl) {
        quoteEl.textContent = randomQuote();
      }

      // auto advance if last day tapped
      if (d === days) {
        const next = new Date(h.year, h.month + 1, 1);
        const ny = next.getFullYear();
        const nm = next.getMonth();
        const exists = state.habits.some(
          (x) => x.name === h.name && x.year === ny && x.month === nm
        );
        if (!exists) {
          state.habits.push({
            name: h.name,
            year: ny,
            month: nm,
            colour: h.colour,
            days: [],
          });
          save(state);
        }
        render();
        const newId = `board-${slug(h.name)}-${ny}-${nm}`;
        const newBoard = document.getElementById(newId);
        if (newBoard) {
          newBoard.scrollIntoView({ behavior: "smooth", block: "center" });
          const ng = newBoard.querySelector(".grid");
          const day1 = ng && ng.querySelector('[data-day="1"]');
          if (day1) {
            day1.classList.add("hint");
            setTimeout(() => day1.classList.remove("hint"), 1600);
          }
        }
        return;
      }
    });

    clearBtn.addEventListener("click", () => {
      daysSet.clear();
      h.days = [];
      save(state);
      updateCells();
      updateStats();
      showToast("Cleared");
    });

    delBoardBtn.addEventListener("click", () => {
      if (!confirm("Delete this board only?")) return;
      const i = state.habits.findIndex(
        (x) => x.name === h.name && x.year === h.year && x.month === h.month
      );
      if (i > -1) {
        state.habits.splice(i, 1);
        save(state);
        render();
        showToast("Board deleted");
      }
    });

    delHabitBtn.addEventListener("click", () => {
      if (!confirm(`Delete all boards for "${h.name}"?`)) return;
      const before = state.habits.length;
      const filtered = state.habits.filter((x) => x.name !== h.name);
      if (filtered.length !== before) {
        localStorage.setItem(STORE_KEY, JSON.stringify({ habits: filtered }));
        render();
        showToast("Habit deleted");
      }
    });

    updateCells();
    updateStats();
    boards.appendChild(el);
  });
}

function addHabit() {
  const name = habitNameEl.value.trim() || "My habit";
  const picked = dateSelect.value ? new Date(dateSelect.value + "T00:00:00") : new Date();
  const year = picked.getFullYear();
  const month = picked.getMonth();
  const colour = COLOURS[Math.floor(Math.random() * COLOURS.length)];
  const state = load();
  const exists = state.habits.some(
    (x) => x.name === name && x.year === year && x.month === month
  );
  if (exists) {
    showToast("That board already exists for this month");
    return;
  }
  state.habits.push({ name, year, month, colour, days: [] });
  save(state);
  render();
  habitNameEl.value = "";
  showToast("Habit added");
}

function exportData() {
  const state = load();
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "pulse_habits.json";
  a.click();
}

function importData() {
  fileInput.click();
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (obj && Array.isArray(obj.habits)) {
        localStorage.setItem(STORE_KEY, JSON.stringify(obj));
        render();
        showToast("Import complete");
      } else {
        showToast("Invalid file");
      }
    } catch {
      showToast("Invalid file");
    }
  };
  reader.readAsText(file);
});

newHabitBtn.addEventListener("click", addHabit);

habitNameEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addHabit();
  }
});

exportBtn.addEventListener("click", exportData);
importBtn.addEventListener("click", importData);

document.addEventListener("DOMContentLoaded", () => {
  initDatePicker(); // cleaner, uses your helper
  render();
});

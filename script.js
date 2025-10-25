// Mood options
const MOODS = [
  { emoji: "😄", value: "happy", color: "#ffe066" },
  { emoji: "😢", value: "sad", color: "#a3cfff" },
  { emoji: "😐", value: "neutral", color: "#d3d3d3" },
  { emoji: "😴", value: "tired", color: "#d7bfff" },
  { emoji: "😠", value: "angry", color: "#ffb3b3" },
];

const moodSelector = document.getElementById('mood-selector');
const journalEntry = document.getElementById('journal-entry');
const saveBtn = document.getElementById('save-btn');
const summary = document.getElementById('summary');

let selectedMood = null;

// Render mood buttons
function renderMoodSelector() {
  moodSelector.innerHTML = '';
  MOODS.forEach(mood => {
    const btn = document.createElement('button');
    btn.className = 'mood-btn';
    btn.innerText = mood.emoji;
    btn.title = mood.value.charAt(0).toUpperCase() + mood.value.slice(1);
    btn.style.backgroundColor = selectedMood === mood.value ? mood.color : '';
    btn.classList.toggle('selected', selectedMood === mood.value);
    btn.onclick = () => {
      selectedMood = mood.value;
      renderMoodSelector();
    };
    moodSelector.appendChild(btn);
  });
}

function getToday() {
  const now = new Date();
  return now.toISOString().slice(0,10); // e.g. "2025-10-25"
}

// Local storage handling
function getEntries() {
  return JSON.parse(localStorage.getItem('mood-tracker-entries') || '{}');
}
function saveEntries(entries) {
  localStorage.setItem('mood-tracker-entries', JSON.stringify(entries));
}

// Save mood + journal entry
saveBtn.addEventListener('click', () => {
  if (!selectedMood) {
    alert('Please select your mood!');
    return;
  }
  const note = journalEntry.value.trim();
  const today = getToday();
  const entries = getEntries();
  entries[today] = { mood: selectedMood, note };
  saveEntries(entries);
  renderSummary();
  alert('Saved!');
});

// Render weekly summary
function renderSummary() {
  summary.innerHTML = '';
  const entries = getEntries();
  const days = [];
  const today = new Date();
  // Last 7 days (including today)
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().slice(0,10);
    days.push(dateStr);
  }

  days.forEach(dateStr => {
    const entry = entries[dateStr];
    const div = document.createElement('div');
    div.className = 'mood-summary-day';

    if (entry) {
      // Find mood data
      const moodData = MOODS.find(m => m.value === entry.mood);
      const emojiDiv = document.createElement('div');
      emojiDiv.className = 'mood-summary-emoji';
      emojiDiv.innerText = moodData.emoji;
      emojiDiv.style.backgroundColor = moodData.color;
      emojiDiv.title = entry.note || '';
      div.appendChild(emojiDiv);
    } else {
      const emojiDiv = document.createElement('div');
      emojiDiv.className = 'mood-summary-emoji';
      emojiDiv.innerText = "—";
      emojiDiv.style.backgroundColor = "#f3f3f3";
      div.appendChild(emojiDiv);
    }

    // Show day of week (e.g. "Mon")
    const label = document.createElement('div');
    const dateObj = new Date(dateStr);
    label.className = 'mood-summary-label';
    label.innerText = dateObj.toLocaleDateString(undefined, { weekday: 'short' });
    div.appendChild(label);

    summary.appendChild(div);
  });
}

// Load today's mood and journal if exists
function loadTodayEntry() {
  const entries = getEntries();
  const today = getToday();
  if (entries[today]) {
    selectedMood = entries[today].mood;
    journalEntry.value = entries[today].note || '';
  } else {
    selectedMood = null;
    journalEntry.value = '';
  }
}

function init() {
  loadTodayEntry();
  renderMoodSelector();
  renderSummary();
}

init();
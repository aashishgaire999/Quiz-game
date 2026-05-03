
'use strict';

// ─── QUESTIONS ─────────────────────────────────────────────────────────────
const ALL_QUESTIONS = [
  // Science
  { category: 'Science', q: 'What is the chemical symbol for Gold?', options: ['Au', 'Ag', 'Fe', 'Gd'], answer: 0 },
  { category: 'Science', q: 'How many bones are in the adult human body?', options: ['206', '198', '215', '224'], answer: 0 },
  { category: 'Science', q: 'What planet is known as the Red Planet?', options: ['Venus', 'Jupiter', 'Mars', 'Saturn'], answer: 2 },
  { category: 'Science', q: 'What gas do plants absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], answer: 2 },
  // History
  { category: 'History', q: 'In which year did World War II end?', options: ['1943', '1944', '1945', '1946'], answer: 2 },
  { category: 'History', q: 'Who was the first President of the United States?', options: ['John Adams', 'Thomas Jefferson', 'Benjamin Franklin', 'George Washington'], answer: 3 },
  { category: 'History', q: 'The Great Wall of China was primarily built during which dynasty?', options: ['Han', 'Ming', 'Qin', 'Tang'], answer: 1 },
  { category: 'History', q: 'Which ancient wonder was located in Alexandria, Egypt?', options: ['Colossus of Rhodes', 'Lighthouse of Alexandria', 'Hanging Gardens', 'Temple of Artemis'], answer: 1 },
  // Geography
  { category: 'Geography', q: 'What is the capital city of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], answer: 2 },
  { category: 'Geography', q: 'Which is the longest river in the world?', options: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'], answer: 1 },
  { category: 'Geography', q: 'Mount Everest lies on the border of which two countries?', options: ['India & Tibet', 'Nepal & Tibet', 'China & India', 'Nepal & Bhutan'], answer: 1 },
  { category: 'Geography', q: 'Which country has the most natural lakes?', options: ['USA', 'Brazil', 'Russia', 'Canada'], answer: 3 },
  // Pop Culture
  { category: 'Pop Culture', q: 'Which movie won the first ever Academy Award for Best Picture?', options: ['Wings', 'Sunrise', 'The Jazz Singer', 'Metropolis'], answer: 0 },
  { category: 'Pop Culture', q: 'What band released the album "Dark Side of the Moon"?', options: ['Led Zeppelin', 'The Beatles', 'Pink Floyd', 'Queen'], answer: 2 },
  { category: 'Pop Culture', q: 'Who created the character Sherlock Holmes?', options: ['Agatha Christie', 'Arthur Conan Doyle', 'Edgar Allan Poe', 'Charles Dickens'], answer: 1 },
  // Technology
  { category: 'Technology', q: 'What does "HTML" stand for?', options: ['Hyper Trainer Marking Language', 'HyperText Markup Language', 'HighText Machine Language', 'Hyper Transfer Markup Language'], answer: 1 },
  { category: 'Technology', q: 'Who co-founded Apple Inc. alongside Steve Jobs?', options: ['Bill Gates', 'Paul Allen', 'Steve Wozniak', 'Jeff Bezos'], answer: 2 },
  { category: 'Technology', q: 'What does CPU stand for?', options: ['Central Power Unit', 'Computer Processing Unit', 'Central Processing Unit', 'Core Processing Unit'], answer: 2 },
  // Math
  { category: 'Math', q: 'What is the value of π (Pi) to two decimal places?', options: ['3.12', '3.14', '3.16', '3.18'], answer: 1 },
  { category: 'Math', q: 'What is the square root of 144?', options: ['11', '12', '13', '14'], answer: 1 },
];

const LETTERS = ['A', 'B', 'C', 'D'];
const TIMER_MAX = 30;
const TOTAL_Q   = 10;
const CIRCUMFERENCE = 2 * Math.PI * 24; // r=24


let state = {};
function resetState() {
  state = {
    questions: shuffle([...ALL_QUESTIONS]).slice(0, TOTAL_Q),
    current:   0,
    score:     0,
    streak:    0,
    bestStreak: 0,
    timer:     TIMER_MAX,
    timerInterval: null,
    answered:  false,
    history:   [],
    timings:   [],
    startTime: null,
  };
}

const screens      = document.querySelectorAll('.screen');
const startBtn     = document.getElementById('startBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const reviewBtn    = document.getElementById('reviewBtn');
const backBtn      = document.getElementById('backBtn');

const categoryBadge = document.getElementById('categoryBadge');
const timerText     = document.getElementById('timerText');
const timerRing     = document.getElementById('timerRing');
const scoreDisplay  = document.getElementById('scoreDisplay');
const progressBar   = document.getElementById('progressBar');
const qCounter      = document.getElementById('qCounter');
const questionText  = document.getElementById('questionText');
const optionsGrid   = document.getElementById('optionsGrid');
const streakBar     = document.getElementById('streakBar');
const questionCard  = document.getElementById('questionCard');

const resultTitle   = document.getElementById('resultTitle');
const resultScore   = document.getElementById('resultScore');
const resultMsg     = document.getElementById('resultMsg');
const rsCorrect     = document.getElementById('rsCorrect');
const rsWrong       = document.getElementById('rsWrong');
const rsStreak      = document.getElementById('rsStreak');
const rsTime        = document.getElementById('rsTime');
const confettiArea  = document.getElementById('confettiArea');
const trophyIcon    = document.getElementById('trophyIcon');
const reviewList    = document.getElementById('reviewList');
const feedbackFlash = document.getElementById('feedbackFlash');

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showScreen(id) {
  screens.forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function setTimerRing(pct) {
  // pct: 1 = full, 0 = empty
  const offset = CIRCUMFERENCE * (1 - pct);
  timerRing.style.strokeDashoffset = offset;
  timerRing.style.strokeDasharray  = CIRCUMFERENCE;
}

function spawnParticles() {
  const container = document.getElementById('particles');
  const colors = ['#7c3aed', '#a855f7', '#06d6a0', '#f59e0b', '#3b82f6'];
  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      bottom: -10px;
      width: ${size}px;
      height: ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 10}s;
    `;
    container.appendChild(p);
  }
}

// ─── GAME LOGIC ─────────────────────────────────────────────────────────────
function startGame() {
  resetState();
  showScreen('gameScreen');
  loadQuestion();
}

function loadQuestion() {
  clearInterval(state.timerInterval);
  state.answered = false;
  state.startTime = Date.now();

  const q = state.questions[state.current];
  const progress = (state.current / TOTAL_Q) * 100;

  // Update HUD
  categoryBadge.textContent = q.category;
  progressBar.style.width   = `${progress}%`;
  qCounter.textContent      = `${state.current + 1} / ${TOTAL_Q}`;
  questionText.textContent  = q.q;

  questionCard.style.animation = 'none';
  void questionCard.offsetWidth;
  questionCard.style.animation = 'qSlideIn 0.4s ease both';

  const indices  = shuffle([0, 1, 2, 3]);
  q._shuffled    = indices;
  optionsGrid.innerHTML = '';

  indices.forEach((origIdx, pos) => {
    const btn = document.createElement('button');
    btn.className   = 'option-btn';
    btn.dataset.orig = origIdx;
    btn.style.animationDelay = `${pos * 0.05}s`;
    btn.innerHTML = `
      <span class="option-letter">${LETTERS[pos]}</span>
      <span>${q.options[origIdx]}</span>
    `;
    btn.addEventListener('click', () => handleAnswer(origIdx, btn));
    optionsGrid.appendChild(btn);
  });

  updateStreakBar();

  state.timer = TIMER_MAX;
  timerText.textContent = TIMER_MAX;
  setTimerRing(1);
  timerRing.classList.remove('urgent');

  state.timerInterval = setInterval(() => {
    state.timer--;
    timerText.textContent = state.timer;
    setTimerRing(state.timer / TIMER_MAX);

    if (state.timer <= 8) timerRing.classList.add('urgent');
    if (state.timer === 0) {
      clearInterval(state.timerInterval);
      handleTimeout();
    }
  }, 1000);
}

function handleAnswer(origIdx, clickedBtn) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timerInterval);

  const q       = state.questions[state.current];
  const correct = origIdx === q.answer;
  const elapsed = Math.round((Date.now() - state.startTime) / 1000);
  state.timings.push(elapsed);

  const allBtns = optionsGrid.querySelectorAll('.option-btn');
  allBtns.forEach(btn => {
    btn.disabled = true;
    const o = parseInt(btn.dataset.orig);
    if (o === q.answer) btn.classList.add('correct');
    else if (btn === clickedBtn && !correct) btn.classList.add('wrong');
  });

  state.history.push({
    q: q.q,
    correctAns: q.options[q.answer],
    yourAns: correct ? null : q.options[origIdx],
    wasCorrect: correct,
  });

  if (correct) {
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const pts = 10 + (state.streak > 1 ? (state.streak - 1) * 2 : 0);
    state.score += pts;
    scoreDisplay.textContent = state.score;
    flashFeedback('✅');
    showScorePop(`+${pts}`);
  } else {
    state.streak = 0;
    flashFeedback('❌');
  }

  updateStreakBar();
  setTimeout(nextQuestion, 1100);
}

function handleTimeout() {
  if (state.answered) return;
  state.answered = true;

  const q = state.questions[state.current];
  const allBtns = optionsGrid.querySelectorAll('.option-btn');
  allBtns.forEach(btn => {
    btn.disabled = true;
    if (parseInt(btn.dataset.orig) === q.answer) btn.classList.add('correct');
  });

  state.history.push({
    q: q.q,
    correctAns: q.options[q.answer],
    yourAns: '⏰ Time Out',
    wasCorrect: false,
  });

  state.streak = 0;
  updateStreakBar();
  flashFeedback('⏰');
  setTimeout(nextQuestion, 1200);
}

function nextQuestion() {
  state.current++;
  if (state.current >= TOTAL_Q) {
    showResult();
  } else {
    loadQuestion();
  }
}

function updateStreakBar() {
  if (state.streak >= 2) {
    streakBar.textContent = `🔥 ${state.streak}x Streak! +${(state.streak - 1) * 2} bonus pts`;
  } else {
    streakBar.textContent = '';
  }
}

function flashFeedback(emoji) {
  feedbackFlash.textContent = emoji;
  feedbackFlash.classList.remove('show');
  void feedbackFlash.offsetWidth;
  feedbackFlash.classList.add('show');
  setTimeout(() => feedbackFlash.classList.remove('show'), 700);
}

function showScorePop(text) {
  const el = document.createElement('div');
  el.className = 'score-pop';
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function showResult() {
  showScreen('resultScreen');

  const correct = state.history.filter(h => h.wasCorrect).length;
  const wrong   = TOTAL_Q - correct;
  const avgTime = state.timings.length
    ? Math.round(state.timings.reduce((a, b) => a + b, 0) / state.timings.length)
    : 0;
  const pct     = (correct / TOTAL_Q) * 100;

  // Animate score count up
  animateCount(resultScore, 0, correct, 800);
  rsCorrect.textContent = correct;
  rsWrong.textContent   = wrong;
  rsStreak.textContent  = state.bestStreak;
  rsTime.textContent    = `${avgTime}s`;

  // Title & emoji
  let title, msg, emoji;
  if (pct === 100) {
    title = 'PERFECT! 🎯'; emoji = '🏆';
    msg = 'Flawless! You are a true Trivia Master!';
  } else if (pct >= 80) {
    title = 'Outstanding!'; emoji = '🥇';
    msg = 'Incredible score! You really know your stuff.';
  } else if (pct >= 60) {
    title = 'Well Done!'; emoji = '🥈';
    msg = 'Great performance! A few more rounds and you\'ll be perfect.';
  } else if (pct >= 40) {
    title = 'Not Bad!'; emoji = '🥉';
    msg = 'Decent effort! Keep practicing to improve your score.';
  } else {
    title = 'Keep Trying!'; emoji = '💪';
    msg = 'Don\'t give up! Every expert was once a beginner.';
  }

  resultTitle.textContent = title;
  resultMsg.textContent   = msg;
  trophyIcon.textContent  = emoji;

  // Confetti if good score
  if (pct >= 60) spawnConfetti(pct >= 80 ? 60 : 30);
}

function animateCount(el, from, to, duration) {
  const start = performance.now();
  function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(from + (to - from) * easeOut(p));
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

function spawnConfetti(count) {
  confettiArea.innerHTML = '';
  const colors = ['#7c3aed','#a855f7','#06d6a0','#f59e0b','#3b82f6','#ec4899','#f97316'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: -10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      width: ${Math.random() * 8 + 6}px;
      height: ${Math.random() * 8 + 6}px;
      animation: confettiFall ${Math.random() * 1.5 + 1}s ease ${Math.random() * 0.8}s both;
    `;
    confettiArea.appendChild(p);
  }
}

function showReview() {
  reviewList.innerHTML = '';
  state.history.forEach((h, i) => {
    const div = document.createElement('div');
    div.className = `review-item ${h.wasCorrect ? 'was-correct' : 'was-wrong'}`;
    div.style.animationDelay = `${i * 0.05}s`;
    div.innerHTML = `
      <div class="review-qnum">Question ${i + 1}</div>
      <div class="review-q">${h.q}</div>
      <div class="review-answers">
        <span class="review-tag correct-ans">✅ ${h.correctAns}</span>
        ${!h.wasCorrect ? `<span class="review-tag your-wrong">❌ ${h.yourAns}</span>` : ''}
      </div>
    `;
    reviewList.appendChild(div);
  });
  showScreen('reviewScreen');
}

startBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', () => {
  confettiArea.innerHTML = '';
  startGame();
});
reviewBtn.addEventListener('click', showReview);
backBtn.addEventListener('click', () => showScreen('resultScreen'));

spawnParticles();
showScreen('startScreen');

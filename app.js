const STORAGE_KEY = 'gradeflow-state-v1';
const THEME_KEY = 'gradeflow-theme-v1';

const semesterListEl = document.getElementById('semesterList');
const emptyStateEl = document.getElementById('emptyState');
const totalCreditsInput = document.getElementById('totalCredits');
const addSemesterBtn = document.getElementById('addSemesterBtn');
const floatingAddBtn = document.getElementById('floatingAddBtn');
const quickFill8SemBtn = document.getElementById('quickFill8Sem');
const addSemesterModal = document.getElementById('addSemesterModal');
const addSemesterForm = document.getElementById('addSemesterForm');
const semesterNameInput = document.getElementById('semesterNameInput');
const confirmAddSem = document.getElementById('confirmAddSem');
const themeToggleBtn = document.getElementById('themeToggle');
const resetButton = document.getElementById('resetButton');
const exportCsvBtn = document.getElementById('exportCsv');
const exportPdfBtn = document.getElementById('exportPdf');

// Stats elements
const overallCgpaEl = document.getElementById('overallCgpa');
const avgSgpaEl = document.getElementById('avgSgpa');
const totalCreditsDisplayEl = document.getElementById('totalCreditsDisplay');
const semestersDoneEl = document.getElementById('semestersDone');
const progressPercentEl = document.getElementById('progressPercent');
const progressRingEl = document.getElementById('progressRing');
const trendChartEl = document.getElementById('trendChart');
const insightCardsEl = document.getElementById('insightCards');
const forecastBoxEl = document.getElementById('forecastBox');

const semesterCardTemplate = document.getElementById('semesterCardTemplate');

let semesterSeq = 0;
let state = loadState();

applyTheme(state.theme);
syncInputsFromState();
renderSemesters();
calculateAndUpdate();

function defaultState() {
  return {
    theme: window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
    totalCredits: 160,
    creditsPerSem: 20,
    semesters: [],
  };
}

function createSemester(name) {
  semesterSeq += 1;
  return {
    id: semesterSeq,
    name: name || `Semester ${semesterSeq}`,
    marksObtained: 0,
    totalMarks: 0,
    sgpa: 0,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = defaultState();
      localStorage.setItem(THEME_KEY, fresh.theme);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const merged = { ...defaultState(), ...parsed };
    merged.semesters = Array.isArray(parsed.semesters) ? parsed.semesters : [];
    
    // Hydrate semesterSeq
    if (merged.semesters.length > 0) {
      semesterSeq = Math.max(...merged.semesters.map(s => s.id || 0));
    }
    
    return merged;
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  localStorage.setItem(THEME_KEY, state.theme);
}

function syncInputsFromState() {
  totalCreditsInput.value = state.totalCredits;
  totalCreditsDisplayEl.textContent = state.totalCredits;
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  themeToggleBtn.textContent = theme === 'light' ? 'Dark mode' : 'Light mode';
}

function calculateSgpa(marksObtained, totalMarks) {
  if (!totalMarks || totalMarks <= 0) return 0;
  const percentage = (marksObtained / totalMarks) * 100;
  return Math.min(10, (percentage / 10).toFixed(2));
}

function calculateStats() {
  const semesters = state.semesters.filter(s => s.totalMarks > 0);
  
  const cgpa = semesters.length > 0
    ? (semesters.reduce((sum, s) => sum + parseFloat(s.sgpa), 0) / semesters.length).toFixed(2)
    : 0;
  
  const avgSgpa = semesters.length > 0
    ? (semesters.reduce((sum, s) => sum + parseFloat(s.sgpa), 0) / semesters.length).toFixed(2)
    : 0;
  
  const semestersDone = semesters.length;
  const creditsUsed = semestersDone * state.creditsPerSem;
  const creditsLeft = Math.max(0, state.totalCredits - creditsUsed);
  const progressPercent = state.totalCredits > 0 ? Math.round((creditsUsed / state.totalCredits) * 100) : 0;
  
  return { cgpa, avgSgpa, semestersDone, creditsLeft, progressPercent, semesters };
}

function calculateAndUpdate() {
  const stats = calculateStats();
  
  overallCgpaEl.textContent = stats.cgpa;
  avgSgpaEl.textContent = stats.avgSgpa;
  semestersDoneEl.textContent = stats.semestersDone;
  progressPercentEl.textContent = `${stats.progressPercent}%`;
  progressRingEl.style.background = `conic-gradient(var(--accent-2) ${stats.progressPercent}%, rgba(148,163,184,0.16) 0)`;
  
  // Insights
  renderInsights(stats);
  renderTrendChart(stats.semesters);
  renderForecast(stats);
  
  emptyStateEl.style.display = state.semesters.length ? 'none' : 'block';
  saveState();
}

function renderInsights(stats) {
  const insights = [];
  
  if (stats.cgpa >= 8.5) {
    insights.push({ title: 'Excellent pace', text: '🔥 Distinction territory — keep this momentum!' });
  } else if (stats.cgpa >= 7) {
    insights.push({ title: 'Solid progress', text: '💪 You\'re building a strong CGPA. Keep going!' });
  } else if (stats.cgpa > 0) {
    insights.push({ title: 'Room to improve', text: '📈 Focus on the next semesters to boost your CGPA.' });
  }
  
  if (stats.creditsLeft > 0) {
    insights.push({ title: 'Credits remaining', text: `${stats.creditsLeft} credits left • ${8 - stats.semestersDone} semesters to go` });
  } else {
    insights.push({ title: 'Program complete!', text: '🎓 All semesters done. Final CGPA: ' + stats.cgpa });
  }
  
  insightCardsEl.innerHTML = insights
    .map(i => `<article class="insight-card"><span class="badge">${i.title}</span><strong>${i.text}</strong></article>`)
    .join('');
}

function renderTrendChart(semesters) {
  if (!semesters.length) {
    trendChartEl.innerHTML = '<div style="color:var(--muted); font-size:13px; padding:20px; text-align:center;">Add semesters to see trend</div>';
    return;
  }
  
  const width = 360, height = 160, padding = 18, maxY = 10;
  const points = semesters.map((sem, idx) => ({
    x: padding + (idx * (width - padding * 2)) / Math.max(1, semesters.length - 1),
    y: height - padding - ((sem.sgpa || 0) / maxY) * (height - padding * 2),
    sgpa: sem.sgpa,
  }));
  
  const line = points.map(p => `${p.x},${p.y}`).join(' ');
  
  trendChartEl.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:120px;">
      <line x1="18" y1="18" x2="18" y2="142" stroke="rgba(148,163,184,0.18)" stroke-width="1" />
      <line x1="18" y1="142" x2="342" y2="142" stroke="rgba(148,163,184,0.18)" stroke-width="1" />
      <polyline points="${line}" fill="none" stroke="var(--accent-2)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${points.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="var(--accent)" stroke="var(--accent-2)" stroke-width="2" />`).join('')}
    </svg>
  `;
}

function renderForecast(stats) {
  const remaining = 8 - stats.semestersDone;
  if (remaining <= 0) {
    forecastBoxEl.innerHTML = '<strong>Program complete!</strong> Your final CGPA: ' + stats.cgpa;
    return;
  }
  
  const currentTotal = stats.semesters.reduce((sum, s) => sum + parseFloat(s.sgpa), 0);
  const avgNeeded = (8 * 8.5 - currentTotal) / remaining; // To reach 8.5 CGPA
  
  forecastBoxEl.innerHTML = `
    <div style="font-size:13px;">
      <strong>To reach 8.5 CGPA:</strong><br/>
      Need average ${avgNeeded.toFixed(2)} SGPA in remaining ${remaining} semesters
    </div>
  `;
}

function renderSemesters() {
  const html = state.semesters.map((sem, idx) => {
    const card = semesterCardTemplate.content.cloneNode(true);
    const article = card.querySelector('article');
    article.dataset.semesterId = sem.id;
    
    // Semester name
    const nameInput = card.querySelector('.semester-name-input');
    nameInput.value = sem.name;
    nameInput.addEventListener('change', (e) => {
      const s = state.semesters.find(x => x.id === sem.id);
      if (s) s.name = e.target.value;
      saveState();
    });
    
    // Display SGPA and status
    card.querySelector('.sem-sgpa').textContent = sem.sgpa || '—';
    card.querySelector('.sem-credits').textContent = sem.totalMarks > 0 ? '✓' : '—';
    
    // Marks obtained
    const marksObtainedInput = card.querySelector('.marks-obtained-input');
    if (marksObtainedInput) {
      marksObtainedInput.value = sem.marksObtained || '';
      const updateMarks = () => {
        const s = state.semesters.find(x => x.id === sem.id);
        if (s) {
          s.marksObtained = parseFloat(marksObtainedInput.value) || 0;
          s.sgpa = calculateSgpa(s.marksObtained, s.totalMarks);
          renderSemesters();
          calculateAndUpdate();
        }
      };
      marksObtainedInput.addEventListener('change', updateMarks);
      marksObtainedInput.addEventListener('blur', updateMarks);
    }
    
    // Total marks
    const totalMarksInput = card.querySelector('.total-marks-input');
    if (totalMarksInput) {
      totalMarksInput.value = sem.totalMarks || '';
      const updateTotalMarks = () => {
        const s = state.semesters.find(x => x.id === sem.id);
        if (s) {
          s.totalMarks = parseFloat(totalMarksInput.value) || 0;
          s.sgpa = calculateSgpa(s.marksObtained, s.totalMarks);
          renderSemesters();
          calculateAndUpdate();
        }
      };
      totalMarksInput.addEventListener('change', updateTotalMarks);
      totalMarksInput.addEventListener('blur', updateTotalMarks);
    }
    
    // Remove button
    const removeBtn = card.querySelector('[data-action="remove"]');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        state.semesters = state.semesters.filter(x => x.id !== sem.id);
        renderSemesters();
        calculateAndUpdate();
      });
    }
    
    return card;
  });
  
  semesterListEl.innerHTML = '';
  html.forEach(card => semesterListEl.appendChild(card));
}

// Event listeners
addSemesterBtn.addEventListener('click', () => {
  semesterNameInput.value = `Semester ${state.semesters.length + 1}`;
  addSemesterModal.showModal();
  semesterNameInput.focus();
});

floatingAddBtn.addEventListener('click', () => {
  semesterNameInput.value = `Semester ${state.semesters.length + 1}`;
  addSemesterModal.showModal();
  semesterNameInput.focus();
});

addSemesterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.submitter.id === 'confirmAddSem') {
    const name = (semesterNameInput.value || '').trim() || `Semester ${state.semesters.length + 1}`;
    state.semesters.push(createSemester(name));
    renderSemesters();
    calculateAndUpdate();
  }
  addSemesterModal.close();
});

quickFill8SemBtn.addEventListener('click', () => {
  if (state.semesters.length && !confirm('Replace existing semesters with 8 new ones?')) return;
  state.semesters = [];
  for (let i = 1; i <= 8; i++) {
    state.semesters.push(createSemester(`Semester ${i}`));
  }
  semesterSeq = 8;
  renderSemesters();
  calculateAndUpdate();
});

themeToggleBtn.addEventListener('click', () => {
  applyTheme(state.theme === 'light' ? 'dark' : 'light');
  saveState();
});

totalCreditsInput.addEventListener('change', (e) => {
  state.totalCredits = Math.max(1, parseInt(e.target.value) || 160);
  totalCreditsDisplayEl.textContent = state.totalCredits;
  calculateAndUpdate();
});

resetButton.addEventListener('click', () => {
  if (confirm('Reset all data?')) {
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    semesterSeq = 0;
    applyTheme(state.theme);
    syncInputsFromState();
    renderSemesters();
    calculateAndUpdate();
  }
});

exportCsvBtn.addEventListener('click', () => {
  const stats = calculateStats();
  const rows = [
    ['Semester', 'Marks Obtained', 'Total Marks', 'SGPA'],
    ...stats.semesters.map(s => [s.name, s.marksObtained, s.totalMarks, s.sgpa]),
    [],
    ['Overall CGPA', stats.cgpa],
    ['Avg SGPA', stats.avgSgpa],
    ['Semesters Done', stats.semestersDone + '/8'],
    ['Credits Left', stats.creditsLeft],
  ];
  
  const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gradeflow.csv';
  a.click();
  URL.revokeObjectURL(url);
});

exportPdfBtn.addEventListener('click', () => {
  window.print();
});

// Scroll to target
document.querySelectorAll('[data-scroll-target]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.querySelector(btn.dataset.scrollTarget);
    target?.scrollIntoView({ behavior: 'smooth' });
  });
});

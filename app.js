const STORAGE_KEY = 'gpa-dashboard-state-v1';
const THEME_KEY = 'gpa-dashboard-theme-v1';

const semesterListEl = document.getElementById('semesterList');
const semesterTemplate = document.getElementById('semesterTemplate');
const subjectTemplate = document.getElementById('subjectTemplate');
const emptyStateEl = document.getElementById('emptyState');

const addSemesterBtn = document.getElementById('addSemester');
const addSemesterTopBtn = document.getElementById('addSemesterTop');
const floatingAddSemesterBtn = document.getElementById('floatingAddSemester');
const addSemesterModal = document.getElementById('addSemesterModal');
const addSemesterForm = document.getElementById('addSemesterForm');
const quickSemesterName = document.getElementById('quickSemesterName');
const quickFill8SemBtn = document.getElementById('quickFill8Sem');
const themeToggleBtn = document.getElementById('themeToggle');
const exportPdfBtn = document.getElementById('exportPdf');
const exportExcelBtn = document.getElementById('exportExcel');
const exportShotBtn = document.getElementById('exportShot');
const resetButton = document.getElementById('resetButton');
const resetDialog = document.getElementById('resetDialog');

const totalCreditsInput = document.getElementById('totalCredits');
const finishedCreditsBeforeInput = document.getElementById('finishedCreditsBefore');
const passMarkInput = document.getElementById('passMark');
const scalePresetInput = document.getElementById('scalePreset');
const targetCgpaInput = document.getElementById('targetCgpa');
const futureCreditsInput = document.getElementById('futureCredits');
const expectedSgpaInput = document.getElementById('expectedSgpa');
const attendancePercentInput = document.getElementById('attendancePercent');

const heroPassMarkEl = document.getElementById('heroPassMark');
const overallCgpaEl = document.getElementById('overallCgpa');
const cgpaTagEl = document.getElementById('cgpaTag');
const percentEstimateEl = document.getElementById('percentEstimate');
const percentTagEl = document.getElementById('percentTag');
const creditsFinishedEl = document.getElementById('creditsFinished');
const creditsDoneTagEl = document.getElementById('creditsDoneTag');
const creditsRemainingEl = document.getElementById('creditsRemaining');
const creditsLeftTagEl = document.getElementById('creditsLeftTag');
const progressPercentEl = document.getElementById('progressPercent');
const progressRingEl = document.getElementById('progressRing');
const insightCardsEl = document.getElementById('insightCards');
const trendChartEl = document.getElementById('trendChart');
const gradeDistributionEl = document.getElementById('gradeDistribution');
const plannerOutputEl = document.getElementById('plannerOutput');
const predictionOutputEl = document.getElementById('predictionOutput');

let semesterSeq = 0;
let subjectSeq = 0;

let state = loadState();
let saveTimer = null;

hydrateSequenceFromState(state);
applyTheme(state.theme);
syncInputsFromState();
renderSemesterList();
recalculate();

function defaultState() {
  return {
    theme: window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
    totalCredits: 160,
    finishedBefore: 0,
    passMark: 40,
    scalePreset: 'indian',
    targetCgpa: 8.5,
    futureCredits: 20,
    expectedSgpa: 8.5,
    attendancePercent: 75,
    semesters: [createSemester('Semester 1')],
  };
}

function createSemester(name = '') {
  semesterSeq += 1;
  return {
    id: semesterSeq,
    name: name || `Semester ${semesterSeq}`,
    open: true,
    subjects: [createSubject('')],
  };
}

function createSubject(name = '', marks = '', credits = '') {
  subjectSeq += 1;
  return {
    id: subjectSeq,
    name,
    marks,
    credits,
  };
}

function hydrateSequenceFromState(nextState) {
  semesterSeq = Math.max(0, ...nextState.semesters.map((item) => item.id || 0));
  subjectSeq = Math.max(0, ...nextState.semesters.flatMap((semester) => semester.subjects.map((subject) => subject.id || 0)));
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
    const merged = {
      ...defaultState(),
      ...parsed,
      semesters: Array.isArray(parsed.semesters) && parsed.semesters.length > 0 ? parsed.semesters : defaultState().semesters,
    };

    merged.semesters = merged.semesters.map((semester, index) => ({
      id: semester.id ?? index + 1,
      name: semester.name || `Semester ${index + 1}`,
      open: semester.open !== false,
      subjects: Array.isArray(semester.subjects) && semester.subjects.length > 0
        ? semester.subjects.map((subject) => ({
            id: subject.id ?? Date.now() + Math.random(),
            name: subject.name || '',
            marks: subject.marks ?? '',
            credits: subject.credits ?? '',
          }))
        : [createSubject('')],
    }));

    if (!merged.semesters.length) merged.semesters = [createSemester('Semester 1')];
    return merged;
  } catch {
    return defaultState();
  }
}

function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(THEME_KEY, state.theme);
  }, 120);
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  themeToggleBtn.textContent = theme === 'light' ? 'Dark mode' : 'Light mode';
}

function syncInputsFromState() {
  totalCreditsInput.value = state.totalCredits;
  finishedCreditsBeforeInput.value = state.finishedBefore;
  passMarkInput.value = state.passMark;
  scalePresetInput.value = state.scalePreset;
  targetCgpaInput.value = state.targetCgpa;
  futureCreditsInput.value = state.futureCredits;
  expectedSgpaInput.value = state.expectedSgpa;
  attendancePercentInput.value = state.attendancePercent;
  heroPassMarkEl.textContent = `${state.passMark}%`;
}

function parseNumber(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function gradeBands(preset) {
  return preset === 'cbse'
    ? [
        { threshold: 91, gp: 10, grade: 'A+' },
        { threshold: 81, gp: 9, grade: 'A' },
        { threshold: 71, gp: 8, grade: 'B+' },
        { threshold: 61, gp: 7, grade: 'B' },
        { threshold: 51, gp: 6, grade: 'C+' },
        { threshold: 41, gp: 5, grade: 'C' },
        { threshold: 33, gp: 4, grade: 'D' },
      ]
    : [
        { threshold: 90, gp: 10, grade: 'O' },
        { threshold: 80, gp: 9, grade: 'A+' },
        { threshold: 70, gp: 8, grade: 'A' },
        { threshold: 60, gp: 7, grade: 'B+' },
        { threshold: 50, gp: 6, grade: 'B' },
        { threshold: 45, gp: 5, grade: 'C' },
        { threshold: 40, gp: 4, grade: 'P' },
      ];
}

function gradeInfo(marks, passMark, preset) {
  const numericMarks = clamp(parseNumber(marks), 0, 100);
  if (numericMarks < passMark) {
    return { grade: 'F', gp: 0, band: 'low', label: 'Fail' };
  }

  const band = gradeBands(preset).find((entry) => numericMarks >= entry.threshold) || { gp: 0, grade: 'F' };
  const performanceBand = band.gp >= 9 ? 'high' : band.gp >= 6 ? 'mid' : 'low';
  const label = band.gp >= 9 ? 'Distinction' : band.gp >= 6 ? 'Solid' : 'Pass';
  return { grade: band.grade, gp: band.gp, band: performanceBand, label };
}

function calculateSnapshot() {
  const totalCredits = Math.max(0, parseNumber(state.totalCredits));
  const completedBefore = Math.max(0, parseNumber(state.finishedBefore));
  const passMark = clamp(parseNumber(state.passMark), 1, 100);
  const preset = state.scalePreset;

  let weightedPoints = 0;
  let attemptedCredits = 0;
  let completedCredits = completedBefore;

  const semesterResults = state.semesters.map((semester) => {
    let semesterWeightedPoints = 0;
    let semesterAttemptedCredits = 0;
    let semesterCompletedCredits = 0;
    const gradeCounts = { high: 0, mid: 0, low: 0, fail: 0 };

    const subjects = semester.subjects.map((subject) => {
      const marks = clamp(parseNumber(subject.marks), 0, 100);
      const credits = Math.max(0, parseNumber(subject.credits));
      if (!credits) {
        return {
          ...subject,
          marks,
          credits,
          grade: '—',
          gp: 0,
          band: 'empty',
          label: 'Not counted',
          passed: false,
        };
      }

      const info = gradeInfo(marks, passMark, preset);
      semesterAttemptedCredits += credits;
      semesterWeightedPoints += info.gp * credits;
      if (marks >= passMark) semesterCompletedCredits += credits;

      if (info.band === 'high') gradeCounts.high += 1;
      else if (info.band === 'mid') gradeCounts.mid += 1;
      else if (info.band === 'low') gradeCounts.low += 1;
      else gradeCounts.fail += 1;

      return {
        ...subject,
        marks,
        credits,
        grade: info.grade,
        gp: info.gp,
        band: info.band,
        label: info.label,
        passed: marks >= passMark,
      };
    });

    const sgpa = semesterAttemptedCredits ? semesterWeightedPoints / semesterAttemptedCredits : 0;
    weightedPoints += semesterWeightedPoints;
    attemptedCredits += semesterAttemptedCredits;
    completedCredits += semesterCompletedCredits;

    return {
      id: semester.id,
      name: semester.name?.trim() || `Semester ${semester.id}`,
      open: semester.open !== false,
      subjects,
      sgpa,
      attemptedCredits: semesterAttemptedCredits,
      completedCredits: semesterCompletedCredits,
      gradeCounts,
      performanceBand: sgpa >= 8.5 ? 'high' : sgpa >= 6.5 ? 'mid' : sgpa > 0 ? 'low' : 'empty',
    };
  });

  const cgpa = attemptedCredits ? weightedPoints / attemptedCredits : 0;
  const percentage = cgpa * 9.5;
  const remainingCredits = Math.max(0, totalCredits - completedCredits);
  const progressPercent = totalCredits ? clamp((completedCredits / totalCredits) * 100, 0, 100) : 0;
  const currentPoints = weightedPoints;

  const strongestSemester = semesterResults.reduce((best, item) => (item.sgpa > (best?.sgpa ?? -1) ? item : best), null);
  const weakestSemester = semesterResults.reduce((worst, item) => (item.sgpa < (worst?.sgpa ?? Infinity) && item.attemptedCredits > 0 ? item : worst), null);
  const futureCredits = Math.max(0, parseNumber(state.futureCredits));
  const expectedSgpa = clamp(parseNumber(state.expectedSgpa), 0, 10);
  const predictedFinalCgpa = attemptedCredits + futureCredits
    ? (currentPoints + futureCredits * expectedSgpa) / (attemptedCredits + futureCredits)
    : cgpa;
  const requiredForTarget = Math.max(0, parseNumber(state.targetCgpa));
  const remainingForTarget = Math.max(0, totalCredits - completedCredits);
  const requiredNextSgpa = remainingForTarget
    ? ((requiredForTarget * totalCredits) - currentPoints) / remainingForTarget
    : 0;

  return {
    totalCredits,
    completedBefore,
    passMark,
    cgpa,
    percentage,
    completedCredits,
    remainingCredits,
    progressPercent,
    weightedPoints,
    attemptedCredits,
    semesterResults,
    strongestSemester,
    weakestSemester,
    predictedFinalCgpa,
    requiredNextSgpa,
    remainingForTarget,
  };
}

function semesterCardHTML(semester, result) {
  const statusClass = result.sgpa >= 8.5 ? 'high' : result.sgpa >= 6.5 ? 'mid' : result.sgpa > 0 ? 'low' : 'empty';
  const subtitle = result.attemptedCredits
    ? `${result.sgpa.toFixed(2)} SGPA · ${result.completedCredits} completed credits · ${result.subjects.length} subjects`
    : 'Start adding marks and credits to calculate SGPA.';

  const rows = result.subjects.map((subject, index) => {
    const gradeClass = subject.band === 'high' ? 'grade-high' : subject.band === 'mid' ? 'grade-mid' : subject.band === 'low' ? 'grade-low' : 'grade-empty';
    return `
      <tr data-subject-id="${subject.id}">
        <td class="subject-name-cell">
          <label class="sr-only" for="subject-name-${semester.id}-${subject.id}">Subject name</label>
          <input
            id="subject-name-${semester.id}-${subject.id}"
            class="subject-input"
            data-field="subjectName"
            data-semester-id="${semester.id}"
            data-subject-id="${subject.id}"
            type="text"
            placeholder="Subject name"
            value="${escapeHtml(subject.name || '')}"
          />
        </td>
        <td>
          <label class="sr-only" for="subject-marks-${semester.id}-${subject.id}">Marks</label>
          <input
            id="subject-marks-${semester.id}-${subject.id}"
            class="subject-input"
            data-field="marks"
            data-semester-id="${semester.id}"
            data-subject-id="${subject.id}"
            type="number"
            min="0"
            max="100"
            step="1"
            placeholder="Marks"
            value="${subject.marks}"
          />
        </td>
        <td>
          <label class="sr-only" for="subject-credits-${semester.id}-${subject.id}">Credits</label>
          <input
            id="subject-credits-${semester.id}-${subject.id}"
            class="subject-input"
            data-field="credits"
            data-semester-id="${semester.id}"
            data-subject-id="${subject.id}"
            type="number"
            min="0"
            step="0.5"
            placeholder="Credits"
            value="${subject.credits}"
          />
        </td>
        <td>
          <span class="compact-chip ${gradeClass}">${subject.grade}</span>
        </td>
        <td>
          <button class="mini-btn danger" type="button" data-action="remove-subject" data-semester-id="${semester.id}" data-subject-id="${subject.id}">Remove</button>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <article class="semester-card glass" data-semester-id="${semester.id}" data-open="${semester.open !== false}">
      <div class="semester-header">
        <div class="semester-title">
          <label>
            <span class="sr-only">Semester name</span>
            <input
              class="subject-input semester-name-input"
              data-field="semesterName"
              data-semester-id="${semester.id}"
              type="text"
              value="${escapeHtml(semester.name || `Semester ${semester.id}`)}"
              aria-label="Semester name"
            />
          </label>
          <div class="semester-subtitle" data-semester-subtitle="${semester.id}">${subtitle}</div>
        </div>
        <div class="semester-actions">
          <button class="mini-btn" type="button" data-action="toggle-semester" data-semester-id="${semester.id}" aria-expanded="${semester.open !== false}">
            ${semester.open === false ? 'Expand' : 'Collapse'}
          </button>
          <button class="mini-btn" type="button" data-action="duplicate-semester" data-semester-id="${semester.id}">Copy</button>
          <button class="mini-btn danger" type="button" data-action="remove-semester" data-semester-id="${semester.id}">Remove</button>
        </div>
      </div>

      <div class="semester-body" data-semester-body="${semester.id}">
        <div class="semester-body-inner">
          <table class="editable-table" aria-label="Subjects table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Marks</th>
                <th>Credits</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>

          <div class="semester-footer">
            <div class="footer-stats">
              <div class="footer-stat">
                <span>SGPA</span>
                <strong data-semester-sgpa="${semester.id}">${result.sgpa.toFixed(2)}</strong>
              </div>
              <div class="footer-stat">
                <span>Attempted credits</span>
                <strong data-semester-attempted="${semester.id}">${result.attemptedCredits.toFixed(1).replace(/\.0$/, '')}</strong>
              </div>
              <div class="footer-stat">
                <span>Completed credits</span>
                <strong data-semester-completed="${semester.id}">${result.completedCredits.toFixed(1).replace(/\.0$/, '')}</strong>
              </div>
            </div>
            <div class="subject-actions">
              <button class="btn btn-ghost" type="button" data-action="add-subject" data-semester-id="${semester.id}">+ Add subject</button>
            </div>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderSemesterList() {
  const snapshot = calculateSnapshot();
  semesterListEl.innerHTML = state.semesters.map((semester, index) => semesterCardHTML(semester, snapshot.semesterResults[index] || emptySemesterResult())).join('');
  emptyStateEl.style.display = state.semesters.length ? 'none' : 'block';
  updateSemestersFromSnapshot(snapshot);
  renderSidebar(snapshot);
  saveState();
}

function emptySemesterResult() {
  return {
    sgpa: 0,
    attemptedCredits: 0,
    completedCredits: 0,
    subjects: [],
    performanceBand: 'empty',
  };
}

function updateSemestersFromSnapshot(snapshot) {
  snapshot.semesterResults.forEach((result) => {
    const card = semesterListEl.querySelector(`[data-semester-id="${result.id}"]`);
    if (!card) return;

    card.dataset.open = result.open !== false;
    card.querySelector(`[data-semester-sgpa="${result.id}"]`).textContent = result.sgpa.toFixed(2);
    card.querySelector(`[data-semester-attempted="${result.id}"]`).textContent = result.attemptedCredits.toFixed(1).replace(/\.0$/, '');
    card.querySelector(`[data-semester-completed="${result.id}"]`).textContent = result.completedCredits.toFixed(1).replace(/\.0$/, '');
    card.querySelector(`[data-semester-subtitle="${result.id}"]`).textContent = result.attemptedCredits
      ? `${result.sgpa.toFixed(2)} SGPA · ${result.completedCredits} completed credits · ${result.subjects.length} subjects`
      : 'Start adding marks and credits to calculate SGPA.';

    const toggle = card.querySelector('[data-action="toggle-semester"]');
    if (toggle) {
      toggle.textContent = result.open === false ? 'Expand' : 'Collapse';
      toggle.setAttribute('aria-expanded', String(result.open !== false));
    }

    result.subjects.forEach((subject) => {
      const row = card.querySelector(`[data-subject-id="${subject.id}"]`);
      if (!row) return;
      const chip = row.querySelector('.compact-chip');
      chip.textContent = subject.grade;
      chip.className = `compact-chip ${subject.band === 'high' ? 'grade-high' : subject.band === 'mid' ? 'grade-mid' : subject.band === 'low' ? 'grade-low' : 'grade-empty'}`;
    });

    card.classList.toggle('is-low', result.performanceBand === 'low');
    card.classList.toggle('is-mid', result.performanceBand === 'mid');
    card.classList.toggle('is-high', result.performanceBand === 'high');
  });
}

function renderSidebar(snapshot) {
  heroPassMarkEl.textContent = `${snapshot.passMark}%`;
  overallCgpaEl.textContent = snapshot.cgpa.toFixed(2);
  percentEstimateEl.textContent = `${snapshot.percentage.toFixed(2)}%`;
  creditsFinishedEl.textContent = snapshot.completedCredits.toFixed(1).replace(/\.0$/, '');
  creditsRemainingEl.textContent = snapshot.remainingCredits.toFixed(1).replace(/\.0$/, '');
  progressPercentEl.textContent = `${snapshot.progressPercent.toFixed(0)}%`;

  progressRingEl.style.background = `conic-gradient(var(--accent-2) ${snapshot.progressPercent}%, rgba(148,163,184,0.16) 0)`;

  const cgpaBand = snapshot.cgpa >= 8.5 ? 'distinction territory' : snapshot.cgpa >= 6.5 ? 'steady progress' : snapshot.cgpa > 0 ? 'room to improve' : 'just started';
  cgpaTagEl.textContent = cgpaBand;
  percentTagEl.textContent = snapshot.cgpa ? 'Converted from CGPA' : 'Waiting for data';
  creditsDoneTagEl.textContent = snapshot.completedCredits > 0 ? 'Subjects meeting pass mark' : 'No completed credits yet';
  creditsLeftTagEl.textContent = snapshot.remainingCredits > 0 ? `${snapshot.remainingCredits.toFixed(0)} credits still to go` : 'Program complete';

  renderInsights(snapshot);
  renderTrendChart(snapshot);
  renderGradeDistribution(snapshot);
  renderPlanner(snapshot);
  renderPrediction(snapshot);
}

function renderInsights(snapshot) {
  const insights = [];
  if (snapshot.strongestSemester?.name) {
    insights.push({
      title: 'Strongest semester',
      text: `${snapshot.strongestSemester.name} is leading with ${snapshot.strongestSemester.sgpa.toFixed(2)} SGPA.`,
    });
  }

  insights.push({
    title: 'Next-semester need',
    text: snapshot.remainingForTarget
      ? `You need ${snapshot.requiredNextSgpa.toFixed(2)} SGPA in the remaining ${snapshot.remainingForTarget.toFixed(0)} credits to reach ${state.targetCgpa.toFixed(1)} CGPA.`
      : 'You have no remaining credits left in the target planner.',
  });

  insights.push({
    title: 'Overall momentum',
    text: snapshot.cgpa >= 8.5
      ? 'You’re in distinction territory — keep the momentum strong.'
      : snapshot.cgpa >= 6.5
        ? 'Solid pace. One focused semester can raise the curve nicely.'
        : 'A few high-credit wins can lift this quickly.',
  });

  if (snapshot.weakestSemester?.name) {
    insights.push({
      title: 'Watch point',
      text: `${snapshot.weakestSemester.name} is your lowest recorded semester, so it’s the best candidate for improvement.`,
    });
  }

  insightCardsEl.innerHTML = insights
    .map((insight) => `
      <article class="insight-card">
        <span class="badge">${escapeHtml(insight.title)}</span>
        <strong>${escapeHtml(insight.text)}</strong>
      </article>
    `)
    .join('');
}

function renderTrendChart(snapshot) {
  if (!snapshot.semesterResults.length) {
    trendChartEl.innerHTML = '<div class="empty-state">Add at least one semester to see a GPA trend line.</div>';
    return;
  }

  const width = 360;
  const height = 160;
  const padding = 18;
  const maxY = 10;
  const points = snapshot.semesterResults.map((semester, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(1, snapshot.semesterResults.length - 1);
    const y = height - padding - ((semester.sgpa || 0) / maxY) * (height - padding * 2);
    return { x, y, sgpa: semester.sgpa, name: semester.name };
  });

  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  trendChartEl.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Semester SGPA trend chart">
      <defs>
        <linearGradient id="trendGradient" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stop-color="var(--accent)" />
          <stop offset="100%" stop-color="var(--accent-2)" />
        </linearGradient>
      </defs>
      <line x1="18" y1="18" x2="18" y2="142" stroke="rgba(148,163,184,0.18)" />
      <line x1="18" y1="142" x2="342" y2="142" stroke="rgba(148,163,184,0.18)" />
      <polyline points="${line}" fill="none" stroke="url(#trendGradient)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline>
      ${points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="5" fill="var(--bg-2)" stroke="var(--accent-2)" stroke-width="3" />`).join('')}
    </svg>
    <div class="subtle" style="margin-top:8px;">Higher is better. Empty semesters stay at zero until marks are entered.</div>
  `;
}

function renderGradeDistribution(snapshot) {
  const bands = [
    { key: 'high', label: 'Distinction', color: 'var(--good)' },
    { key: 'mid', label: 'Average', color: 'var(--warning)' },
    { key: 'low', label: 'Low', color: 'var(--danger)' },
    { key: 'fail', label: 'Failed', color: '#f97316' },
  ];

  const totalSubjects = snapshot.semesterResults.reduce((count, semester) => count + semester.subjects.filter((item) => item.credits > 0).length, 0) || 1;
  gradeDistributionEl.innerHTML = bands
    .map((band) => {
      const count = snapshot.semesterResults.reduce((acc, semester) => acc + (semester.gradeCounts[band.key] || 0), 0);
      const percent = (count / totalSubjects) * 100;
      return `
        <div class="distribution-row">
          <div class="sem-meta" style="justify-content:space-between;">
            <span class="label">${band.label}</span>
            <strong>${count}</strong>
          </div>
          <div class="distribution-track"><div class="distribution-fill" style="width:${percent}%; background:${band.color};"></div></div>
        </div>
      `;
    })
    .join('');
}

function renderPlanner(snapshot) {
  const target = clamp(parseNumber(state.targetCgpa), 0, 10);
  const futureCredits = Math.max(0, parseNumber(state.futureCredits));
  const expectedSgpa = clamp(parseNumber(state.expectedSgpa), 0, 10);
  const attendance = clamp(parseNumber(state.attendancePercent), 0, 100);
  const futureResult = snapshot.attemptedCredits + futureCredits
    ? ((snapshot.weightedPoints + futureCredits * expectedSgpa) / (snapshot.attemptedCredits + futureCredits))
    : snapshot.cgpa;

  const required = snapshot.remainingForTarget
    ? snapshot.requiredNextSgpa
    : 0;

  const attendanceText = attendance >= 75 ? 'Attendance is healthy.' : attendance >= 60 ? 'Attendance is workable, but stay sharp.' : 'Attendance needs attention.';

  plannerOutputEl.innerHTML = `
    <div class="planner-metric"><span>Target CGPA</span><strong>${target.toFixed(1)}</strong></div>
    <div class="planner-metric"><span>Required SGPA</span><strong>${snapshot.remainingForTarget ? required.toFixed(2) : '—'}</strong></div>
    <div class="planner-metric"><span>Future credits</span><strong>${futureCredits.toFixed(1).replace(/\.0$/, '')}</strong></div>
    <div class="planner-metric"><span>Expected final CGPA</span><strong>${futureResult.toFixed(2)}</strong></div>
    <div class="planner-metric"><span>Attendance</span><strong>${attendance.toFixed(0)}% · ${attendanceText}</strong></div>
  `;
}

function renderPrediction(snapshot) {
  const strongest = snapshot.strongestSemester;
  const verdict = snapshot.predictedFinalCgpa >= parseNumber(state.targetCgpa)
    ? 'predicted-good'
    : snapshot.predictedFinalCgpa >= Math.max(0, parseNumber(state.targetCgpa) - 0.5)
      ? 'predicted-warning'
      : 'predicted-danger';

  predictionOutputEl.innerHTML = `
    <div class="prediction-line ${verdict}">
      <span>Predicted final CGPA</span>
      <strong>${snapshot.predictedFinalCgpa.toFixed(2)}</strong>
    </div>
    <div class="prediction-line">
      <span>Best semester</span>
      <strong>${strongest?.name ? `${escapeHtml(strongest.name)} (${strongest.sgpa.toFixed(2)})` : 'Add semesters to see a prediction'}</strong>
    </div>
    <div class="prediction-line">
      <span>Motivation</span>
      <strong>${snapshot.cgpa >= 8.5 ? 'Excellent pace — this dashboard likes your numbers.' : snapshot.cgpa >= 6.5 ? 'You’re building a strong base. Keep refining the high-credit subjects.' : 'Small improvements in each semester can move the average a lot.'}</strong>
    </div>
  `;
}

function recalculate() {
  syncInputsToState();
  const snapshot = calculateSnapshot();
  updateSemestersFromSnapshot(snapshot);
  renderSidebar(snapshot);
  emptyStateEl.style.display = state.semesters.length ? 'none' : 'block';
  saveState();
}

function syncInputsToState() {
  state.totalCredits = Math.max(1, parseNumber(totalCreditsInput.value) || 1);
  state.finishedBefore = Math.max(0, parseNumber(finishedCreditsBeforeInput.value));
  state.passMark = clamp(parseNumber(passMarkInput.value), 1, 100);
  state.scalePreset = scalePresetInput.value;
  state.targetCgpa = clamp(parseNumber(targetCgpaInput.value), 0, 10);
  state.futureCredits = Math.max(0, parseNumber(futureCreditsInput.value));
  state.expectedSgpa = clamp(parseNumber(expectedSgpaInput.value), 0, 10);
  state.attendancePercent = clamp(parseNumber(attendancePercentInput.value), 0, 100);
  heroPassMarkEl.textContent = `${state.passMark}%`;
}

function updateStateFromInput(target) {
  const semesterId = Number(target.dataset.semesterId);
  const subjectId = Number(target.dataset.subjectId);
  const semester = state.semesters.find((item) => item.id === semesterId);
  if (!semester) return;

  if (target.dataset.field === 'semesterName') {
    semester.name = target.value;
  }

  if (!subjectId) return;
  const subject = semester.subjects.find((item) => item.id === subjectId);
  if (!subject) return;

  if (target.dataset.field === 'subjectName') subject.name = target.value;
  if (target.dataset.field === 'marks') subject.marks = target.value;
  if (target.dataset.field === 'credits') subject.credits = target.value;
}

function addSemester(name = '') {
  state.semesters.push(createSemester(name || `Semester ${state.semesters.length + 1}`));
  renderSemesterList();
  recalculate();
}

function addSubjectToSemester(semesterId) {
  const semester = state.semesters.find((item) => item.id === semesterId);
  if (!semester) return;
  semester.subjects.push(createSubject(''));
  renderSemesterList();
  recalculate();
}

function duplicateSemester(semesterId) {
  const semester = state.semesters.find((item) => item.id === semesterId);
  if (!semester) return;
  const clone = {
    ...createSemester(`${semester.name} copy`),
    subjects: semester.subjects.map((subject) => ({
      id: ++subjectSeq,
      name: subject.name,
      marks: subject.marks,
      credits: subject.credits,
    })),
  };
  state.semesters.push(clone);
  renderSemesterList();
  recalculate();
}

function removeSemester(semesterId) {
  state.semesters = state.semesters.filter((item) => item.id !== semesterId);
  if (!state.semesters.length) state.semesters = [createSemester('Semester 1')];
  renderSemesterList();
  recalculate();
}

function removeSubject(semesterId, subjectId) {
  const semester = state.semesters.find((item) => item.id === semesterId);
  if (!semester) return;
  semester.subjects = semester.subjects.filter((subject) => subject.id !== subjectId);
  if (!semester.subjects.length) semester.subjects = [createSubject('')];
  renderSemesterList();
  recalculate();
}

function toggleSemester(semesterId) {
  const semester = state.semesters.find((item) => item.id === semesterId);
  if (!semester) return;
  semester.open = !semester.open;
  const card = semesterListEl.querySelector(`[data-semester-id="${semesterId}"]`);
  if (card) {
    card.dataset.open = semester.open;
    const body = card.querySelector('[data-semester-body]');
    body.style.display = semester.open ? 'grid' : 'grid';
  }
  renderSemesterList();
}

function onSemesterListClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const semesterId = Number(button.dataset.semesterId);
  const subjectId = Number(button.dataset.subjectId);

  switch (button.dataset.action) {
    case 'add-subject':
      addSubjectToSemester(semesterId);
      break;
    case 'remove-subject':
      removeSubject(semesterId, subjectId);
      break;
    case 'remove-semester':
      removeSemester(semesterId);
      break;
    case 'duplicate-semester':
      duplicateSemester(semesterId);
      break;
    case 'toggle-semester':
      toggleSemester(semesterId);
      break;
    default:
      break;
  }
}

semesterListEl.addEventListener('click', onSemesterListClick);
semesterListEl.addEventListener('input', (event) => {
  const target = event.target.closest('[data-field]');
  if (!target) return;
  updateStateFromInput(target);
  recalculate();
});

[totalCreditsInput, finishedCreditsBeforeInput, passMarkInput, scalePresetInput, targetCgpaInput, futureCreditsInput, expectedSgpaInput, attendancePercentInput].forEach((input) => {
  input.addEventListener('input', () => {
    syncInputsToState();
    recalculate();
  });
  input.addEventListener('change', () => {
    syncInputsToState();
    recalculate();
  });
});

[addSemesterBtn, addSemesterTopBtn].forEach((button) => {
  button.addEventListener('click', () => addSemester());
});

// Floating action opens the quick-add modal
if (floatingAddSemesterBtn) {
  floatingAddSemesterBtn.addEventListener('click', () => {
    try {
      if (addSemesterModal?.showModal) {
        quickSemesterName.value = '';
        addSemesterModal.showModal();
        quickSemesterName.focus();
      } else {
        const name = prompt('Add semester name', 'Semester ' + (state.semesters.length + 1));
        if (name) addSemester(name);
      }
    } catch (e) {
      const name = prompt('Add semester name', 'Semester ' + (state.semesters.length + 1));
      if (name) addSemester(name);
    }
  });
}

if (addSemesterForm) {
  addSemesterForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const submitter = ev.submitter && ev.submitter.id ? ev.submitter.id : null;
    if (submitter === 'confirmAddSemester') {
      const name = (quickSemesterName.value || '').trim();
      addSemester(name || `Semester ${state.semesters.length + 1}`);
    }
    try { addSemesterModal.close(); } catch (e) { /* ignore */ }
  });
}

// Quick-fill 8-semester structure for B.Tech
if (quickFill8SemBtn) {
  quickFill8SemBtn.addEventListener('click', () => {
    if (state.semesters.length > 1 && !confirm('This will replace your current semesters with a new 8-semester B.Tech structure. Continue?')) {
      return;
    }
    state.semesters = [];
    for (let i = 1; i <= 8; i++) {
      state.semesters.push(createSemester(`Semester ${i}`));
    }
    renderSemesterList();
    recalculate();
    window.scrollTo({ top: 300, behavior: 'smooth' });
  });
}

themeToggleBtn.addEventListener('click', () => {
  applyTheme(state.theme === 'light' ? 'dark' : 'light');
  saveState();
});

exportPdfBtn.addEventListener('click', () => window.print());
exportExcelBtn.addEventListener('click', exportAsCsv);
exportShotBtn.addEventListener('click', exportSummaryImage);

resetButton.addEventListener('click', () => resetDialog.showModal());
resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue === 'default') {
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    hydrateSequenceFromState(state);
    applyTheme(state.theme);
    syncInputsFromState();
    renderSemesterList();
    recalculate();
  }
});

document.querySelectorAll('[data-scroll-target]').forEach((button) => {
  button.addEventListener('click', () => {
    const target = document.querySelector(button.dataset.scrollTarget);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && resetDialog.open) {
    resetDialog.close('cancel');
  }
});

function exportAsCsv() {
  const snapshot = calculateSnapshot();
  const rows = [
    ['Semester', 'Subject', 'Marks', 'Credits', 'Grade', 'Passed'],
    ...state.semesters.flatMap((semester, index) => {
      const result = snapshot.semesterResults[index];
      return result.subjects.map((subject) => [semester.name, subject.name, subject.marks, subject.credits, subject.grade, subject.passed ? 'Yes' : 'No']);
    }),
    [],
    ['Overall CGPA', snapshot.cgpa.toFixed(2)],
    ['Estimated %', snapshot.percentage.toFixed(2)],
    ['Credits completed', snapshot.completedCredits],
    ['Credits remaining', snapshot.remainingCredits],
  ];

  const csv = rows.map((row) => row.map((item) => `"${String(item ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  downloadBlob(csv, 'academic-dashboard.csv', 'text/csv;charset=utf-8');
}

function exportSummaryImage() {
  const snapshot = calculateSnapshot();
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-2').trim() || '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(120, 100, 1480, 100);
  gradient.addColorStop(0, '#7c3aed');
  gradient.addColorStop(1, '#38bdf8');

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 56px Inter, sans-serif';
  ctx.fillText('Academic Dashboard Snapshot', 120, 120);
  ctx.fillStyle = 'rgba(229,237,248,0.74)';
  ctx.font = '500 24px Inter, sans-serif';
  ctx.fillText('Indian CGPA progress summary', 120, 166);

  const cards = [
    ['CGPA', snapshot.cgpa.toFixed(2)],
    ['Estimated %', `${snapshot.percentage.toFixed(2)}%`],
    ['Completed credits', String(snapshot.completedCredits)],
    ['Remaining credits', String(snapshot.remainingCredits)],
  ];

  cards.forEach((card, index) => {
    const x = 120 + (index % 2) * 350;
    const y = 240 + Math.floor(index / 2) * 160;
    roundedRect(ctx, x, y, 300, 120, 28, 'rgba(255,255,255,0.08)', 'rgba(148,163,184,0.18)');
    ctx.fillStyle = 'rgba(229,237,248,0.72)';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText(card[0], x + 24, y + 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 36px Inter, sans-serif';
    ctx.fillText(card[1], x + 24, y + 86);
  });

  const ringX = 1080;
  const ringY = 260;
  drawRing(ctx, ringX, ringY, 150, snapshot.progressPercent, gradient);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px Inter, sans-serif';
  ctx.fillText(`${snapshot.progressPercent.toFixed(0)}%`, ringX - 34, ringY + 12);
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillStyle = 'rgba(229,237,248,0.76)';
  ctx.fillText('Program progress', ringX - 72, ringY + 48);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '700 30px Inter, sans-serif';
  ctx.fillText('Semester trend', 120, 650);

  const chartY = 690;
  const chartWidth = 1360;
  const chartHeight = 210;
  roundedRect(ctx, 120, chartY, chartWidth, chartHeight, 28, 'rgba(255,255,255,0.05)', 'rgba(148,163,184,0.15)');
  if (snapshot.semesterResults.length > 0) {
    const points = snapshot.semesterResults.map((semester, index) => ({
      x: 160 + (index * (chartWidth - 80)) / Math.max(1, snapshot.semesterResults.length - 1),
      y: chartY + chartHeight - 34 - (semester.sgpa / 10) * (chartHeight - 60),
    }));
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    points.forEach((point, index) => {
      if (!index) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
  }

  downloadCanvas(canvas, 'academic-dashboard-snapshot.png');
}

function drawRing(ctx, x, y, radius, progress, gradient) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();

  ctx.strokeStyle = 'rgba(148,163,184,0.18)';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(x, y, radius - 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = gradient;
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, radius - 18, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress) / 100);
  ctx.stroke();
}

function roundedRect(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function downloadBlob(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadCanvas(canvas, fileName) {
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

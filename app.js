const jdInput = document.querySelector("#jobInput");
const analyzeButton = document.querySelector("#analyzeButton");
const analyzeTop = document.querySelector("#analyzeTop");
const clearButton = document.querySelector("#clearButton");
const loadSample = document.querySelector("#loadSample");
const wordCount = document.querySelector("#wordCount");
const requirementsList = document.querySelector("#requirementsList");
const keywordCloud = document.querySelector("#keywordCloud");
const keywordCount = document.querySelector("#keywordCount");
const dimensionCount = document.querySelector("#dimensionCount");
const dimensionStrip = document.querySelector("#dimensionStrip");
const fitScore = document.querySelector("#fitScore");
const questionList = document.querySelector("#questionList");
const tabs = [...document.querySelectorAll(".tab")];
const regenerateButton = document.querySelector("#regenerateButton");
const modeButtons = [...document.querySelectorAll(".mode-button")];
const practiceMode = document.querySelector("#practiceMode");
const currentPrompt = document.querySelector("#currentPrompt");
const promptIndex = document.querySelector("#promptIndex");
const targetKeywords = document.querySelector("#targetKeywords");
const answerInput = document.querySelector("#answerInput");
const scoreAnswer = document.querySelector("#scoreAnswer");
const nextPrompt = document.querySelector("#nextPrompt");
const answerScore = document.querySelector("#answerScore");
const feedbackText = document.querySelector("#feedbackText");
const coverageBar = document.querySelector("#coverageBar");
const structureBar = document.querySelector("#structureBar");
const evidenceBar = document.querySelector("#evidenceBar");

const sampleJD = `Senior Frontend Engineer - AI Productivity Platform

We are looking for a Senior Frontend Engineer to build polished user experiences for an AI-powered workflow product. You will work with product design, backend engineers, and data teams to ship features from ambiguous requirements through production.

Responsibilities:
- Build responsive React and TypeScript interfaces with strong accessibility and performance.
- Translate complex user workflows into simple product interactions.
- Integrate REST and GraphQL APIs, handle streaming AI responses, and collaborate on data contracts.
- Improve testing coverage with unit, integration, and end-to-end tests.
- Mentor engineers and participate in design reviews, code reviews, and technical planning.

Requirements:
- 5+ years of frontend engineering experience with React, TypeScript, CSS, and modern browser APIs.
- Strong knowledge of component architecture, state management, performance optimization, and accessibility.
- Experience with Next.js, Vite, Playwright, Vitest, or similar tooling.
- Comfortable debugging production issues, reading API logs, and communicating tradeoffs clearly.
- Bonus: experience with AI products, prompt workflows, analytics, or B2B SaaS.
`;

const keywordCatalog = [
  ["react", "React", "frontend"],
  ["typescript", "TypeScript", "frontend"],
  ["javascript", "JavaScript", "frontend"],
  ["css", "CSS", "frontend"],
  ["html", "HTML", "frontend"],
  ["accessibility", "Accessibility", "product"],
  ["performance", "Performance", "product"],
  ["next.js", "Next.js", "frontend"],
  ["vite", "Vite", "frontend"],
  ["vue", "Vue", "frontend"],
  ["angular", "Angular", "frontend"],
  ["node", "Node.js", "backend"],
  ["python", "Python", "backend"],
  ["java", "Java", "backend"],
  ["go", "Go", "backend"],
  ["spring", "Spring", "backend"],
  ["rest", "REST API", "backend"],
  ["graphql", "GraphQL", "backend"],
  ["sql", "SQL", "data"],
  ["postgres", "PostgreSQL", "data"],
  ["mysql", "MySQL", "data"],
  ["redis", "Redis", "data"],
  ["aws", "AWS", "cloud"],
  ["gcp", "Google Cloud", "cloud"],
  ["azure", "Azure", "cloud"],
  ["docker", "Docker", "devops"],
  ["kubernetes", "Kubernetes", "devops"],
  ["ci/cd", "CI/CD", "devops"],
  ["playwright", "Playwright", "testing"],
  ["cypress", "Cypress", "testing"],
  ["vitest", "Vitest", "testing"],
  ["jest", "Jest", "testing"],
  ["unit test", "Unit Testing", "testing"],
  ["e2e", "E2E Testing", "testing"],
  ["ai", "AI Products", "ai"],
  ["llm", "LLM", "ai"],
  ["machine learning", "Machine Learning", "ai"],
  ["analytics", "Analytics", "data"],
  ["saas", "SaaS", "domain"],
  ["security", "Security", "security"],
  ["privacy", "Privacy", "security"],
  ["mentor", "Mentoring", "leadership"],
  ["code review", "Code Review", "leadership"],
  ["stakeholder", "Stakeholder Communication", "communication"],
  ["tradeoff", "Tradeoff Communication", "communication"],
];

const state = {
  analysis: null,
  activeTab: "interview",
  practiceMode: "interview",
  promptCursor: 0,
};

function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function splitSentences(text) {
  return text
    .replace(/\r/g, "")
    .split(/\n+|(?<=[.!?])\s+/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter((line) => line.length > 12);
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function includesAny(line, terms) {
  const lower = line.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

function extractRole(text) {
  const firstLine = text
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 3 && line.length < 90);
  const explicit = text.match(/(?:role|title|position)\s*[:\-]\s*([^\n.]+)/i);
  return (explicit?.[1] || firstLine || "Target Role").replace(/\s+/g, " ").trim();
}

function extractSeniority(text) {
  const lower = normalize(text);
  const years = lower.match(/(\d+)\+?\s*(?:years|yrs)/);
  const level = lower.match(/\b(intern|junior|mid-level|middle|senior|staff|principal|lead|manager)\b/);
  return {
    label: level ? level[1].replace(/^\w/, (char) => char.toUpperCase()) : "Not specified",
    years: years ? `${years[1]}+ years` : "Not specified",
  };
}

function extractKeywords(text) {
  const lower = normalize(text);
  const found = keywordCatalog
    .filter(([needle]) => lower.includes(needle))
    .map(([, label, group]) => ({ label, group, count: lower.split(label.toLowerCase()).length - 1 || 1 }));

  const capitalizedTerms = [...text.matchAll(/\b[A-Z][A-Za-z0-9+#./-]{1,}(?:\s[A-Z][A-Za-z0-9+#./-]{1,})?\b/g)]
    .map((match) => match[0])
    .filter((term) => !["We", "You", "Responsibilities", "Requirements", "Bonus"].includes(term))
    .slice(0, 12)
    .map((label) => ({ label, group: "detected", count: 1 }));

  const merged = [...found, ...capitalizedTerms].reduce((map, item) => {
    const key = item.label.toLowerCase();
    if (!map.has(key)) map.set(key, item);
    return map;
  }, new Map());

  return [...merged.values()].slice(0, 28);
}

function classifyRequirements(sentences) {
  const buckets = [
    {
      key: "Responsibilities",
      terms: ["build", "ship", "own", "design", "develop", "collaborate", "integrate", "improve", "translate"],
      fallback: "What the role expects you to do day to day.",
    },
    {
      key: "Technical Skills",
      terms: ["react", "typescript", "java", "python", "sql", "api", "cloud", "docker", "testing", "architecture", "performance"],
      fallback: "Tools, languages, platforms, and engineering concepts.",
    },
    {
      key: "Product and Domain",
      terms: ["user", "workflow", "product", "saas", "ai", "analytics", "customer", "business", "domain"],
      fallback: "Business context and user problems behind the role.",
    },
    {
      key: "Collaboration",
      terms: ["communicat", "mentor", "review", "stakeholder", "team", "lead", "planning", "tradeoff"],
      fallback: "How the candidate works with others and explains decisions.",
    },
    {
      key: "Assessment Signals",
      terms: ["debug", "test", "interview", "case", "exercise", "production", "coverage", "quality"],
      fallback: "Likely evidence interviewers will look for.",
    },
  ];

  return buckets.map((bucket) => {
    const matches = sentences.filter((line) => includesAny(line, bucket.terms)).slice(0, 5);
    return {
      name: bucket.key,
      items: matches.length ? matches : [bucket.fallback],
      weight: matches.length,
    };
  });
}

function buildQuestions(analysis) {
  const role = analysis.role;
  const keywords = analysis.keywords.map((item) => item.label);
  const top = keywords.slice(0, 6);
  const primary = top[0] || "the core technology";
  const secondary = top[1] || "the product requirements";
  const domain = top[2] || "the business context";

  return {
    interview: [
      `Walk me through a project that proves you can succeed as a ${role}. What was your role, what tradeoffs did you make, and what changed after launch?`,
      `Explain your approach to ${primary}. How would you make the implementation maintainable for a growing team?`,
      `Describe a production issue you debugged. How did you isolate the cause, communicate status, and prevent recurrence?`,
      `How do you collaborate with product, design, and backend partners when requirements are ambiguous?`,
      `Which parts of this job description are your strongest match, and which would you ramp up on first?`,
    ],
    written: [
      `Design a 30-day preparation plan for this role. Include topics, practice tasks, and measurable checkpoints.`,
      `Write a concise technical note explaining how you would evaluate quality for a feature involving ${primary} and ${secondary}.`,
      `Given a slow user workflow, list the signals you would inspect, likely root causes, and the first three fixes you would try.`,
      `Create a test strategy for a feature in this role. Include unit, integration, and end-to-end coverage.`,
      `Summarize the role requirements into must-have, should-have, and bonus qualifications.`,
    ],
    scenario: [
      `A feature is due tomorrow, but the API contract is still changing. What do you do in the next two hours?`,
      `A stakeholder asks for a shortcut that may hurt ${domain}. How do you frame the tradeoff and recommend a path?`,
      `Your teammate proposes a complex architecture for ${primary}. How do you review it constructively?`,
      `Interviewers ask you to solve a practical task with unfamiliar tooling. How do you stay effective?`,
      `You join this team and find low test coverage. What do you improve first and why?`,
    ],
  };
}

function analyzeJD() {
  const text = jdInput.value.trim();
  if (!text) {
    jdInput.classList.remove("shake");
    void jdInput.offsetWidth;
    jdInput.classList.add("shake");
    return;
  }

  const sentences = splitSentences(text);
  const role = extractRole(text);
  const seniority = extractSeniority(text);
  const keywords = extractKeywords(text);
  const dimensions = classifyRequirements(sentences);
  const questions = buildQuestions({ role, keywords });
  const score = Math.min(96, Math.max(42, 48 + keywords.length * 2 + dimensions.reduce((sum, item) => sum + item.weight, 0) * 3));

  state.analysis = { role, seniority, keywords, dimensions, questions, score };
  state.promptCursor = 0;
  renderAnalysis();
  renderQuestions();
  renderCurrentPrompt();
}

function renderAnalysis() {
  const { seniority, keywords, dimensions, score } = state.analysis;
  fitScore.textContent = score;
  fitScore.style.background = `radial-gradient(circle at center, #fff 56%, transparent 58%), conic-gradient(var(--accent) ${score * 3.6}deg, #dce5d8 0deg)`;
  dimensionCount.textContent = `${dimensions.length} found`;
  keywordCount.textContent = `${keywords.length} terms`;

  const stripData = [
    ["Level", seniority.label],
    ["Experience", seniority.years],
    ["Skills", keywords.filter((item) => item.group !== "detected").length],
    ["Signals", dimensions.reduce((sum, item) => sum + item.weight, 0)],
    ["Score", `${score}/100`],
  ];

  dimensionStrip.innerHTML = stripData
    .map(([label, value]) => `<div class="dimension-item fade-in"><strong>${value}</strong><span>${label}</span></div>`)
    .join("");

  requirementsList.className = "requirements-list";
  requirementsList.innerHTML = dimensions
    .map(
      (dimension) => `
        <article class="requirement-group fade-in">
          <h4>${dimension.name}</h4>
          <ul>${dimension.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </article>
      `,
    )
    .join("");

  keywordCloud.className = "keyword-cloud";
  keywordCloud.innerHTML = keywords
    .map((item, index) => `<span class="keyword-chip ${index < 6 ? "hot" : ""}">${escapeHtml(item.label)}</span>`)
    .join("");
}

function renderQuestions() {
  const questions = state.analysis?.questions?.[state.activeTab] || [];
  questionList.className = "question-list";
  questionList.innerHTML = questions.map((question) => `<li class="fade-in">${escapeHtml(question)}</li>`).join("");
}

function getPracticePrompts() {
  if (!state.analysis) return [];
  return state.analysis.questions[state.practiceMode] || state.analysis.questions.interview;
}

function renderCurrentPrompt() {
  const prompts = getPracticePrompts();
  if (!prompts.length) {
    currentPrompt.textContent = "Run an analysis to start a simulation.";
    promptIndex.textContent = "0 / 0";
    targetKeywords.textContent = "No target terms yet";
    return;
  }

  const index = state.promptCursor % prompts.length;
  currentPrompt.textContent = prompts[index];
  promptIndex.textContent = `${index + 1} / ${prompts.length}`;
  const targets = state.analysis.keywords.slice(0, 4).map((item) => item.label).join(", ");
  targetKeywords.textContent = targets ? `Targets: ${targets}` : "Use role-specific evidence";
}

function evaluateAnswer() {
  if (!state.analysis) {
    feedbackText.textContent = "Analyze a job description before evaluating answers.";
    return;
  }

  const answer = answerInput.value.trim();
  if (!answer) {
    answerInput.classList.remove("shake");
    void answerInput.offsetWidth;
    answerInput.classList.add("shake");
    return;
  }

  const lower = normalize(answer);
  const targetTerms = state.analysis.keywords.slice(0, 10).map((item) => item.label.toLowerCase());
  const matched = targetTerms.filter((term) => lower.includes(term.toLowerCase()));
  const coverage = targetTerms.length ? Math.round((matched.length / targetTerms.length) * 100) : 45;
  const structureSignals = ["first", "second", "because", "tradeoff", "result", "impact", "measure", "example", "therefore"];
  const structure = Math.min(100, 35 + structureSignals.filter((term) => lower.includes(term)).length * 10 + Math.min(25, countWords(answer) / 4));
  const evidenceSignals = ["%", "users", "latency", "revenue", "reduced", "increased", "launched", "measured", "production", "customers"];
  const evidence = Math.min(100, 25 + evidenceSignals.filter((term) => lower.includes(term)).length * 12 + (/\d/.test(answer) ? 12 : 0));
  const finalScore = Math.round(coverage * 0.38 + structure * 0.32 + evidence * 0.3);

  setProgress(coverageBar, coverage);
  setProgress(structureBar, structure);
  setProgress(evidenceBar, evidence);
  answerScore.textContent = finalScore;
  feedbackText.textContent = buildFeedback(finalScore, matched, targetTerms);
}

function setProgress(element, value) {
  const normalizedValue = Math.round(Math.max(0, Math.min(100, value)));
  element.value = normalizedValue;
  element.setAttribute("value", String(normalizedValue));
  element.setAttribute("aria-valuenow", String(normalizedValue));
}

function buildFeedback(score, matched, targets) {
  const missing = targets.filter((term) => !matched.includes(term)).slice(0, 4);
  if (score >= 82) {
    return `Strong answer. You covered role-specific language, gave structure, and included evidence. Tighten it further by naming the decision criteria and connecting impact to the job goals.`;
  }
  if (score >= 62) {
    return `Promising answer. Add sharper examples, measurable outcomes, and more of the target terms${missing.length ? ` such as ${missing.join(", ")}` : ""}.`;
  }
  return `This needs more interview evidence. Use a clear situation-action-result structure, include concrete metrics, and address key terms${missing.length ? ` such as ${missing.join(", ")}` : ""}.`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function updateWordCount() {
  wordCount.textContent = `${countWords(jdInput.value)} words`;
}

function setTab(tab) {
  state.activeTab = tab;
  tabs.forEach((button) => button.classList.toggle("active", button.dataset.tab === tab));
  if (state.analysis) renderQuestions();
}

function setMode(mode) {
  state.practiceMode = mode;
  state.promptCursor = 0;
  practiceMode.textContent = mode === "interview" ? "Interview" : "Written";
  modeButtons.forEach((button) => button.classList.toggle("active", button.dataset.mode === mode));
  answerInput.value = "";
  answerScore.textContent = "--";
  feedbackText.textContent = "Answer feedback will appear here after evaluation.";
  setProgress(coverageBar, 0);
  setProgress(structureBar, 0);
  setProgress(evidenceBar, 0);
  renderCurrentPrompt();
}

jdInput.addEventListener("input", updateWordCount);
analyzeButton.addEventListener("click", analyzeJD);
analyzeTop.addEventListener("click", analyzeJD);
regenerateButton.addEventListener("click", () => {
  if (state.analysis) {
    state.analysis.questions = buildQuestions(state.analysis);
    renderQuestions();
    renderCurrentPrompt();
  }
});

loadSample.addEventListener("click", () => {
  jdInput.value = sampleJD;
  updateWordCount();
  analyzeJD();
});

clearButton.addEventListener("click", () => {
  jdInput.value = "";
  updateWordCount();
  jdInput.focus();
});

tabs.forEach((button) => button.addEventListener("click", () => setTab(button.dataset.tab)));
modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
scoreAnswer.addEventListener("click", evaluateAnswer);
nextPrompt.addEventListener("click", () => {
  const prompts = getPracticePrompts();
  if (!prompts.length) return;
  state.promptCursor = (state.promptCursor + 1) % prompts.length;
  answerInput.value = "";
  renderCurrentPrompt();
});

updateWordCount();

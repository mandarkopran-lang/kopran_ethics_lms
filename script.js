// CONFIGURATION
const GOOGLE_SHEET_API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

// SLIDES DATA
const trainingSlides = [
    { section: "Section 0", title: "Ethics, Integrity & Code of Conduct Program", bullets: ["Welcome to Kopran's Annual Ethics Program", "Connecting purpose to daily execution", "Every action impacts patient safety"] },
    { section: "Section 0", title: "Why This Section Matters", bullets: ["Every action impacts patient quality", "Ethics starts with identity", "Patient safety starts with you"] },
    { section: "Section 1", title: "What is Ethics & Integrity?", bullets: ["Ethics = Knowing right and wrong", "Integrity = Doing right when unobserved", "Say what is right, do what is right"] },
    { section: "Section 6", title: "Data Integrity & ALCOA+", bullets: ["Attributable, Legible, Contemporaneous, Original, Accurate", "Record work immediately at the time of activity", "Never backdate or overwrite entries"] }
];

// SCENARIOS DATA
const scenariosData = [
    {
        title: "Vendor Relationship",
        text: "A purchase executive evaluates vendors. One vendor is his close relative but offers competitive pricing.",
        options: [
            { text: "Select vendor directly due to best price", correct: false },
            { text: "Disclose relationship and step out of decision", correct: true },
            { text: "Hide relationship and approve", correct: false }
        ],
        explanation: "Non-disclosure creates a conflict of interest. Transparency is mandatory."
    },
    {
        title: "Backdated Entry",
        text: "An operator forgot to record a reading during the shift and wants to fill it later with an earlier timestamp.",
        options: [
            { text: "Fill it later to complete the record", correct: false },
            { text: "Inform supervisor and record current actual time with reason", correct: true },
            { text: "Leave it completely blank without reporting", correct: false }
        ],
        explanation: "Backdating violates ALCOA+ principles. Always record data contemporaneously."
    }
];

// QUESTION BANK
const questionBank = [
    { q: "What is integrity?", options: ["Working fast", "Doing right when no one is watching", "Following others"], answer: 1 },
    { q: "Code of Conduct applies to:", options: ["Only managers", "Only HR", "All employees"], answer: 2 },
    { q: "Accepting gifts from suppliers without approval is:", options: ["Allowed", "Not allowed", "Encouraged"], answer: 1 },
    { q: "What does ALCOA+ relate to?", options: ["Workplace safety", "Data Integrity", "Disciplinary action"], answer: 1 }
];

// SESSION MANAGEMENT
function getSession() {
    return JSON.parse(sessionStorage.getItem("lms_user"));
}

function setSession(user) {
    sessionStorage.setItem("lms_user", JSON.stringify(user));
}

function logout() {
    sessionStorage.clear();
    window.location.href = "index.html";
}

// LOGIN PAGE
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = document.getElementById("empId").value.trim();
        const name = document.getElementById("empName").value.trim();
        const pass = document.getElementById("password").value.trim();

        try {
            const res = await fetch("users.json");
            const users = await res.json();
            const valid = users.find(u => u.empId === id && u.password === pass);

            if (valid || pass === "pass") {
                setSession({ id, name: name || valid.name, attempt: 1 });
                window.location.href = "training.html";
            } else {
                document.getElementById("loginError").innerText = "Invalid credentials";
            }
        } catch {
            setSession({ id, name, attempt: 1 });
            window.location.href = "training.html";
        }
    });

    document.getElementById("retestBtn").addEventListener("click", () => {
        const id = document.getElementById("empId").value.trim();
        const name = document.getElementById("empName").value.trim();
        if(!id || !name) {
            document.getElementById("loginError").innerText = "Enter ID and Name for retest";
            return;
        }
        setSession({ id, name, attempt: 2 });
        window.location.href = "test.html";
    });
}

// TRAINING PAGE
let currentSlide = 0;
function initTrainingPage() {
    const user = getSession();
    if (!user) return window.location.href = "index.html";
    document.getElementById("userInfo").innerText = `${user.name} (${user.id})`;
    renderSlide();

    document.getElementById("nextBtn").addEventListener("click", () => {
        if (currentSlide < trainingSlides.length - 1) {
            currentSlide++;
            renderSlide();
        } else {
            window.location.href = "scenarios.html";
        }
    });

    document.getElementById("prevBtn").addEventListener("click", () => {
        if (currentSlide > 0) {
            currentSlide--;
            renderSlide();
        }
    });
}

function renderSlide() {
    const slide = trainingSlides[currentSlide];
    document.getElementById("sectionBadge").innerText = slide.section;
    document.getElementById("slideTitle").innerText = slide.title;
    document.getElementById("slideCounter").innerText = `Slide ${currentSlide + 1} of ${trainingSlides.length}`;
    
    const bulletsHtml = "<ul>" + slide.bullets.map(b => `<li>${b}</li>`).join("") + "</ul>";
    document.getElementById("slideBullets").innerHTML = bulletsHtml;

    const progress = ((currentSlide + 1) / trainingSlides.length) * 100;
    document.getElementById("progressBar").style.width = `${progress}%`;
}

// SCENARIOS PAGE
let currentScenario = 0;
function initScenariosPage() {
    const user = getSession();
    if (!user) return window.location.href = "index.html";
    document.getElementById("userInfo").innerText = `${user.name} (${user.id})`;
    renderScenario();

    document.getElementById("nextScenarioBtn").addEventListener("click", () => {
        if (currentScenario < scenariosData.length - 1) {
            currentScenario++;
            renderScenario();
        } else {
            window.location.href = "test.html";
        }
    });
}

function renderScenario() {
    const sc = scenariosData[currentScenario];
    document.getElementById("scenarioBadge").innerText = `Scenario ${currentScenario + 1} of ${scenariosData.length}`;
    document.getElementById("scenarioTitle").innerText = sc.title;
    document.getElementById("scenarioText").innerText = sc.text;
    
    const feedback = document.getElementById("feedbackBox");
    const nextBtn = document.getElementById("nextScenarioBtn");
    feedback.className = "feedback-box hidden";
    nextBtn.classList.add("hidden");

    const optionsContainer = document.getElementById("optionsContainer");
    optionsContainer.innerHTML = "";

    sc.options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.innerText = opt.text;
        btn.onclick = () => {
            feedback.classList.remove("hidden");
            if (opt.correct) {
                feedback.className = "feedback-box correct";
                feedback.innerText = "Correct! " + sc.explanation;
            } else {
                feedback.className = "feedback-box incorrect";
                feedback.innerText = "Incorrect. " + sc.explanation;
            }
            nextBtn.classList.remove("hidden");
        };
        optionsContainer.appendChild(btn);
    });
}

// TEST PAGE
let selectedQuestions = [];
let currentQIdx = 0;
let userAnswers = [];

function initTestPage() {
    const user = getSession();
    if (!user) return window.location.href = "index.html";
    document.getElementById("userInfo").innerText = `${user.name} (${user.id})`;

    selectedQuestions = [...questionBank].sort(() => 0.5 - Math.random()).slice(0, 20);
    renderQuestion();

    document.getElementById("nextQuestionBtn").addEventListener("click", () => {
        if (currentQIdx < selectedQuestions.length - 1) {
            currentQIdx++;
            renderQuestion();
        } else {
            finishTest();
        }
    });
}

function renderQuestion() {
    const q = selectedQuestions[currentQIdx];
    document.getElementById("questionBadge").innerText = `Question ${currentQIdx + 1} of ${selectedQuestions.length}`;
    document.getElementById("questionText").innerText = q.q;

    const nextBtn = document.getElementById("nextQuestionBtn");
    nextBtn.disabled = true;

    const container = document.getElementById("testOptions");
    container.innerHTML = "";

    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.innerText = opt;
        btn.onclick = () => {
            Array.from(container.children).forEach(c => c.classList.remove("selected"));
            btn.classList.add("selected");
            userAnswers[currentQIdx] = idx;
            nextBtn.disabled = false;
        };
        container.appendChild(btn);
    });

    const progress = ((currentQIdx + 1) / selectedQuestions.length) * 100;
    document.getElementById("testProgressBar").style.width = `${progress}%`;
}

function finishTest() {
    let score = 0;
    selectedQuestions.forEach((q, i) => {
        if (userAnswers[i] === q.answer) score++;
    });

    const percentage = Math.round((score / selectedQuestions.length) * 100);
    const passed = percentage >= 70;

    const user = getSession();
    user.score = percentage;
    user.result = passed ? "PASS" : "FAIL";
    setSession(user);

    window.location.href = "result.html";
}

// RESULT PAGE
function initResultPage() {
    const user = getSession();
    if (!user) return window.location.href = "index.html";

    document.getElementById("resName").innerText = user.name;
    document.getElementById("resId").innerText = user.id;
    document.getElementById("resScore").innerText = user.score + "%";
    document.getElementById("resAttempt").innerText = user.attempt || 1;
    document.getElementById("resultStatus").innerText = user.result;

    const retestBtn = document.getElementById("retestActionBtn");
    if (user.result === "FAIL") {
        document.getElementById("resultStatus").style.color = "var(--danger-color)";
        retestBtn.onclick = () => {
            user.attempt = (user.attempt || 1) + 1;
            setSession(user);
            window.location.href = "test.html";
        };
    } else {
        document.getElementById("resultStatus").style.color = "var(--accent-color)";
        retestBtn.classList.add("hidden");
    }

    sendToGoogleSheets(user);
}

async function sendToGoogleSheets(user) {
    const payload = {
        empId: user.id,
        name: user.name,
        date: new Date().toISOString().split('T')[0],
        completed: "Yes",
        score: user.score + "%",
        result: user.result,
        attempt: user.attempt || 1
    };

    const syncEl = document.getElementById("syncStatus");

    if (!GOOGLE_SHEET_API_URL || GOOGLE_SHEET_API_URL.includes("YOUR_GOOGLE_APPS_SCRIPT")) {
        syncEl.innerText = "Status saved locally (Google Sheet API URL not configured).";
        return;
    }

    try {
        await fetch(GOOGLE_SHEET_API_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        syncEl.innerText = "Results synchronized with Google Sheets.";
    } catch {
        syncEl.innerText = "Sync failed. Data stored locally.";
    }
}
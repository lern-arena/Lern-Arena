const QUESTION_FILES = {
    anfaenger: "fragen/computer-anfaenger.json",
    mittel: "fragen/computer-mittel.json",
    fortgeschritten: "fragen/computer-fortgeschritten.json",
    experte: "fragen/computer-experte.json"
};

let questions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;
let timeLeft = 0;
let timerInterval = null;
let gameActive = false;

// HTML-Elemente
const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const questionText = document.getElementById("questionText");
const answersContainer = document.getElementById("answers");
const feedback = document.getElementById("feedback");
const nextButton = document.getElementById("nextButton");

const progress = document.getElementById("progress");
const scoreDisplay = document.getElementById("score");
const finalScore = document.getElementById("finalScore");
const timerDisplay = document.getElementById("timer");

const difficultySelect = document.getElementById("difficultySelect");
const timeSelect = document.getElementById("timeSelect");

// Fragen zufällig mischen
function shuffle(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// Fragen laden

async function loadQuestions() {
    startButton.disabled = true;
    startButton.textContent = "Fragen werden geladen...";

    try {
        const selectedDifficulty = difficultySelect.value;
        const questionFile = QUESTION_FILES[selectedDifficulty];

        if (!questionFile) {
            throw new Error("Diese Schwierigkeitsstufe ist nicht verfügbar.");
        }

        const response = await fetch(questionFile);

        if (!response.ok) {
            throw new Error("Die Fragen konnten nicht geladen werden.");
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
            throw new Error("Es wurden keine Fragen gefunden.");
        }

        questions = data;

        startButton.disabled = false;
        startButton.textContent = "Spiel starten";

    } catch (error) {
        console.error(error);
        questions = [];
        startButton.textContent = "Fragen konnten nicht geladen werden";
        startButton.disabled = true;
    }
}


// Timer starten
function startTimer() {
    clearInterval(timerInterval);

    const selectedTime = Number(timeSelect.value);

    if (selectedTime === 0) {
        timerDisplay.textContent = "∞";
        return;
    }

    timeLeft = selectedTime;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        if (!gameActive) return;

        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            endGame(true);
        }
    }, 1000);
}

// Timer-Anzeige aktualisieren
function updateTimerDisplay() {
    timerDisplay.textContent = timeLeft + " Sek.";
}

// Spiel starten
function startGame() {
    if (questions.length === 0) return;

function startGame() {
    if (questions.length === 0) return;

    clearInterval(timerInterval);

    currentQuestion = 0;
    score = 0;
    gameActive = true;

    clearInterval(timerInterval);

    currentQuestion = 0;
    score = 0;
    gameActive = true;

    questions = shuffle(questions);

    startScreen.hidden = true;
    resultScreen.hidden = true;
    quizScreen.hidden = false;

    updateScore();
    startTimer();
    showQuestion();
}

// Frage anzeigen
function showQuestion() {
    if (!gameActive) return;

    answered = false;

    const question = questions[currentQuestion];

    questionText.textContent = question.question;

    progress.textContent =
        `Frage ${currentQuestion + 1} von ${questions.length}`;

    feedback.textContent = "";
    feedback.hidden = true;

    nextButton.hidden = true;
    answersContainer.innerHTML = "";

    const shuffledAnswers = shuffle(
        question.answers.map((answer, index) => ({
            text: answer,
            originalIndex: index
        }))
    );

    shuffledAnswers.forEach(answer => {
        const button = document.createElement("button");

        button.className = "answer-button";
        button.textContent = answer.text;

        button.addEventListener("click", () => {
            checkAnswer(answer.originalIndex, button);
        });

        answersContainer.appendChild(button);
    });
}

// Antwort überprüfen
function checkAnswer(selectedIndex, selectedButton) {
    if (answered || !gameActive) return;

    answered = true;

    const question = questions[currentQuestion];
    const buttons = answersContainer.querySelectorAll("button");

    buttons.forEach(button => {
        button.disabled = true;

        if (button.textContent === question.answers[question.correct]) {
            button.classList.add("correct");
        }
    });

    if (selectedIndex === question.correct) {
        score += 10;
        selectedButton.classList.add("correct");

        feedback.textContent =
            "Richtig! " + question.explanation;
    } else {
        selectedButton.classList.add("wrong");

        feedback.textContent =
            "Leider falsch. " + question.explanation;
    }

    feedback.hidden = false;
    nextButton.hidden = false;

    updateScore();
}

// Punkte aktualisieren
function updateScore() {
    scoreDisplay.textContent = score;
}

// Nächste Frage
function nextQuestion() {
    if (!gameActive) return;

    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        endGame(false);
    }
}

// Spiel beenden
function endGame(timeExpired = false) {
    if (!gameActive) return;

    gameActive = false;

    clearInterval(timerInterval);

    quizScreen.hidden = true;
    resultScreen.hidden = false;

    finalScore.textContent =
        `${score} von ${questions.length * 10} Punkten`;

    const resultMessage = document.getElementById("resultMessage");

    if (resultMessage) {
        resultMessage.textContent = timeExpired
            ? "Die Zeit ist abgelaufen!"
            : "Du hast alle Fragen beantwortet!";
    }
}

// Zurück zur Auswahl
function restartGame() {
    clearInterval(timerInterval);

    gameActive = false;

    quizScreen.hidden = true;
    resultScreen.hidden = true;
    startScreen.hidden = false;

    timerDisplay.textContent =
        Number(timeSelect.value) === 0
            ? "∞"
            : Number(timeSelect.value) + " Sek.";
}

// Ereignisse
difficultySelect.addEventListener("change", loadQuestions);
startButton.addEventListener("click", startGame);
nextButton.addEventListener("click", nextQuestion);
restartButton.addEventListener("click", restartGame);

// Beim Laden vorbereiten
startButton.disabled = true;
startButton.textContent = "Fragen werden geladen...";

timerDisplay.textContent =
    Number(timeSelect.value) === 0
        ? "∞"
        : Number(timeSelect.value) + " Sek.";

loadQuestions();

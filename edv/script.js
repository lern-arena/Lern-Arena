
const QUESTIONS_FILE = "fragen/computer-anfaenger.json";

let questions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;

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
    try {
        const response = await fetch(QUESTIONS_FILE);

        if (!response.ok) {
            throw new Error("Die Fragen konnten nicht geladen werden.");
        }

        questions = await response.json();

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("Es wurden keine Fragen gefunden.");
        }

        startButton.disabled = false;
        startButton.textContent = "Spiel starten";

    } catch (error) {
        console.error(error);
        startButton.textContent = "Fragen konnten nicht geladen werden";
        startButton.disabled = true;
    }
}

// Spiel starten
function startGame() {
    if (questions.length === 0) return;

    currentQuestion = 0;
    score = 0;

    questions = shuffle(questions);

    startScreen.hidden = true;
    resultScreen.hidden = true;
    quizScreen.hidden = false;

    updateScore();
    showQuestion();
}

// Frage anzeigen
function showQuestion() {
    answered = false;

    const question = questions[currentQuestion];

    questionText.textContent = question.question;
    progress.textContent =
        `Frage ${currentQuestion + 1} von ${questions.length}`;

    feedback.textContent = "";
    feedback.hidden = true;

    nextButton.hidden = true;
    answersContainer.innerHTML = "";

    // Antworten mischen und richtige Antwort merken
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
    if (answered) return;

    answered = true;

    const question = questions[currentQuestion];
    const buttons = answersContainer.querySelectorAll("button");

    buttons.forEach(button => {
        button.disabled = true;
    });

    if (selectedIndex === question.correct) {
        score += 10;
        selectedButton.classList.add("correct");

        feedback.textContent =
            "Richtig! " + question.explanation;
    } else {
        selectedButton.classList.add("wrong");

        // Richtige Antwort markieren
        buttons.forEach(button => {
            const answerIndex = Array.from(buttons).indexOf(button);

            // Die Antwortposition wird über die gespeicherten Daten ermittelt.
            const correctAnswer = button.textContent ===
                question.answers[question.correct];

            if (correctAnswer) {
                button.classList.add("correct");
            }
        });

        feedback.textContent =
            "Leider falsch. " + question.explanation;
    }

    feedback.hidden = false;
    nextButton.hidden = false;

    updateScore();
}

// Punktestand aktualisieren
function updateScore() {
    scoreDisplay.textContent = score;
}

// Nächste Frage
function nextQuestion() {
    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        showResult();
    }
}

// Ergebnis anzeigen
function showResult() {
    quizScreen.hidden = true;
    resultScreen.hidden = false;

    finalScore.textContent =
        `${score} von ${questions.length * 10} Punkten`;
}

// Ereignisse
startButton.addEventListener("click", startGame);
nextButton.addEventListener("click", nextQuestion);
restartButton.addEventListener("click", startGame);

// Beim Laden der Seite Fragen vorbereiten
startButton.disabled = true;
startButton.textContent = "Fragen werden geladen...";

loadQuestions();



// Online Quiz Application

let questions = [];
let currentQuestion = 0;
let answers = [];
let sessionId = "";
let timeLeft = 300;
let timerInterval;

// HTML Elements
const welcomeScreen = document.getElementById("welcome-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const nameInput = document.getElementById("student-name");
const startBtn = document.getElementById("startBtn");

const questionText = document.getElementById("question");
const optionsContainer = document.getElementById("options");

const prevBtn = document.getElementById("previous-btn");
const nextBtn = document.getElementById("next-btn");
const submitBtn = document.getElementById("submit-btn");

const timerDisplay = document.getElementById("timer");
const progressBar = document.getElementById("progress-bar");

const resultName = document.getElementById("result-name");
const finalScore = document.getElementById("score");
const percentage = document.getElementById("percentage");
const restartBtn = document.getElementById("restart-btn");

// Start Quiz
startBtn.addEventListener("click", startQuiz);

async function startQuiz() {
    studentName = nameInput.value.trim();

    if (studentName === "") {
        alert("Please enter your name!");
        return;
    }

    try {
        const response = await fetch("/api/questions");

        if (!response.ok) {
            throw new Error("Unable to fetch questions");
        }
        const data = await response.json();
        sessionId = data.sessionId;
        questions = data.questions;

        currentQuestion = 0;
        answers = new Array(questions.length).fill(null);
        timeLeft = 300;

        welcomeScreen.classList.add("hidden");
        quizScreen.classList.remove("hidden");
        resultScreen.classList.add("hidden");

        displayQuestion();
        startTimer();

    } catch (error) {
        console.error(error);
        alert("Unable to start quiz. Check whether the server is running.");
    }
}

// Display Question
function displayQuestion() {
    const question = questions[currentQuestion];

    questionText.textContent =
        `${currentQuestion + 1}. ${question.question}`;

    optionsContainer.innerHTML = "";

    question.options.forEach((option, index) => {
        const label = document.createElement("label");
        label.className = "option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = index;
        radio.checked = answers[currentQuestion] === index;

        radio.addEventListener("change", () => {
            answers[currentQuestion] = index;
        });

        label.appendChild(radio);
        label.appendChild(document.createTextNode(" " + option));
        optionsContainer.appendChild(label);
    });

    prevBtn.disabled = currentQuestion === 0;

    nextBtn.classList.toggle(
        "hidden",
        currentQuestion === questions.length - 1
    );

    submitBtn.classList.toggle(
        "hidden",
        currentQuestion !== questions.length - 1
    );
}

// Next Question
nextBtn.addEventListener("click", () => {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        displayQuestion();
    }
});

// Previous Question
prevBtn.addEventListener("click", () => {
    if (currentQuestion > 0) {
        currentQuestion--;
        displayQuestion();
    }
});

// Timer
function startTimer() {
    clearInterval(timerInterval);
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            submitQuiz();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        `Time: ${minutes}:${seconds.toString().padStart(2, "0")}`;
}

// Submit Quiz
submitBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to submit the quiz?")) {
        submitQuiz();
    }
});

async function submitQuiz() {
    clearInterval(timerInterval);
    submitBtn.disabled = true;

    try {
        const response = await fetch("/api/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                studentName: studentName,
                answers: answers,   
               sessionId: sessionId
            })
        });

        if (!response.ok) {
            throw new Error("Submission failed");
        }

        const result = await response.json();

        quizScreen.classList.add("hidden");
        resultScreen.classList.remove("hidden");

        resultName.textContent = result.studentName;
        finalScore.textContent =
            `Your Score: ${result.score} / ${result.total}`;

        percentage.textContent =
            `Percentage: ${result.percentage}%`;

    } catch (error) {
        console.error(error);
        alert("Unable to submit quiz. Please try again.");
    } finally {
        submitBtn.disabled = false;
    }
}

// Restart Quiz
restartBtn.addEventListener("click", () => {
    clearInterval(timerInterval);

    currentQuestion = 0;
    answers = [];
    questions = [];
    timeLeft = 300;

    resultScreen.classList.add("hidden");
    quizScreen.classList.add("hidden");
    welcomeScreen.classList.remove("hidden");

    nameInput.value = "";
});

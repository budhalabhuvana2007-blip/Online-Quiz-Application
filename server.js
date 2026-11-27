
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

const questions = require("./server/questions");
const quizSessions = new Map();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Shuffle questions randomly
function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

// Get 10 random questions
app.get("/api/questions", (req, res) => {
    const selectedQuestions = shuffle(questions).slice(0, 10);
    const sessionId = crypto.randomUUID();

    const quiz = selectedQuestions.map((q, index) => {
        const options = shuffle(
            q.options.map((option, originalIndex) => ({
                text: option,
                correct: originalIndex === q.answer
            }))
        );

        return {
            id: index,
            question: q.question,
            options: options.map(option => option.text),
            answer: options.findIndex(option => option.correct)
        };
    });

    quizSessions.set(sessionId, quiz);

    res.json({
        sessionId,
        questions: quiz.map(q => ({
            id: q.id,
            question: q.question,
            options: q.options
        }))
    });
});

// Submit quiz
app.post("/api/submit", (req, res) => {
    const { studentName, answers, sessionId } = req.body;

    const quiz = quizSessions.get(sessionId);

    if (
        !studentName ||
        !quiz ||
        !Array.isArray(answers) ||
        answers.length !== quiz.length ||
        !answers.every((answer, index) =>
            answer === null ||
            (Number.isInteger(answer) &&
             answer >= 0 &&
             answer < quiz[index].options.length)
        )
    ) {
        return res.status(400).json({
            message: "Invalid submission"
        });
    }

    let score = 0;

    answers.forEach((answer, index) => {
        if (answer === quiz[index].answer) {
            score++;
        }
    });

    quizSessions.delete(sessionId);

    const percentage = (score / quiz.length) * 100;

    res.json({
        studentName,
        score,
        total: quiz.length,
        percentage
    });
});

app.listen(PORT, () => {
    console.log(`Quiz server running at http://localhost:${PORT}`);
});

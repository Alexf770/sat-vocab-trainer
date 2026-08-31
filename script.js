// Timer variables and application state
let timeLeft = 15;
let timerInterval;
let currentIndex = 0;
let submitted = false;
let streak = 0;

let answerTimes = [];
let currentStartTime;

// DOM elements for score tracking
const correctDisplay =
    document.getElementById("correctCount");

const learningDisplay =
    document.getElementById("learningCount");

const notAttemptedDisplay =
    document.getElementById("notAttemptedCount");

const averageTimeDisplay =
    document.getElementById("averageTime");

const fastestTimeDisplay =
    document.getElementById("fastestTime");

const streakDisplay =
    document.getElementById("streakCount");

const progressPercent =
    document.getElementById("progressPercent");

const progressBar =
    document.getElementById("progressBar");

const masteredDisplay =
    document.getElementById("masteredCount");

// Dark mode
const darkModeButton =
    document.getElementById("darkModeButton");

// DOM elements for the vocabulary card
const definition = document.getElementById("definition");
const sentence = document.getElementById("sentence");
const result = document.getElementById("result");
const answerInput = document.getElementById("answerInput");

const reviewArea =
    document.getElementById("reviewArea");


// Randomize the order of vocabulary words
function shuffleWords() {
    
    for (let i = words.length - 1; i > 0; i--) {

        const randomIndex =
            Math.floor(
                Math.random() * (i + 1)
            );

        [words[i], words[randomIndex]] =
            [words[randomIndex], words[i]];
    }
}

// Dictionary search
function searchDictionary() {

    const searchTerm =
        document.getElementById("dictionarySearch")
        .value
        .trim()
        .toLowerCase();

    const dictionaryResults =
        document.getElementById("dictionaryResults");

    if (searchTerm === "") {
        dictionaryResults.innerHTML = "";
        return;
    }

    const results =
        words.filter(function(word) {

            return word.word
                .toLowerCase()
                .includes(searchTerm);
        })
        .slice(0, 20);

    displayDictionaryResults(results);
}

document.getElementById("dictionarySearch")
.addEventListener("input", searchDictionary);

// Dictionary Results
function displayDictionaryResults(results) {

    const dictionaryResults =
        document.getElementById("dictionaryResults");

    dictionaryResults.innerHTML = "";

    if (results.length === 0) {
        dictionaryResults.innerHTML =
            "<p>No words found.</p>";
        return;
    }

    for (let word of results) {

        let accuracy = 0;

        if (word.attempts > 0) {
            accuracy =
                Math.round(
                    (word.correctAnswers / word.attempts) * 100
                );
        }

        let statusText = word.status;

        if (word.status === "notAttempted") {
            statusText = "Not Attempted";
        }

        else if (word.status === "learning") {
            statusText = "Still Learning";
        }

        else if (word.status === "correct") {
            statusText = "Correct";
        }

        dictionaryResults.innerHTML += `
            <div class="dictionary-card">

                <h4>${word.word}</h4>

                <p>
                    <strong>Definition:</strong>
                    ${word.definition}
                </p>

                <p>
                    <strong>Sentence:</strong>
                    ${word.sentence}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${statusText}
                </p>

                <p>
                    <strong>Attempts:</strong>
                    ${word.attempts}
                </p>

                <p>
                    <strong>Accuracy:</strong>
                    ${accuracy}%
                </p>

            </div>
        `;
    }
}

// Word priority function
function getNextWordIndex() {

    let learningWords = [];
    let newWords = [];
    let correctWords = [];

    for (let i = 0; i < words.length; i++) {

        if (words[i].status === "learning") {
            learningWords.push(i);
        }

        else if (words[i].status === "notAttempted") {
            newWords.push(i);
        }

        else {
            correctWords.push(i);
        }
    }

    // 60% chance: review a learning word
    // 30% chance: introduce a new word
    // 10% chance: review a correct word

    const randomNumber = Math.random();

    if (randomNumber < 0.60 && learningWords.length > 0) {

        return learningWords[
            Math.floor(
                Math.random() * learningWords.length
            )
        ];
    }

    if (randomNumber < 0.90 && newWords.length > 0) {

        return newWords[
            Math.floor(
                Math.random() * newWords.length
            )
        ];
    }

    if (correctWords.length > 0) {

        return correctWords[
            Math.floor(
                Math.random() * correctWords.length
            )
        ];
    }

    if (learningWords.length > 0) {

        return learningWords[
            Math.floor(
                Math.random() * learningWords.length
            )
        ];
    }

    return newWords[
        Math.floor(
            Math.random() * newWords.length
        )
    ];
}


// Update the score tracker based on each word's status
function updateScoreDisplay() {


    let correct = 0;
    let learning = 0;
    let notAttempted = 0;

    for (let word of words) {
        
        if (word.status === "correct") {
            correct++;
        }

        else if (word.status === "learning") {
            learning++;
        }

        else {
            notAttempted++;
        }
    }

    correctDisplay.textContent = correct;
    learningDisplay.textContent = learning;
    notAttemptedDisplay.textContent = notAttempted;

    averageTimeDisplay.textContent =
        getAverageTime();
    
    fastestTimeDisplay.textContent =
        getFastestTime();

    const progress =
        getProgressPercentage();
    
    progressPercent.textContent =
        progress;
    
    progressBar.style.width =
        progress + "%";

    // Count mastered words
    let mastered = 0;

    for (let word of words) {
        
        if(getMastery(word) === "Mastered") {
            mastered++;
        }
    }

    masteredDisplay.textContent = mastered;
}

// Calculate the accuracy percentage of a vocabulary word
function getAccuracy(word) {

    if (word.attempts === 0) {
        return 0;
    }

    return Math.round(
        (word.correctAnswers / word.attempts) * 100
    );
}

// Calculate average answer
function getAverageTime() {

    if (answerTimes.length === 0) {
        return 0;
    }

    const totalTime =
        answerTimes.reduce(
            (sum, time) => sum + time,
            0
        );
    
    return Math.round(
        totalTime / answerTimes.length
    );
}

// Calculate vocabulary mastery progress
function getProgressPercentage() {

    let masteredWords = 0;

    for (let word of words) {

        if (getMastery(word) === "Mastered") {
            masteredWords++;
        }
    }

    return Math.round(
        (masteredWords / words.length) * 100
    );
}

// Find the fastest answer time
function getFastestTime() {

    if (answerTimes.length === 0) {
        return 0;
    }

    return Math.min(...answerTimes);
}

// Determine the mastery level of a vocabulary word
function getMastery(word) {

    const accuracy = getAccuracy(word);

    if (word.attempts === 0) {
        return "Not Attempted";
    }

    else if (accuracy >= 90) {
        return "Mastered";
    }

    else if (accuracy >= 60) {
        return "Learning";
    }

    else {
        return "Needs Practice";
    }
}


// Display the current word's definition and sentence
function loadWord() {

    const currentWord = words[currentIndex];

    definition.textContent = currentWord.definition;
    sentence.textContent = currentWord.sentence;

    answerInput.value = "";
    result.textContent = "";

    currentStartTime = Date.now();

    startTimer();
}

// Display all words marked as "still learning"
function showReviewWords() {
    
    const reviewWords = 
        words.filter(
            word => word.status === "learning"
        );

    if (reviewWords.length === 0) {

        reviewArea.innerHTML =
            "<p> No review words. Good job!</p>";

        return;
    }

    let html =
        "<h3>Review Words</h3>";

    for (let word of reviewWords) {

        html += `
            <div class="review-card">

                <h4>${word.word}</h4>

                <p>
                    <strong>Definition:</strong>
                    ${word.definition}
                </p>

                <p>
                    <strong>Sentence:</strong>
                    ${word.sentence}
                </p>

                <p>
                    <strong>Attempts:</strong>
                    ${word.attempts}
                </p>

                <p>
                    <strong>Accuracy:</strong>
                    ${getAccuracy(word)}%
                </p>

                <p>
                    <strong>Mastery:</strong>
                    ${getMastery(word)}
                </p>

            </div>
       `;
    }

    reviewArea.innerHTML = html;
}

// Save user progress to local storage
function saveProgress() {

    localStorage.setItem(
        "satWords",
        JSON.stringify(words)
    );

    localStorage.setItem(
        "answerTimes",
        JSON.stringify(answerTimes)
    );

    localStorage.setItem(
        "streak",
        JSON.stringify(streak)
    );
}

// Load saved progress from local storage
function loadProgress() {

    const savedWords =
        localStorage.getItem("satWords")

    if (!savedWords) {
        return;
    }

    const parsedWords =
        JSON.parse(savedWords);

    for (let currentWord of words) {

        const savedWords =
            parsedWords.find(
                word =>
                    word.word === currentWord.word
            );
        
        if (savedWords) {

            currentWord.status =
                savedWords.status;
            
            currentWord.attempts =
                savedWords.attempts;
            
            currentWord.correctAnswers =
                savedWords.correctAnswers;
        }
    }

    const savedTimes =
        localStorage.getItem("answerTimes");
    
    if (savedTimes) {
        answerTimes =
            JSON.parse(savedTimes);
    }

    const savedStreak =
        localStorage.getItem("streak");
    
    if (savedStreak) {
        streak = JSON.parse(savedStreak);
        streakDisplay.textContent = streak;
    }
}

// Start or restart the countdown timer
function startTimer() {

    clearInterval(timerInterval);

    timeLeft = 15;

    document.getElementById("timer")
        .textContent = timeLeft;

    timerInterval = setInterval(function() {
        
        timeLeft--;

        document.getElementById("timer")
            .textContent = timeLeft;

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            result.textContent =
                "Time's up! The word was " + 
                words[currentIndex].word;

            words[currentIndex].status =
                "learning";

            words[currentIndex].attempts++;

            submitted = true;

            updateScoreDisplay();
            saveProgress();
        }
    }, 1000);
}

// Check the user's answer and update progress
document.getElementById("submitButton")
.addEventListener("click", function() {

    if (submitted) {
        return;
    }

    submitted = true;
    clearInterval(timerInterval);

    const answerTime = 
        Math.floor(
            (Date.now() - currentStartTime) / 1000
        );

    answerTimes.push(answerTime);

    words[currentIndex].attempts++;

    const userAnswer =
        answerInput.value.trim().toLowerCase();

    const correctAnswer =
        words[currentIndex].word.toLowerCase();

    if (userAnswer === correctAnswer) {

        result.textContent =
            "Correct! You answered in "
            + answerTime
            + " seconds.";
        result.style.color = "darkgreen";

        words[currentIndex].status =
            "correct";

        words[currentIndex].correctAnswers++;

        streak++;
        streakDisplay.textContent = streak;

        if (streak % 5 === 0) {
            result.textContent =
                "🔥 " + streak + " word streak! Keep going!";
        }

    } 
    
    else if (
        words[currentIndex].synonyms.includes(userAnswer)
    ) {

        result.textContent =
            "Very close! You answered in " 
            + answerTime
            + " seconds. The SAT word was "
            + words[currentIndex].word;
        result.style.color = "orange";

        words[currentIndex].status =
            "learning";
        
        streak = 0;
        streakDisplay.textContent = streak;

    } 
    
    else {

        result.textContent =
            "Incorrect. You answered in "
            + answerTime
            + " seconds. The word was "
            + words[currentIndex].word; 
        result.style.color = "red";

        streak = 0;
        streakDisplay.textContent = streak;

        words[currentIndex].status =
            "learning";
    }

    updateScoreDisplay();
    saveProgress();

});

// Move to the next vocabulary word
document.getElementById("nextButton")
.addEventListener("click", function() {

    submitted = false;
    currentIndex = getNextWordIndex();
    loadWord();

});

// Show words that need additional review
document.getElementById("reviewButton")
.addEventListener("click", function() {

    showReviewWords();
});

// Shuffle the vocabulary list and restart practite
document.getElementById("shuffleButton")
.addEventListener("click", function() {

    clearInterval(timerInterval);
    shuffleWords();
    currentIndex = 0;
    submitted = false;
    loadWord();
});

// Allow users to submit answers by pressing "enter"
answerInput.addEventListener(
    "keydown",
    function(event) {
        if (event.key === "Enter") {
            document
                .getElementById("submitButton")
                .click();
        }
    }
);

// Dark mode
darkModeButton.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        darkModeButton.textContent = "☀️";

        localStorage.setItem(
            "darkMode",
            "enabled"
        );

    } else {

        darkModeButton.textContent = "🌙";

        localStorage.setItem(
            "darkMode",
            "disabled"
        );
    }
});

// Load saved dark mode preference
if (localStorage.getItem("darkMode") === "enabled") {

    document.body.classList.add("dark-mode");

    darkModeButton.textContent = "☀️";
}

// Instructions Popup
const instructionsButton =
    document.getElementById("instructionsButton");

const instructionsModal =
    document.getElementById("instructionsModal");

const closeInstructions =
    document.getElementById("closeInstructions");


instructionsButton.addEventListener("click", function() {

    instructionsModal.style.display = "flex";

});


closeInstructions.addEventListener("click", function() {

    instructionsModal.style.display = "none";

});


instructionsModal.addEventListener("click", function(event) {

    if (event.target === instructionsModal) {
        instructionsModal.style.display = "none";
    }
});

// Initialize the SAT vocabulary trainer
shuffleWords();
loadProgress();
loadWord();
updateScoreDisplay();
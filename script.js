// ========================================
// TIC TAC TOE GAME - MAIN SCRIPT
// University Course Project
// ========================================

// ========================================
// DOM ELEMENTS - References to HTML elements
// ========================================
// Get reference to the game board container
const board = document.getElementById("board");
// Get reference to the turn display text
const turnText = document.getElementById("turn");
// Get reference to the status/message display text
const statusText = document.getElementById("status");
// Get reference to the theme toggle button
const themeButton = document.getElementById("themeButton");
// Get reference to the music toggle button
const musicButton = document.getElementById("musicButton");
// Get reference to the difficulty selection overlay
const difficultyOverlay = document.getElementById("difficultyOverlay");
// Get reference to the preloader/loading overlay
const preloader = document.getElementById("preloader");
// Get reference to the end game modal popup
const endGameModal = document.getElementById("endGameModal");
// Get reference to the end game title in the modal
const endGameTitle = document.getElementById("endGameTitle");
// Get reference to the end game message in the modal
const endGameMessage = document.getElementById("endGameMessage");

// ========================================
// GAME STATE VARIABLES - Track game progress
// ========================================
// Track whose turn it is: "X" (player) or "O" (AI)
let currentPlayer = "X";
// Array representing the 3x3 board (9 cells total)
let gameBoard = ["", "", "", "", "", "", "", "", ""];
// Boolean to track if game is actively being played
let gameActive = false;
// Boolean to track if dark mode is enabled
let darkMode = false;
// Boolean to track if background music is playing
let musicPlaying = false;
// Selected difficulty level: "easy", "medium", or "hard"
let difficulty = null;
// Audio context for Web Audio API (for generating sounds)
let audioContext = null;
// Oscillator for background music playback
let musicOscillator = null;
// Store the background music oscillator for later stopping
let backgroundMusicOscillator = null;
// Track if background music is currently playing
let backgroundMusicActive = false;

// ========================================
// MAIN GAME FUNCTIONS
// ========================================

// Function to reset the game and show difficulty selection
function resetGame() {
    // Stop any playing music
    stopBackgroundMusic();
    // Hide the end game modal if visible
    endGameModal.classList.add("hidden");
    // Show the difficulty selection overlay
    showDifficultyScreen();
}

// Function to display the difficulty selection screen
function showDifficultyScreen() {
    // Clear the difficulty selection
    difficulty = null;
    // Set game state to inactive
    gameActive = false;
    // Unhide the difficulty overlay
    difficultyOverlay.classList.remove("hidden");
    // Hide the preloader overlay
    preloader.classList.add("hidden");
    // Update status text with prompt
    updateTurn("Select a difficulty to start.");
}

// Function to handle difficulty selection
function selectDifficulty(level) {
    // Store the selected difficulty level
    difficulty = level;
    // Hide the difficulty overlay
    difficultyOverlay.classList.add("hidden");
    // Show the loading overlay
    showPreloader();
    // Wait 1 second then initialize the game
    setTimeout(() => {
        // Hide the preloader
        hidePreloader();
        // Setup the game board and initial state
        setupGame();
    }, 1000);
}

// Function to show the preloader/loading overlay
function showPreloader() {
    // Remove the hidden class to make it visible
    preloader.classList.remove("hidden");
}

// Function to hide the preloader/loading overlay
function hidePreloader() {
    // Add the hidden class to make it disappear
    preloader.classList.add("hidden");
}

// Function to initialize a new game
function setupGame() {
    // Clear the game board with empty strings
    gameBoard = ["", "", "", "", "", "", "", "", ""];
    // Set the current player to X (human player)
    currentPlayer = "X";
    // Set game state to active
    gameActive = true;
    // Update the turn display with game setup message
    updateTurn(`Difficulty: ${capitalize(difficulty)} selected. You are X, AI is O.`);
    // Create and render the game board
    createBoard();
    // Start playing background music
    playBackgroundMusic();
}

// Function to update the turn display and status message
function updateTurn(message = "") {
    // Update the turn text to show current player
    turnText.innerText = "Turn: " + currentPlayer;
    // Update the status message
    statusText.innerText = message;
}

// ========================================
// THEME TOGGLE FUNCTIONS
// ========================================

// Function to toggle between light and dark mode
function toggleDarkMode() {
    // Toggle the darkMode boolean flag
    darkMode = !darkMode;
    // Add or remove dark-mode class from body element
    document.body.classList.toggle("dark-mode", darkMode);
    // Update button text based on current theme
    themeButton.innerText = darkMode ? "Light Mode" : "Dark Mode";
}

// ========================================
// MUSIC FUNCTIONS
// ========================================

// Function to toggle music on/off
function toggleMusic() {
    // If audio context doesn't exist, create it
    if (!audioContext) {
        // Create a new audio context for Web Audio API
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    // If audio context is suspended, resume it
    if (audioContext.state === "suspended") {
        // Resume the audio context to allow sound
        audioContext.resume();
    }
    // Toggle the musicPlaying flag
    musicPlaying = !musicPlaying;
    // If music should be playing
    if (musicPlaying) {
        // If background music is not active, start it
        if (!backgroundMusicActive && gameActive) {
            // Start playing background music
            playBackgroundMusic();
        }
        // Update button text
        musicButton.innerText = "Music Off";
    } else {
        // Stop the background music
        stopBackgroundMusic();
        // Update button text
        musicButton.innerText = "Music On";
    }
}

// Function to play a simple sound effect
function playSound(frequency, duration = 0.1, volume = 0.12) {
    // If audio context doesn't exist, create it
    if (!audioContext) {
        // Create a new audio context
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    // If audio context is suspended, resume it
    if (audioContext.state === "suspended") {
        // Resume the audio context
        audioContext.resume();
    }
    // Create an oscillator node
    const oscillator = audioContext.createOscillator();
    // Create a gain node for volume control
    const gain = audioContext.createGain();
    // Set oscillator wave type to sine
    oscillator.type = "sine";
    // Set the frequency (pitch) of the sound
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    // Set the initial volume
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    // Connect oscillator to gain node
    oscillator.connect(gain);
    // Connect gain node to audio output
    gain.connect(audioContext.destination);
    // Start the oscillator
    oscillator.start();
    // Stop the oscillator after specified duration
    oscillator.stop(audioContext.currentTime + duration);
}

// Function to play background music during gameplay
function playBackgroundMusic() {
    // Only play if music is enabled and game is active
    if (!musicPlaying || !gameActive) {
        // Don't play background music
        return;
    }
    // If audio context doesn't exist, create it
    if (!audioContext) {
        // Create a new audio context
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    // If audio context is suspended, resume it
    if (audioContext.state === "suspended") {
        // Resume the audio context
        audioContext.resume();
    }
    // Stop any existing background music
    stopBackgroundMusic();
    // Create oscillator for background music
    backgroundMusicOscillator = audioContext.createOscillator();
    // Create gain node for volume control
    const gain = audioContext.createGain();
    // Set wave type to triangle for softer tone
    backgroundMusicOscillator.type = "triangle";
    // Set initial frequency (low note)
    backgroundMusicOscillator.frequency.setValueAtTime(165, audioContext.currentTime);
    // Set gain to a low level so it's subtle background music
    gain.gain.setValueAtTime(0.03, audioContext.currentTime);
    // Connect oscillator to gain node
    backgroundMusicOscillator.connect(gain);
    // Connect gain to audio output
    gain.connect(audioContext.destination);
    // Start playing background music
    backgroundMusicOscillator.start();
    // Flag that background music is active
    backgroundMusicActive = true;
    // Create a simple melody pattern by changing frequency
    setTimeout(() => {
        // Change to medium note after 500ms
        if (backgroundMusicOscillator && backgroundMusicActive) {
            backgroundMusicOscillator.frequency.setTargetAtTime(220, audioContext.currentTime, 0.1);
        }
    }, 500);
}

// Function to stop background music
function stopBackgroundMusic() {
    // If background music oscillator exists
    if (backgroundMusicOscillator) {
        // Stop the oscillator
        backgroundMusicOscillator.stop();
        // Disconnect it from audio graph
        backgroundMusicOscillator.disconnect();
        // Clear the reference
        backgroundMusicOscillator = null;
    }
    // Set flag that background music is not active
    backgroundMusicActive = false;
}

// Function to play winning music
function playWinMusic() {
    // Play a sequence of ascending tones for victory
    // First high note
    playSound(523, 0.2, 0.15); // C5
    // After 150ms, play second note
    setTimeout(() => playSound(659, 0.2, 0.15), 150); // E5
    // After 300ms, play third note
    setTimeout(() => playSound(784, 0.2, 0.15), 300); // G5
    // After 450ms, play final high note
    setTimeout(() => playSound(1047, 0.3, 0.15), 450); // C6
}

// Function to play losing music
function playLoseMusic() {
    // Play a sequence of descending tones for defeat
    // First note
    playSound(392, 0.15, 0.15); // G4
    // After 150ms, play lower note
    setTimeout(() => playSound(349, 0.15, 0.15), 150); // F4
    // After 300ms, play even lower note
    setTimeout(() => playSound(294, 0.15, 0.15), 300); // D4
    // After 450ms, play lowest note
    setTimeout(() => playSound(196, 0.3, 0.15), 450); // G3
}

// ========================================
// BOARD RENDERING FUNCTIONS
// ========================================

// Function to create and render the game board
function createBoard() {
    // Clear the board container
    board.innerHTML = "";
    // Loop through all 9 cells of the board
    for (let i = 0; i < 9; i++) {
        // Create a new div element for the square
        const square = document.createElement("div");
        // Add the square class for styling
        square.classList.add("square");
        // Set the text content to the cell value (X, O, or empty)
        square.innerText = gameBoard[i];
        // Add glow effect class if cell contains X
        if (gameBoard[i] === "X") {
            // Add X glow class for styling
            square.classList.add("x-glow");
        }
        // Add glow effect class if cell contains O
        if (gameBoard[i] === "O") {
            // Add O glow class for styling
            square.classList.add("o-glow");
        }
        // Add click event listener to the square
        square.addEventListener("click", () => handleClick(i));
        // Add the square to the board
        board.appendChild(square);
    }
}

// ========================================
// GAME PLAY FUNCTIONS
// ========================================

// Function to handle a player's move when clicking a square
function handleClick(index) {
    // If game is not active or square is already occupied or it's AI's turn
    if (!gameActive || gameBoard[index] !== "" || currentPlayer === "O") {
        // Do nothing - invalid move
        return;
    }
    // Place player's move (X) on the board
    gameBoard[index] = currentPlayer;
    // Play a move sound effect
    playSound(360, 0.08, 0.12);
    // Re-render the board
    createBoard();
    // Check if the player has won
    if (checkWinner()) {
        // Show end game screen with win message
        endGame("You Won!", "You got three in a row! Great job!");
        // Play winning music
        playWinMusic();
        // Return early to stop further execution
        return;
    }
    // Check if the board is completely filled (draw)
    if (gameBoard.every(cell => cell !== "")) {
        // Show end game screen with draw message
        endGame("It's a Draw!", "Neither player could get three in a row.");
        // Return early to stop further execution
        return;
    }
    // Switch turn to AI
    currentPlayer = "O";
    // Update turn display
    updateTurn("AI is thinking...");
    // Wait 500ms then make AI move
    setTimeout(aiMove, 500);
}

// Function to make the AI's move
function aiMove() {
    // If game is not active, stop
    if (!gameActive) {
        // Exit the function
        return;
    }
    // Get the AI's best move based on difficulty
    let move;
    // If difficulty is easy
    if (difficulty === "easy") {
        // Get a random available move
        move = getRandomMove();
    } 
    // If difficulty is medium
    else if (difficulty === "medium") {
        // Get a move that prioritizes winning or blocking
        move = getMediumMove();
    } 
    // If difficulty is hard
    else if (difficulty === "hard") {
        // Get the best move using minimax algorithm
        move = getBestMove();
    }
    // If a valid move was found
    if (move !== undefined) {
        // Place AI's move (O) on the board
        gameBoard[move] = "O";
        // Play a move sound effect
        playSound(220, 0.08, 0.12);
        // Re-render the board
        createBoard();
        // Check if AI has won
        if (checkWinner()) {
            // Show end game screen with lose message
            endGame("You Lost!", "The AI got three in a row.");
            // Play losing music
            playLoseMusic();
            // Return early to stop further execution
            return;
        }
        // Check if board is completely filled (draw)
        if (gameBoard.every(cell => cell !== "")) {
            // Show end game screen with draw message
            endGame("It's a Draw!", "Neither player could get three in a row.");
            // Return early to stop further execution
            return;
        }
        // Switch turn back to player
        currentPlayer = "X";
        // Update turn display
        updateTurn("Your turn.");
    }
}

// Function to get a random available move
function getRandomMove() {
    // Create array of available cell indices
    const available = gameBoard
        // Map each cell to its index if empty
        .map((cell, index) => cell === "" ? index : null)
        // Filter out the null values
        .filter(val => val !== null);
    // Return a random element from available moves
    return available[Math.floor(Math.random() * available.length)];
}

// Function to get a medium difficulty move (tries to win or block)
function getMediumMove() {
    // Try to find a winning move for AI
    for (let i = 0; i < 9; i++) {
        // If cell is empty
        if (gameBoard[i] === "") {
            // Temporarily place O there
            gameBoard[i] = "O";
            // Check if this creates a winning position
            if (checkWinner()) {
                // Restore the cell to empty
                gameBoard[i] = "";
                // Return this winning move
                return i;
            }
            // Restore the cell to empty
            gameBoard[i] = "";
        }
    }
    // Try to find a move that blocks player from winning
    for (let i = 0; i < 9; i++) {
        // If cell is empty
        if (gameBoard[i] === "") {
            // Temporarily place X there
            gameBoard[i] = "X";
            // Check if this would be a winning position for player
            if (checkWinner()) {
                // Restore the cell to empty
                gameBoard[i] = "";
                // Return this blocking move
                return i;
            }
            // Restore the cell to empty
            gameBoard[i] = "";
        }
    }
    // If no winning or blocking move, get random move
    return getRandomMove();
}

// Function to get the best move using minimax algorithm
function getBestMove() {
    // Initialize best score to negative infinity
    let bestScore = -Infinity;
    // Initialize best move variable
    let bestMove;
    // Loop through all cells
    for (let i = 0; i < 9; i++) {
        // If cell is empty
        if (gameBoard[i] === "") {
            // Temporarily place O there
            gameBoard[i] = "O";
            // Calculate score for this move using minimax
            let score = minimax(gameBoard, 0, false);
            // Restore the cell to empty
            gameBoard[i] = "";
            // If this move is better than previous best
            if (score > bestScore) {
                // Update best score
                bestScore = score;
                // Update best move
                bestMove = i;
            }
        }
    }
    // Return the best move found
    return bestMove;
}

// Function implementing minimax algorithm for optimal play
function minimax(board, depth, isMaximizing) {
    // Check if someone has won
    if (checkWinner()) {
        // If AI won, return positive score minus depth (prefer quicker wins)
        if (currentPlayer === "O") {
            // Return negative score because we switched player
            return -10 + depth;
        }
        // If player won, return negative score (bad for AI)
        return 10 - depth;
    }
    // Check if board is full (draw)
    if (board.every(cell => cell !== "")) {
        // Return 0 for draw (neutral)
        return 0;
    }

    // If this is a maximizing turn (AI's turn)
    if (isMaximizing) {
        // Initialize best score to negative infinity
        let bestScore = -Infinity;
        // Loop through all cells
        for (let i = 0; i < 9; i++) {
            // If cell is empty
            if (board[i] === "") {
                // Place O (AI move)
                board[i] = "O";
                // Recursively calculate score
                let score = minimax(board, depth + 1, false);
                // Restore cell to empty
                board[i] = "";
                // Update best score if this is better
                bestScore = Math.max(score, bestScore);
            }
        }
        // Return the best score found
        return bestScore;
    } 
    // If this is a minimizing turn (Player's turn)
    else {
        // Initialize best score to positive infinity
        let bestScore = Infinity;
        // Loop through all cells
        for (let i = 0; i < 9; i++) {
            // If cell is empty
            if (board[i] === "") {
                // Place X (player move)
                board[i] = "X";
                // Recursively calculate score
                let score = minimax(board, depth + 1, true);
                // Restore cell to empty
                board[i] = "";
                // Update best score if this is better
                bestScore = Math.min(score, bestScore);
            }
        }
        // Return the best score found
        return bestScore;
    }
}

// ========================================
// WIN CONDITION FUNCTIONS
// ========================================

// Function to check if there is a winning combination
function checkWinner() {
    // Define all winning combinations (3 in a row)
    const winPatterns = [
        // Top row
        [0, 1, 2],
        // Middle row
        [3, 4, 5],
        // Bottom row
        [6, 7, 8],
        // Left column
        [0, 3, 6],
        // Middle column
        [1, 4, 7],
        // Right column
        [2, 5, 8],
        // Diagonal from top-left to bottom-right
        [0, 4, 8],
        // Diagonal from top-right to bottom-left
        [2, 4, 6]
    ];
    // Loop through each winning pattern
    for (let pattern of winPatterns) {
        // Destructure the three indices
        const [a, b, c] = pattern;
        // If all three cells are filled with same value
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            // Someone has won
            return true;
        }
    }
    // No winner found
    return false;
}

// Function to handle game end and show result modal
function endGame(title, message) {
    // Set game state to inactive
    gameActive = false;
    // Stop playing background music
    stopBackgroundMusic();
    // Set the end game modal title
    endGameTitle.innerText = title;
    // Set the end game modal message
    endGameMessage.innerText = message;
    // Show the end game modal by removing hidden class
    endGameModal.classList.remove("hidden");
    // Update turn display with game over message
    updateTurn("Game Over!");
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Function to capitalize the first letter of a string
function capitalize(value) {
    // Return first character uppercase plus rest of string
    return value.charAt(0).toUpperCase() + value.slice(1);
}

// ========================================
// GAME INITIALIZATION
// ========================================

// Show the difficulty selection screen when page loads
showDifficultyScreen();
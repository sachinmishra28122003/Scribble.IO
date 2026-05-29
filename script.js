// Reliable GitHub Pages endpoint for Skribbl word database
const API_URL = "https://skribbliohints.github.io/English.json";
let globalWordBank = [];

// DOM Elements - Matching your exact new HTML IDs
const wordLengthInput = document.getElementById("wordLengthInput");
const knownLettersInput = document.getElementById("knownLettersInput");
const statusMessage = document.getElementById("statusMessage");
const wordListOutput = document.getElementById("wordListOutput");

// 1. Fetch data safely when the page opens
async function initializeSolver() {
    try {
        statusMessage.textContent = "Connecting to Skribbl Database...";
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Could not reach data server");
        
        const data = await response.json();
        globalWordBank = Object.keys(data);
        
        statusMessage.textContent = `⚡ Live API Connected! Indexed ${globalWordBank.length} official words.`;
    } catch (error) {
        console.warn("Falling back to local backup dataset.", error);
        globalWordBank = ["apple", "banana", "dinosaur", "dragon", "elephant", "guitar", "helicopter", "ambulance"];
        statusMessage.textContent = `✔️ Running on backup local database (${globalWordBank.length} words).`;
    }
}

// 2. Multi-Input Filtering Engine
function processSolver() {
    const targetLength = parseInt(wordLengthInput.value);
    const rulesString = knownLettersInput.value.trim().toLowerCase();

    // Clear out any previous word badges from the screen
    wordListOutput.innerHTML = "";

    // Stop execution if no valid length number is given yet
    if (isNaN(targetLength) || targetLength <= 0) {
        statusMessage.textContent = "Enter a word length to see matching guesses.";
        return;
    }

    // Step A: Filter down to words that match the exact character length
    let filteredList = globalWordBank.filter(word => word.length === targetLength);

    // Step B: If positional letter rules exist (e.g., "1:a, 5:e"), filter further
    if (rulesString.length > 0) {
        // Split input rules by commas
        const rules = rulesString.split(",").map(rule => rule.trim());

        for (let rule of rules) {
            const parts = rule.split(":");
            if (parts.length === 2) {
                const position = parseInt(parts[0]) - 1; // Convert human 1-index to programming 0-index
                const targetLetter = parts[1].trim();

                // Safe boundaries validation
                if (!isNaN(position) && position >= 0 && position < targetLength && targetLetter.length === 1) {
                    filteredList = filteredList.filter(word => word[position] === targetLetter);
                }
            }
        }
    }

    // Step C: Update the text counter banner
    statusMessage.textContent = `Found ${filteredList.length} possible guessing match${filteredList.length === 1 ? '' : 'es'} for length ${targetLength}:`;

    // Step D: Create individual visual bubbles for every matching word
    filteredList.forEach(word => {
        const wordBadge = document.createElement("span");
        wordBadge.textContent = word;
        
        // Inline badge styling
        wordBadge.style.backgroundColor = "#e0e7ff";
        wordBadge.style.color = "#4f46e5";
        wordBadge.style.padding = "0.5rem 1rem";
        wordBadge.style.borderRadius = "20px";
        wordBadge.style.fontWeight = "600";
        wordBadge.style.fontSize = "1rem";
        wordBadge.style.border = "1px solid #c7d2fe";

        wordListOutput.appendChild(wordBadge);
    });
}

// 3. Dynamic Real-Time Observers (No search button required)
wordLengthInput.addEventListener("input", processSolver);
knownLettersInput.addEventListener("input", processSolver);

// Boot up the network call on file execution
initializeSolver();
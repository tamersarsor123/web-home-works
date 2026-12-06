/* =========================================================
   Tamer Jungle - script.js
   All the functionality of the site: variables, functions and events.
   ========================================================= */


/* ---------------------------------------------------------
   1. Variables and data
   --------------------------------------------------------- */

// Array of objects - every animal has an id (same as the id in the HTML),
// a display name, a keyboard key, a sound file and a short text.
const animals = [
    { id: "lion",     name: "Lion",     key: "l", sound: "sounds/lion.wav",     says: "ROAAAR!" },
    { id: "tiger",    name: "Tiger",    key: "t", sound: "sounds/tiger.wav",    says: "Grrrrr!" },
    { id: "monkey",   name: "Monkey",   key: "m", sound: "sounds/monkey.wav",   says: "Ooh ooh aah aah!" },
    { id: "giraffe",  name: "Giraffe",  key: "g", sound: "sounds/giraffe.wav",  says: "Hmmmmm... (giraffes hum)" },
    { id: "elephant", name: "Elephant", key: "e", sound: "sounds/elephant.wav", says: "Pawooo!" },
    { id: "dolphin",  name: "Dolphin",  key: "o", sound: "sounds/dolphin.wav",  says: "Eee-eee-eee!" },
    { id: "cat",      name: "Cat",      key: "c", sound: "sounds/cat.wav",      says: "Meow!" },
    { id: "dog",      name: "Dog",      key: "d", sound: "sounds/dog.wav",      says: "Woof woof!" }
];

// Object that counts how many times each animal was played: { lion: 0, tiger: 0, ... }
const playCounts = {};
for (const animal of animals) {
    playCounts[animal.id] = 0;
}

// Background music - an Audio object that repeats forever
const backgroundMusic = new Audio("sounds/jungle-background.mp3");
backgroundMusic.loop = true;
backgroundMusic.volume = 0.35;

// Is the background music playing right now?
let musicIsOn = false;

// HTML elements we use more than once
const musicButton = document.getElementById("music-button");
const volumeSlider = document.getElementById("volume");
const randomButton = document.getElementById("random-button");
const statusText = document.getElementById("status");


/* ---------------------------------------------------------
   2. Functions
   --------------------------------------------------------- */

// Plays the sound of one animal, animates its card and updates the counter
function playAnimal(animal) {
    const animalSound = new Audio(animal.sound);
    animalSound.play();

    animateCard(animal.id);

    playCounts[animal.id]++;
    document.getElementById("count-" + animal.id).innerHTML = playCounts[animal.id];

    updateStatus("The " + animal.name + " says: " + animal.says);
}

// Adds the "playing" class (CSS animation) and removes it after half a second
function animateCard(animalId) {
    const card = document.getElementById(animalId);
    card.classList.add("playing");
    setTimeout(function () {
        card.classList.remove("playing");
    }, 500);
}

// Writes a message in the status paragraph
function updateStatus(message) {
    statusText.innerHTML = message;
}

/* ⭐⭐⭐ Element we did NOT learn in class #1: the array method .find() ⭐⭐⭐
   .find() goes over the array and returns the FIRST item for which the function
   returns true. If no item matches, it returns undefined.
   Here it finds the animal whose key matches the key that was pressed,
   instead of writing a long switch with a case for every animal.

   (We also use event.code - the physical key on the keyboard, for example "KeyL".
   This way the L key works even when the keyboard is set to Hebrew,
   where event.key would be "ך" instead of "l".) */
function findAnimalByKey(event) {
    return animals.find(function (animal) {
        const physicalKey = "Key" + animal.key.toUpperCase();   // "l" -> "KeyL"
        return event.code === physicalKey || event.key.toLowerCase() === animal.key;
    });
}

// Picks a random animal from the array and plays it
function playRandomAnimal() {
    const randomIndex = Math.floor(Math.random() * animals.length);
    playAnimal(animals[randomIndex]);
}

// Changes the text of the music button according to the music state
function updateMusicButton() {
    if (musicIsOn) {
        musicButton.innerHTML = "⏸ Pause music";
    } else {
        musicButton.innerHTML = "▶ Play music";
    }
}

/* ⭐⭐⭐ Element we did NOT learn in class #2: Promise - .then() and .catch() ⭐⭐⭐
   audio.play() does not play immediately - it returns a "Promise":
   an object that will tell us LATER if the action succeeded or failed.
   - .then(function)  runs if the music started playing successfully.
   - .catch(function) runs if the play failed.
   Browsers (Chrome, Edge, Safari) block sounds that start by themselves when
   the page loads, until the user clicks or presses a key. With .catch() we
   know that this happened, show a message, and start the music on the
   user's first click or key press. */
function startMusic() {
    backgroundMusic.play()
        .then(function () {
            musicIsOn = true;
            updateMusicButton();
            updateStatus("🎵 Welcome to the jungle! The jungle music is playing.");
        })
        .catch(function () {
            musicIsOn = false;
            updateMusicButton();
            updateStatus("🔇 The browser blocked the music - click anywhere or press any key to start the jungle sounds.");
            document.addEventListener("click", startMusicOnFirstAction);
            document.addEventListener("keydown", startMusicOnFirstAction);
        });
}

// Runs one time, on the first click or key press after autoplay was blocked
function startMusicOnFirstAction() {
    document.removeEventListener("click", startMusicOnFirstAction);
    document.removeEventListener("keydown", startMusicOnFirstAction);

    // if the user already turned the music on with the button - do nothing
    if (!musicIsOn) {
        startMusic();
    }
}

// Play / pause button for the background music
function toggleMusic() {
    if (musicIsOn) {
        backgroundMusic.pause();
        musicIsOn = false;
        updateMusicButton();
        updateStatus("Music paused. The animals are still here!");
    } else {
        startMusic();
    }
}


/* ---------------------------------------------------------
   3. Events (eventListeners)
   --------------------------------------------------------- */

// Mouse click on every animal card - a loop over the animals array
for (const animal of animals) {
    document.getElementById(animal.id).addEventListener("click", function () {
        playAnimal(animal);
    });
}

// Keyboard - listening on the whole document
document.addEventListener("keydown", function (event) {
    // holding a key down repeats the event - play only once
    if (event.repeat) {
        return;
    }

    // shortcuts like Ctrl+C (copy) should not play the cat
    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    // Enter / Space on a focused card already "click" it - don't play twice
    if (event.key === "Enter" || event.key === " ") {
        return;
    }

    const animal = findAnimalByKey(event);
    if (animal !== undefined) {
        playAnimal(animal);
    }
});

// Background music controls
musicButton.addEventListener("click", toggleMusic);

volumeSlider.addEventListener("input", function () {
    backgroundMusic.volume = volumeSlider.value / 100;   // slider 0-100 -> volume 0-1
});

randomButton.addEventListener("click", playRandomAnimal);

// When the page finished loading - start the jungle music
window.addEventListener("load", startMusic);

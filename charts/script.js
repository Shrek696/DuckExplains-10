/*
==============================================================
      _   ___     ___    ____   ____ ____  ___ ____ _____
     | | / \ \   / / \  / ___| / ___|  _ \|_ _|  _ \_   _|
  _  | |/ _ \ \ / / _ \ \___ \| |   | |_) || || |_) || |
 | |_| / ___ \ V / ___ \ ___) | |___|  _ < | ||  __/ | |
  \___/_/   \_\_/_/   \_\____/ \____|_| \_\___|_|    |_|

  WHAT HAPPENS WHEN YOU TAP
==============================================================

  In this file, from top to bottom:
  1. Find things     get the parts we need from index.html
  2. Move            swipe, arrow button and arrow keys
  3. Helpers         write text, tap a card and replay a movement
  4. Card 1          zoom out to zero
  5. Card 2          switch between tricky and honest
  6. Card 3          show each line
  7. Card 4          ice cream or sunburn
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Look again." to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const chartButton = document.querySelector("#chart-button");
const startSwitch = document.querySelector("#start-switch");
const paperLines = [...document.querySelectorAll(".paper-line")];
const sideButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [chartCard, startCard, paperCard, sideCard, questionCard] = cards;
const closedCards = cards.filter((card) => card.classList.contains("box-closed"));
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
const sideTexts = {
  ice: "People buy more",
  burn: "People get more",
};
let currentCard = 0;
let stuckTimer;

function goToCard(number) {
  const safeNumber = Math.max(0, Math.min(cards.length - 1, number));
  const startCard = currentCard;
  const scrollThere = () => {
    cards[safeNumber].scrollIntoView({ behavior: wantsLessMotion.matches ? "auto" : "smooth" });
  };
  const scrollAgainIfStuck = () => {
    if (currentCard === startCard) scrollThere();
  };
  if (feed.contains(document.activeElement)) feed.focus({ preventScroll: true });
  clearTimeout(stuckTimer);
  setTimeout(scrollThere, 50);
  stuckTimer = setTimeout(scrollAgainIfStuck, 600);
}

function showCard(number) {
  currentCard = number;
  cards[number].classList.add("seen");
  dots.forEach((dot, index) => dot.classList.toggle("on", index === number));
  nextButton.hidden = number === cards.length - 1;
  nextButton.classList.toggle("ready", cards[number].classList.contains("done"));
}

function finishCard(card) {
  card.classList.add("done");
  showCard(cards.indexOf(card));
}

const cardWatcher = new IntersectionObserver((changes) => {
  changes.forEach((change) => {
    if (change.isIntersecting) showCard(cards.indexOf(change.target));
  });
}, { root: feed, threshold: 0.51 });

cards.forEach((card) => cardWatcher.observe(card));

nextButton.addEventListener("click", () => goToCard(currentCard + 1));

addEventListener("keydown", (event) => {
  const steps = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
  if (!steps[event.key]) return;
  event.preventDefault();
  goToCard(currentCard + steps[event.key]);
});

function writeText(card, text) {
  card.querySelector("p").textContent = text;
}

function replayMovement(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function tapCard(card, text) {
  card.classList.add("tapped");
  card.classList.remove("box-closed");
  replayMovement(card.querySelector(".scene"), "hop");
  writeText(card, text);
  finishCard(card);
}

function zoomOut() {
  tapCard(chartCard, "Look again.");
}

chartButton.addEventListener("click", zoomOut);

function showStart(number) {
  startCard.dataset.start = number;
  startSwitch.textContent = number === 0 ? "Start at 97" : "Start at zero";
}

function switchStart() {
  const isTricky = startCard.dataset.start === "97";
  showStart(isTricky ? 0 : 97);
  tapCard(startCard, isTricky ? "Now it’s honest" : "It starts at 97");
}

startSwitch.addEventListener("click", switchStart);

function openLine(line) {
  line.classList.add("open");
  replayMovement(line, "jump");
  if (paperLines.every((oneLine) => oneLine.classList.contains("open"))) {
    writeText(paperCard, "Ask first. Then believe it.");
    finishCard(paperCard);
  }
}

paperLines.forEach((line) => line.addEventListener("click", () => openLine(line)));

function showSide(side) {
  sideCard.dataset.side = side;
  sideButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.side === side));
  writeText(sideCard, sideTexts[side]);
  finishCard(sideCard);
}

sideButtons.forEach((button) => button.addEventListener("click", () => showSide(button.dataset.side)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  tapCard(questionCard, isRight ? "Right! Summer is behind both." : "Nope. Summer is behind both.");
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done", "seen", "tapped");
    card.querySelector(".scene")?.classList.remove("hop");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  closedCards.forEach((card) => card.classList.add("box-closed"));
  paperLines.forEach((line) => line.classList.remove("open", "jump"));
  showStart(97);
  delete sideCard.dataset.side;
  sideButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);

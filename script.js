// DSA Ticket Counter - Queue is FIFO (First In, First Out)

// Question bank is an ARRAY of question objects.
const questionBank = [
  { text: "Which data structure follows the LIFO principle?", options: ["Queue", "Stack", "Array", "Graph"], answer: "Stack", topic: "Stack" },
  { text: "Which data structure follows FIFO?", options: ["Stack", "Tree", "Queue", "Linked List"], answer: "Queue", topic: "Queue" },
  { text: "What is the index of the first element in a typical zero-based array?", options: ["0", "1", "-1", "2"], answer: "0", topic: "Array" },
  { text: "Which sorting algorithm repeatedly swaps adjacent out-of-order elements?", options: ["Merge Sort", "Bubble Sort", "Selection Sort", "Quick Sort"], answer: "Bubble Sort", topic: "Sorting" },
  { text: "What is the time complexity of binary search on a sorted array?", options: ["O(n)", "O(n²)", "O(log n)", "O(1)"], answer: "O(log n)", topic: "Searching" },
  { text: "Which operation adds an element to the rear of a queue?", options: ["Push", "Pop", "Enqueue", "Dequeue"], answer: "Enqueue", topic: "Queue" },
  { text: "Which operation removes the top element from a stack?", options: ["Enqueue", "Pop", "Peek", "Insert"], answer: "Pop", topic: "Stack" },
  { text: "Which traversal visits the left subtree, root, then right subtree?", options: ["Preorder", "Postorder", "Inorder", "Level order"], answer: "Inorder", topic: "Tree" },
  { text: "What is the worst-case time complexity of linear search?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: "O(n)", topic: "Searching" },
  { text: "Which data structure uses nodes connected by edges?", options: ["Array", "Graph", "Stack", "Queue"], answer: "Graph", topic: "Graph" }
];

const customerNames = ["Aarav", "Mira", "Kabir", "Anaya", "Rohan", "Isha", "Dev", "Tara", "Vivaan", "Diya"];
const faces = ["🧑🏻", "👩🏼", "🧑🏽", "👩🏻", "🧑🏾", "👩🏽"];
const TOTAL_CUSTOMERS = 10;
const MAX_ANGER = 100;
const ANGER_PER_SECOND = 9; // anger rises automatically with time
const WRONG_ANSWER_BOOST = 15;

let customerQueue = []; // Queue storage: front is index 0, rear is last index.
let lives = 3;
let score = 0;
let ticketsSold = 0;
let servedOrLeft = 0;
let currentQuestion = null;
let running = false;
let lastTick = 0;
let animationId = null;
let questionCount = 0;

const $ = (id) => document.getElementById(id);

// ENQUEUE: add a customer at the rear of the queue.
function enqueue(customer) {
  customerQueue.push(customer);
}

// DEQUEUE: remove and return the customer at the front (FIFO).
function dequeue() {
  return customerQueue.length > 0 ? customerQueue.shift() : null;
}

function createCustomer(index) {
  return {
    id: index + 1,
    name: customerNames[index % customerNames.length],
    face: faces[index % faces.length],
    anger: 0
  };
}

function randomQuestion() {
  return questionBank[Math.floor(Math.random() * questionBank.length)];
}

function startGame() {
  cancelAnimationFrame(animationId);
  customerQueue = [];
  lives = 3; score = 0; ticketsSold = 0; servedOrLeft = 0;
  questionCount = 0; running = true;
  for (let i = 0; i < TOTAL_CUSTOMERS; i++) enqueue(createCustomer(i));
  currentQuestion = randomQuestion();
  questionCount = 1;
  lastTick = performance.now();
  $("endOverlay").classList.add("hidden");
  $("startBtn").textContent = "↻ Restart Game";
  $("feedback").textContent = "A customer is waiting. Choose the correct answer!";
  $("feedback").className = "feedback";
  render();
  animationId = requestAnimationFrame(gameLoop);
}

function gameLoop(now) {
  if (!running) return;
  const delta = Math.min((now - lastTick) / 1000, 0.1);
  lastTick = now;
  const front = customerQueue[0];
  if (front) {
    // The front customer's anger increases continuously while being served.
    front.anger = Math.min(MAX_ANGER, front.anger + ANGER_PER_SECOND * delta);
    if (front.anger >= MAX_ANGER) {
      const angryCustomer = dequeue();
      servedOrLeft++;
      lives--;
      $("feedback").textContent = `${angryCustomer.name} got too angry and left! You lost one life.`;
      $("feedback").className = "feedback bad";
      if (lives <= 0) {
        render();
        endGame(false);
        return;
      }
      if (customerQueue.length > 0) nextQuestion();
      else { render(); endGame(true); return; }
    }
  }
  render();
  animationId = requestAnimationFrame(gameLoop);
}

function chooseAnswer(selected, button) {
  if (!running || !currentQuestion || !customerQueue.length) return;
  if (selected === currentQuestion.answer) {
    const customer = dequeue();
    ticketsSold++;
    servedOrLeft++;
    score += 100 + Math.max(0, Math.round((MAX_ANGER - customer.anger) * 2));
    $("feedback").textContent = `Correct! ${customer.name} bought a ticket. + points`;
    $("feedback").className = "feedback good";
    if (customerQueue.length === 0) {
      render();
      endGame(true);
      return;
    }
    nextQuestion();
  } else {
    customerQueue[0].anger = Math.min(MAX_ANGER, customerQueue[0].anger + WRONG_ANSWER_BOOST);
    $("feedback").textContent = "Not quite! The customer is getting angrier. Try again!";
    $("feedback").className = "feedback bad";
    button.classList.add("wrong");
  }
  render();
}

function nextQuestion() {
  currentQuestion = randomQuestion();
  questionCount++;
}

function render() {
  $("lives").textContent = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(3 - Math.max(0, lives));
  $("score").textContent = score;
  $("tickets").textContent = ticketsSold;
  $("queueCount").textContent = `${customerQueue.length} customer${customerQueue.length === 1 ? "" : "s"} waiting`;
  $("queueVisual").textContent = customerQueue.length
    ? `FRONT → ${customerQueue.map(c => `[${c.name}]`).join(" → ")} → REAR`
    : "FRONT → [ empty ] ← REAR";

  const track = $("queueTrack");
  track.innerHTML = "";
  customerQueue.forEach((customer, index) => {
    const node = document.createElement("div");
    node.className = `customer ${index === 0 ? "front" : ""}`;
    const color = customer.anger < 40 ? "#47bf8a" : customer.anger < 75 ? "#f0a43b" : "#e65368";
    node.innerHTML = `
      <div class="person">${customer.face}</div>
      <div class="customer-name">${customer.name}${index === 0 ? " 👈" : ""}</div>
      <div class="anger-wrap"><div class="anger-fill" style="width:${customer.anger}%;background:${color}"></div></div>
      <div class="anger-label">ANGER ${Math.round(customer.anger)}%</div>`;
    track.appendChild(node);
  });

  $("questionNumber").textContent = `Question ${questionCount}`;
  const questionContent = $("questionContent");
  const answers = $("answers");
  answers.innerHTML = "";
  if (running && currentQuestion && customerQueue.length) {
    questionContent.innerHTML = `<h2>${customerQueue[0].face} ${customerQueue[0].name} asks:</h2><p>${currentQuestion.text}</p>`;
    currentQuestion.options.forEach(option => {
      const btn = document.createElement("button");
      btn.className = "answer-btn";
      btn.textContent = option;
      btn.addEventListener("click", () => chooseAnswer(option, btn));
      answers.appendChild(btn);
    });
  } else if (!running) {
    questionContent.innerHTML = '<p class="welcome">Your customers are ready! Start the game to begin the queue.</p>';
  }
}

function endGame(won) {
  running = false;
  cancelAnimationFrame(animationId);
  $("endEmoji").textContent = won ? "🏆" : "💔";
  $("endTitle").textContent = won ? "You served everyone!" : "Game Over!";
  $("endMessage").textContent = won
    ? "Amazing work! Every customer in the queue has been handled."
    : "The customers ran out of patience. Better luck next time!";
  $("finalTickets").textContent = ticketsSold;
  $("finalLives").textContent = lives;
  $("finalScore").textContent = score;
  $("endOverlay").classList.remove("hidden");
}

$("startBtn").addEventListener("click", startGame);
$("restartBtn").addEventListener("click", startGame);
render();

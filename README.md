# DSA Ticket Counter Game

A browser-based DSA activity game demonstrating Queue (FIFO), Array, and basic game logic.

## Run locally
1. Download and extract the ZIP.
2. Open the `dsa_ticket_counter` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Click **Start Game**.

## DSA concepts
- `questionBank` is an array of question objects.
- `customerQueue` stores customers in FIFO order.
- `enqueue()` adds a customer at the rear using `push()`.
- `dequeue()` removes the front customer using `shift()`.
- `randomQuestion()` selects a random question from the array.
- `gameLoop()` increases the front customer's anger over time.

## Files
- `index.html` - game structure
- `style.css` - design and animations
- `script.js` - queue, question bank, rules and game logic

## GitHub
Create a new public repository named `dsa-ticket-counter-game`, then run:
```bash
git init
git add .
git commit -m "Add DSA Ticket Counter game"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dsa-ticket-counter-game.git
git push -u origin main
```
Replace `YOUR-USERNAME` with your GitHub username.

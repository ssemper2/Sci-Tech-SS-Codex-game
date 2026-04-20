# Temple Match

## Description
Temple Match is a browser-based match-3 puzzle game inspired by Candy Crush. Players swap adjacent Temple University themed icons like cherries, diamonds, owls, bells, white hearts, and other campus-inspired symbols to create matches, score points, and advance through 100 levels.

## Features
- Temple-themed match-3 gameplay using only HTML, CSS, and vanilla JavaScript
- Visible header instructions plus a first-run instruction popup that the player acknowledges
- Score, target, level, move counter, and progress bar
- Extra moves feature that adds 3 moves during a level
- 100 levels with increasing or shifting difficulty through score goals, move limits, and icon variety
- Simple player login saved with `localStorage` to track unlocked progress
- Auto-advance and a Next Level button after level completion
- Power-ups that unlock as the player progresses and cost 1 move to use, including board shuffle and a 3x3 clear
- Confetti celebration whenever a level is completed
- Champion badge popup after level 100 with a Start Over button that resets saved progress to level 1
- Refined red Temple-inspired interface with clearer board presentation and stronger visual hierarchy
- Match detection, swap validation, gravity, refill, and cascading chain reactions

## How to Run
1. Open the project folder.
2. Double-click `index.html`, or right-click it and open it in any modern web browser.
3. Read the instruction popup and click the confirmation button.
4. Enter a player name if you want to save progress.
5. Click tiles on the board to start matching icons.
6. After each level win, watch for confetti and either let the game auto-advance or click `Next Level`.
7. After beating level 100, use the badge popup `Start Over` button to reset saved progress back to level 1.

## Requirements
- A modern desktop or mobile web browser such as Chrome, Edge, Firefox, or Safari
- No external dependencies, frameworks, or installation steps

## File Structure
- `index.html` - main game layout and interface
- `styles.css` - Temple-themed styling and responsive layout
- `script.js` - all game logic, level system, progress saving, and interactions
- `README.md` - project overview and usage instructions

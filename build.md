# AI Agent Project Prompt — BUILD

IMPORTANT:
- Only focus on building the application
- Assume a clean, working implementation is expected
- Include a README with clear instructions on how to run the app

---

## Goal
Create a browser-based on candy crush that allows users to match temple univeristy themed icons like cherrys, diamonds, owls, bells, white hearts, etc.

---

## Technical Requirements
- Use HTML, CSS, and vanilla JavaScript only
- Must run by opening index.html in a browser
- No frameworks or external dependencies
- Keep the implementation simple and functional

---

## Features
The application must include:

- A clear user interface
- Instructions visible to the user
- At least 2 interactive features

Custom Features:
- Feature 1: extra moves
- Feature 2: 100 levels and each level inscreases/decrases difficulty 
- Feature 3: a way to log-in to track progress
- Feature 4: "power ups" to assit clearing/matching icons

---

## Behavior & Logic
- User action: Player clicks or taps two adjacent tiles that are the samp icons to swap their positions.
- System response: Validate that the tiles are adjacent. Perform the swap. Check for matches of 3+ identical tiles in a row or column. If a match is found: Remove matched tiles. Award points based on match size. Trigger gravity so tiles above fall down. Generate new tiles at the top. Chain reactions (cascades) continue until no new matches form. If no match is created: Revert the swap.
- Success condition: Player reaches the target score or completes the level objective (e.g., clears a certain number/type of tiles) within a limited number of moves. Level is completed.

---

## File Structure
Generate exactly these files:

- index.html
- styles.css
- script.js
- README.md

Ensure:
- All files are properly linked
- Code runs without console errors

---

## README Requirements
Create a README.md that includes:

- Project title
- Description of what the app does
- Features list
- Step-by-step instructions to run the app
- Requirements (browser, any dependencies if used)
- File structure overview

---

## Output Format
Provide:

1. Code for each file in separate sections
2. README.md
3. A short explanation of how the app works
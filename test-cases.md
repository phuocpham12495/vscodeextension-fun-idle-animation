## [TC001.1] Verify 'Idle' AI Agent Animation
**Preconditions:** The VS Code extension is installed and active. The AI agent is in an idle state (no operations requested).

**Steps:**
1. Ensure the AI agent is idle.
2. Observe the AI agent's visual representation in the VS Code UI.

**Expected Result:** A 'breathing' animation is displayed for the AI agent.

---

## [TC001.2] Verify 'Generating' AI Agent Animation
**Preconditions:** The VS Code extension is installed and active. The AI agent is capable of initiating a generation task.

**Steps:**
1. Request the AI agent to generate code/text.
2. Observe the AI agent's visual representation during the generation process.

**Expected Result:** A 'fast typing/sparks' animation is displayed for the AI agent.

---

## [TC001.3] Verify 'Thinking' AI Agent Animation
**Preconditions:** The VS Code extension is installed and active. The AI agent is capable of entering a thinking state (e.g., analyzing context before generating).

**Steps:**
1. Trigger an AI operation that involves a 'thinking' phase.
2. Observe the AI agent's visual representation during the thinking process.

**Expected Result:** A 'pacing character' animation is displayed for the AI agent.

---

## [TC001.4] Verify 'Refactoring' AI Agent Animation
**Preconditions:** The VS Code extension is installed and active. The AI agent is capable of initiating a refactoring task.

**Steps:**
1. Request the AI agent to refactor a piece of code.
2. Observe the AI agent's visual representation during the refactoring process.

**Expected Result:** A 'hammering/building' animation is displayed for the AI agent.

---

## [TC001.5] Verify 'Debugging' AI Agent Animation
**Preconditions:** The VS Code extension is installed and active. The AI agent is capable of initiating a debugging task.

**Steps:**
1. Request the AI agent to assist with debugging (e.g., find a bug in code).
2. Observe the AI agent's visual representation during the debugging process.

**Expected Result:** A 'detective' animation is displayed for the AI agent.

---

## [TC001.6] Verify Smooth Animation Transitions
**Preconditions:** The VS Code extension is installed and active. The AI agent can transition between different states.

**Steps:**
1. Trigger AI agent to go from 'Idle' to 'Generating'.
2. Observe the transition.
3. Trigger AI agent to go from 'Generating' to 'Thinking'.
4. Observe the transition.
5. Trigger AI agent to go from 'Thinking' to 'Idle'.
6. Observe the transition.

**Expected Result:** Animations transition smoothly between states without abrupt cuts or glitches.

---

## [TC002.1] Verify Pet Animation 'Tired' for Slow AI Response
**Preconditions:** The VS Code extension is installed and active. A pet companion is enabled. The AI agent can be configured to provide a slow response.

**Steps:**
1. Configure/simulate a scenario where the AI agent provides a deliberately slow response to a task (e.g., generation).
2. Initiate an AI task.
3. Observe the pet companion's animation during and after the slow AI response.

**Expected Result:** The pet animation displays 'tired' after or during the slow AI agent response.

---

## [TC002.2] Verify Pet Animation 'Excited' for Fast AI Response
**Preconditions:** The VS Code extension is installed and active. A pet companion is enabled. The AI agent can be configured to provide a fast response.

**Steps:**
1. Configure/simulate a scenario where the AI agent provides a deliberately fast response to a task (e.g., generation).
2. Initiate an AI task.
3. Observe the pet companion's animation during and after the fast AI response.

**Expected Result:** The pet animation displays 'excited' when the AI agent completes a task quickly.

---

## [TC002.3] Verify Pet Animations are Distinct from AI Agent Animations
**Preconditions:** The VS Code extension is installed and active. Both AI agent and pet companion animations are enabled.

**Steps:**
1. Trigger an AI agent state change (e.g., Generating).
2. Observe both the AI agent animation and the pet companion animation simultaneously.
3. Trigger a slow/fast AI response.
4. Observe both animations.

**Expected Result:** The pet animations are visually distinct and do not interfere with the AI agent's specific state animations.

---

## [TC003.1] Verify Mini-Scene Animation Replaces Standard Spinner
**Preconditions:** The VS Code extension is installed and active. There is a scenario in VS Code that typically displays a standard loading spinner.

**Steps:**
1. Trigger an operation (e.g., a long-running extension command, saving a large file, network request) that would normally show a standard loading spinner in VS Code.
2. Observe the area where the spinner would appear.

**Expected Result:** A mini-scene animation (e.g., LEGO building, cooking, launching code) is displayed instead of a standard spinner.

---

## [TC003.2] Verify Multiple Mini-Scenes and Random/Thematic Selection
**Preconditions:** The VS Code extension is installed and active. Multiple mini-scene animations are available. A scenario to trigger loading spinners frequently exists.

**Steps:**
1. Repeatedly trigger operations that display a mini-scene animation (e.g., multiple saves, consecutive AI tasks).
2. Observe the displayed mini-scenes over several occurrences.

**Expected Result:** Different mini-scene animations are displayed, indicating a random or thematic selection from multiple available scenes.

---

## [TC003.3] Verify Mini-Scenes are Small and Non-Intrusive
**Preconditions:** The VS Code extension is installed and active. A mini-scene animation is active.

**Steps:**
1. Trigger a mini-scene animation.
2. Observe its size and position within the VS Code UI.
3. Verify that it does not obscure critical UI elements or distract from code editing.

**Expected Result:** The mini-scene animations are small, non-intrusive, and blend seamlessly into the VS Code UI without hindering usability.

---

## [TC004.1] Verify Clicking Idle Character Triggers Unique Animation Combo
**Preconditions:** The VS Code extension is installed and active. The AI agent is in the 'Idle' state.

**Steps:**
1. Ensure the AI agent is in the 'Idle' state and displaying its breathing animation.
2. Click on the animated character (or its designated interactive area).
3. Observe the character's reaction.

**Expected Result:** Clicking the animated character in idle mode triggers a unique, distinct animation combo.

---

## [TC004.2] Verify Dragging Idle Character Moves Position
**Preconditions:** The VS Code extension is installed and active. The AI agent is in the 'Idle' state.

**Steps:**
1. Ensure the AI agent is in the 'Idle' state.
2. Click and hold the animated character (or its designated interactive area).
3. Drag the mouse/cursor to move the character.
4. Release the mouse/cursor.

**Expected Result:** Dragging the animated character moves its position within a confined, predefined area in the VS Code UI.

---

## [TC004.3] Verify Idle Character Stays within Confined Area
**Preconditions:** The VS Code extension is installed and active. The AI agent is in the 'Idle' state.

**Steps:**
1. Drag the animated character to the edges of its allowed movement area.
2. Attempt to drag the character beyond the boundaries.

**Expected Result:** The animated character cannot be dragged outside its predefined confined area.

---

## [TC005.1] Verify Progress Bar Displayed During AI Operations
**Preconditions:** The VS Code extension is installed and active. An AI operation is pending or in progress.

**Steps:**
1. Initiate an AI operation (e.g., generate code, refactor, debug).
2. Observe the VS Code UI for the duration of the AI operation.

**Expected Result:** A progress bar animation is displayed prominently during the AI operation.

---

## [TC005.2] Verify Humorous Messages in Progress Bar
**Preconditions:** The VS Code extension is installed and active. A progress bar is displayed during an AI operation.

**Steps:**
1. Initiate an AI operation.
2. Observe the text displayed alongside or within the progress bar.

**Expected Result:** The progress bar displays humorous messages (e.g., 'Naming variables...', 'Arguing with TypeScript...') that change periodically.

---

## [TC005.3] Verify Simulated Progress Bar Fill Rate
**Preconditions:** The VS Code extension is installed and active. A progress bar is displayed during an AI operation.

**Steps:**
1. Initiate multiple AI operations with varying actual completion times (some fast, some slow).
2. Observe the fill rate of the progress bar for each operation.

**Expected Result:** The progress bar's fill rate appears simulated and does not directly correlate with the actual AI progress, providing a 'fake' sense of progress.

---

## [TC006.1] Verify Neural Network Visualization for 'Thinking' State
**Preconditions:** The VS Code extension is installed and active. The AI agent enters a 'thinking' state. A neural network visualization is enabled.

**Steps:**
1. Trigger an AI operation that causes the AI agent to enter a 'thinking' state.
2. Observe the displayed visualization.

**Expected Result:** A pulsing neural network animation is displayed during the AI 'thinking' state.

---

## [TC006.2] Verify Token Flow Visualization for 'Thinking' State
**Preconditions:** The VS Code extension is installed and active. The AI agent enters a 'thinking' state. A token flow visualization is enabled.

**Steps:**
1. Trigger an AI operation that causes the AI agent to enter a 'thinking' state.
2. Observe the displayed visualization.

**Expected Result:** A token flow animation is displayed during the AI 'thinking' state.

---

## [TC006.3] Verify Code Tree Visualization for 'Thinking' State
**Preconditions:** The VS Code extension is installed and active. The AI agent enters a 'thinking' state. A code tree visualization is enabled.

**Steps:**
1. Trigger an AI operation that causes the AI agent to enter a 'thinking' state.
2. Observe the displayed visualization.

**Expected Result:** A growing code tree animation is displayed during the AI 'thinking' state.

---

## [TC006.4] Verify Distinctness of Thinking Visualizations
**Preconditions:** The VS Code extension is installed and active. Multiple thinking visualizations are available.

**Steps:**
1. Switch between different thinking visualizations (if configurable) or observe different instances.
2. Confirm each visualization conveys a sense of complex computation.

**Expected Result:** Each thinking visualization (neural network, token flow, code tree) is distinct and visually conveys a sense of complex computation.

---

## [TC007.1] Verify Sound Effects Can Be Enabled/Disabled
**Preconditions:** The VS Code extension is installed and active. Sound effects are a configurable option in extension settings.

**Steps:**
1. Open VS Code extension settings.
2. Locate the setting for sound effects.
3. Toggle sound effects OFF.
4. Trigger an AI operation (e.g., generation).
5. Toggle sound effects ON.
6. Trigger another AI operation.

**Expected Result:** Sound effects are correctly enabled when ON and silenced when OFF, as per extension settings.

---

## [TC007.2] Verify Mechanical Keyboard Sounds During 'Generating'
**Preconditions:** The VS Code extension is installed and active. Sound effects are enabled. The AI agent can enter a 'generating' state.

**Steps:**
1. Ensure sound effects are enabled.
2. Request the AI agent to generate code/text.
3. Listen for sound output during the 'generating' state.

**Expected Result:** Mechanical keyboard sounds play during the 'generating' animation.

---

## [TC007.3] Verify Magic Spell Sounds for 'Generation Complete'
**Preconditions:** The VS Code extension is installed and active. Sound effects are enabled. The AI agent can complete a generation task.

**Steps:**
1. Ensure sound effects are enabled.
2. Request the AI agent to generate code/text and wait for completion.
3. Listen for sound output immediately upon completion.

**Expected Result:** Magic spell sounds play when the AI agent completes a generation task.

---

## [TC007.4] Verify Lo-Fi Music Loop During 'Idle' or 'Thinking'
**Preconditions:** The VS Code extension is installed and active. Sound effects are enabled. The AI agent can enter 'idle' or 'thinking' states.

**Steps:**
1. Ensure sound effects are enabled.
2. Ensure the AI agent is in an 'Idle' state.
3. Listen for background music.
4. Trigger an AI operation to enter a 'Thinking' state.
5. Listen for background music.

**Expected Result:** A lo-fi music loop plays continuously during 'idle' or 'thinking' states when sound effects are enabled.

---

## [TC008.1] Verify Theme Selection Changes All Animations Visually
**Preconditions:** The VS Code extension is installed and active. Multiple theme packs (e.g., Cyberpunk, Medieval) are available in settings.

**Steps:**
1. Open VS Code extension settings.
2. Select 'Cyberpunk' theme pack.
3. Observe the AI agent's idle animation, pet companion (if enabled), and trigger a mini-scene.
4. Switch theme pack to 'Medieval'.
5. Observe the same animations again.

**Expected Result:** Selecting a theme pack changes the visual style of all animations (AI states, pet, mini-scenes) to match the chosen theme. The animations look distinctly different between themes.

---

## [TC008.2] Verify Visual Consistency Across a Selected Theme
**Preconditions:** The VS Code extension is installed and active. A specific theme (e.g., Anime) is selected.

**Steps:**
1. Select the 'Anime' theme pack.
2. Trigger various AI states (Idle, Generating, Thinking, Refactoring, Debugging).
3. Observe the pet companion reactions (tired, excited).
4. Trigger mini-scene animations.
5. Observe the humorous progress bar.

**Expected Result:** All animations consistently adhere to the visual style of the currently selected theme pack, maintaining a cohesive aesthetic.

---

## [TC009.1] Verify Productivity Metrics Display Upon AI Task Completion
**Preconditions:** The VS Code extension is installed and active. The AI agent can complete a task.

**Steps:**
1. Initiate an AI task (e.g., code generation).
2. Wait for the AI task to complete.

**Expected Result:** Upon completion of the AI task, a summary displaying response time, tokens used, and speed comparison appears.

---

## [TC009.2] Verify Accuracy of Displayed Productivity Metrics
**Preconditions:** The VS Code extension is installed and active. The AI agent can complete a task.

**Steps:**
1. Initiate an AI task and note the actual response time and estimated token count (if visible in logs/developer tools).
2. Upon completion, compare the displayed 'response time' and 'tokens used' with the noted values.
3. Perform multiple runs and verify the 'speed comparison to previous runs' updates logically.

**Expected Result:** The displayed productivity metrics (response time, tokens used) are accurate or reasonably estimated. The speed comparison updates correctly based on historical data.

---

## [TC009.3] Verify Non-Intrusive Presentation of Productivity Metrics
**Preconditions:** The VS Code extension is installed and active. Productivity metrics are displayed upon AI task completion.

**Steps:**
1. Trigger an AI task and observe the display of productivity metrics upon completion.
2. Verify that the metrics do not block or obscure critical code or UI elements.

**Expected Result:** Productivity metrics are presented in a non-intrusive way, potentially integrated into the animation context or a subtle notification area, without disrupting the workflow.
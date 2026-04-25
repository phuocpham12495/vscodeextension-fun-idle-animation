// @ts-nocheck
/**
 * Fun Idle Animation - Webview Client Script
 * Xử lý animations, user interactions, và giao tiếp với extension
 */
(function () {
  const vscode = acquireVsCodeApi();

  // === State ===
  let currentState = 'IDLE';
  let settings = {};
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };
  let charPosition = { x: 0, y: 0 };
  let progressInterval = null;
  let neuralAnimFrame = null;
  let currentVizType = 0; // 0=neural, 1=tokenFlow, 2=codeTree
  const VIZ_TYPES = ['neural', 'tokenFlow', 'codeTree'];

  // === Audio Context (Web Audio API) ===
  let audioCtx = null;
  let lofiOsc = null;
  let lofiGain = null;
  let isLofiPlaying = false;

  // === DOM Elements ===
  const container = document.getElementById('animation-container');
  const character = document.getElementById('main-character');
  const pet = document.getElementById('pet-companion');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = progressBar.querySelector('.progress-fill');
  const progressMsg = progressBar.querySelector('.progress-message');
  const metricsDisplay = document.getElementById('metrics-display');
  const stateLabel = document.getElementById('state-label');
  const stateIcon = stateLabel.querySelector('.state-icon');
  const stateText = stateLabel.querySelector('.state-text');
  const miniScene = document.getElementById('mini-scene');
  const clickEffect = character.querySelector('.click-effect');
  const aiViz = document.getElementById('ai-visualization');
  const neuralCanvas = document.getElementById('neural-canvas');
  const neuralCtx = neuralCanvas.getContext('2d');

  // === Humorous Progress Messages ===
  const progressMessages = [
    'Naming variables... 🤔',
    'Arguing with TypeScript... 💢',
    'Consulting Stack Overflow... 📚',
    'Reticulating splines... 🌀',
    'Compiling emotions... 💖',
    'Debugging the debugger... 🐛',
    'Negotiating with the compiler... 🤝',
    'Generating spaghetti code... 🍝',
    'Counting semicolons... ;',
    'Optimizing vibes... ✨',
    'Refactoring reality... 🔧',
    'Downloading more RAM... 💾',
    'Teaching AI to code... 🤖',
    'Solving P = NP... 🧮',
    'Aligning divs to center... 😱',
    'Feeding the pet bytes... 🐱',
    'Converting coffee to code... ☕',
    'Deploying to production... 🚀',
    'Googling the error... 🔍',
    'Blaming the intern... 👤'
  ];

  // === Mini Scenes ===
  const miniScenes = [
    { emoji: '🧱🔨', label: 'Building blocks...' },
    { emoji: '🍳👨‍🍳', label: 'Cooking functions...' },
    { emoji: '🚀🌙', label: 'Launching code...' },
    { emoji: '🧙‍♂️✨', label: 'Casting spells...' },
    { emoji: '🎨🖌️', label: 'Painting pixels...' },
    { emoji: '⚗️🔬', label: 'Experimenting...' },
    { emoji: '🏗️🏰', label: 'Constructing...' },
    { emoji: '🎵🎹', label: 'Composing logic...' },
  ];

  // === State Config ===
  const stateConfig = {
    IDLE: { icon: '💤', text: 'Idle', cssClass: 'state-idle' },
    GENERATING: { icon: '⚡', text: 'Generating', cssClass: 'state-generating' },
    THINKING: { icon: '🧠', text: 'Thinking', cssClass: 'state-thinking' },
    REFACTORING: { icon: '🔧', text: 'Refactoring', cssClass: 'state-refactoring' },
    DEBUGGING: { icon: '🔍', text: 'Debugging', cssClass: 'state-debugging' },
    COMPLETED: { icon: '✅', text: 'Completed', cssClass: 'state-completed' },
  };

  // === Initialize ===
  function init() {
    setupDragAndDrop();
    setupClickInteraction();
    applyState('IDLE');
    vscode.postMessage({ command: 'ready' });
  }

  // === State Management ===
  function applyState(newState) {
    const oldState = currentState;
    currentState = newState;

    // Remove old state class
    Object.values(stateConfig).forEach(c => {
      container.classList.remove(c.cssClass);
    });

    // Add transition class
    character.classList.add('transitioning');
    setTimeout(() => character.classList.remove('transitioning'), 500);

    // Apply new state
    const config = stateConfig[newState] || stateConfig.IDLE;
    container.classList.add(config.cssClass);
    stateIcon.textContent = config.icon;
    stateText.textContent = config.text;

    // Hide all state overlays
    document.querySelectorAll('.state-overlay').forEach(el => {
      el.style.display = 'none';
    });

    // Handle state-specific features
    handleProgressBar(newState);
    handleMiniScene(newState);
    handleAIVisualization(newState);
    handlePetReaction(newState);
    handleSound(newState);
  }

  // === Progress Bar ===
  function handleProgressBar(state) {
    if (!settings.progressBarEnabled) {
      progressBar.classList.add('hidden');
      return;
    }

    if (state === 'GENERATING' || state === 'THINKING' || 
        state === 'REFACTORING' || state === 'DEBUGGING') {
      progressBar.classList.remove('hidden');
      startProgress();
    } else {
      if (state === 'COMPLETED') {
        progressFill.style.width = '100%';
        progressMsg.textContent = 'Done! 🎉';
        setTimeout(() => progressBar.classList.add('hidden'), 2000);
      } else {
        progressBar.classList.add('hidden');
      }
      stopProgress();
    }
  }

  function startProgress() {
    let progress = 0;
    let msgIndex = Math.floor(Math.random() * progressMessages.length);
    stopProgress();

    progressFill.style.width = '0%';
    progressMsg.textContent = progressMessages[msgIndex];

    progressInterval = setInterval(() => {
      // Simulated progress - slows down as it approaches 90%
      const remaining = 90 - progress;
      progress += remaining * 0.02 + Math.random() * 2;
      progress = Math.min(progress, 90);
      progressFill.style.width = progress + '%';

      // Change message periodically
      if (Math.random() < 0.1) {
        msgIndex = (msgIndex + 1) % progressMessages.length;
        progressMsg.textContent = progressMessages[msgIndex];
      }
    }, 500);
  }

  function stopProgress() {
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
  }

  // === Mini Scenes ===
  function handleMiniScene(state) {
    if (!settings.miniScenesEnabled) {
      miniScene.classList.add('hidden');
      return;
    }

    // TC003.1: Mini-scenes for ALL active AI states (replaces standard spinners)
    if (state === 'GENERATING' || state === 'THINKING' ||
        state === 'REFACTORING' || state === 'DEBUGGING') {
      const scene = miniScenes[Math.floor(Math.random() * miniScenes.length)];
      miniScene.querySelector('.scene-content').textContent = scene.emoji;
      miniScene.querySelector('.scene-label').textContent = scene.label;
      miniScene.classList.remove('hidden');
    } else {
      miniScene.classList.add('hidden');
    }
  }

  // === AI Visualization (Neural Network / Token Flow / Code Tree) ===
  function handleAIVisualization(state) {
    if (!settings.aiVisualizationEnabled) {
      aiViz.classList.add('hidden');
      return;
    }

    // TC006.1-4: Show visualizations during THINKING and GENERATING
    if (state === 'THINKING' || state === 'GENERATING') {
      aiViz.classList.remove('hidden');
      // Cycle to next visualization type each time
      currentVizType = (currentVizType + 1) % VIZ_TYPES.length;
      startVisualization();
    } else {
      aiViz.classList.add('hidden');
      stopNeuralAnimation();
    }
  }

  function startVisualization() {
    stopNeuralAnimation();
    const vizType = settings.aiVisualizationType || 'auto';
    if (vizType === 'auto') {
      // TC006.4: Auto-cycle through all 3 distinct visualization types
      switch (VIZ_TYPES[currentVizType]) {
        case 'neural':   startNeuralAnimation(); break;
        case 'tokenFlow': startTokenFlowAnimation(); break;
        case 'codeTree':  startCodeTreeAnimation(); break;
      }
    } else {
      // Fixed type from settings
      switch (vizType) {
        case 'neural':   startNeuralAnimation(); break;
        case 'tokenFlow': startTokenFlowAnimation(); break;
        case 'codeTree':  startCodeTreeAnimation(); break;
        default: startNeuralAnimation(); break;
      }
    }
  }

  function startNeuralAnimation() {
    stopNeuralAnimation();
    const w = neuralCanvas.width;
    const h = neuralCanvas.height;

    // Create nodes
    const layers = [4, 6, 6, 4];
    const nodes = [];
    layers.forEach((count, li) => {
      const x = (w / (layers.length + 1)) * (li + 1);
      for (let i = 0; i < count; i++) {
        const y = (h / (count + 1)) * (i + 1);
        nodes.push({ x, y, layer: li, pulse: Math.random() * Math.PI * 2 });
      }
    });

    function draw() {
      neuralCtx.clearRect(0, 0, w, h);
      const t = Date.now() / 1000;
      const style = getComputedStyle(container);
      const accentColor = style.getPropertyValue('--char-accent').trim();

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (nodes[j].layer === nodes[i].layer + 1) {
            const alpha = 0.1 + 0.15 * Math.sin(t * 2 + nodes[i].pulse);
            neuralCtx.beginPath();
            neuralCtx.moveTo(nodes[i].x, nodes[i].y);
            neuralCtx.lineTo(nodes[j].x, nodes[j].y);
            neuralCtx.strokeStyle = accentColor.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
            neuralCtx.lineWidth = 0.8;
            neuralCtx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach(node => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + node.pulse);
        const radius = 3 + pulse * 2;
        neuralCtx.beginPath();
        neuralCtx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        neuralCtx.fillStyle = accentColor;
        neuralCtx.globalAlpha = 0.4 + pulse * 0.6;
        neuralCtx.fill();
        neuralCtx.globalAlpha = 1;
      });

      // Traveling data packets
      const packetCount = 3;
      for (let p = 0; p < packetCount; p++) {
        const phase = (t * 0.5 + p / packetCount) % 1;
        const x = phase * w;
        const y = h / 2 + Math.sin(phase * Math.PI * 4) * 30;
        neuralCtx.beginPath();
        neuralCtx.arc(x, y, 2, 0, Math.PI * 2);
        neuralCtx.fillStyle = accentColor;
        neuralCtx.fill();
      }

      neuralAnimFrame = requestAnimationFrame(draw);
    }
    draw();
  }

  function stopNeuralAnimation() {
    if (neuralAnimFrame) {
      cancelAnimationFrame(neuralAnimFrame);
      neuralAnimFrame = null;
    }
  }

  // === TC006.2: Token Flow Visualization ===
  function startTokenFlowAnimation() {
    stopNeuralAnimation();
    const w = neuralCanvas.width;
    const h = neuralCanvas.height;
    const tokens = [];
    for (let i = 0; i < 20; i++) {
      tokens.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: 2 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    function draw() {
      neuralCtx.clearRect(0, 0, w, h);
      const t = Date.now() / 1000;
      const style = getComputedStyle(container);
      const accentColor = style.getPropertyValue('--char-accent').trim();
      // Draw flow lines
      for (let i = 0; i < tokens.length; i++) {
        const tk = tokens[i];
        tk.x += tk.vx;
        tk.y += tk.vy;
        if (tk.x < 0 || tk.x > w) tk.vx *= -1;
        if (tk.y < 0 || tk.y > h) tk.vy *= -1;
        // Draw token
        const pulse = 0.5 + 0.5 * Math.sin(t * 4 + tk.phase);
        neuralCtx.beginPath();
        neuralCtx.arc(tk.x, tk.y, tk.size * pulse, 0, Math.PI * 2);
        neuralCtx.fillStyle = accentColor;
        neuralCtx.globalAlpha = 0.3 + pulse * 0.5;
        neuralCtx.fill();
        neuralCtx.globalAlpha = 1;
        // Draw connections to nearby tokens
        for (let j = i + 1; j < tokens.length; j++) {
          const dx = tokens[j].x - tk.x;
          const dy = tokens[j].y - tk.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 80) {
            neuralCtx.beginPath();
            neuralCtx.moveTo(tk.x, tk.y);
            neuralCtx.lineTo(tokens[j].x, tokens[j].y);
            neuralCtx.strokeStyle = accentColor;
            neuralCtx.globalAlpha = (1 - dist / 80) * 0.3;
            neuralCtx.lineWidth = 0.5;
            neuralCtx.stroke();
            neuralCtx.globalAlpha = 1;
          }
        }
      }
      // Flowing stream across center
      for (let s = 0; s < 8; s++) {
        const phase = (t * 0.8 + s / 8) % 1;
        const sx = phase * w;
        const sy = h / 2 + Math.sin(phase * Math.PI * 3 + s) * 25;
        neuralCtx.beginPath();
        neuralCtx.arc(sx, sy, 3, 0, Math.PI * 2);
        neuralCtx.fillStyle = accentColor;
        neuralCtx.globalAlpha = 0.8 - phase * 0.6;
        neuralCtx.fill();
        neuralCtx.globalAlpha = 1;
      }
      neuralAnimFrame = requestAnimationFrame(draw);
    }
    draw();
  }

  // === TC006.3: Code Tree Visualization ===
  function startCodeTreeAnimation() {
    stopNeuralAnimation();
    const w = neuralCanvas.width;
    const h = neuralCanvas.height;
    function draw() {
      neuralCtx.clearRect(0, 0, w, h);
      const t = Date.now() / 1000;
      const style = getComputedStyle(container);
      const accentColor = style.getPropertyValue('--char-accent').trim();
      // Draw growing tree from bottom center
      const trunkX = w / 2;
      const trunkBottom = h - 10;
      const growth = (Math.sin(t * 0.5) + 1) / 2; // 0-1 pulsing
      // Trunk
      neuralCtx.beginPath();
      neuralCtx.moveTo(trunkX, trunkBottom);
      neuralCtx.lineTo(trunkX, trunkBottom - 60);
      neuralCtx.strokeStyle = accentColor;
      neuralCtx.globalAlpha = 0.6;
      neuralCtx.lineWidth = 3;
      neuralCtx.stroke();
      neuralCtx.globalAlpha = 1;
      // Branches (recursive-like)
      function drawBranch(x, y, angle, len, depth) {
        if (depth <= 0 || len < 5) return;
        const endX = x + Math.cos(angle) * len;
        const endY = y + Math.sin(angle) * len;
        const pulse = 0.4 + 0.6 * Math.sin(t * 2 + depth * 0.5);
        neuralCtx.beginPath();
        neuralCtx.moveTo(x, y);
        neuralCtx.lineTo(endX, endY);
        neuralCtx.strokeStyle = accentColor;
        neuralCtx.globalAlpha = pulse * (depth / 5);
        neuralCtx.lineWidth = depth * 0.6;
        neuralCtx.stroke();
        neuralCtx.globalAlpha = 1;
        // Leaf nodes
        if (depth <= 2) {
          neuralCtx.beginPath();
          neuralCtx.arc(endX, endY, 3 + growth * 3, 0, Math.PI * 2);
          neuralCtx.fillStyle = accentColor;
          neuralCtx.globalAlpha = pulse * 0.7;
          neuralCtx.fill();
          neuralCtx.globalAlpha = 1;
        }
        const spread = 0.5 + growth * 0.3;
        drawBranch(endX, endY, angle - spread, len * 0.7, depth - 1);
        drawBranch(endX, endY, angle + spread, len * 0.7, depth - 1);
      }
      drawBranch(trunkX, trunkBottom - 60, -Math.PI / 2 - 0.3, 35 + growth * 10, 5);
      drawBranch(trunkX, trunkBottom - 60, -Math.PI / 2 + 0.3, 35 + growth * 10, 5);
      // Floating code symbols
      const symbols = ['{', '}', '()', '=>', 'fn', '[]', '++', '&&'];
      for (let i = 0; i < 5; i++) {
        const phase = (t * 0.3 + i / 5) % 1;
        const sx = 30 + (i / 5) * (w - 60);
        const sy = h * (1 - phase);
        neuralCtx.font = '10px monospace';
        neuralCtx.fillStyle = accentColor;
        neuralCtx.globalAlpha = (1 - phase) * 0.5;
        neuralCtx.fillText(symbols[i % symbols.length], sx, sy);
        neuralCtx.globalAlpha = 1;
      }
      neuralAnimFrame = requestAnimationFrame(draw);
    }
    draw();
  }

  // === Pet Reactions ===
  function handlePetReaction(state) {
    if (!settings.petEnabled) {
      pet.classList.add('hidden');
      return;
    }
    pet.classList.remove('hidden');
    pet.classList.remove('pet-tired', 'pet-excited');

    const petMood = pet.querySelector('.pet-mood');
    const moodEmoji = pet.querySelector('.mood-emoji');
    const speechBubble = pet.querySelector('.pet-speech-bubble');
    const speechText = pet.querySelector('.pet-speech-text');

    // Hide mood by default
    if (petMood) petMood.style.display = 'none';
    speechBubble.classList.add('hidden');

    switch (state) {
      case 'IDLE':
        // Cat is relaxed, tail wagging gently
        break;
      case 'GENERATING':
        // Cat watches curiously
        if (moodEmoji) { moodEmoji.textContent = '👀'; petMood.style.display = 'block'; }
        showPetSpeech('Ooh, typing! 🐱');
        break;
      case 'THINKING':
        // Cat is also thinking
        if (moodEmoji) { moodEmoji.textContent = '🤔'; petMood.style.display = 'block'; }
        showPetSpeech('Hmm... 🐱');
        break;
      case 'REFACTORING':
        // TC002.3: Pet distinct reaction during refactoring
        if (moodEmoji) { moodEmoji.textContent = '🔨'; petMood.style.display = 'block'; }
        showPetSpeech('Building! 🏗️');
        break;
      case 'DEBUGGING':
        // TC002.3: Pet distinct reaction during debugging
        if (moodEmoji) { moodEmoji.textContent = '🐛'; petMood.style.display = 'block'; }
        showPetSpeech('Found a bug? 🕵️');
        break;
      case 'COMPLETED':
        pet.classList.add('pet-excited');
        if (moodEmoji) { moodEmoji.textContent = '🎉'; petMood.style.display = 'block'; }
        showPetSpeech('Meow! Done! 🐱');
        break;
      default:
        break;
    }
  }

  function setPetMood(mood) {
    pet.classList.remove('pet-tired', 'pet-excited');
    if (mood === 'tired') {
      pet.classList.add('pet-tired');
      showPetSpeech('Zzz... 😴');
    } else if (mood === 'excited') {
      pet.classList.add('pet-excited');
      showPetSpeech('Yay! Fast! 🐱');
    }
  }

  function showPetSpeech(text) {
    const speechBubble = pet.querySelector('.pet-speech-bubble');
    const speechText = pet.querySelector('.pet-speech-text');
    speechText.textContent = text;
    speechBubble.classList.remove('hidden');
    setTimeout(() => speechBubble.classList.add('hidden'), 3000);
  }

  // === Click Interaction ===
  function setupClickInteraction() {
    character.addEventListener('click', (e) => {
      if (isDragging) return;
      if (currentState !== 'IDLE') return;

      // Show click effect
      clickEffect.classList.remove('hidden');
      clickEffect.classList.add('active');
      setTimeout(() => {
        clickEffect.classList.remove('active');
        clickEffect.classList.add('hidden');
      }, 600);

      // Play click combo animation
      playClickCombo();

      // Notify extension
      const rect = character.getBoundingClientRect();
      vscode.postMessage({
        command: 'userClick',
        data: { x: e.clientX - rect.left, y: e.clientY - rect.top }
      });
    });
  }

  function playClickCombo() {
    character.style.animation = 'none';
    character.offsetHeight; // Trigger reflow
    character.querySelector('.character').style.animation = 'shake 0.4s ease-in-out';
    
    // Show pet reaction
    if (settings.petEnabled) {
      const moodEmoji = pet.querySelector('.mood-emoji');
      const petMood = pet.querySelector('.pet-mood');
      if (moodEmoji && petMood) {
        moodEmoji.textContent = '😸';
        petMood.style.display = 'block';
        setTimeout(() => petMood.style.display = 'none', 1500);
      }
    }

    setTimeout(() => {
      character.querySelector('.character').style.animation = '';
      applyState(currentState); // Re-apply current state animation
    }, 400);
  }

  // === Drag and Drop ===
  function setupDragAndDrop() {
    character.addEventListener('mousedown', onDragStart);
    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
    // Touch support
    character.addEventListener('touchstart', onTouchStart, { passive: false });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onDragEnd);
  }

  function onDragStart(e) {
    if (currentState !== 'IDLE') return;
    isDragging = true;
    const rect = character.getBoundingClientRect();
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;
    character.style.cursor = 'grabbing';
    character.style.transition = 'none';
  }

  function onTouchStart(e) {
    if (currentState !== 'IDLE') return;
    e.preventDefault();
    const touch = e.touches[0];
    isDragging = true;
    const rect = character.getBoundingClientRect();
    dragOffset.x = touch.clientX - rect.left;
    dragOffset.y = touch.clientY - rect.top;
    character.style.transition = 'none';
  }

  function onDragMove(e) {
    if (!isDragging) return;
    const containerRect = container.getBoundingClientRect();
    let x = e.clientX - containerRect.left - dragOffset.x;
    let y = e.clientY - containerRect.top - dragOffset.y;

    // Confine to container
    const charW = character.offsetWidth;
    const charH = character.offsetHeight;
    x = Math.max(0, Math.min(x, containerRect.width - charW));
    y = Math.max(0, Math.min(y, containerRect.height - charH));

    character.style.position = 'absolute';
    character.style.left = x + 'px';
    character.style.top = y + 'px';
    charPosition = { x, y };
  }

  function onTouchMove(e) {
    if (!isDragging) return;
    e.preventDefault();
    const touch = e.touches[0];
    const containerRect = container.getBoundingClientRect();
    let x = touch.clientX - containerRect.left - dragOffset.x;
    let y = touch.clientY - containerRect.top - dragOffset.y;

    const charW = character.offsetWidth;
    const charH = character.offsetHeight;
    x = Math.max(0, Math.min(x, containerRect.width - charW));
    y = Math.max(0, Math.min(y, containerRect.height - charH));

    character.style.position = 'absolute';
    character.style.left = x + 'px';
    character.style.top = y + 'px';
    charPosition = { x, y };
  }

  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;
    character.style.cursor = 'grab';
    character.style.transition = '';
    vscode.postMessage({ command: 'userDrag', data: charPosition });
  }

  // === Metrics Display ===
  function showMetrics(data) {
    if (!settings.metricsEnabled) return;
    
    const timeEl = document.getElementById('metric-time');
    const tokensEl = document.getElementById('metric-tokens');
    const compEl = document.getElementById('metric-comparison');

    if (data.responseTime) {
      const seconds = (data.responseTime / 1000).toFixed(1);
      timeEl.textContent = seconds + 's';
    }
    if (data.tokensUsed) {
      tokensEl.textContent = data.tokensUsed.toLocaleString();
    } else {
      tokensEl.textContent = '~' + Math.floor(Math.random() * 1000 + 200);
    }
    if (data.comparison) {
      const diff = data.comparison;
      compEl.textContent = (diff > 0 ? '+' : '') + diff.toFixed(0) + '%';
      compEl.style.color = diff > 0 ? '#f85149' : '#39d353';
    } else {
      compEl.textContent = '—';
    }

    metricsDisplay.classList.remove('hidden');
    setTimeout(() => metricsDisplay.classList.add('hidden'), 5000);
  }

  // === Theme Switching ===
  function applyTheme(themeId) {
    container.className = container.className.replace(/theme-\w+/g, '');
    container.classList.add('theme-' + themeId);
    // Re-apply current state
    applyState(currentState);
  }

  // === Message Handler ===
  window.addEventListener('message', (event) => {
    const msg = event.data;
    switch (msg.command) {
      case 'setState':
        if (msg.data && msg.data.to) {
          applyState(msg.data.to);
        }
        break;
      case 'stateEvent':
        if (msg.data) {
          if (msg.data.type === 'SLOW_RESPONSE') {
            setPetMood('tired');
          } else if (msg.data.type === 'FAST_RESPONSE') {
            setPetMood('excited');
          }
        }
        break;
      case 'setTheme':
        if (msg.data && msg.data.themeId) {
          applyTheme(msg.data.themeId);
        }
        break;
      case 'setSettings':
        settings = msg.data || {};
        if (settings.theme) applyTheme(settings.theme);
        if (!settings.petEnabled) pet.classList.add('hidden');
        else pet.classList.remove('hidden');
        break;
      case 'showMetrics':
        showMetrics(msg.data || {});
        break;
      case 'showProgress':
        if (msg.data) {
          progressFill.style.width = msg.data.progress + '%';
          if (msg.data.message) progressMsg.textContent = msg.data.message;
        }
        break;
    }
  });

  // === Web Audio API Synthesized Sounds (TC007.2-7.4) ===
  function initAudio() {
    if (audioCtx) return;
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { return; }
  }

  // TC007.2: Mechanical keyboard click sound
  function playKeyboardSound() {
    if (!audioCtx || !settings.soundEnabled) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(800 + Math.random() * 400, audioCtx.currentTime);
    gain.gain.setValueAtTime((settings.soundVolume || 0.5) * 0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  }

  // TC007.3: Magic chime for completion
  function playMagicChime() {
    if (!audioCtx || !settings.soundEnabled) return;
    const vol = (settings.soundVolume || 0.5) * 0.15;
    const freqs = [523, 659, 784, 1047]; // C5-E5-G5-C6
    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.12);
      gain.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.12 + 0.5);
      osc.start(audioCtx.currentTime + i * 0.12);
      osc.stop(audioCtx.currentTime + i * 0.12 + 0.5);
    });
  }

  // TC007.4: Lo-fi ambient hum for idle/thinking
  function startLofi() {
    if (!audioCtx || !settings.soundEnabled || isLofiPlaying) return;
    isLofiPlaying = true;
    lofiOsc = audioCtx.createOscillator();
    const lfo = audioCtx.createOscillator();
    lofiGain = audioCtx.createGain();
    const lfoGain = audioCtx.createGain();
    // Low hum
    lofiOsc.type = 'sine';
    lofiOsc.frequency.setValueAtTime(110, audioCtx.currentTime);
    // LFO modulation for warmth
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.2, audioCtx.currentTime);
    lfoGain.gain.setValueAtTime(5, audioCtx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(lofiOsc.frequency);
    lofiOsc.connect(lofiGain);
    lofiGain.connect(audioCtx.destination);
    lofiGain.gain.setValueAtTime(0, audioCtx.currentTime);
    lofiGain.gain.linearRampToValueAtTime((settings.soundVolume || 0.5) * 0.05, audioCtx.currentTime + 1);
    lofiOsc.start();
    lfo.start();
  }

  function stopLofi() {
    if (!isLofiPlaying || !lofiGain) return;
    isLofiPlaying = false;
    try {
      lofiGain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
      setTimeout(() => { try { lofiOsc.stop(); } catch(e) {} }, 600);
    } catch(e) {}
    lofiOsc = null;
    lofiGain = null;
  }

  // Keyboard typing sound interval for GENERATING state
  let keyboardSoundInterval = null;
  function startKeyboardSounds() {
    stopKeyboardSounds();
    if (!settings.soundEnabled) return;
    initAudio();
    keyboardSoundInterval = setInterval(() => {
      playKeyboardSound();
    }, 80 + Math.random() * 120);
  }
  function stopKeyboardSounds() {
    if (keyboardSoundInterval) {
      clearInterval(keyboardSoundInterval);
      keyboardSoundInterval = null;
    }
  }

  // Sound handler per state
  function handleSound(state) {
    if (!settings.soundEnabled) {
      stopKeyboardSounds();
      stopLofi();
      return;
    }
    initAudio();
    // Stop all sounds first
    stopKeyboardSounds();
    stopLofi();
    switch (state) {
      case 'GENERATING':
        startKeyboardSounds();
        break;
      case 'IDLE':
      case 'THINKING':
        startLofi();
        break;
      case 'COMPLETED':
        playMagicChime();
        break;
    }
  }

  // === Start ===
  init();
})();

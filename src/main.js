import './style.css'

// State Management
const views = {
  landing: document.getElementById('landing'),
  analyzing: document.getElementById('analyzing'),
  results: document.getElementById('results')
};

const elements = {
  fileInput: document.getElementById('file-input'),
  uploadTrigger: document.getElementById('upload-trigger'),
  uploadPreview: document.getElementById('upload-preview'),
  progressBar: document.getElementById('progress-bar-fill'),
  statusText: document.getElementById('status-text'),
  stepsList: document.getElementById('steps-list'),
  resultTitle: document.getElementById('result-title'),
  backBtn: document.getElementById('back-btn'),
  analysisSteps: [
    document.getElementById('step-1'),
    document.getElementById('step-2'),
    document.getElementById('step-3')
  ],
  repairDesc: document.getElementById('repair-desc')
};

// Mock Data
const mockRepairs = [
  {
    title: "Leaky Faucet Repair",
    difficulty: "Easy",
    time: "15-20 mins",
    tools: ["Adjustable Wrench", "Replacement Washer", "Plumber's Tape"],
    steps: [
      { title: "Turn off Water", desc: "Locate the shut-off valves under the sink and turn them clockwise until tight." },
      { title: "Remove Handle", desc: "Use a small screwdriver or wrench to remove the decorative cap and unscrew the handle." },
      { title: "Replace Washer", desc: "Unscrew the packing nut, remove the stem, and swap the old rubber washer for a new one." },
      { title: "Reassemble", desc: "Put the stem back, tighten the nut, and reattach the handle. Turn water back on slowly." }
    ]
  },
  {
    title: "Car Alternator Replacement",
    difficulty: "Hard",
    time: "60-90 mins",
    tools: ["Socket Set", "Serpentine Belt Tool", "New Alternator", "Multimeter"],
    steps: [
      { title: "Disconnect Battery", desc: "Crucial! Remove the negative battery terminal to prevent electrical shorts." },
      { title: "Loosen Belt", desc: "Use the serpentine belt tool to release tension and slide the belt off the alternator pulley." },
      { title: "Unbolt Alternator", desc: "Remove the wire connectors and unscrew the mounting bolts holding the alternator in place." },
      { title: "Install New Unit", desc: "Position the new alternator, tighten bolts, reconnect wires, and reroute the belt." }
    ]
  }
];

// Switch View Helper
function showView(viewName) {
  Object.keys(views).forEach(key => {
    views[key].classList.toggle('hidden', key !== viewName);
  });
}

// Initialization
function init() {
  elements.uploadTrigger.addEventListener('click', () => elements.fileInput.click());

  elements.fileInput.addEventListener('change', handleFileSelect);

  elements.backBtn.addEventListener('click', () => {
    showView('landing');
    resetAnalysis();
  });

  // Drag and drop
  const dropZone = document.getElementById('drop-zone');
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-active');
  });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-active'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-active');
    if (e.dataTransfer.files.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  });
}

function handleFileSelect(e) {
  if (e.target.files.length) {
    handleFile(e.target.files[0]);
  }
}

function handleFile(file) {
  // Show preview
  const reader = new FileReader();
  reader.onload = (e) => {
    elements.uploadPreview.src = e.target.result;
    startAnalysis(file);
  };
  reader.readAsDataURL(file);
}

async function startAnalysis(file) {
  showView('analyzing');

  // Start the UI progress simulation (visual only)
  let progress = 0;
  const labels = [
    "Identifying component...",
    "Sourcing repair manuals...",
    "Generating custom guide..."
  ];

  const updateProgress = async () => {
    for (let i = 0; i < 3; i++) {
      elements.statusText.innerText = labels[i];
      elements.analysisSteps[i].classList.add('active');
      await wait(2000);
      elements.analysisSteps[i].classList.remove('active');
      elements.analysisSteps[i].classList.add('done');
      progress += 33;
      elements.progressBar.style.width = `${progress}%`;
    }
  };

  const progressPromise = updateProgress();

  try {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('description', elements.repairDesc.value);

    const apiResponse = await fetch('http://localhost:3001/api/analyze', {
      method: 'POST',
      body: formData
    });

    if (!apiResponse.ok) throw new Error('AI Analysis failed');

    const repairData = await apiResponse.json();

    // Wait for visual simulation to finish or jump ahead
    await progressPromise;

    elements.progressBar.style.width = `100%`;
    renderResults(repairData);
    showView('results');

  } catch (error) {
    console.error('Analysis error:', error);
    elements.statusText.innerText = "Connection Failed (Auth/Network). Using simulation...";
    elements.statusText.style.color = "#ef4444";

    await wait(3000);
    const repair = mockRepairs[Math.floor(Math.random() * mockRepairs.length)];
    renderResults(repair);
    showView('results');
  }
}

function renderResults(repair) {
  elements.resultTitle.innerText = repair.title;

  // Update badges (simple logic for demo)
  const badges = document.querySelectorAll('.badge');
  badges[0].innerText = repair.difficulty;
  badges[0].className = `badge diff-${repair.difficulty.toLowerCase()}`;
  badges[1].innerText = repair.time;

  // Render Tools
  const toolsList = document.getElementById('tools-list');
  toolsList.innerHTML = repair.tools.map(t => `<li>${t}</li>`).join('');

  // Render Steps
  elements.stepsList.innerHTML = repair.steps.map((s, idx) => `
    <div class="step-card">
      <div class="step-num">${idx + 1}</div>
      <div class="step-content">
        <h4>${s.title}</h4>
        <p>${s.desc}</p>
      </div>
    </div>
  `).join('');
}

function resetAnalysis() {
  elements.progressBar.style.width = '0%';
  elements.analysisSteps.forEach(s => {
    s.classList.remove('active', 'done');
  });
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

init();

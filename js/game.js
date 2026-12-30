const ALGOS = [
  {
    id: "bubble", name: "Bubble Sort", mode: "interactive",
    idea: "Repeatedly compare adjacent elements and swap them if they are out of order so the largest values bubble to the end.",
    steps: [
      "Compare adjacent pair (A[j], A[j+1]).",
      "Swap them if A[j] > A[j+1].",
      "After each pass, the largest unsorted element is fixed at the end."
    ],
    complexity: "O(n²)",
    complexityNote: "Worst case is quadratic; early-exit optimization does not change the worst case."
  },
  {
    id: "selection", name: "Selection Sort", mode: "interactive",
    idea: "Scan the unsorted portion to find the minimum element, then swap it into its final position at the front.",
    steps: [
      "Find the smallest element in the unsorted suffix.",
      "Swap it with the first unsorted position i.",
      "Advance i and repeat until the array is sorted."
    ],
    complexity: "O(n²)",
    complexityNote: "Cannot break out early, but makes at most n - 1 swaps."
  },
  {
    id: "insertion", name: "Insertion Sort", mode: "interactive",
    idea: "Build a sorted prefix one element at a time by sliding each new element leftward past larger elements.",
    steps: [
      "Take the next element A[i] from the unsorted part.",
      "Swap it left while the previous element is larger.",
      "Stop as soon as A[i] is in its sorted position."
    ],
    complexity: "O(n²)",
    complexityNote: "Frequently breaks out of the inner loop early; fast on small or nearly sorted arrays."
  },
  {
    id: "merge", name: "Merge Sort", mode: "guided",
    idea: "Divide the array in half recursively until subarrays have size 1, then merge sorted halves back together.",
    steps: [
      "Split the array into left and right halves.",
      "Recursively sort both halves.",
      "Merge two sorted halves by always taking the smaller front element."
    ],
    complexity: "O(n · log(n))",
    complexityNote: "Halves input each call (log(n) depth) and merges in O(n). Not in-place."
  },
  {
    id: "heap", name: "Heapsort", mode: "guided",
    idea: "Convert the array into a max-heap, then repeatedly swap the root maximum to the end and restore the heap.",
    steps: [
      "Build a Max-Heap from the input array.",
      "Swap the root (max) with the last heap element.",
      "Shrink heap size by 1 and call BubbleDown on the root."
    ],
    complexity: "O(n · log(n))",
    complexityNote: "BuildMaxHeap takes O(n), followed by n iterations of BubbleDown at O(log(n))."
  },
  {
    id: "quick", name: "Quicksort", mode: "guided",
    idea: "Pick a pivot element, partition smaller elements to its left and larger ones to its right, then recursively sort both sides.",
    steps: [
      "Choose a pivot value.",
      "Partition so values ≤ pivot are left and > pivot are right.",
      "Recursively apply Quicksort to the left and right partitions."
    ],
    complexity: "Best case: O(n · log(n)) | Worst case: O(n²)",
    complexityNote: "Worst case occurs with poor pivot choices (e.g., already sorted array)."
  },
  {
    id: "bucket", name: "Bucket Sort", mode: "guided",
    idea: "Distribute elements into N range buckets, sort each bucket locally, and concatenate the buckets in order.",
    steps: [
      "Create N empty buckets covering the value range.",
      "Place each element into its corresponding bucket.",
      "Collect buckets in order (sorting inside each bucket if needed)."
    ],
    complexity: "O(N + n)",
    complexityNote: "Simplifies to O(n) when the number of buckets N is constant."
  },
  {
    id: "radix", name: "Radix Sort", mode: "guided",
    idea: "Sort integers digit by digit from least significant digit (ones) to most significant digit using stable buckets.",
    steps: [
      "Group numbers into base-10 buckets (0–9) by the current digit.",
      "Collect numbers back in bucket order (preserving relative order).",
      "Repeat for tens, hundreds, up to d digits."
    ],
    complexity: "O(d · (N + n))",
    complexityNote: "For base-10 integers (N = 10): O(d · n). Simplifies to O(n) if d is bounded by a constant."
  }
];

const $ = id => document.getElementById(id);
let currentAlgo = "bubble";
let arr = [];
let selectedIdx = null;
let steps = 0;
let swaps = 0;
let mistakes = 0;
let hintPair = [];
let frames = [];
let frameIdx = 0;
let autoTimer = null;

function stopAuto() {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
    $("autoBtn").textContent = "Auto-Play";
  }
}

function flash(type) {
  const bar = $("promptBar");
  bar.classList.remove("flash-ok", "flash-err");
  void bar.offsetWidth;
  bar.classList.add(type === "ok" ? "flash-ok" : "flash-err");
  setTimeout(() => bar.classList.remove("flash-ok", "flash-err"), 400);
}

function isSorted(a) {
  for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return false;
  return true;
}

function getNextExpectedSwap() {
  if (currentAlgo === "bubble") {
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] > arr[i + 1]) return [i, i + 1];
    }
  } else if (currentAlgo === "selection") {
    for (let i = 0; i < arr.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < arr.length; j++) if (arr[j] < arr[min]) min = j;
      if (min !== i) return [i, min];
    }
  } else if (currentAlgo === "insertion") {
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] < arr[i - 1]) return [i - 1, i];
    }
  }
  return null;
}

// Guided Walkthrough Frame Builders
function buildMergeFrames() {
  const base = [38, 27, 43, 3, 9, 82, 10];
  return [
    { arr: base, sorted: [], comparing: [], msg: "Initial array [38, 27, 43, 3, 9, 82, 10]." },
    { arr: base, comparing: [0, 1, 2, 3], sorted: [], msg: "Split into Left [38, 27, 43, 3] and Right [9, 82, 10]." },
    { arr: [27, 38, 3, 43, 9, 82, 10], comparing: [0, 1, 2, 3], sorted: [], msg: "Sort pairs: [27, 38] and [3, 43]." },
    { arr: [3, 27, 38, 43, 9, 82, 10], comparing: [0, 1, 2, 3], sorted: [], msg: "Merge Left half → [3, 27, 38, 43]." },
    { arr: [3, 27, 38, 43, 9, 10, 82], comparing: [4, 5, 6], sorted: [], msg: "Merge Right half → [9, 10, 82]." },
    { arr: [3, 9, 10, 27, 38, 43, 82], comparing: [], sorted: [0, 1, 2, 3, 4, 5, 6], msg: "Final merge complete! Sorted in O(n · log(n))." }
  ];
}

function buildHeapFrames() {
  return [
    { arr: [4, 10, 3, 5, 1, 8, 2], comparing: [], sorted: [], msg: "Initial array before BuildMaxHeap." },
    { arr: [10, 5, 8, 4, 1, 3, 2], comparing: [0], sorted: [], msg: "BuildMaxHeap complete! Largest element (10) is at root index 0." },
    { arr: [8, 5, 3, 4, 1, 2, 10], comparing: [0], sorted: [6], msg: "Swap root 10 to end, BubbleDown → 8 is now at root." },
    { arr: [5, 4, 3, 2, 1, 8, 10], comparing: [0], sorted: [5, 6], msg: "Swap root 8 to index 5, BubbleDown → 5 at root." },
    { arr: [4, 2, 3, 1, 5, 8, 10], comparing: [0], sorted: [4, 5, 6], msg: "Swap root 5 to index 4, BubbleDown → 4 at root." },
    { arr: [3, 2, 1, 4, 5, 8, 10], comparing: [0], sorted: [3, 4, 5, 6], msg: "Swap root 4 to index 3, BubbleDown → 3 at root." },
    { arr: [1, 2, 3, 4, 5, 8, 10], comparing: [], sorted: [0, 1, 2, 3, 4, 5, 6], msg: "Heapsort complete! All elements sorted in-place." }
  ];
}

function buildQuickFrames() {
  return [
    { arr: [29, 10, 14, 37, 13, 25, 18], pivot: [6], comparing: [], sorted: [], msg: "Choose pivot = 18 (index 6)." },
    { arr: [10, 14, 13, 18, 29, 37, 25], pivot: [3], comparing: [0, 1, 2, 4, 5, 6], sorted: [3], msg: "Partition around 18: smaller left, larger right. 18 is in final position!" },
    { arr: [10, 13, 14, 18, 29, 37, 25], pivot: [1], comparing: [], sorted: [0, 1, 2, 3], msg: "Recursively partition left [10, 14, 13] → [10, 13, 14]." },
    { arr: [10, 13, 14, 18, 25, 29, 37], pivot: [4], comparing: [], sorted: [0, 1, 2, 3, 4, 5, 6], msg: "Recursively partition right [29, 37, 25] → [25, 29, 37]. Done!" }
  ];
}

function buildBucketFrames() {
  const a = [29, 12, 5, 42, 18, 33, 7, 48];
  return [
    { arr: a, buckets: [], sorted: [], msg: "Initial array [29, 12, 5, 42, 18, 33, 7, 48]. Create 5 buckets (0–9, 10–19, ...)." },
    { arr: a, buckets: [["0–9", [5, 7]], ["10–19", [12, 18]], ["20–29", [29]], ["30–39", [33]], ["40–49", [42, 48]]], sorted: [], msg: "Distribute each element into its range bucket." },
    { arr: [5, 7, 12, 18, 29, 33, 42, 48], buckets: [["0–9", [5, 7]], ["10–19", [12, 18]], ["20–29", [29]], ["30–39", [33]], ["40–49", [42, 48]]], sorted: [0, 1, 2, 3, 4, 5, 6, 7], msg: "Collect buckets in order → Sorted array!" }
  ];
}

function buildRadixFrames() {
  const a = [170, 45, 75, 90, 2, 24, 802, 66];
  const byDigit = (list, exp) => {
    const bs = Array.from({ length: 10 }, (_, i) => [String(i), []]);
    list.forEach(x => bs[Math.floor(x / exp) % 10][1].push(x));
    return bs;
  };
  const pass1 = [170, 90, 2, 802, 24, 45, 75, 66];
  const pass2 = [2, 802, 24, 45, 66, 170, 75, 90];
  const pass3 = [2, 24, 45, 66, 75, 90, 170, 802];
  return [
    { arr: a, buckets: [], sorted: [], msg: "Initial array of 3-digit integers (d = 3, base N = 10)." },
    { arr: pass1, buckets: byDigit(a, 1), sorted: [], msg: "Pass 1 (Ones digit): distribute into buckets 0–9 and collect." },
    { arr: pass2, buckets: byDigit(pass1, 10), sorted: [], msg: "Pass 2 (Tens digit): preserve order within buckets and collect." },
    { arr: pass3, buckets: byDigit(pass2, 100), sorted: [0, 1, 2, 3, 4, 5, 6, 7], msg: "Pass 3 (Hundreds digit): collected → Fully sorted!" }
  ];
}

function selectAlgo(id) {
  stopAuto();
  currentAlgo = id;
  selectedIdx = null;
  steps = 0;
  swaps = 0;
  mistakes = 0;
  hintPair = [];
  frameIdx = 0;
  frames = [];

  document.querySelectorAll(".pill-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.id === id);
  });

  const meta = ALGOS.find(a => a.id === id);
  $("infoTitle").textContent = meta.name;
  $("infoModeBadge").textContent = meta.mode === "interactive" ? "Interactive Swapping" : "Guided Walkthrough";
  $("infoModeBadge").className = `mode-badge ${meta.mode}`;
  $("infoIdea").textContent = meta.idea;
  $("infoSteps").innerHTML = meta.steps.map(s => `<li>${s}</li>`).join("");
  $("infoComplexityBadge").textContent = meta.complexity;
  $("infoComplexityNote").textContent = `— ${meta.complexityNote}`;

  const isInter = meta.mode === "interactive";
  $("swapsWrap").style.display = isInter ? "" : "none";
  $("mistakesWrap").style.display = isInter ? "" : "none";
  $("hintBtn").style.display = isInter ? "" : "none";

  if (isInter) {
    arr = [42, 17, 63, 25, 8, 51, 34];
    $("promptText").textContent = "Click two bars to swap them, or use Next Step / Hint.";
  } else {
    if (id === "merge") frames = buildMergeFrames();
    else if (id === "heap") frames = buildHeapFrames();
    else if (id === "quick") frames = buildQuickFrames();
    else if (id === "bucket") frames = buildBucketFrames();
    else if (id === "radix") frames = buildRadixFrames();
  }
  render();
}

function handleBarClick(idx) {
  const meta = ALGOS.find(a => a.id === currentAlgo);
  if (meta.mode !== "interactive" || isSorted(arr)) return;
  if (selectedIdx === null) {
    selectedIdx = idx;
    render();
    return;
  }
  if (selectedIdx === idx) {
    selectedIdx = null;
    render();
    return;
  }
  const pair = [selectedIdx, idx].sort((a, b) => a - b);
  const exp = getNextExpectedSwap();
  if (exp && pair[0] === exp[0] && pair[1] === exp[1]) {
    [arr[pair[0]], arr[pair[1]]] = [arr[pair[1]], arr[pair[0]]];
    swaps++;
    steps++;
    hintPair = [];
    selectedIdx = null;
    flash("ok");
    $("promptText").textContent = isSorted(arr) ? "Sorted! Great job completing the sort." : "Good swap! Continue sorting.";
  } else {
    mistakes++;
    selectedIdx = null;
    flash("err");
    $("promptText").textContent = exp ? `Not the next ${meta.name} swap. Try Hint if stuck!` : "Already sorted!";
  }
  render();
}

function nextStep() {
  const meta = ALGOS.find(a => a.id === currentAlgo);
  if (meta.mode === "interactive") {
    const exp = getNextExpectedSwap();
    if (!exp) { stopAuto(); return; }
    [arr[exp[0]], arr[exp[1]]] = [arr[exp[1]], arr[exp[0]]];
    swaps++;
    steps++;
    hintPair = [];
    selectedIdx = null;
    flash("ok");
    $("promptText").textContent = isSorted(arr) ? "Sorted! All steps complete." : `Swapped indices ${exp[0]} and ${exp[1]}.`;
    render();
  } else {
    if (frameIdx < frames.length - 1) {
      frameIdx++;
      steps = frameIdx;
      render();
    } else {
      stopAuto();
    }
  }
}

function render() {
  const meta = ALGOS.find(a => a.id === currentAlgo);
  const isInter = meta.mode === "interactive";
  const displayArr = isInter ? arr : frames[frameIdx].arr;
  const maxVal = Math.max(...displayArr, 1);

  const comparing = isInter ? [] : (frames[frameIdx].comparing || []);
  const pivot = isInter ? [] : (frames[frameIdx].pivot || []);
  const sorted = isInter
    ? (isSorted(arr) ? arr.map((_, i) => i) : [])
    : (frames[frameIdx].sorted || []);

  if (!isInter) $("promptText").textContent = frames[frameIdx].msg;

  $("stepCounter").textContent = isInter ? steps : `${frameIdx} / ${frames.length - 1}`;
  $("swapCounter").textContent = swaps;
  $("mistakeCounter").textContent = mistakes;
  $("nextBtn").disabled = isInter ? isSorted(arr) : frameIdx >= frames.length - 1;

  const row = $("arrayRow");
  row.innerHTML = "";
  displayArr.forEach((v, i) => {
    const wrap = document.createElement("div");
    wrap.className = `bar-wrap ${isInter && !isSorted(arr) ? "clickable" : ""}`;
    const h = Math.max(36, Math.round((v / maxVal) * 128));
    const cls = ["bar"];
    if (selectedIdx === i) cls.push("selected");
    if (comparing.includes(i)) cls.push("comparing");
    if (pivot.includes(i)) cls.push("pivot");
    if (sorted.includes(i)) cls.push("sorted");
    if (hintPair.includes(i)) cls.push("hint");

    wrap.innerHTML = `<div class="${cls.join(" ")}" style="height:${h}px">${v}</div><span class="bar-idx">${i}</span>`;
    if (isInter) wrap.addEventListener("click", () => handleBarClick(i));
    row.appendChild(wrap);
  });

  const bGrid = $("bucketsGrid");
  const buckets = isInter ? [] : (frames[frameIdx].buckets || []);
  if (buckets.length > 0) {
    bGrid.style.display = "grid";
    bGrid.innerHTML = buckets.map(([label, items]) =>
      `<div class="bucket"><span class="bucket-label">${label}</span>${items.map(x => `<span class="bucket-item">${x}</span>`).join("")}</div>`
    ).join("");
  } else {
    bGrid.style.display = "none";
    bGrid.innerHTML = "";
  }
}

// Build 8 Pill Buttons
const nav = $("algoNav");
ALGOS.forEach(a => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "pill-btn";
  btn.dataset.id = a.id;
  btn.textContent = a.name;
  btn.addEventListener("click", () => selectAlgo(a.id));
  nav.appendChild(btn);
});

$("nextBtn").addEventListener("click", nextStep);
$("resetBtn").addEventListener("click", () => selectAlgo(currentAlgo));
$("hintBtn").addEventListener("click", () => {
  const exp = getNextExpectedSwap();
  if (exp) {
    hintPair = exp;
    $("promptText").textContent = `Hint: swap indices ${exp[0]} (${arr[exp[0]]}) and ${exp[1]} (${arr[exp[1]]}).`;
    render();
  }
});
$("autoBtn").addEventListener("click", () => {
  if (autoTimer) stopAuto();
  else {
    $("autoBtn").textContent = "Pause";
    autoTimer = setInterval(nextStep, 950);
  }
});

selectAlgo("bubble");

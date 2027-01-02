(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#main-nav");
  const themeToggle = document.querySelector(".theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const closeNav = () => {
    nav?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "Open navigation");
    const icon = toggle?.querySelector("span");
    if (icon) icon.textContent = "☰";
  };

  toggle?.addEventListener("click", () => {
    const open = nav?.classList.toggle("open") ?? false;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    const icon = toggle.querySelector("span");
    if (icon) icon.textContent = open ? "×" : "☰";
  });

  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeNav));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeNav();
  });

  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeToggle?.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle?.setAttribute("title", dark ? "Switch to light theme" : "Switch to dark theme");
    const icon = themeToggle?.querySelector("span");
    if (icon) icon.textContent = dark ? "☀" : "☾";
    themeMeta?.setAttribute("content", dark ? "#211b27" : "#fff7fb");
  };

  let savedTheme = null;
  try {
    const storedTheme = localStorage.getItem("portfolio-theme");
    if (storedTheme === "light" || storedTheme === "dark") {
      savedTheme = storedTheme;
    }
  } catch {}

  if (!savedTheme) {
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false;
    savedTheme = prefersDark ? "dark" : "light";
  }

  applyTheme(savedTheme);
  themeToggle?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("portfolio-theme", next); } catch {}
  });

  const revealTargets = document.querySelectorAll(".project-card, .toolbox-card, .about-copy, .section-heading, .more-work");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
      observer.observe(element);
    });
  }

  const labTabs = [...document.querySelectorAll('[role="tab"][aria-controls]')];
  const labPanels = labTabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

  const activateLabTab = (nextTab, moveFocus = false) => {
    labTabs.forEach((tab, index) => {
      const selected = tab === nextTab;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      labPanels[index]?.toggleAttribute("hidden", !selected);
    });
    if (moveFocus) nextTab.focus();
  };

  labTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateLabTab(tab));
    tab.addEventListener("keydown", event => {
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % labTabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + labTabs.length) % labTabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = labTabs.length - 1;
      else return;
      event.preventDefault();
      activateLabTab(labTabs[nextIndex], true);
    });
  });

  const architectureProjects = {
    can: { name: "CAN Bus Attack Detector", stages: [
      ["Data", "HCRL Car-Hacking recordings contain normal traffic and DoS, Fuzzy, Gear spoofing, and RPM spoofing scenarios.", "Four attack recordings include interleaved legitimate and injected messages. The repeated normal-only segment is retained once."],
      ["Preparation", "Parse variable-length CAN rows, respect recording boundaries, and preserve chronological order.", "The recordings are split into contiguous 70% train, 15% validation, and 15% test blocks to reduce neighbouring-message leakage."],
      ["Features", "Build 34 causal features from the current frame and preceding traffic: timing, per-ID rhythm, frequency, payload changes, payload shape, and identity.", "No future messages are used, so the same feature extractor can run incrementally in the API."],
      ["Models", "Train four independent LightGBM classifiers for DoS, Fuzzy, Gear, and RPM. A second model set removes all 17 payload features.", "Separate detectors are used because cross-attack transfer tests showed that the learned patterns are attack-specific."],
      ["Evaluation", "Select thresholds on validation data; report held-out message F1, attack-episode detection, alert latency, and false alerts.", "Full-model F1 was 1.000 for all four attacks. Payload ablations exposed fixed-value shortcuts and many Gear/RPM message false positives."],
      ["Serving & UI", "A FastAPI service runs incremental feature extraction and K-within-T alert logic. A browser dashboard replays recordings and plots detector activity.", "The public demo replays recorded data; it is not connected to a physical vehicle or live CAN hardware."]
    ]},
    doodle: { name: "Doodle Duel", stages: [
      ["Data", "Google Quick, Draw! bitmap sketches are used for 10 known classes plus an additional other class.", "Airplane, guitar, and snake are held out as unseen categories for rejection evaluation."],
      ["Preparation", "Crop the drawing, preserve its aspect ratio while resizing, centre it on a 28 × 28 canvas, and normalize pixels.", "Each known category uses 4,500 training, 750 validation, and 750 test examples."],
      ["Models", "Compare a NumPy neural network with one ReLU hidden layer against a PyTorch CNN with two convolutional blocks.", "The CNN uses 32 and 64 channels, max pooling, dropout, and fully connected layers."],
      ["Calibration", "Select the best CNN checkpoint on validation accuracy and calibrate the rejection threshold using known-class validation confidence.", "The threshold is set to the 10th percentile of maximum known-class validation confidence."],
      ["Evaluation", "The evaluation script reports test accuracy, confusion matrix, known/unknown rejection rates, and AUROC for known-vs-unknown detection.", "Final metrics are not published in the README yet, so the portfolio does not claim a score."],
      ["Game UI", "The browser game sends the current sketch through its prediction flow and compares the prediction with the prompt.", "Anonymous interaction events are logged; drawings are not stored. The ML pipeline lives in a separate repository."]
    ]},
    twin: { name: "Heart & Lung Digital Twin", stages: [
      ["Inputs", "A research prototype presents patient-style records and simulated vital signs.", "Patient data and vitals are simulated, not collected from real clinical monitoring."],
      ["Data & rules", "Heart-condition labels feed a classification workflow; lung states are determined through clinical-style rules.", "The two organ components do not use the same prediction method."],
      ["Model", "A PyTorch neural network classifies heart condition into Normal, Abnormal, or Heart Failure.", "The public static demo runs an exported model in the browser."],
      ["3D simulation", "Three.js renders heart and lung models with animated heartbeat, breathing, and changing vitals.", "The 3D interaction communicates a simulation, not a validated physiological model."],
      ["Evaluation", "The project was recognized with 2nd place nationwide at Abdaa 13.", "The portfolio does not present the prototype as a clinically validated diagnostic system."],
      ["Application", "FastAPI, SQLite, Three.js, and GLB organ models form the full application architecture.", "The public static demo is hosted separately on GitHub Pages. This is a research prototype, not a medical device."]
    ]},
    movie: { name: "MovieTalk", stages: [
      ["Input", "A user asks about a movie, character, plot point, scene, or recommendation.", "Movie detection routes script-grounded questions into retrieval; general discussion can skip retrieval."],
      ["Preparation", "Scripts are collected, normalized, and divided into 100-word chunks with 20-word overlap.", "Script collection checks robots.txt; generated index files are not committed to the repository."],
      ["Retrieval", "all-MiniLM-L6-v2 embeds the query and retrieves up to 20 candidate script chunks.", "Normalized embeddings support similarity search over the indexed script collection."],
      ["Reranking", "cross-encoder/ms-marco-MiniLM-L-6-v2 reranks candidates; the top passages are expanded with neighbouring context.", "The benchmark compares embedding-only retrieval with reranking."],
      ["Evaluation", "Hit@4 and MRR measure whether expected passages appear and how highly the first relevant passage ranks.", "The benchmark measures retrieval, not end-to-end answer factuality. No benchmark numbers are published in the README."],
      ["Generation & UI", "Gemini receives conversation history and retrieved context. FastAPI streams the response to the browser interface.", "The assistant can show retrieved passages, but script availability and quality remain limitations."]
    ]},
    arxiv: { name: "arXiv Reading Desk", stages: [
      ["Data", "Stream arXiv metadata and keep recent papers from cs.CL, cs.LG, and cs.AI, starting in 2022.", "The notebook caps the initial collection at 50,000 papers."],
      ["Preparation", "Keep paper IDs, titles, abstracts, categories, authors, and update dates; remove missing abstracts and duplicate titles.", "Titles and abstracts are whitespace-normalized before indexing."],
      ["Embeddings", "Encode paper abstracts with all-MiniLM-L6-v2 using normalized embeddings.", "The notebook uses batches of 128 to build the paper vectors."],
      ["Index", "Store vectors in a FAISS IndexFlatIP index; normalized vectors make inner product equivalent to cosine similarity.", "Paper metadata is saved separately in papers.parquet."],
      ["Evaluation", "A known-item check queries sampled paper titles and checks whether each paper's own abstract appears in the top 1, 5, or 10.", "The notebook explicitly calls this an optimistic test; it is not a real user-question benchmark, and no result is published."],
      ["Answer & UI", "Qwen2.5-7B-Instruct answers from retrieved abstracts and cites sources by numbered arXiv paper cards.", "The prompt asks the model to answer only from retrieved papers and say when they do not cover the question."]
    ]},
    ar2sql: { name: "Arabic Text-to-SQL", stages: [
      ["Data", "Use Arabic Spider examples with Arabic questions, database IDs, schemas, and reference SQL.", "Examples are retained only when their corresponding SQLite database exists."],
      ["Schema", "Extract SQLite table definitions from sqlite_master and include the relevant schema with each Arabic question.", "Examples that exceed the 1,536-token context limit are removed rather than truncating the target SQL."],
      ["Base model", "Start from Qwen2.5-Coder-1.5B-Instruct loaded in 4-bit NF4 quantization.", "The notebook uses a single T4 GPU and Hugging Face Transformers."],
      ["Fine-tuning", "Use supervised fine-tuning with QLoRA via PEFT and TRL; LoRA rank 16, alpha 32, and dropout 0.05.", "The current notebook config uses two epochs and a learning rate of 2e-4."],
      ["Evaluation", "Compare the result rows from generated SQL with the rows returned by the reference query, ignoring row order.", "The split is by database, so test schemas are excluded from training. Final scores are not published yet."],
      ["Execution", "Run SQLite queries read-only with a five-second progress timeout and compare their result sets.", "Execution accuracy measures query behavior on the selected databases, not SQL string similarity."]
    ]}
  };

  const architectureButtons = document.querySelectorAll("[data-architecture-project]");
  const architectureFlow = document.querySelector("#architecture-flow");
  const architectureProjectName = document.querySelector("#architecture-project-name");
  const architectureStepIndex = document.querySelector("#architecture-step-index");
  const architectureStepTitle = document.querySelector("#architecture-step-title");
  const architectureStepCopy = document.querySelector("#architecture-step-copy");
  const architectureStepNote = document.querySelector("#architecture-step-note");
  let activeArchitecture = "can";
  let activeStage = 0;

  const renderArchitecture = () => {
    const project = architectureProjects[activeArchitecture];
    if (!project || !architectureFlow) return;
    architectureProjectName.textContent = project.name;
    architectureFlow.replaceChildren();
    project.stages.forEach(([label], index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "architecture-stage" + (index === activeStage ? " is-active" : "");
      button.setAttribute("aria-pressed", String(index === activeStage));
      button.innerHTML = '<span class="architecture-stage-number">0' + (index + 1) + '</span><span class="architecture-stage-label"></span>';
      button.querySelector(".architecture-stage-label").textContent = label;
      button.addEventListener("click", () => {
        activeStage = index;
        renderArchitecture();
        architectureFlow.querySelectorAll("button")[index]?.focus();
      });
      architectureFlow.append(button);
    });
    const [label, copy, note] = project.stages[activeStage];
    architectureStepIndex.textContent = "STEP 0" + (activeStage + 1) + " / " + label.toUpperCase();
    architectureStepTitle.textContent = label;
    architectureStepCopy.textContent = copy;
    architectureStepNote.textContent = note;
  };

  architectureButtons.forEach(button => button.addEventListener("click", () => {
    activeArchitecture = button.dataset.architectureProject;
    activeStage = 0;
    architectureButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderArchitecture();
  }));
  renderArchitecture();

  const caseStudies = {
    can: {
      kicker: "01 / APPLIED MACHINE LEARNING",
      title: "CAN Bus Attack Detector",
      intro: "A streaming intrusion-detection pipeline for in-vehicle CAN traffic, built around causal feature extraction, attack-specific models, and a replay dashboard.",
      sections: [
        ["The problem", "Classic CAN traffic does not authenticate messages. The project investigates how malicious injections can be distinguished from legitimate traffic in a continuous message stream."],
        ["Approach", "Prepared the HCRL Car-Hacking dataset, engineered 34 causal features from current and preceding messages, and trained four independent LightGBM detectors for DoS, Fuzzy, Gear spoofing, and RPM spoofing."],
        ["Evaluation", "Used contiguous chronological 70/15/15 train/validation/test splits, selected thresholds on validation data, and tested feature ablations, cross-attack transfer, and episode-level alerts. Full-model test F1 was 1.000 for all four attacks; payload-agnostic F1 was 1.000 (DoS), 0.996 (Fuzzy), 0.973 (Gear), and 0.976 (RPM). Every test attack episode was alerted."],
        ["System", "A FastAPI inference service exposes the streaming feature extractor and alert logic. A browser dashboard replays recordings and visualizes detector activity. The demo uses recorded data; it is not connected to a physical vehicle."],
        ["Limitations", "The full-model scores partly exploit fixed spoofed payload values in Gear and RPM. Removing payload features still alerted every test episode, but produced about 691 and 639 message-level false positives per minute for Gear and RPM, mostly on the spoofed ID during real attack windows. The clean test windows were only about 126–150 seconds per attack, so this does not establish a long-term zero false-alert rate. The dataset covers one vehicle and a limited attack set; cross-attack transfer is poor."]
      ],
      links: [["Live dashboard", "https://mariam-elsherbeny.github.io/CAN-Bus-hacking/"], ["API docs", "https://can-bus-hacking-production.up.railway.app/docs"], ["Source code", "https://github.com/mariam-elsherbeny/CAN-Bus-hacking"]]
    },
    doodle: {
      kicker: "02 / DEEP LEARNING",
      title: "Doodle Duel",
      intro: "An interactive drawing game that compares a NumPy neural-network baseline with a PyTorch CNN and can abstain when a sketch is unfamiliar or confidence is low.",
      sections: [
        ["The experience", "Players draw a prompted object while the classifier updates its prediction. The model can reject uncertain predictions rather than forcing a guess."],
        ["Models", "The baseline is a NumPy network with one ReLU hidden layer, softmax output, cross-entropy loss, L2 regularization, and mini-batch SGD. The CNN uses two convolutional blocks with 32 and 64 channels, ReLU, max pooling, dropout, and fully connected layers."],
        ["Data and evaluation", "Uses Google's Quick, Draw! bitmap dataset for 10 known categories and an additional other class. Airplane, guitar, and snake are held out as unseen examples. Validation data selects the CNN checkpoint and calibrates the rejection threshold at the 10th percentile of maximum known-class validation confidence."],
        ["Evaluation status", "The evaluation script reports test accuracy, a confusion matrix, known- and unknown-class rejection rates, and AUROC for known-vs-unknown detection. The README does not publish final metric values yet, so no performance score is claimed."],
        ["Engineering note", "The ML repository contains the data preparation, training, and evaluation pipeline; the browser game is hosted separately. Anonymous interaction events are logged, while drawings are not stored."]
      ],
      links: [["Play the game", "https://mariam-elsherbeny.github.io/web/"], ["ML source code", "https://github.com/mariam-elsherbeny/doodle-duel"]]
    },
    twin: {
      kicker: "03 / DIGITAL HEALTH + 3D",
      title: "Heart & Lung Digital Twin",
      intro: "A research prototype combining clinical-style patient records, machine-learning classification, rule-based lung states, and interactive 3D organ models.",
      sections: [
        ["The experience", "A doctor-facing web app presents patient information and a digital-twin simulation with a beating heart, breathing lungs, and changing vitals."],
        ["Machine learning", "A PyTorch neural network classifies heart condition into Normal, Abnormal, or Heart Failure. Lung state is determined by clinical rules. The browser demo runs an exported model client-side."],
        ["3D and system architecture", "The full application uses FastAPI, SQLite, Three.js, and GLB organ models. The public static demo is hosted on GitHub Pages and runs the exported network in the browser."],
        ["Recognition", "Graduation project at E-JUST (2025), awarded 2nd place nationwide at Abdaa 13."],
        ["Important limitation", "This is a research prototype, not a medical device. Patient data and vitals are simulated, and predictions must not be used for clinical decisions."]
      ],
      links: [["Live demo", "https://mariam-elsherbeny.github.io/heart-lung-backend/"], ["Source code", "https://github.com/mariam-elsherbeny/heart-lung-backend"], ["Original research repository", "https://github.com/MariamAsall/An-Integrated-Heart-and-Lung-Digital-Twin"]]
    },
    movie: {
      kicker: "04 / GENERATIVE AI + RAG",
      title: "Movie Talk",
      intro: "A conversational movie assistant that combines general film discussion and recommendations with script-grounded retrieval for indexed titles.",
      sections: [
        ["The experience", "Users can discuss movies and TV shows, ask about plot points and characters, explore scenes, and get recommendations based on genre, mood, or franchise."],
        ["Retrieval pipeline", "Movie detection routes script-related questions into semantic retrieval. Sentence Transformer embeddings retrieve candidate passages, a cross-encoder reranks them, and neighboring chunks expand context before generation."],
        ["Generation and interface", "Gemini generates responses using the conversation and retrieved context. FastAPI streams responses to a browser-based HTML, CSS, and JavaScript interface."],
        ["Evaluation", "The repository includes a benchmark comparing embedding-only retrieval with cross-encoder reranking using Hit@4 and Mean Reciprocal Rank. These metrics measure passage retrieval, not end-to-end answer factuality; final benchmark values are not published in the README."],
        ["Next evaluation step", "Build a separate answer-level set to assess claim support, citation correctness, and abstention when the indexed scripts do not contain an answer."],
        ["Limitations", "Script coverage and quality depend on available source material. General discussions and recommendations rely on the language model and may be incomplete or outdated."]
      ],
      links: [["Live demo", "https://movie-talk-production.up.railway.app/"], ["Source code", "https://github.com/mariam-elsherbeny/Movie-Talk"]]
    }
  };

  const dialog = document.querySelector(".case-dialog");
  const title = document.querySelector("#case-title");
  const kicker = document.querySelector("#case-kicker");
  const intro = document.querySelector("#case-intro");
  const details = document.querySelector("#case-details");
  const actions = document.querySelector("#case-actions");
  const closeButton = document.querySelector(".dialog-close");
  let lastTrigger = null;

  const closeDialog = () => {
    if (dialog?.open) dialog.close();
  };

  document.querySelectorAll(".case-study-trigger").forEach(button => {
    button.addEventListener("click", () => {
      const item = caseStudies[button.dataset.case];
      if (!item || !dialog) return;
      lastTrigger = button;
      kicker.textContent = item.kicker;
      title.textContent = item.title;
      intro.textContent = item.intro;
      details.replaceChildren();
      item.sections.forEach(([heading, copy]) => {
        const section = document.createElement("section");
        const h = document.createElement("h3");
        const p = document.createElement("p");
        h.textContent = heading;
        p.textContent = copy;
        section.append(h, p);
        details.append(section);
      });
      actions.replaceChildren();
      item.links.forEach(([label, url]) => {
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = label + " ↗";
        actions.append(link);
      });
      dialog.showModal();
      closeButton?.focus();
    });
  });

  closeButton?.addEventListener("click", closeDialog);
  dialog?.addEventListener("click", event => {
    if (event.target === dialog) closeDialog();
  });
  dialog?.addEventListener("close", () => lastTrigger?.focus());

  // Pixel companion: smoothly tracks page progress and plays occasional idle actions.
  const companion = document.querySelector("#pixel-companion");
  if (companion) {
    const speech = companion.querySelector("#cat-speech");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const path = [
      { element: document.querySelector(".hero"), x: 0.68, lift: 0 },
      { element: document.querySelector("#work"), x: 0.30, lift: 8 },
      { element: document.querySelector("#lab"), x: 0.68, lift: -5 },
      { element: document.querySelector("#about"), x: 0.36, lift: 5 },
      { element: document.querySelector("#contact"), x: 0.69, lift: -3 }
    ].filter(point => point.element);

    let anchors = [];
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let animationFrame = 0;
    let walkTimer = 0;
    let actionTimer = 0;
    let actionEndTimer = 0;
    let speechTimer = 0;
    let isWalking = false;
    let actionActive = false;

    const setPose = pose => {
      companion.dataset.pose = reduceMotion.matches ? "sit" : pose;
    };

    const speak = message => {
      if (!speech || reduceMotion.matches) return;
      speech.textContent = message;
      speech.classList.add("is-visible");
      window.clearTimeout(speechTimer);
      speechTimer = window.setTimeout(() => speech.classList.remove("is-visible"), 1900);
    };

    const measurePath = () => {
      anchors = path.map(point => ({
        at: point.element.getBoundingClientRect().top + window.scrollY + point.element.offsetHeight / 2,
        x: point.x,
        lift: point.lift
      }));
    };

    const findTarget = () => {
      if (!anchors.length) return;
      const reference = window.scrollY + window.innerHeight / 2;
      let start = anchors[0];
      let end = anchors[anchors.length - 1];

      if (reference <= anchors[0].at) {
        start = end = anchors[0];
      } else if (reference >= anchors[anchors.length - 1].at) {
        start = end = anchors[anchors.length - 1];
      } else {
        for (let index = 0; index < anchors.length - 1; index += 1) {
          if (reference >= anchors[index].at && reference <= anchors[index + 1].at) {
            start = anchors[index];
            end = anchors[index + 1];
            break;
          }
        }
      }

      const span = end.at - start.at;
      const progress = span > 0 ? Math.max(0, Math.min(1, (reference - start.at) / span)) : 0;
      const xPercent = start.x + (end.x - start.x) * progress;
      const lift = start.lift + (end.lift - start.lift) * progress;
      const size = companion.getBoundingClientRect().width || 112;
      const availableWidth = Math.max(0, window.innerWidth - size - 24);

      targetX = 12 + availableWidth * xPercent;
      targetY = Math.max(8, window.innerHeight - size - 22 + lift);
    };

    const animateToTarget = () => {
      if (reduceMotion.matches) {
        currentX = targetX;
        currentY = targetY;
        companion.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        return;
      }
      if (animationFrame) return;

      const move = () => {
        const deltaX = targetX - currentX;
        const deltaY = targetY - currentY;
        currentX += deltaX * 0.14;
        currentY += deltaY * 0.14;
        companion.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

        if (Math.abs(deltaX) > 0.45 || Math.abs(deltaY) > 0.45) {
          animationFrame = window.requestAnimationFrame(move);
        } else {
          currentX = targetX;
          currentY = targetY;
          companion.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
          animationFrame = 0;
        }
      };

      animationFrame = window.requestAnimationFrame(move);
    };

    const updatePosition = () => {
      findTarget();
      companion.dataset.direction = targetX < currentX ? "left" : "right";
      animateToTarget();
    };

    const scheduleAction = () => {
      if (reduceMotion.matches) return;
      window.clearTimeout(actionTimer);
      actionTimer = window.setTimeout(() => {
        if (isWalking) {
          scheduleAction();
          return;
        }

        const actions = [
          { pose: "wave", message: "hey there!", duration: 2100 },
          { pose: "play", message: "investigating...", duration: 2300 },
          { pose: "sleep", message: "tiny recharge. zzz", duration: 3400 },
          { pose: "pounce", message: "found a bug!", duration: 1900 }
        ];
        const action = actions[Math.floor(Math.random() * actions.length)];
        actionActive = true;
        setPose(action.pose);
        speak(action.message);

        window.clearTimeout(actionEndTimer);
        actionEndTimer = window.setTimeout(() => {
          actionActive = false;
          setPose(isWalking ? "walk" : "sit");
          scheduleAction();
        }, action.duration);
      }, 4800 + Math.random() * 3500);
    };

    const onScroll = () => {
      if (reduceMotion.matches) return;
      updatePosition();
      isWalking = true;
      if (!actionActive) setPose("walk");
      window.clearTimeout(walkTimer);
      walkTimer = window.setTimeout(() => {
        isWalking = false;
        if (!actionActive) setPose("sit");
      }, 520);
    };

    measurePath();
    findTarget();
    currentX = targetX;
    currentY = targetY;
    companion.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    companion.classList.add("is-ready");

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      measurePath();
      updatePosition();
    });

    scheduleAction();
    reduceMotion.addEventListener?.("change", event => {
      if (event.matches) {
        window.clearTimeout(actionTimer);
        window.clearTimeout(actionEndTimer);
        window.clearTimeout(walkTimer);
        window.clearTimeout(speechTimer);
        if (animationFrame) window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        speech?.classList.remove("is-visible");
        setPose("sit");
        findTarget();
        animateToTarget();
      } else {
        scheduleAction();
      }
    });
  }

})();
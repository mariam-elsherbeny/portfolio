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

  const caseStudies = {
    can: {
      kicker: "01 / APPLIED MACHINE LEARNING",
      title: "CAN Bus Attack Detector",
      intro: "A streaming intrusion-detection pipeline for in-vehicle CAN traffic, built around causal feature extraction, attack-specific models, and a replay dashboard.",
      sections: [
        ["The problem", "Classic CAN traffic does not authenticate messages. The project investigates how malicious injections can be distinguished from legitimate traffic in a continuous message stream."],
        ["Approach", "Prepared the HCRL Car-Hacking dataset, engineered 34 causal features from current and preceding messages, and trained four independent LightGBM detectors for DoS, Fuzzy, Gear spoofing, and RPM spoofing."],
        ["Evaluation", "Used chronological train/validation/test splits, threshold selection on validation data, feature ablations, cross-attack transfer checks, and episode-level alert evaluation. The payload-agnostic experiment exposed the limitations of relying on timing and identity signals alone."],
        ["System", "A FastAPI inference service exposes the streaming feature extractor and alert logic. A browser dashboard replays recordings and visualizes detector activity. The demo uses recorded data; it is not connected to a physical vehicle."],
        ["Limitations", "The benchmark is based on one vehicle and a limited set of attack scenarios. Attack-specific models do not reliably transfer across attack types, and some payload-agnostic configurations produce message-level false positives."]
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
        ["Data and evaluation", "Uses Google's Quick, Draw! bitmap dataset for 10 known categories and an additional other class. Three categories are held out as unseen examples to evaluate rejection. Validation data is used for model selection and confidence-threshold calibration."],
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
        ["Evaluation", "The repository includes a retrieval benchmark comparing embedding-only retrieval with cross-encoder reranking using Hit@4 and Mean Reciprocal Rank. These metrics evaluate retrieval, not end-to-end answer factuality."],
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
})();
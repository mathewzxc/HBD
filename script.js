const wrap = document.getElementById("envWrap");
const envelope = document.getElementById("envelope");
const card = document.getElementById("card");
const replay = document.getElementById("replay");
const floaters = document.getElementById("floaters");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const musicVolume = document.getElementById("musicVolume");

let opened = false;
let currentPage = 0;
const pages = Array.from(document.querySelectorAll(".letter-page"));
const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");
const pageCount = document.getElementById("pageCount");
const progressFill = document.getElementById("progressFill");

function showPage(nextIndex, direction = "next") {
  if (nextIndex < 0 || nextIndex >= pages.length || nextIndex === currentPage) return;
  const oldPage = pages[currentPage];
  oldPage.classList.remove("active-page");
  oldPage.classList.add(direction === "next" ? "leaving-next" : "leaving-prev");
  window.setTimeout(() => oldPage.classList.remove("leaving-next", "leaving-prev"), 350);
  currentPage = nextIndex;
  pages.forEach((page, index) => page.classList.toggle("active-page", index === currentPage));
  prevPage.disabled = currentPage === 0;
  nextPage.disabled = currentPage === pages.length - 1;
  nextPage.textContent = currentPage === pages.length - 1 ? "The end ♡" : "Turn page →";
  pageCount.textContent = `Page ${currentPage + 1} of ${pages.length}`;
  progressFill.style.width = `${((currentPage + 1) / pages.length) * 100}%`;
  createSparkles();
}

function createSparkles() {
  const symbols = ["✦", "♡", "✧", "·"];
  const rect = wrap.getBoundingClientRect();

  for (let i = 0; i < 12; i++) {
    const s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    s.style.left = (rect.left + rect.width / 2 + (Math.random() - .5) * rect.width * .75) + "px";
    s.style.top = (rect.top + rect.height * .45 + (Math.random() - .5) * 45) + "px";
    s.style.animationDelay = (Math.random() * .18) + "s";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1100);
  }
}

function openCard() {
  if (opened) return;
  opened = true;

  envelope.classList.add("open");
  document.body.classList.add("letter-open");
  showPage(0, "next");
  createSparkles();

  // Start the background music only after the envelope is opened.
  bgMusic.volume = 0;
  bgMusic.currentTime = 0;
  bgMusic.play().then(() => {
    const fadeIn = setInterval(() => {
      if (bgMusic.volume >= 0.35) {
        bgMusic.volume = 0.35;
        clearInterval(fadeIn);
      } else {
        bgMusic.volume = Math.min(0.35, bgMusic.volume + 0.035);
      }
    }, 100);
  }).then(() => {
    musicToggle.textContent = "♫ Pause music";
    musicToggle.setAttribute("aria-pressed", "true");
  }).catch(() => {
    musicToggle.textContent = "♫ Play music";
    // If playback fails, check that background-music.mp3 is beside index.html.
  });

  setTimeout(() => {
    envelope.classList.add("hidden");
    card.classList.add("show");
  }, 620);
}

function resetCard() {
  bgMusic.pause();
  bgMusic.currentTime = 0;
  bgMusic.volume = Number(musicVolume.value) / 100;
  musicToggle.textContent = "♫ Play music";
  musicToggle.setAttribute("aria-pressed", "false");
  currentPage = 0;
  pages.forEach((page, index) => page.classList.toggle("active-page", index === 0));
  prevPage.disabled = true;
  nextPage.disabled = false;
  nextPage.textContent = "Turn page →";
  pageCount.textContent = `Page 1 of ${pages.length}`;
  progressFill.style.width = `${100 / pages.length}%`;
  document.body.classList.remove("letter-open");
  card.classList.remove("show");
  envelope.classList.remove("hidden");
  opened = false;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => envelope.classList.remove("open"));
  });
}

wrap.addEventListener("click", openCard);

wrap.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openCard();
  }
});

replay.addEventListener("click", resetCard);
prevPage.addEventListener("click", () => showPage(currentPage - 1, "prev"));
nextPage.addEventListener("click", () => {
  if (currentPage < pages.length - 1) showPage(currentPage + 1, "next");
  else createSparkles();
});

musicToggle.addEventListener("click", async () => {
  if (bgMusic.paused) {
    try {
      await bgMusic.play();
      musicToggle.textContent = "♫ Pause music";
      musicToggle.setAttribute("aria-pressed", "true");
    } catch (error) {
      musicToggle.textContent = "♫ Add music file";
    }
  } else {
    bgMusic.pause();
    musicToggle.textContent = "♫ Play music";
    musicToggle.setAttribute("aria-pressed", "false");
  }
});

musicVolume.addEventListener("input", () => {
  bgMusic.volume = Number(musicVolume.value) / 100;
});
bgMusic.volume = Number(musicVolume.value) / 100;

// Tapping the birthday emojis creates a little sparkle burst.
document.querySelectorAll(".celebrate span").forEach((emoji) => {
  emoji.addEventListener("click", createSparkles);
});

// Soft floating flowers/hearts.
const glyphs = ["♡", "✿", "❀", "♥", "✧"];
for (let i = 0; i < 20; i++) {
  const el = document.createElement("span");
  el.className = "floater";
  el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
  el.style.left = Math.random() * 100 + "%";
  el.style.fontSize = (.75 + Math.random() * 1.15) + "rem";
  el.style.animationDuration = (9 + Math.random() * 10) + "s";
  el.style.animationDelay = (-Math.random() * 16) + "s";
  floaters.appendChild(el);
}

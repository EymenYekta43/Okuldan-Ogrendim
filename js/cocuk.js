const CORRECT_ORDER = ["COK", "KAPAN", "TUTUN"];
let currentIndex = 0;
let score = 0;

const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");

function speak(text) {
  if ("speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "tr-TR";
    window.speechSynthesis.speak(utter);
  }
}

document.querySelectorAll("#buttons button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const step = btn.dataset.step;
    if (step === CORRECT_ORDER[currentIndex]) {
      currentIndex += 1;
      score += 10;
      scoreEl.textContent = String(score);
      const msg =
        currentIndex === CORRECT_ORDER.length
          ? "Harika! Çök, Kapan ve Tutun adımlarını doğru tamamladın!"
          : "Doğru adım! Şimdi sıradaki adımı seç.";
      feedbackEl.textContent = msg;
      speak(msg);
      if (currentIndex === CORRECT_ORDER.length) currentIndex = 0;
    } else {
      const errMsg = "Önce sırayı hatırlayalım: 1. Çök, 2. Kapan, 3. Tutun.";
      feedbackEl.textContent = errMsg;
      speak(errMsg);
    }
  });
});

document.getElementById("btnResetGame").addEventListener("click", () => {
  currentIndex = 0;
  score = 0;
  scoreEl.textContent = "0";
  feedbackEl.textContent = "Hazırsan başlayalım!";
});

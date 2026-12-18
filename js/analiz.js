import { supabase, pollFlaskAlarm } from "./ortak.js";

const RISKY_LABELS_TR = {
  tv: "Televizyon",
  refrigerator: "Buzdolabı",
  chair: "Sandalye / Koltuk",
  couch: "Koltuk",
  bed: "Yatak / Karyola",
  "dining table": "Masa",
  potted plant: "Saksı / Bitki",
  microwave: "Mikrodalga",
  oven: "Fırın",
  sink: "Lavabo / Tezgah",
};

const video = document.getElementById("camVideo");
const detectCanvas = document.getElementById("detectCanvas");
const dCtx = detectCanvas.getContext("2d");
const planCanvas = document.getElementById("planCanvas");
const pCtx = planCanvas.getContext("2d");
const riskListEl = document.getElementById("riskList");
const roomNameInput = document.getElementById("roomName");

let model = null;
let detectedRisks = [];

async function startCameraAndModel() {
  if (!model) {
    model = await cocoSsd.load();
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" },
    audio: false,
  });
  video.srcObject = stream;
  video.onloadedmetadata = () => {
    video.play();
    requestAnimationFrame(detectLoop);
  };
}

async function detectLoop() {
  if (video.readyState === 4 && model) {
    const predictions = await model.detect(video);
    dCtx.clearRect(0, 0, detectCanvas.width, detectCanvas.height);
    dCtx.drawImage(video, 0, 0, detectCanvas.width, detectCanvas.height);

    const currentRisks = [];
    for (const pred of predictions) {
      if (pred.score >= 0.55) {
        const [x, y, w, h] = pred.bbox;
        const trLabel = RISKY_LABELS_TR[pred.class] || pred.class;
        currentRisks.push({ label: trLabel, score: Number(pred.score.toFixed(2)) });

        dCtx.strokeStyle = "#d90429";
        dCtx.lineWidth = 2;
        dCtx.strokeRect(x, y, w, h);
        dCtx.fillStyle = "#d90429";
        dCtx.fillText(`${trLabel} (${Math.round(pred.score * 100)}%)`, x, Math.max(12, y - 4));
      }
    }

    detectedRisks = currentRisks;
    riskListEl.innerHTML = detectedRisks
      .map((r) => `<li>${r.label} — Güven: %${Math.round(r.score * 100)}</li>`)
      .join("");

    drawEscapePlan();
  }
  requestAnimationFrame(detectLoop);
}

function drawEscapePlan() {
  pCtx.clearRect(0, 0, planCanvas.width, planCanvas.height);
  pCtx.strokeStyle = "#1d3557";
  pCtx.lineWidth = 3;
  pCtx.strokeRect(20, 20, 480, 260);

  pCtx.fillStyle = "#1d3557";
  pCtx.font = "bold 14px sans-serif";
  pCtx.fillText(`Oda: ${roomNameInput.value || "Oda"}`, 35, 42);

  pCtx.fillStyle = "rgba(42, 157, 143, 0.25)";
  pCtx.fillRect(60, 120, 110, 80);
  pCtx.strokeStyle = "#2a9d8f";
  pCtx.strokeRect(60, 120, 110, 80);
  pCtx.fillStyle = "#1b4332";
  pCtx.fillText("Güvenli Alan", 68, 165);

  pCtx.fillStyle = "#2b9348";
  pCtx.fillRect(465, 115, 20, 60);
  pCtx.fillText("Çıkış", 420, 108);

  pCtx.beginPath();
  pCtx.setLineDash([6, 4]);
  pCtx.strokeStyle = "#0077b6";
  pCtx.moveTo(115, 160);
  pCtx.lineTo(280, 235);
  pCtx.lineTo(465, 145);
  pCtx.stroke();
  pCtx.setLineDash([]);
}

async function savePlan() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    alert("Planı kaydetmek için önce giriş yapmalısınız.");
    return;
  }
  const { error } = await supabase.from("room_maps").insert({
    user_id: user.id,
    room_name: roomNameInput.value.trim() || "Oda",
    risks: detectedRisks,
    updated_at: new Date().toISOString(),
  });
  alert(error ? `Kayıt hatası: ${error.message}` : "Oda planı kaydedildi.");
}

document.getElementById("btnStartCam").addEventListener("click", startCameraAndModel);
document.getElementById("btnSavePlan").addEventListener("click", savePlan);

setInterval(async () => {
  const alarm = await pollFlaskAlarm();
  if (alarm?.active) {
    console.warn("Donanım sarsıntı uyarısı:", alarm);
  }
}, 1500);

drawEscapePlan();

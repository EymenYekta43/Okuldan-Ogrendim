import { supabase } from "./ortak.js";

const emailEl = document.getElementById("email");
const passEl = document.getElementById("password");
const msgEl = document.getElementById("authMsg");
let failedAttempts = 0;

function isStrongPassword(pw) {
  return pw.length >= 8 && /[a-zA-Z]/.test(pw) && /\d/.test(pw);
}

document.getElementById("btnLogin").addEventListener("click", async () => {
  if (failedAttempts >= 5) {
    msgEl.textContent = "Çok fazla hatalı deneme yapıldı. Lütfen biraz bekleyin.";
    return;
  }
  const { error } = await supabase.auth.signInWithPassword({
    email: emailEl.value.trim(),
    password: passEl.value,
  });
  if (error) {
    failedAttempts += 1;
    msgEl.textContent = `Giriş hatası: ${error.message}`;
  } else {
    failedAttempts = 0;
    window.location.href = "./index.html";
  }
});

document.getElementById("btnRegister").addEventListener("click", async () => {
  if (!isStrongPassword(passEl.value)) {
    msgEl.textContent = "Şifre en az 8 karakter olmalı, harf ve rakam içermelidir.";
    return;
  }
  const { error } = await supabase.auth.signUp({
    email: emailEl.value.trim(),
    password: passEl.value,
  });
  msgEl.textContent = error
    ? `Kayıt hatası: ${error.message}`
    : "Kayıt başarılı! E-postanızı doğrulayıp giriş yapabilirsiniz.";
});

document.getElementById("btnReset").addEventListener("click", async () => {
  const { error } = await supabase.auth.resetPasswordForEmail(emailEl.value.trim());
  msgEl.textContent = error
    ? `Hata: ${error.message}`
    : "Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.";
});

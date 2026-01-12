document.addEventListener("DOMContentLoaded", () => {
  const resultBox = document.getElementById("resultBox");
  const btnGenerate = document.getElementById("btnGenerate");
  const btnLogout = document.getElementById("btnLogout");

  const token = localStorage.getItem("userToken");
  if (!token) {
    alert("Kamu belum login. Silakan login dulu.");
    window.location.href = "/login.html";
    return;
  }

  btnGenerate.addEventListener("click", async () => {
    try {
      // ⚠️ Kalau endpoint kamu beda, ganti di sini.
      const res = await fetch("/api/apikey/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (!res.ok) {
        resultBox.textContent = JSON.stringify(data, null, 2);
        alert(data.message || "Gagal generate API key");
        return;
      }

      resultBox.textContent = JSON.stringify(data, null, 2);

      // kalau mau simpan apiKey nya juga:
      if (data.apiKey) localStorage.setItem("apiKey", data.apiKey);
    } catch (err) {
      console.error(err);
      alert("Error saat generate API key");
    }
  });

  btnLogout.addEventListener("click", () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("apiKey");
    alert("Logout sukses");
    window.location.href = "/login.html";
  });
});

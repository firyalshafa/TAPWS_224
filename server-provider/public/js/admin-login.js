console.log("admin-login.js loaded ✅");

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("adminLoginForm");
  const msg = document.getElementById("msg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      msg.textContent = "Email & password wajib diisi.";
      return;
    }

    try {
      const res = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("Response bukan JSON: " + text.slice(0, 120));
      }

      if (!res.ok) {
        throw new Error(data.message || `HTTP ${res.status}`);
      }

      // simpan token admin
      localStorage.setItem("adminToken", data.token);

      alert("Login admin sukses");
      window.location.href = "/admin-dashboard.html";
    } catch (err) {
      console.error(err);
      msg.textContent = "Login gagal: " + err.message;
    }
  });
});

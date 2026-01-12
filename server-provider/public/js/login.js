document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const emailEl = document.getElementById("email");
  const passEl = document.getElementById("password");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailEl.value.trim();
    const password = passEl.value;

    if (!email || !password) {
      alert("Email dan password wajib diisi");
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login user gagal");
        return;
      }

      // simpan token USER
      localStorage.setItem("userToken", data.token);

      alert(data.message || "Login user sukses");
      window.location.href = "/dashboard.html";
    } catch (err) {
      console.error(err);
      alert("Terjadi error saat login user");
    }
  });
});

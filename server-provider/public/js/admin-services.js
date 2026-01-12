const token = localStorage.getItem("adminToken");
if (!token) location = "/admin-login.html";

async function load() {
  const res = await fetch("/admin/services", {
    headers: { Authorization: "Bearer " + token }
  });
  const data = await res.json();
  document.getElementById("list").textContent =
    JSON.stringify(data, null, 2);
}
load();

async function create() {
  const name = document.getElementById("name").value;
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value;

  await fetch("/admin/services", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token
    },
    body: JSON.stringify({ name, category, description })
  });
  load();
}

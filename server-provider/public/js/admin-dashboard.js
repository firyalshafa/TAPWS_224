function getAdminTokenOrRedirect() {
  const token = localStorage.getItem("adminToken");
  if (!token) {
    alert("Token admin tidak ada. Silakan login admin ulang.");
    window.location.href = "/admin-login.html";
    return null;
  }
  return token;
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, options);

  // amankan kalau server balikin HTML (misal 404 / redirect)
  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    throw new Error(`Response bukan JSON dari ${url}. Potongan: ${text.slice(0, 120)}...`);
  }

  if (!res.ok) {
    throw new Error((data && data.message) ? data.message : `HTTP ${res.status}`);
  }

  return data;
}

function renderUsersTable(users) {
  const tbody = document.getElementById("usersTbody");
  tbody.innerHTML = "";

  users.forEach((u) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${u.id}</td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${u.role}</td>
      <td>${u.created_at || ""}</td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHTML(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderServicesTable(services) {
  const tbody = document.getElementById("servicesTbody");
  tbody.innerHTML = "";

  services.forEach((s) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${s.id}</td>
      <td><input class="cell" data-field="name" value="${escapeHTML(s.name)}"></td>
      <td><input class="cell" data-field="category" value="${escapeHTML(s.category)}"></td>
      <td><input class="cell" data-field="description" value="${escapeHTML(s.description)}"></td>
      <td>
        <div class="actions">
          <button type="button" class="btn btn-primary btn-save">Save</button>
          <button type="button" class="btn btn-danger btn-delete">Delete</button>
        </div>
      </td>
    `;

    // SAVE
    tr.querySelector(".btn-save").addEventListener("click", async () => {
      const token = getAdminTokenOrRedirect();
      if (!token) return;

      const payload = {};
      tr.querySelectorAll("input.cell").forEach((inp) => {
        payload[inp.dataset.field] = inp.value.trim();
      });

      try {
        await fetchJSON(`/api/admin/services/${s.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        alert("Service berhasil diupdate");
      } catch (e) {
        alert("Gagal update: " + e.message);
      }
    });

    // DELETE
    tr.querySelector(".btn-delete").addEventListener("click", async () => {
      if (!confirm("Yakin hapus service ini?")) return;

      const token = getAdminTokenOrRedirect();
      if (!token) return;

      try {
        await fetchJSON(`/api/admin/services/${s.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("Service dihapus");
        loadServices();
      } catch (e) {
        alert("Gagal hapus: " + e.message);
      }
    });

    tbody.appendChild(tr);
  });
}

async function loadUsers() {
  const token = getAdminTokenOrRedirect();
  if (!token) return;

  try {
    const data = await fetchJSON("/api/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    renderUsersTable(data.users || []);
  } catch (e) {
    alert("Load users gagal: " + e.message);
  }
}

async function loadServices() {
  const token = getAdminTokenOrRedirect();
  if (!token) return;

  try {
    const data = await fetchJSON("/api/admin/services", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const list = Array.isArray(data) ? data : (data.services || []);
    renderServicesTable(list);
  } catch (e) {
    alert("Load services gagal: " + e.message);
  }
}

async function addService() {
  const token = getAdminTokenOrRedirect();
  if (!token) return;

  const name = document.getElementById("newName").value.trim();
  const category = document.getElementById("newCategory").value.trim();
  const description = document.getElementById("newDesc").value.trim();

  if (!name || !category || !description) {
    alert("Name, Category, Description wajib diisi");
    return;
  }

  try {
    await fetchJSON("/api/admin/services", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, category, description }),
    });

    document.getElementById("newName").value = "";
    document.getElementById("newCategory").value = "";
    document.getElementById("newDesc").value = "";

    alert("Service berhasil ditambah");
    loadServices();
  } catch (e) {
    alert("Tambah service gagal: " + e.message);
  }
}

function logoutAdmin() {
  localStorage.removeItem("adminToken");
  window.location.href = "/index.html";
}

window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnReloadUsers").addEventListener("click", loadUsers);
  document.getElementById("btnReloadServices").addEventListener("click", loadServices);
  document.getElementById("btnAddService").addEventListener("click", addService);
  document.getElementById("btnLogoutAdmin").addEventListener("click", logoutAdmin);

  loadUsers();
  loadServices();
});

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});async function fetchPublicData() {
  const apiKey = document.getElementById("apiKey").value.trim();
  const resultEl = document.getElementById("result");

  if (!apiKey) {
    resultEl.innerText = "API Key wajib diisi";
    return;
  }

  try {
    const res = await fetch("/api/public/services", {
      method: "GET",
      headers: {
        "x-api-key": apiKey
      }
    });

    const data = await res.json();

    if (!res.ok) {
      resultEl.innerText = JSON.stringify(data, null, 2);
      return;
    }

    resultEl.innerText = JSON.stringify(data, null, 2);
  } catch (err) {
    resultEl.innerText = "Error: " + err.message;
  }
}


const PORT = 4000;
app.listen(PORT, () => {
  console.log(`✅ Client Consumer running at http://localhost:${PORT}`);
});

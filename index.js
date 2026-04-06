const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let leads = [];
let zkCount = 0;
let ynCount = 0;

app.post("/webhook/lead", (req, res) => {
  try {
    const body = req.body;
    const lead = {
      id: Date.now(),
      nom: body.full_name || body.nom || body.name || "—",
      tel: body.phone || body.tel || body.phone_number || "",
      email: body.email || "",
      source: body.source || body.platform || "Facebook",
      createdAt: new Date().toISOString().split("T")[0],
      status: "new",
      actions: [],
      assigned: zkCount <= ynCount ? "zakaria" : "yassine",
    };
    if (lead.assigned === "zakaria") zkCount++;
    else ynCount++;
    leads.push(lead);
    console.log(`Lead recu: ${lead.nom} -> ${lead.assigned}`);
    res.json({ success: true, lead });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/leads", (req, res) => {
  res.json({ success: true, leads, total: leads.length });
});

app.get("/leads/:commercial", (req, res) => {
  const { commercial } = req.params;
  const filtered = leads.filter((l) => l.assigned === commercial);
  res.json({ success: true, leads: filtered, total: filtered.length });
});

app.get("/", (req, res) => {
  res.json({
    status: "41 Villas Backend running",
    leads_total: leads.length,
    zakaria: zkCount,
    yassine: ynCount,
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend 41 Villas running on port ${PORT}`);
});

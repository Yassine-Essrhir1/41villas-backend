const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

let zkCount = 0;
let ymCount = 0;

app.post("/webhook/lead", async (req, res) => {
  try {
    const body = req.body;
    const lead = {
      nom: body.full_name || body.nom || body.name || "",
      tel: body.phone || body.tel || body.phone_number || "",
      email: body.email || "",
      source: body.source || body.plateforme || "Facebook",
      interet: body.interet || "",
      budget: body.budget || "",
      disponibilite: body.disponibilite || "",
      statut: "0-Nouveau",
      assigne: zkCount <= ymCount ? "zakaria" : "yassine",
    };

    if (lead.assigne === "zakaria") zkCount++;
    else ymCount++;

    const { data, error } = await supabase
      .from("leads")
      .insert([lead])
      .select();

    if (error) throw error;

    console.log(`Lead recu: ${lead.nom} → ${lead.assigne}`);
    res.json({ success: true, lead: data[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/leads", async (req, res) => {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, leads: data, total: data.length });
});

app.get("/leads/commercial", async (req, res) => {
  const { commercial } = req.query;
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("assigne", commercial)
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, leads: data, total: data.length });
});

app.get("/", (req, res) => {
  res.json({ status: "41 Villas Backend running" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

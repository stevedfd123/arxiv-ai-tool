import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import pdfParse from "pdf-parse";

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;

// Fetch arXiv metadata
app.get("/api/arxiv/:id", async (req, res) => {
  const arxivId = req.params.id;
  try {
    const apiUrl = `https://export.arxiv.org/api/query?id_list=${arxivId}`;
    const response = await fetch(apiUrl);
    const xml = await response.text();

    res.json({ arxivId, xml });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch arXiv metadata", details: err.message });
  }
});

// Fetch PDF and extract text
app.get("/api/pdf/:id", async (req, res) => {
  const arxivId = req.params.id;
  try {
    const pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
    const response = await fetch(pdfUrl);
    const buffer = await response.arrayBuffer();

    const pdfData = await pdfParse(Buffer.from(buffer));

    res.json({ arxivId, text: pdfData.text });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch or parse PDF", details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
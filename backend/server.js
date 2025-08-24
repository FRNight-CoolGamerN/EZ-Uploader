import express from "express";
import multer from "multer";
import crypto from "crypto";
import cors from "cors";
import fs from "fs";
import path from "path";
import ngrok from "ngrok"; // npm install ngrok

const app = express();
const upload = multer({ dest: "uploads/" });
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// To provide ngrok URL dynamically to frontend
let PUBLIC_URL = null;

app.get("/getBackendUrl", (req, res) => {
  if (!PUBLIC_URL) return res.status(500).json({ error: "Ngrok not started yet" });
  res.json({ url: PUBLIC_URL });
});

// Upload endpoint
app.post("/upload", upload.single("file"), (req, res) => {
  const id = crypto.randomBytes(4).toString("hex"); // 8-character random ID
  const backendUrl = PUBLIC_URL || `http://localhost:${PORT}`;

  const newFileName = `${id}-${req.file.originalname}`;
  fs.renameSync(req.file.path, path.join("uploads", newFileName));

  const shortUrl = `${backendUrl}/file/${id}AAEZDownload`; // link with suffix
  res.json({ url: shortUrl });
});

// Download endpoint
app.get("/file/:idAAEZDownload", (req, res) => {
  const fullId = req.params.idAAEZDownload;
  const id = fullId.replace("AAEZDownload", ""); // Extract only ID

  const files = fs.readdirSync("uploads/");
  const file = files.find(f => f.startsWith(id));
  if (!file) return res.status(404).send("File not found");

  res.download(path.join("uploads", file));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`EZ backend running on port ${PORT}`);

  try {
    PUBLIC_URL = await ngrok.connect(PORT);
    console.log(`🚀 Public URL via ngrok: ${PUBLIC_URL}`);
  } catch (err) {
    console.error("⚠️ Ngrok failed:", err);
  }
});

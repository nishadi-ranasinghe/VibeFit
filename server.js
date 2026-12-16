require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const mysql = require("mysql2/promise");

const app = express();
const PORT = process.env.PORT || 5000;
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(uploadDir));
app.use(express.static(path.join(__dirname, "public")));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "vibefit",
  waitForConnections: true,
  connectionLimit: 8,
  dateStrings: true
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-z0-9._-]/gi, "_")}`)
});
const imageUpload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) return cb(new Error("Upload JPG, PNG or WEBP images only."));
    cb(null, true);
  }
});

const palette = {
  black: ["White", "Beige", "Grey", "Forest Green", "Navy", "Burgundy"],
  white: ["Black", "Navy", "Olive", "Burgundy", "Sky Blue", "Chocolate"],
  navy: ["White", "Beige", "Camel", "Light Grey", "Burgundy", "Mustard"],
  red: ["Black", "White", "Navy", "Cream", "Charcoal", "Denim Blue"],
  blue: ["White", "Beige", "Navy", "Grey", "Rust", "Mustard"],
  green: ["Cream", "Beige", "Brown", "Black", "White", "Terracotta"],
  beige: ["White", "Chocolate", "Olive", "Navy", "Black", "Rust"],
  pink: ["White", "Grey", "Navy", "Cream", "Chocolate", "Black"],
  brown: ["Cream", "White", "Olive", "Light Blue", "Beige", "Black"],
  purple: ["White", "Grey", "Black", "Lilac", "Cream", "Navy"]
};

function buildLook({ gender = "Unisex", destination = "Casual outing", style = "Smart casual", color = "Black", weather = "Mild" }) {
  const key = String(color).toLowerCase();
  const matches = palette[key] || ["White", "Black", "Beige", "Navy", "Grey", "Olive"];
  const male = gender === "Men";
  const outfit = male
    ? { main: `${style} ${destination.toLowerCase()} look: ${color} shirt or polo`, bottom: "Tailored trousers or clean dark denim", shoes: "Minimal sneakers or loafers", extras: "Watch, belt and a simple accessory", grooming: "Neat textured hairstyle; clean, moisturised skin" }
    : gender === "Women"
      ? { main: `${style} ${destination.toLowerCase()} look: ${color} dress, top or coordinated set`, bottom: "Tailored trousers, skirt or a coordinated bottom", shoes: "Comfortable flats, sandals or occasion-appropriate heels", extras: "Structured bag, subtle jewellery and coordinated accessories", grooming: "Soft waves, sleek bun or a style suited to hair length; makeup matched to the occasion" }
      : { main: `${style} ${destination.toLowerCase()} look in ${color}`, bottom: "Coordinated trousers or relaxed-fit denim", shoes: "Clean minimal sneakers or occasion-appropriate footwear", extras: "Simple bag, watch or understated accessories", grooming: "A neat hairstyle and natural grooming" };
  return {
    gender, destination, style, baseColor: color, matchingColors: matches,
    outfit,
    beauty: gender === "Women" ? "Natural / soft-glam makeup depending on the occasion; choose a lip and eye tone from the suggested palette." : "Grooming suggestion: neat hair, moisturised skin and optional subtle fragrance.",
    hair: male ? "Textured crop, taper or natural style depending on hair length and face shape." : "Soft waves, ponytail or sleek bun; choose based on hair length and comfort.",
    note: "Style suggestions are inspiration. Adjust for personal comfort, cultural preferences, accessibility and dress codes."
  };
}

app.get("/api/health", async (_req, res) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch { res.json({ status: "ok", database: "not-configured", note: "Styling demo works without MySQL; configure DB for saved looks and job history." }); }
});

app.post("/api/recommend", (req, res) => {
  const { gender, destination, style, color, weather } = req.body || {};
  res.json({ recommendation: buildLook({ gender, destination, style, color, weather }) });
});

app.post("/api/looks", async (req, res, next) => {
  try {
    const { sessionId, gender, destination, style, color } = req.body || {};
    if (!sessionId) return res.status(400).json({ message: "Session ID required." });
    const look = buildLook({ gender, destination, style, color });
    const [result] = await pool.query(
      "INSERT INTO saved_looks (session_id,gender,destination,style,base_color,recommended_colors,outfit_json) VALUES (?,?,?,?,?,?,?)",
      [sessionId, gender || "Unisex", destination || "Casual outing", style || "Smart casual", color || "Black", JSON.stringify(look.matchingColors), JSON.stringify(look.outfit)]
    );
    res.status(201).json({ id: result.insertId, message: "Look saved." });
  } catch (e) { next(e); }
});

app.get("/api/looks/:sessionId", async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM saved_looks WHERE session_id=? ORDER BY created_at DESC LIMIT 50", [req.params.sessionId]);
    res.json({ looks: rows });
  } catch (e) { next(e); }
});

/*
  Real AI virtual try-on integration:
  This endpoint safely accepts a user photo and garment description. A real generation
  provider must be configured and its API contract implemented in this adapter.
  Provider APIs differ (image input, garment reference, async job polling and output URL).
  Do not expose provider API keys in frontend code.
*/
app.post("/api/tryon", imageUpload.single("personImage"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Please upload a clear person photo." });
    const { garmentDescription = "", sessionId = "guest" } = req.body;
    if (!String(garmentDescription).trim()) return res.status(400).json({ message: "Describe the outfit you want to try." });

    if (!process.env.VIRTUAL_TRYON_API_URL || !process.env.VIRTUAL_TRYON_API_KEY) {
      return res.status(503).json({
        status: "provider_not_configured",
        message: "Photo uploaded successfully, but real AI virtual try-on is not enabled yet. Configure a supported provider API URL and key on the server, then implement its request format in server.js.",
        uploadedImage: `/uploads/${req.file.filename}`,
        nextStep: "Choose a virtual try-on provider and add its server-side API integration. No AI-generated result is claimed by this demo."
      });
    }

    // Provider-specific integration deliberately not guessed. Add the provider's documented
    // multipart/payload format, job polling and output handling here before enabling production.
    res.status(501).json({
      status: "adapter_required",
      message: "Provider credentials are present, but this project needs the selected provider's documented API adapter before it can generate try-on images."
    });
  } catch (e) { next(e); }
});

app.use((err, _req, res, _next) => {
  console.error(err.message);
  if (err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: "Image must be 8 MB or smaller." });
  res.status(500).json({ message: err.message || "Unexpected server error." });
});

app.listen(PORT, () => console.log(`VibeFit running at http://localhost:${PORT}`));

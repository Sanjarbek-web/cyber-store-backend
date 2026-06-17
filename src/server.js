require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const { dbConnection } = require("./lib/db.service");
const mainRouter = require("./routes/main.routes");
const logger = require("./lib/winston.service");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const app = express();

// --- Xavfsizlik va asosiy middlewarelar ---
app.use(
  helmet({
    // Yuklangan rasmlarni boshqa origin (frontend) ham ko'rsata olishi uchun
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(cookieParser());

// --- Brute-force'dan himoya: /api/auth uchun so'rovlar chegarasi ---
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 daqiqa
  limit: 30, // har IP uchun maksimal 30 ta urinish
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Juda ko'p urinish. Birozdan so'ng qayta urinib ko'ring.", status: 429 },
});
app.use("/api/auth", authLimiter);

// --- Statik fayllar ---
// MUHIM: multer fayllarni src/uploads ga saqlaydi, shuning uchun shu papkani
// absolute yo'l bilan ko'rsatamiz (avval relativ "uploads" mos kelmas edi).
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --- Hujjatlar va asosiy routerlar ---
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api", mainRouter);

// Health-check (deploy va monitoring uchun foydali)
app.get("/health", (req, res) => res.status(200).json({ status: "ok", uptime: process.uptime() }));

// --- 404 (topilmagan endpoint) ---
app.use((req, res) => {
  res.status(404).json({ message: "Bunday endpoint topilmadi", status: 404 });
});

// --- Global error handler (middleware'dagi xatolar, masalan multer) ---
app.use((err, req, res, next) => {
  logger.error(err.message);
  const status = err.statusCode || err.status || 500;
  res.status(status).json({ message: err.message || "Serverda xatolik yuz berdi", status });
});

const PORT = process.env.PORT || 4000;

// DB ulanmasa, server ishga tushmasin
dbConnection()
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`Server ${PORT}-portda muvaffaqiyatli ishga tushdi!`);
    });
  })
  .catch((error) => {
    logger.error(`Server ishga tushmadi: ${error.message}`);
    process.exit(1);
  });

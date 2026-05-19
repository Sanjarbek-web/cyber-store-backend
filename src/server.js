require("dotenv").config();
const express = require("express");
const { dbConnection } = require("./lib/db.service");
const mainRouter = require("./routes/main.routes");
const cookieParser = require("cookie-parser");
const logger = require("./lib/winston.service");
const cors = require("cors");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

dbConnection().catch(() => process.exit(1));
const app = express();
app.use(express.json());
app.use(cors({
  origin: "http://localhost:5173", 
  credentials: true 
}));
app.use(cookieParser());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api", mainRouter);
app.use("/uploads", express.static("src/uploads"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info("Server 4000-portda muvaffaqiyatli ishga tushdi!");
});
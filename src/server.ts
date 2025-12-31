import "dotenv/config";
import express, { type Application } from "express";
import morgan from "morgan";
import cors from "cors";
import routes from "./routes/index.js";
import dbconnect from "./config/db.config.js";
import path from "path";
// import userCron from "./cronjobs/index.js";
import { fileURLToPath } from "url";
import logger from "./utils/logger.js";

// ES module ma __dirname create karva:
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app: Application = express();
const port: number = Number(process.env.PORT) || 9001;

// middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(__dirname, "../src/uploads")));

// routes
app.use("/api", routes);

// connect to database & start server
dbconnect().then(() => {
  app.listen(port, () => {
    logger.info(`🚀 Server is running on http://localhost:${port}`);
  });
});

import multer, { type StorageEngine } from "multer";
import { type Request } from "express";
import path from "path";
import { fileURLToPath } from "url";

// ES module ma __dirname banavo
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage: StorageEngine = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    // Project root ma uploads folder
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `IMG-${Date.now()}${ext}`);
  },
});

const uploadImage = multer({ storage });

export default uploadImage;

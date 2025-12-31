import multer, {} from "multer";
import {} from "express";
import path from "path";
import { fileURLToPath } from "url";
// ES module ma __dirname banavo
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Project root ma uploads folder
        cb(null, path.join(__dirname, "../uploads"));
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `IMG-${Date.now()}${ext}`);
    },
});
const uploadImage = multer({ storage });
export default uploadImage;
//# sourceMappingURL=uploadImage.js.map
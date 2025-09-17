import express from 'express';
import multer from 'multer';
import {
  processAndCheckPlate,
  registerPlate,
  getAllPlates,
} from '../controllers/plateController.js';

const router = express.Router();

// Configuración de Multer para manejar la subida de archivos en memoria.
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// --- Definición de Rutas ---
// Las rutas deben coincidir con las llamadas desde script.js

// Ruta para procesar la imagen de una patente y hacer OCR.
// El frontend llama a: /api/plates/recognize
router.post('/plates/recognize', upload.single('plateImage'), processAndCheckPlate);

// Ruta para registrar una nueva patente (enviada como JSON).
// El frontend llama a: /api/plates/register
router.post('/plates/register', registerPlate);

// Ruta para obtener la lista de todas las patentes registradas.
// El frontend llama a: /api/plates
router.get('/plates', getAllPlates);

export default router;

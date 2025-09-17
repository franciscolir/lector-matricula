import { Plate } from '../models/plateModel.js';
import tesseract from 'node-tesseract-ocr';

// Expresión regular para validar formatos de patentes chilenas
const CHILE_PLATE_REGEX = /^([BCDFGHJKLPRSTVWXYZ]{4}\d{2}|[A-Z]{2}[BCDFGHJKLPRSTVWXYZ]{2}\d{2})$/i;

// Configuración para Tesseract
const tesseractConfig = {
  lang: 'eng',
  oem: 1,
  psm: 3,
};

/**
 * Procesa una imagen para extraer texto y lo devuelve.
 */
export const processAndCheckPlate = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image uploaded." });
  }

  try {
    const ocrResult = await tesseract.recognize(req.file.buffer, tesseractConfig);
    const cleanedPlate = ocrResult.replace(/\s+/g, '').replace(/[^A-Z0-9]/g, '').toUpperCase();

if (!cleanedPlate) {
  return res.status(400).json({ message: "OCR could not extract text." });
}

    res.json({ plateNumber: cleanedPlate });

  } catch (error) {
    console.error('Error during OCR processing:', error);
    res.status(500).json({ message: "Internal server error during OCR." });
  }
};

/**
 * Registra una nueva patente en la base de datos.
 */
export const registerPlate = async (req, res) => {
  const { plateNumber, description } = req.body; // Modified

  if (!plateNumber) {
    return res.status(400).json({ message: "The 'plateNumber' field is mandatory." });
  }

  if (!CHILE_PLATE_REGEX.test(plateNumber)) {
      return res.status(400).json({ message: `The plate format '${plateNumber}' is not valid.` });
  }

  try {
    const [plate, created] = await Plate.findOrCreate({
      where: { plateNumber: plateNumber },
      defaults: { plateNumber: plateNumber, description: description, timestamp: new Date() }, // Modified
    });

    if (!created) {
      // If plate already exists, update its description if a new one was provided.
      if (description && plate.description !== description) {
          plate.description = description;
          await plate.save();
      }
      return res.status(200).json(plate);
    }
// Updated error handling for OCR
if (!cleanedPlate) {
  return res.status(400).json({ message: "OCR could not extract text." });
}
    res.status(201).json(plate);

  } catch (error) {
    console.error('Error registering plate:', error);
    res.status(500).json({ message: "Internal error registering the plate." });
  }
};

/**
 * Obtiene todas las patentes registradas.
 */
export const getAllPlates = async (req, res) => {
  try {
    const plates = await Plate.findAll({ order: [['timestamp', 'DESC']] });
    res.json(plates);
  } catch (error) {
    console.error('Error fetching plates:', error);
    res.status(500).json({ message: "Internal error fetching plates." });
  }
};
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { parsePDF } from '../parsers/pdfParser.js';
import { parseExcel } from '../parsers/excelParser.js';
import { getAllCategories } from '../parsers/categories.js';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.pdf', '.xlsx', '.xls', '.csv'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de archivo no soportado. Use PDF, XLSX, XLS o CSV.'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió ningún archivo' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    let workOrders;

    if (ext === '.pdf') {
      workOrders = await parsePDF(req.file.buffer);
    } else {
      workOrders = parseExcel(req.file.buffer);
    }

    // Apply contractor if provided
    const contractor = req.body.contractor || '';
    if (contractor) {
      workOrders.forEach(wo => { wo.contractor = contractor; });
    }

    res.json({
      success: true,
      count: workOrders.length,
      workOrders
    });
  } catch (error) {
    console.error('Error procesando archivo:', error);
    res.status(500).json({ error: 'Error procesando el archivo: ' + error.message });
  }
});

router.get('/categories', (req, res) => {
  res.json(getAllCategories());
});

export default router;

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import plateRoutes from './routes/plateRoutes.js';
import { initDb } from './models/plateModel.js';

// --- Initial Setup ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// --- Middlewares ---
app.use(cors({ origin: 'http://localhost:3000' })); // Allow cross-origin requests (useful for development)
app.use(helmet()); // Add Helmet for security
app.use(express.json()); // To parse JSON bodies

app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' https://cdn.jsdelivr.net; connect-src 'self';"
  );
  next();
});

// --- API Routes ---
// All API calls will be under the '/api' prefix
app.use('/api', plateRoutes);

// --- Static File Serving ---
// Serve all frontend files (HTML, JS, CSS, models) from the 'public' directory
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));

console.log('Serving static files from:', publicPath);


// --- SPA Fallback ---
// If a request doesn't match an API route or a static file, 
// send back the main index.html file. This is crucial for single-page applications.
app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// --- Server Initialization ---
const startServer = async () => {
  try {
    await initDb(); // Initialize the database connection
    app.listen(PORT, () => {
      console.log(`🚀 Monolithic server listening on http://localhost:${PORT}`);
      console.log(`✅ Serving API and frontend from the 'public' directory.`);
    }).on('error', (error) => {
      console.error('❌ Error starting server:', error.message, error.stack);
    });
  } catch (error) {
    console.error('❌ Error starting server:', error);
    process.exit(1);
  }
};

startServer();

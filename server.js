import express from 'express';
import cors from 'cors';
import multer from 'multer';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
const MODEL_NAME = process.env.MODEL_NAME || 'gpt-oss:120b-cloud';
const API_KEY = process.env.OLLAMA_CLOUD_API_KEY;

app.post('/api/analyze', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image uploaded' });
        }

        const base64Image = req.file.buffer.toString('base64');
        const userDescription = req.body.description || '';

        console.log(`Analyzing with model: ${MODEL_NAME}...`);
        if (userDescription) console.log(`User provided context: "${userDescription}"`);

        const prompt = `
      You are an expert repair assistant. 
      Analyze the provided image of a broken item or mechanical part.
      ${userDescription ? `User provided context: "${userDescription}"` : ''}
      Identify the part and provide a step-by-step repair guide.
      Return ONLY a JSON object in the following format:
      {
        "title": "Clear Name of Repair",
        "difficulty": "Easy" | "Intermediate" | "Hard",
        "time": "Estimated time (e.g. 30-45 mins)",
        "tools": ["Tool 1", "Tool 2"],
        "steps": [
          { "title": "Step title", "desc": "Detailed instructions" }
        ]
      }
    `;

        const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
            model: MODEL_NAME,
            prompt: prompt,
            images: [base64Image],
            stream: false,
            format: 'json'
        }, {
            headers: API_KEY ? { 'Authorization': `Bearer ${API_KEY}` } : {}
        });

        const result = JSON.parse(response.data.response);
        res.json(result);

    } catch (error) {
        console.error('Analysis error:', error.message);
        res.status(500).json({
            error: 'Failed to analyze image',
            details: error.response?.data || error.message
        });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`VisFix Backend running on http://localhost:${PORT}`);
    console.log(`Targeting Ollama at: ${OLLAMA_URL}`);
});

> Historical prototype documentation. See the root README for Business Shield 2.0 setup and boundaries. This document is preserved for traceability.

# Paytm Business Shield (AI Virtual COO Dashboard)

An advanced predictive AI dashboard built for Indian MSMEs. This prototype utilizes a Multi-Agent "Map-Reduce" architecture to simulate real-time intelligence gathering and synthesis, providing highly actionable and preemptive business recommendations.

## Architecture: Multi-Agent "Map-Reduce" System

Our system simulates a 6-agent framework:
*   **4 Scout Agents:** Spatial, Temporal, Climate, and Macro-Economics scouts acting as data gatherers.
*   **1 Adversarial Agent ("Devil's Advocate"):** Injects risk scenarios, forcing the core AI to think about worst-case contingencies.
*   **1 Master Synthesizer (Gemini 2.5 Flash):** Takes the intelligence gathered by all 5 scouts, runs inference, and securely outputs strict, structured JSON representing actionable recommendations and contingency plans.

## Tech Stack
*   **Backend:** Python, FastAPI, Pydantic, `google-genai` SDK
*   **Frontend:** React, TypeScript, Vite, Tailwind CSS (v4), Lucide React
*   **AI Integration:** Google Gemini API 

---

## Setup Instructions

### 1. Backend Setup (FastAPI)

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install fastapi uvicorn pydantic google-genai python-dotenv
   ```
4. Set up your environment variables:
   * Copy the example environment file: `cp .env.example .env`
   * Edit `.env` and add your Google Gemini API Key: `GEMINI_API_KEY=your_actual_key_here`
   * *Note: If no API key is provided, the backend will smoothly fallback to realistic mock data for UI testing.*
5. Run the server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The backend will be available at `http://127.0.0.1:8000`.

### 2. Frontend Setup (React + Vite)

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev -- --port 5173
   ```
4. Open your browser and navigate to `http://localhost:5173` to view the dashboard.

---

## Features
*   **Sequential Agent Loading:** Engaging UI visualizes the "intel gathering" phase of the Map-Reduce pipeline.
*   **Actionable Insights:** Displays tailored business recommendations (e.g., Inventory, Supply Chain, Marketing) with High/Medium/Low urgency tags based on current synthetic regional events.
*   **Risk Analysis Toggle:** Every recommendation includes an expandable "Devil's Advocate" panel that exposes "What If" scenarios and their necessary contingency plans.

## License
Built as a Proof-of-concept for the Paytm Hackathon (Track 2).

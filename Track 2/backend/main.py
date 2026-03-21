import os
import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Paytm Business Shield API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini Client
api_key = os.getenv("GEMINI_API_KEY")
try:
    client = genai.Client(api_key=api_key) if api_key and api_key != "your_key_here" else None
except Exception:
    client = None

# Pydantic schemas for the structured JSON output
class ActionInsight(BaseModel):
    insight: str
    recommendation_text: str

class AdversarialContingency(BaseModel):
    what_if: str
    contingency_plan: str

class Recommendation(BaseModel):
    id: str
    category: str
    urgency: str
    primary_trigger: str
    primary_action: ActionInsight
    adversarial_scenario: AdversarialContingency

class DiagnosticResponse(BaseModel):
    recommendations: list[Recommendation]

@app.get("/api/diagnostics", response_model=DiagnosticResponse)
async def run_diagnostics(storeType: str = "Grocery store", location: str = "HSR Layout", language: str = "English"):
    scout_data = {
        "spatial": {
            "agent": "Spatial Scout",
            "location": location,
            "insight": f"Foot traffic in {location} is highly dependent on local commercial hubs and weekend events."
        },
        "temporal": {
            "agent": "Temporal Scout",
            "timeframe": "Next 7 days",
            "insight": "Upcoming long weekend and local festivals driving increased consumer spending."
        },
        "climate": {
            "agent": "Climate Scout",
            "forecast": "Unexpectedly high daytime temperatures and light evening rain.",
            "insight": "Weather will shift daytime outdoor footfall to evening indoor traffic."
        },
        "macro_economics": {
            "agent": "Macro-Economics Scout",
            "trend": f"Price fluctuations affecting {storeType} operations.",
            "insight": "General inflation of 4% on essential raw materials or inventory relevant to your industry."
        },
        "adversarial": {
            "agent": "Adversarial Agent (Devil's Advocate)",
            "scenario": f"What if a massive new competitor offering identical {storeType} products/services opens 50 meters away?",
            "insight": "Severe risk of losing up to 30% of your price-sensitive customer base if they successfully undercut you."
        }
    }
    
    # If API key is not set, return realistic mock data
    if not os.getenv("GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY") == "your_key_here":
        return DiagnosticResponse(
            recommendations=[
                Recommendation(
                    id="rec-1",
                    category="Mocked Priority",
                    urgency="High",
                    primary_trigger="Mocked Data Mode",
                    primary_action=ActionInsight(
                        insight="You don't have an API key set.",
                        recommendation_text=f"Please provide an API key to get tailored results for your {storeType} in {location}."
                    ),
                    adversarial_scenario=AdversarialContingency(what_if="N/A", contingency_plan="N/A")
                )
            ]
        )

    system_prompt = f"""
You are the Master Synthesizer for an AI Virtual COO Dashboard ('Paytm Business Shield') for Indian MSMEs.
The merchant using this dashboard specifically runs a **{storeType}** located in **{location}**.
You will receive data from 5 intelligence scouts: Spatial, Temporal, Climate, Macro-Economics, and Adversarial.
Analyze the combined inputs and generate 3 highly actionable, highly specific, realistic recommendations strictly tailored to a {storeType} business in {location} over the next 7 days.
Ensure that the response exactly matches the requested JSON schema.
CRITICAL INSTRUCTION: You must strictly translate ALL textual data (categories, triggers, insights, recommendations, scenarios, contingency plans) into the **{language}** language before outputting the JSON. Your final JSON output must be completely in {language}.
"""

    user_prompt = f"Here is the data from the scouts:\n{json.dumps(scout_data, indent=2)}\n\nProvide your analysis as structurally perfect JSON matching the schema."
    
    try:
        # Pydantic to JSON Schema conversion suitable for the generate_content call
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                response_schema=DiagnosticResponse,
                temperature=0.2,
            ),
        )
        
        # Parse output properly 
        return json.loads(response.text)
        
    except Exception as e:
        # Fallback in case of API error
        return DiagnosticResponse(
            recommendations=[
                Recommendation(
                    id="error-1",
                    category="System Status",
                    urgency="High",
                    primary_trigger="API Error",
                    primary_action=ActionInsight(
                        insight=f"The AI failed to query due to: {str(e)}",
                        recommendation_text="Check the API key or logs."
                    ),
                    adversarial_scenario=AdversarialContingency(
                        what_if="Service remains down?",
                        contingency_plan="Use the dashboard without AI features for now."
                    )
                )
            ]
        )

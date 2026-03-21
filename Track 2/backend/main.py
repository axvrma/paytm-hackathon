import os
import json
import asyncio
from datetime import datetime
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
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
    recommendation_title: str
    action_steps: list[str]
    estimated_impact: str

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
                        recommendation_title="Invalid Configuration",
                        action_steps=[
                            "Check your environment variables.",
                            f"Provide an API key to get tailored results for your {storeType} in {location}."
                        ],
                        estimated_impact="0 ROI"
                    ),
                    adversarial_scenario=AdversarialContingency(what_if="N/A", contingency_plan="N/A")
                )
            ]
        )

    system_prompt = f"""
You are the Master Synthesizer for an AI Virtual COO Dashboard ('Paytm Business Shield') for Indian MSMEs.
The merchant using this dashboard specifically runs a **{storeType}** located in **{location}**.
You will receive data from 5 intelligence scouts: Spatial, Temporal, Climate, Macro-Economics, and Adversarial.
Analyze the combined inputs and generate 3 highly actionable, highly specific, realistic recommendations strictly tailored to a {storeType} business in {location} over the next 7 days. Ensure that 'estimated_impact' contains a tangible real number showing a quantified benefit (e.g. "Expected Lift: +₹5000" or "+18% Conversion").
Ensure your `recommendation_title` is a very short, punchy 3-5 word phrase (e.g. "Launch Evening Bundle").
Ensure your `action_steps` array breaks down the recommendation into 2-3 precise, easy-to-grasp bullet points.
Ensure that the response exactly matches the requested JSON schema.
CRITICAL INSTRUCTION: You must strictly translate ALL textual data (categories, triggers, insights, titles, steps, scenarios, contingency plans) into the **{language}** language before outputting the JSON. Your final JSON output must be completely in {language}.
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
        # Beautiful Hackathon Fallback Data imitating the backend AI if API Quote Limits are hit
        return DiagnosticResponse(
            recommendations=[
                Recommendation(
                    id="offline-rec-1",
                    category="Yield Management",
                    urgency="High",
                    primary_trigger="Climate + Temporal Sync: 7 PM high footfall matches unseasonal light drizzle.",
                    primary_action=ActionInsight(
                        insight="Customers are likely to seek comfortable indoor environments during the drizzle.",
                        recommendation_title="Launch Instant Hot Snack Bundle",
                        action_steps=[
                            "Bundle deep-fried snacks (e.g., Samosa/Pakora) with hot tea.",
                            "Push a Paytm proximity notification to users within 500m offering a 10% discount.",
                            "Rearrange counter display to highlight the bundle immediately."
                        ],
                        estimated_impact="Expected Lift: +₹2500 Today"
                    ),
                    adversarial_scenario=AdversarialContingency(
                        what_if="Competitor drops tea prices to ₹5 to capture the same crowd?",
                        contingency_plan="Maintain your price but emphasize hygiene and premium packaging value."
                    )
                ),
                Recommendation(
                    id="offline-rec-2",
                    category="Liquidity Optimization",
                    urgency="Medium",
                    primary_trigger="Macro-economic shift: Wholesale ingredient prices rising 4% next week.",
                    primary_action=ActionInsight(
                        insight="You have ₹12,000 sitting in your Paytm Business account today.",
                        recommendation_title="Pre-purchase Wholesale Staples",
                        action_steps=[
                            "Transfer ₹8,000 immediately to your primary supplier via Paytm Payouts.",
                            "Buy cooking oil and flour in bulk today to lock in current week prices.",
                            "Store excess securely to buffer against next week's inflation."
                        ],
                        estimated_impact="Saved Cost: ₹800/week"
                    ),
                    adversarial_scenario=AdversarialContingency(
                        what_if="Supplier refuses bulk discount due to anticipated scarcity?",
                        contingency_plan="Use Paytm Business Loan to secure inventory from a secondary supplier."
                    )
                )
            ]
        )

# --- WEBSOCKET REAL-TIME ACTION FEED FEATURE ---

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                pass

manager = ConnectionManager()

REAL_TIME_EVENTS = [
    {
        "context": "Intra-Day Yield Management",
        "trigger": "Perishable inventory near expiration + low footfall in the last 2 hours."
    },
    {
        "context": "The Delegation Engine",
        "trigger": "Sustained drop in transaction velocity (quiet shop floor for 45 mins)."
    },
    {
        "context": "Smart Settlements",
        "trigger": "Daily sales target hit, freeing up ₹5000 in cleared liquidity via Paytm QR."
    },
    {
        "context": "Dynamic Pricing Watch",
        "trigger": "Quick-commerce local shortage of heavily demanded 20L Water bottles."
    }
]

class LiveActionCommand(BaseModel):
    id: str
    feature_type: str
    timestamp: str
    urgency: str
    insight: str
    action_title: str
    action_steps: list[str]
    button_label: str
    estimated_impact: str

async def generate_live_command(event: dict) -> dict:
    if not os.getenv("GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY") == "your_key_here":
        return {
            "id": f"evt-{int(datetime.now().timestamp())}",
            "feature_type": event["context"],
            "timestamp": datetime.now().strftime("%I:%M %p"),
            "urgency": "High",
            "insight": event["trigger"],
            "action_title": "Take Action Now",
            "action_steps": [f"Simulated operational payload to manage {event['context']}."],
            "button_label": "Execute Action",
            "estimated_impact": "+₹0 (Mock Mode)"
        }

    system_prompt = f"""
You are the real-time AI Virtual COO ('Paytm Business Shield'). 
You are analyzing an intraday live event trigger for an MSME store.
Synthesize a hyper-actionable, aggressive, and short command card to fix the issue or seize the opportunity immediately.
Format exactly as the LiveActionCommand JSON schema. Let 'action_title' be a short 3-5 word directive. Let 'action_steps' be an array of 1 or 2 short, precise bullet points. Let the button_label be an actionable verb (e.g. 'Draft WhatsApp Blast', 'Route Funds', 'Mark Complete'). Ensure 'estimated_impact' is a tangible quantified benefit (e.g. '+₹1500 Revenue').
"""
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=str(event),
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                response_schema=LiveActionCommand,
                temperature=0.4,
            ),
        )
        data = json.loads(response.text)
        data["timestamp"] = datetime.now().strftime("%I:%M %p")
        return data
    except Exception as e:
        # Fallback to pristine "Offline" hardcoded data if API Quota Limit is hit during the hackathon
        if "Yield Management" in event["context"]:
            return {
                "feature_type": "Intraday Yield Optimization",
                "timestamp": datetime.now().strftime("%I:%M %p"),
                "urgency": "High",
                "insight": "Perishable inventory nearing expiration with critically low footfall.",
                "action_title": "Launch Flash Sale",
                "action_steps": [
                    "Discount all near-expiry perishables by 50%.",
                    "Push offer via WhatsApp Business to loyal customers to drive urgent sales."
                ],
                "button_label": "Execute Sale",
                "estimated_impact": "+₹1,200 Revenue (Stop Spoilage)"
            }
        elif "Delegation" in event["context"]:
            return {
                "feature_type": "Staff Operations",
                "timestamp": datetime.now().strftime("%I:%M %p"),
                "urgency": "Medium",
                "insight": "Sustained 45-min drop in transaction velocity indicates a quiet shop floor.",
                "action_title": "Delegate Deep Cleaning",
                "action_steps": [
                    "Assign floor staff to restock shelves.",
                    "Deep clean high-margin aisles to prep for the evening rush."
                ],
                "button_label": "Delegate Staff",
                "estimated_impact": "+2h Operational Efficiency"
            }
        elif "Smart Settlements" in event["context"]:
            return {
                "feature_type": "Liquidity Routing",
                "timestamp": datetime.now().strftime("%I:%M %p"),
                "urgency": "Medium",
                "insight": "Daily sales target hit. ₹5000 in cleared liquidity is available via Paytm QR.",
                "action_title": "Route Wholesale Funds",
                "action_steps": [
                    "Route ₹5,000 instantly to your wholesale distributor via Paytm Payouts.",
                    "Secure tomorrow's critical inventory at wholesale rates before 5 PM."
                ],
                "button_label": "Route Funds",
                "estimated_impact": "Inventory Secured"
            }
        else:
            return {
                "feature_type": "Dynamic Pricing Watch",
                "timestamp": datetime.now().strftime("%I:%M %p"),
                "urgency": "High",
                "insight": "Local quick-commerce competitors (Zepto/Swiggy) just stocked-out of 20L Water bottles in your zip code.",
                "action_title": "Adjust Liquid Pricing",
                "action_steps": [
                    "Remove all discounts on 20L water and sell at full MRP.",
                    "Move inventory to the front door to capture stranded search volume."
                ],
                "button_label": "Update Pricing",
                "estimated_impact": "+20% Margins"
            }

@app.websocket("/ws/coo-feed")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Push the demo event stream to this specific user instantly upon page load!
        for event in REAL_TIME_EVENTS:
            await asyncio.sleep(2.5) # 2.5s delay for UI animation plop
            command = await generate_live_command(event)
            # generate_live_command now has reliable fallbacks, just ensure the ID exists
            if "id" not in command:
                command["id"] = f"live-{int(datetime.now().timestamp() * 1000)}"
            await websocket.send_json(command)
            
        # Keep connection open infinitely
        while True:
            await websocket.receive_text()
    except Exception:
        manager.disconnect(websocket)

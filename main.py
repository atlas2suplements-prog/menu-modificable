import json
import os
from fastapi import FastAPI, Header, HTTPException, Depends
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

app = FastAPI(title="Menu App API")

# Mount static files for the frontend
app.mount("/static", StaticFiles(directory="static"), name="static")

MENU_FILE = "menu.json"
API_KEY = "chatbot_secret_key_123"

# --- Models ---
class MenuItem(BaseModel):
    id: str
    name: str
    description: str
    price: float
    available: bool

class MenuCategory(BaseModel):
    id: str
    name: str
    items: List[MenuItem]

# --- Helper Functions ---
def read_menu() -> List[Dict[str, Any]]:
    if not os.path.exists(MENU_FILE):
        return []
    with open(MENU_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return []

def write_menu(menu_data: List[Dict[str, Any]]):
    with open(MENU_FILE, "w", encoding="utf-8") as f:
        json.dump(menu_data, f, indent=4, ensure_ascii=False)

def verify_api_key(x_api_key: str = Header(None)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API Key")
    return x_api_key

# --- Routes for Frontend (Management) ---
@app.get("/api/menu")
def get_menu():
    return read_menu()

@app.post("/api/menu")
def save_menu(menu: List[MenuCategory]):
    write_menu([cat.model_dump() for cat in menu])
    return {"status": "success", "message": "Menu saved successfully"}

# --- Routes for Chatbot (Knowledge Base) ---
@app.get("/api/chatbot/menu")
def get_menu_for_chatbot(api_key: str = Depends(verify_api_key)):
    """
    Returns the current menu, excluding unavailable items.
    Requires x-api-key header.
    """
    menu = read_menu()
    for category in menu:
        category["items"] = [item for item in category.get("items", []) if item.get("available") == True]
    return menu

# Root redirect to static frontend
from fastapi.responses import RedirectResponse
@app.get("/")
def read_root():
    return RedirectResponse(url='/static/index.html')

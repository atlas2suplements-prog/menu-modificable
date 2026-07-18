import os
from fastapi import FastAPI, Header, HTTPException, Depends
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Dict, Any
from supabase import create_client, Client

app = FastAPI(title="Menu App API")

# Inicializa Supabase
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# --- Models ---
class MenuItem(BaseModel):
    name: str
    price: float
    description: str
    available: bool

class MenuCategory(BaseModel):
    name: str
    items: List[MenuItem]

# --- Helper Functions ---
def read_menu() -> List[Dict[str, Any]]:
    # Trae los datos de Supabase
    response = supabase.table("menu").select("*").execute()
    return response.data

# --- Routes ---
@app.get("/api/menu")
def get_menu():
    return read_menu()

@app.post("/api/menu")
def save_menu(menu: List[MenuCategory]):
    # Borramos lo anterior para actualizar con lo nuevo
    supabase.table("menu").delete().neq("id", 0).execute()
    
    # Insertamos los nuevos datos
    for category in menu:
        for item in category.items:
            supabase.table("menu").insert({
                "nombre": item.name,
                "precio": item.price,
                "categoria": category.name,
                "disponible": item.available
            }).execute()
    return {"status": "success", "message": "Menu guardado en Supabase"}

@app.get("/")
def read_root():
    return {"message": "API is running and connected to Supabase"}


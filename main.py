from fastapi import FastAPI, WebSocket, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import asyncio
import json
import os
from dotenv import load_dotenv
from browser_controller import BrowserController
from nlp_processor import NLPProcessor

load_dotenv()

app = FastAPI(title="BrowserAI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

browser_controller = BrowserController()
nlp_processor = NLPProcessor()

class CommandRequest(BaseModel):
    command: str
    session_id: str = None

class CommandResponse(BaseModel):
    success: bool
    message: str
    action_taken: str = None
    screenshot: str = None

@app.post("/api/execute", response_model=CommandResponse)
async def execute_command(request: CommandRequest):
    try:
        intent = await nlp_processor.process_command(request.command)
        
        if intent.get("confidence", 0) < 0.7:
            return CommandResponse(
                success=False,
                message="I'm not sure what you want me to do. Could you be more specific?",
                action_taken="none"
            )
        
        action_result = await browser_controller.execute_action(intent)
        
        return CommandResponse(
            success=action_result["success"],
            message=action_result["message"],
            action_taken=action_result["action"],
            screenshot=action_result.get("screenshot")
        )
        
    except Exception as e:
        return CommandResponse(
            success=False,
            message=f"Error executing command: {str(e)}",
            action_taken="error"
        )

@app.get("/api/status")
async def get_status():
    return {
        "browser_active": browser_controller.is_active(),
        "available_actions": [
            "navigate", "click", "type", "scroll", "screenshot",
            "fill_form", "extract_data", "search", "download"
        ]
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    
    try:
        while True:
            data = await websocket.receive_text()
            command_data = json.loads(data)
            
            intent = await nlp_processor.process_command(command_data["command"])
            result = await browser_controller.execute_action(intent)
            
            await websocket.send_text(json.dumps({
                "type": "result",
                "data": result
            }))
            
    except Exception as e:
        await websocket.send_text(json.dumps({
            "type": "error",
            "message": str(e)
        }))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

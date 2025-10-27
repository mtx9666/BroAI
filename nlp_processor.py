import openai
import re
import json
from typing import Dict, Any
import os

class NLPProcessor:
    def __init__(self):
        openai.api_key = os.getenv("OPENAI_API_KEY")
        self.action_patterns = {
            "navigate": [
                r"go to", r"navigate to", r"open", r"visit", r"browse to"
            ],
            "click": [
                r"click", r"press", r"tap", r"select", r"choose"
            ],
            "type": [
                r"type", r"enter", r"write", r"input", r"fill"
            ],
            "search": [
                r"search for", r"find", r"look for", r"google"
            ],
            "scroll": [
                r"scroll", r"move down", r"move up", r"page down", r"page up"
            ],
            "screenshot": [
                r"screenshot", r"capture", r"take a picture", r"save image"
            ],
            "extract": [
                r"extract", r"get", r"copy", r"save", r"download"
            ]
        }
    
    async def process_command(self, command: str) -> Dict[str, Any]:
        try:
            if not openai.api_key:
                return self._fallback_processing(command)
            
            response = await openai.ChatCompletion.acreate(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": """You are a browser automation assistant. Analyze user commands and return JSON with:
                        - action: the primary action (navigate, click, type, search, scroll, screenshot, extract)
                        - target: what to interact with (URL, element, text)
                        - content: text to type or search for
                        - confidence: 0.0-1.0 confidence score
                        - parameters: additional details like coordinates, selectors, etc.
                        
                        Examples:
                        "Go to google.com" -> {"action": "navigate", "target": "https://google.com", "confidence": 0.9}
                        "Click the search button" -> {"action": "click", "target": "search button", "confidence": 0.8}
                        "Type hello world" -> {"action": "type", "content": "hello world", "confidence": 0.9}
                        "Search for best restaurants" -> {"action": "search", "content": "best restaurants", "confidence": 0.9}"""
                    },
                    {
                        "role": "user",
                        "content": command
                    }
                ],
                temperature=0.3
            )
            
            result = json.loads(response.choices[0].message.content)
            return result
            
        except Exception as e:
            return self._fallback_processing(command)
    
    def _fallback_processing(self, command: str) -> Dict[str, Any]:
        command_lower = command.lower()
        
        for action, patterns in self.action_patterns.items():
            for pattern in patterns:
                if re.search(pattern, command_lower):
                    if action == "navigate":
                        url_match = re.search(r"(https?://[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,})", command)
                        target = url_match.group(0) if url_match else command
                        if not target.startswith(("http://", "https://")):
                            target = f"https://{target}"
                    
                    elif action == "search":
                        content = re.sub(r"search for|find|look for|google", "", command_lower).strip()
                        return {
                            "action": "search",
                            "content": content,
                            "confidence": 0.7
                        }
                    
                    elif action == "type":
                        content = re.sub(r"type|enter|write|input|fill", "", command_lower).strip()
                        return {
                            "action": "type",
                            "content": content,
                            "confidence": 0.7
                        }
                    
                    return {
                        "action": action,
                        "target": command,
                        "confidence": 0.6
                    }
        
        return {
            "action": "unknown",
            "target": command,
            "confidence": 0.1
        }

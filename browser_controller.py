import asyncio
from playwright.async_api import async_playwright
import base64
import json
from typing import Dict, Any
import os

class BrowserController:
    def __init__(self):
        self.browser = None
        self.page = None
        self.context = None
        self.playwright = None
        self.is_running = False
    
    async def start(self):
        if not self.is_running:
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(headless=False)
            self.context = await self.browser.new_context()
            self.page = await self.context.new_page()
            self.is_running = True
    
    async def stop(self):
        if self.is_running:
            if self.browser:
                await self.browser.close()
            if self.playwright:
                await self.playwright.stop()
            self.is_running = False
    
    def is_active(self):
        return self.is_running and self.page is not None
    
    async def execute_action(self, intent: Dict[str, Any]) -> Dict[str, Any]:
        if not self.is_active():
            await self.start()
        
        action = intent.get("action", "unknown")
        target = intent.get("target", "")
        content = intent.get("content", "")
        
        try:
            if action == "navigate":
                return await self._navigate(target)
            elif action == "click":
                return await self._click(target)
            elif action == "type":
                return await self._type(content)
            elif action == "search":
                return await self._search(content)
            elif action == "scroll":
                return await self._scroll(target)
            elif action == "screenshot":
                return await self._screenshot()
            elif action == "extract":
                return await self._extract_data(target)
            else:
                return {
                    "success": False,
                    "message": f"Unknown action: {action}",
                    "action": action
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"Error executing {action}: {str(e)}",
                "action": action
            }
    
    async def _navigate(self, url: str) -> Dict[str, Any]:
        if not url.startswith(("http://", "https://")):
            url = f"https://{url}"
        
        await self.page.goto(url)
        await self.page.wait_for_load_state("networkidle")
        
        return {
            "success": True,
            "message": f"Navigated to {url}",
            "action": "navigate",
            "screenshot": await self._take_screenshot()
        }
    
    async def _click(self, target: str) -> Dict[str, Any]:
        try:
            if target.lower() in ["search button", "search"]:
                await self.page.click("input[type='submit'], button[type='submit'], [role='button']")
            elif "link" in target.lower():
                await self.page.click(f"text={target}")
            else:
                await self.page.click(f"text={target}")
            
            await self.page.wait_for_timeout(1000)
            
            return {
                "success": True,
                "message": f"Clicked on {target}",
                "action": "click",
                "screenshot": await self._take_screenshot()
            }
        except:
            return {
                "success": False,
                "message": f"Could not find element: {target}",
                "action": "click"
            }
    
    async def _type(self, content: str) -> Dict[str, Any]:
        try:
            await self.page.fill("input, textarea", content)
            
            return {
                "success": True,
                "message": f"Typed: {content}",
                "action": "type",
                "screenshot": await self._take_screenshot()
            }
        except:
            return {
                "success": False,
                "message": f"Could not type: {content}",
                "action": "type"
            }
    
    async def _search(self, query: str) -> Dict[str, Any]:
        try:
            search_box = await self.page.query_selector("input[type='search'], input[name='q'], input[placeholder*='search']")
            if search_box:
                await search_box.fill(query)
                await search_box.press("Enter")
            else:
                await self.page.fill("input", query)
                await self.page.press("input", "Enter")
            
            await self.page.wait_for_load_state("networkidle")
            
            return {
                "success": True,
                "message": f"Searched for: {query}",
                "action": "search",
                "screenshot": await self._take_screenshot()
            }
        except Exception as e:
            return {
                "success": False,
                "message": f"Search failed: {str(e)}",
                "action": "search"
            }
    
    async def _scroll(self, direction: str) -> Dict[str, Any]:
        if "down" in direction.lower():
            await self.page.evaluate("window.scrollBy(0, 500)")
        elif "up" in direction.lower():
            await self.page.evaluate("window.scrollBy(0, -500)")
        else:
            await self.page.evaluate("window.scrollBy(0, 500)")
        
        return {
            "success": True,
            "message": f"Scrolled {direction}",
            "action": "scroll",
            "screenshot": await self._take_screenshot()
        }
    
    async def _screenshot(self) -> Dict[str, Any]:
        screenshot = await self._take_screenshot()
        
        return {
            "success": True,
            "message": "Screenshot taken",
            "action": "screenshot",
            "screenshot": screenshot
        }
    
    async def _extract_data(self, target: str) -> Dict[str, Any]:
        try:
            if "title" in target.lower():
                title = await self.page.title()
                return {
                    "success": True,
                    "message": f"Page title: {title}",
                    "action": "extract",
                    "data": {"title": title}
                }
            else:
                text_content = await self.page.text_content("body")
                return {
                    "success": True,
                    "message": "Extracted page content",
                    "action": "extract",
                    "data": {"content": text_content[:1000] + "..." if len(text_content) > 1000 else text_content}
                }
        except Exception as e:
            return {
                "success": False,
                "message": f"Extraction failed: {str(e)}",
                "action": "extract"
            }
    
    async def _take_screenshot(self) -> str:
        try:
            screenshot_bytes = await self.page.screenshot()
            return base64.b64encode(screenshot_bytes).decode('utf-8')
        except:
            return ""

# BrowserAI - Natural Language Browser Automation

A powerful AI-driven browser automation tool that lets you control your browser using natural language commands. Built with React, FastAPI, and OpenAI's GPT models.

## Features

- **Natural Language Commands**: Control your browser with simple English commands
- **Voice Input**: Speak your commands using built-in speech recognition
- **Real-time Screenshots**: See what the browser is doing in real-time
- **Command History**: Track all your commands and their results
- **WebSocket Support**: Real-time communication between frontend and backend
- **Multiple Actions**: Navigate, click, type, search, scroll, and more

## Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- OpenAI API key

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd browserai
```

2. **Install Python dependencies**
```bash
pip install -r requirements.txt
```

3. **Install browser dependencies**
```bash
playwright install
```

4. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env and add your OpenAI API key
```

5. **Install React dependencies**
```bash
cd client
npm install
cd ..
```

### Running the Application

1. **Start the backend server**
```bash
python main.py
```

2. **Start the React frontend** (in a new terminal)
```bash
cd client
npm start
```

3. **Open your browser** and go to `http://localhost:3000`

## Usage

### Example Commands

- "Go to google.com"
- "Search for best restaurants near me"
- "Click the search button"
- "Type hello world in the text box"
- "Take a screenshot"
- "Scroll down the page"
- "Extract the page title"

### Voice Commands

Click the microphone button to use voice input. Make sure your browser allows microphone access.

## API Endpoints

- `POST /api/execute` - Execute a natural language command
- `GET /api/status` - Get browser and connection status
- `WebSocket /ws` - Real-time command execution

## Architecture

- **Frontend**: React with Framer Motion animations
- **Backend**: FastAPI with async support
- **Browser Automation**: Playwright for reliable browser control
- **NLP Processing**: OpenAI GPT-3.5-turbo for command understanding
- **Real-time Communication**: WebSocket for instant feedback

## Safety Features

- Command validation and sanitization
- Confirmation for destructive actions
- Error handling and user feedback
- Secure API key management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

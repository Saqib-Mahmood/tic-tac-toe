# Multiplayer Tic-Tac-Toe

A real-time multiplayer Tic-Tac-Toe game with Python Flask backend and WebSocket support.

## Features

- 🎮 Real-time multiplayer gameplay
- 🏆 Game room management
- 📊 Player statistics
- 🔄 WebSocket communication
- 📱 Responsive design
- 🎯 Simple and intuitive UI

## Tech Stack

### Backend
- **Python 3.8+**
- **Flask** - Web framework
- **Flask-SocketIO** - WebSocket support
- **SQLite** - Database for game storage

### Frontend
- **HTML5** - Structure
- **CSS3** - Modern styling
- **JavaScript** - Game logic
- **Socket.IO** - Real-time communication

## Installation

1. Clone the repository
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```bash
   python app.py
   ```
4. Open http://localhost:5000 in your browser

## Game Rules

- Two players take turns placing X's and O's
- First player to get 3 in a row wins
- Game supports multiple concurrent rooms
- Players can create or join existing rooms

## Project Structure

```
tic-tac-toe/
├── app.py                 # Flask application
├── requirements.txt       # Python dependencies
├── static/
│   ├── css/
│   │   └── style.css     # Game styling
│   ├── js/
│   │   └── game.js       # Frontend game logic
│   └── images/           # Game assets
├── templates/
│   └── index.html        # Main game page
└── README.md
```

## Development

- Run `python app.py` for development
- Game runs on http://localhost:5000
- WebSocket events handle real-time gameplay
- SQLite database stores game history

## Deployment

Can be deployed to:
- Heroku
- Railway
- Render
- Any Python hosting service

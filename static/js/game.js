class TicTacToeClient {
    constructor() {
        this.socket = io();
        this.playerSymbol = null;
        this.playerName = '';
        this.roomId = null;
        this.gameState = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.setupSocketListeners();
    }
    
    initializeElements() {
        // Screens
        this.setupScreen = document.getElementById('setup-screen');
        this.gameScreen = document.getElementById('game-screen');
        
        // Setup elements
        this.playerNameInput = document.getElementById('player-name');
        this.createRoomBtn = document.getElementById('create-room-btn');
        this.joinRoomBtn = document.getElementById('join-room-btn');
        this.showRoomsBtn = document.getElementById('show-rooms-btn');
        
        // Modals
        this.joinModal = document.getElementById('join-modal');
        this.roomsModal = document.getElementById('rooms-modal');
        this.gameOverModal = document.getElementById('game-over-modal');
        
        // Game elements
        this.board = document.getElementById('board');
        this.cells = document.querySelectorAll('.cell');
        this.playerSymbolDisplay = document.getElementById('player-symbol');
        this.playerNameDisplay = document.getElementById('player-name-display');
        this.roomIdDisplay = document.getElementById('room-id-display');
        this.currentTurnDisplay = document.getElementById('current-turn');
        this.playersDisplay = document.getElementById('players-display');
        
        // Buttons
        this.resetGameBtn = document.getElementById('reset-game-btn');
        this.leaveRoomBtn = document.getElementById('leave-room-btn');
        this.playAgainBtn = document.getElementById('play-again-btn');
        this.leaveGameBtn = document.getElementById('leave-game-btn');
        
        // Messages
        this.messagesContainer = document.getElementById('messages');
    }
    
    setupEventListeners() {
        // Setup screen
        this.createRoomBtn.addEventListener('click', () => this.createRoom());
        this.joinRoomBtn.addEventListener('click', () => this.showJoinModal());
        this.showRoomsBtn.addEventListener('click', () => this.showRoomsModal());
        
        // Join modal
        document.getElementById('confirm-join-btn').addEventListener('click', () => this.joinRoom());
        document.getElementById('cancel-join-btn').addEventListener('click', () => this.hideJoinModal());
        
        // Rooms modal
        document.getElementById('refresh-rooms-btn').addEventListener('click', () => this.refreshRooms());
        document.getElementById('close-rooms-btn').addEventListener('click', () => this.hideRoomsModal());
        
        // Game controls
        this.resetGameBtn.addEventListener('click', () => this.resetGame());
        this.leaveRoomBtn.addEventListener('click', () => this.leaveRoom());
        this.playAgainBtn.addEventListener('click', () => this.playAgain());
        this.leaveGameBtn.addEventListener('click', () => this.leaveRoom());
        
        // Board cells
        this.cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.makeMove(index));
        });
        
        // Enter key for inputs
        this.playerNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.createRoom();
        });
        
        document.getElementById('room-id-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinRoom();
        });
    }
    
    setupSocketListeners() {
        this.socket.on('connect', () => {
            console.log('Connected to server');
        });
        
        this.socket.on('disconnect', () => {
            this.showMessage('Disconnected from server', 'error');
        });
        
        this.socket.on('name_set', (data) => {
            this.playerName = data.name;
        });
        
        this.socket.on('room_created', (data) => {
            this.joinGameRoom(data);
            this.showMessage(`Room ${data.room_id} created!`, 'success');
        });
        
        this.socket.on('room_joined', (data) => {
            this.joinGameRoom(data);
            this.showMessage(`Joined room ${data.room_id}!`, 'success');
        });
        
        this.socket.on('player_joined', (data) => {
            this.updateGameState(data.game_state);
            this.showMessage(`${data.player_name} joined the game`, 'info');
        });
        
        this.socket.on('player_left', (data) => {
            this.updateGameState(data.game_state);
            this.showMessage(`${data.player_name} left the game`, 'info');
        });
        
        this.socket.on('move_made', (data) => {
            this.updateGameState(data.game_state);
            this.updateBoard();
        });
        
        this.socket.on('game_over', (data) => {
            this.updateGameState(data.game_state);
            this.updateBoard();
            this.showGameOver(data.winner);
        });
        
        this.socket.on('game_reset', (data) => {
            this.updateGameState(data.game_state);
            this.updateBoard();
            this.hideGameOverModal();
            this.showMessage('Game reset!', 'info');
        });
        
        this.socket.on('rooms_list', (data) => {
            this.updateRoomsList(data.rooms);
        });
        
        this.socket.on('error', (data) => {
            this.showMessage(data.message, 'error');
        });
        
        this.socket.on('invalid_move', (data) => {
            this.showMessage(data.message, 'error');
        });
    }
    
    createRoom() {
        const name = this.playerNameInput.value.trim();
        if (!name) {
            this.showMessage('Please enter your name', 'error');
            return;
        }
        
        this.socket.emit('set_player_name', { name: name });
        this.socket.emit('create_room');
    }
    
    showJoinModal() {
        const name = this.playerNameInput.value.trim();
        if (!name) {
            this.showMessage('Please enter your name first', 'error');
            return;
        }
        
        this.socket.emit('set_player_name', { name: name });
        this.joinModal.classList.remove('hidden');
    }
    
    hideJoinModal() {
        this.joinModal.classList.add('hidden');
        document.getElementById('room-id-input').value = '';
    }
    
    joinRoom() {
        const roomId = document.getElementById('room-id-input').value.trim();
        if (!roomId) {
            this.showMessage('Please enter a room ID', 'error');
            return;
        }
        
        this.socket.emit('join_room', { room_id: roomId });
        this.hideJoinModal();
    }
    
    showRoomsModal() {
        const name = this.playerNameInput.value.trim();
        if (!name) {
            this.showMessage('Please enter your name first', 'error');
            return;
        }
        
        this.socket.emit('set_player_name', { name: name });
        this.roomsModal.classList.remove('hidden');
        this.refreshRooms();
    }
    
    hideRoomsModal() {
        this.roomsModal.classList.add('hidden');
    }
    
    refreshRooms() {
        this.socket.emit('get_rooms');
    }
    
    updateRoomsList(rooms) {
        const roomsList = document.getElementById('rooms-list');
        roomsList.innerHTML = '';
        
        if (rooms.length === 0) {
            roomsList.innerHTML = '<p>No rooms available</p>';
            return;
        }
        
        rooms.forEach(room => {
            const roomItem = document.createElement('div');
            roomItem.className = 'room-item';
            roomItem.innerHTML = `
                <div class="room-info-text">
                    <strong>Room: ${room.room_id}</strong><br>
                    Players: ${room.players_count}/${room.max_players}<br>
                    Created: ${room.created_at}
                </div>
                <button class="btn btn-primary room-join-btn" 
                        ${room.players_count >= room.max_players ? 'disabled' : ''}
                        onclick="game.joinSpecificRoom('${room.room_id}')">
                    ${room.players_count >= room.max_players ? 'Full' : 'Join'}
                </button>
            `;
            roomsList.appendChild(roomItem);
        });
    }
    
    joinSpecificRoom(roomId) {
        this.socket.emit('join_room', { room_id: roomId });
        this.hideRoomsModal();
    }
    
    joinGameRoom(data) {
        this.roomId = data.room_id;
        this.playerSymbol = data.player_symbol;
        this.updateGameState(data.game_state);
        
        // Update UI
        this.playerSymbolDisplay.textContent = `You are: ${this.playerSymbol}`;
        this.playerNameDisplay.textContent = this.playerName;
        this.roomIdDisplay.textContent = this.roomId;
        
        // Show game screen
        this.setupScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
        
        this.updateBoard();
    }
    
    updateGameState(gameState) {
        this.gameState = gameState;
        this.updatePlayersDisplay();
        this.updateTurnDisplay();
    }
    
    updatePlayersDisplay() {
        this.playersDisplay.innerHTML = '';
        
        Object.values(this.gameState.players).forEach(player => {
            const playerCard = document.createElement('div');
            playerCard.className = 'player-card';
            if (player.symbol === this.gameState.current_player) {
                playerCard.classList.add('current');
            }
            playerCard.textContent = `${player.name} (${player.symbol})`;
            this.playersDisplay.appendChild(playerCard);
        });
    }
    
    updateTurnDisplay() {
        if (this.gameState.game_over) {
            this.currentTurnDisplay.textContent = 'Game Over';
        } else if (this.gameState.current_player === this.playerSymbol) {
            this.currentTurnDisplay.textContent = 'Your Turn';
        } else {
            this.currentTurnDisplay.textContent = `${this.gameState.current_player}'s Turn`;
        }
    }
    
    updateBoard() {
        this.cells.forEach((cell, index) => {
            const value = this.gameState.board[index];
            cell.textContent = value;
            cell.className = 'cell';
            
            if (value === 'X') {
                cell.classList.add('x');
            } else if (value === 'O') {
                cell.classList.add('o');
            }
            
            if (value !== '' || this.gameState.game_over || 
                this.gameState.current_player !== this.playerSymbol) {
                cell.classList.add('disabled');
            }
        });
    }
    
    makeMove(position) {
        if (this.gameState.game_over || 
            this.gameState.current_player !== this.playerSymbol ||
            this.gameState.board[position] !== '') {
            return;
        }
        
        this.socket.emit('make_move', { position: position });
    }
    
    resetGame() {
        this.socket.emit('reset_game');
    }
    
    playAgain() {
        this.resetGame();
    }
    
    leaveRoom() {
        this.setupScreen.classList.remove('hidden');
        this.gameScreen.classList.add('hidden');
        this.hideGameOverModal();
        
        this.roomId = null;
        this.playerSymbol = null;
        this.gameState = null;
        
        // Disconnect and reconnect to leave room
        this.socket.disconnect();
        this.socket.connect();
    }
    
    showGameOver(winner) {
        const gameResult = document.getElementById('game-result');
        
        if (winner === 'draw') {
            gameResult.textContent = "It's a Draw!";
        } else if (winner === this.playerSymbol) {
            gameResult.textContent = 'You Win!';
        } else {
            gameResult.textContent = 'You Lose!';
        }
        
        this.gameOverModal.classList.remove('hidden');
    }
    
    hideGameOverModal() {
        this.gameOverModal.classList.add('hidden');
    }
    
    showMessage(message, type = 'info') {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${type}`;
        messageElement.textContent = message;
        
        this.messagesContainer.appendChild(messageElement);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 3000);
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.game = new TicTacToeClient();
});

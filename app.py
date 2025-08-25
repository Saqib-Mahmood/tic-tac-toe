from flask import Flask, render_template, request
from flask_socketio import SocketIO, emit, join_room, leave_room, rooms
import uuid
import json
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
socketio = SocketIO(app, cors_allowed_origins="*")

# Game state storage
game_rooms = {}
players = {}

class TicTacToeGame:
    def __init__(self, room_id):
        self.room_id = room_id
        self.board = ['' for _ in range(9)]
        self.current_player = 'X'
        self.players = {}
        self.game_over = False
        self.winner = None
        self.created_at = datetime.now()
    
    def add_player(self, player_id, player_name):
        if len(self.players) < 2:
            symbol = 'X' if len(self.players) == 0 else 'O'
            self.players[player_id] = {
                'name': player_name,
                'symbol': symbol
            }
            return symbol
        return None
    
    def remove_player(self, player_id):
        if player_id in self.players:
            del self.players[player_id]
    
    def make_move(self, player_id, position):
        if (self.game_over or 
            position < 0 or position > 8 or 
            self.board[position] != '' or
            player_id not in self.players or
            self.players[player_id]['symbol'] != self.current_player):
            return False
        
        self.board[position] = self.current_player
        
        if self.check_winner():
            self.game_over = True
            self.winner = self.current_player
        elif '' not in self.board:
            self.game_over = True
            self.winner = 'draw'
        else:
            self.current_player = 'O' if self.current_player == 'X' else 'X'
        
        return True
    
    def check_winner(self):
        winning_combinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],  # rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8],  # columns
            [0, 4, 8], [2, 4, 6]              # diagonals
        ]
        
        for combo in winning_combinations:
            if (self.board[combo[0]] == self.board[combo[1]] == self.board[combo[2]] != ''):
                return True
        return False
    
    def reset_game(self):
        self.board = ['' for _ in range(9)]
        self.current_player = 'X'
        self.game_over = False
        self.winner = None
    
    def get_state(self):
        return {
            'board': self.board,
            'current_player': self.current_player,
            'players': self.players,
            'game_over': self.game_over,
            'winner': self.winner,
            'room_id': self.room_id
        }

@app.route('/')
def index():
    return render_template('index.html')

@socketio.on('connect')
def handle_connect():
    player_id = str(uuid.uuid4())
    players[request.sid] = {
        'id': player_id,
        'name': f'Player_{player_id[:8]}',
        'room': None
    }
    print(f'Player {player_id} connected')

@socketio.on('disconnect')
def handle_disconnect():
    if request.sid in players:
        player = players[request.sid]
        if player['room'] and player['room'] in game_rooms:
            game = game_rooms[player['room']]
            game.remove_player(player['id'])
            
            # Notify other players
            emit('player_left', {
                'player_name': player['name'],
                'game_state': game.get_state()
            }, room=player['room'])
            
            # Remove empty rooms
            if len(game.players) == 0:
                del game_rooms[player['room']]
        
        del players[request.sid]
        print(f'Player {player["id"]} disconnected')

@socketio.on('set_player_name')
def handle_set_name(data):
    if request.sid in players:
        players[request.sid]['name'] = data['name']
        emit('name_set', {'name': data['name']})

@socketio.on('create_room')
def handle_create_room():
    room_id = str(uuid.uuid4())[:8]
    game_rooms[room_id] = TicTacToeGame(room_id)
    
    player = players[request.sid]
    join_room(room_id)
    player['room'] = room_id
    
    game = game_rooms[room_id]
    symbol = game.add_player(player['id'], player['name'])
    
    emit('room_created', {
        'room_id': room_id,
        'player_symbol': symbol,
        'game_state': game.get_state()
    })

@socketio.on('join_room')
def handle_join_room(data):
    room_id = data['room_id']
    
    if room_id not in game_rooms:
        emit('error', {'message': 'Room not found'})
        return
    
    game = game_rooms[room_id]
    if len(game.players) >= 2:
        emit('error', {'message': 'Room is full'})
        return
    
    player = players[request.sid]
    join_room(room_id)
    player['room'] = room_id
    
    symbol = game.add_player(player['id'], player['name'])
    
    emit('room_joined', {
        'room_id': room_id,
        'player_symbol': symbol,
        'game_state': game.get_state()
    })
    
    # Notify all players in room
    emit('player_joined', {
        'player_name': player['name'],
        'game_state': game.get_state()
    }, room=room_id)

@socketio.on('make_move')
def handle_move(data):
    player = players[request.sid]
    room_id = player['room']
    
    if room_id not in game_rooms:
        emit('error', {'message': 'Game not found'})
        return
    
    game = game_rooms[room_id]
    position = data['position']
    
    if game.make_move(player['id'], position):
        # Broadcast move to all players in room
        emit('move_made', {
            'position': position,
            'player': game.players[player['id']]['symbol'],
            'game_state': game.get_state()
        }, room=room_id)
        
        if game.game_over:
            emit('game_over', {
                'winner': game.winner,
                'game_state': game.get_state()
            }, room=room_id)
    else:
        emit('invalid_move', {'message': 'Invalid move'})

@socketio.on('reset_game')
def handle_reset():
    player = players[request.sid]
    room_id = player['room']
    
    if room_id not in game_rooms:
        emit('error', {'message': 'Game not found'})
        return
    
    game = game_rooms[room_id]
    game.reset_game()
    
    emit('game_reset', {
        'game_state': game.get_state()
    }, room=room_id)

@socketio.on('get_rooms')
def handle_get_rooms():
    rooms_list = []
    for room_id, game in game_rooms.items():
        rooms_list.append({
            'room_id': room_id,
            'players_count': len(game.players),
            'max_players': 2,
            'created_at': game.created_at.strftime('%H:%M:%S')
        })
    
    emit('rooms_list', {'rooms': rooms_list})

@app.route('/health')
def health_check():
    return {'status': 'healthy', 'timestamp': datetime.now().isoformat()}

if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') != 'production'
    socketio.run(app, debug=debug, host='0.0.0.0', port=port)

# Deployment Guide - Multiplayer Tic-Tac-Toe

## Quick Start: Deploy to Railway (Recommended)

### Option 1: Railway (Easiest & Best)

**Why Railway?**
- ✅ Perfect for Python Flask + WebSockets
- ✅ $5 monthly credit (enough for hobby projects)
- ✅ Auto-deploy from GitHub
- ✅ Zero configuration required

**Steps:**
1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/tic-tac-toe.git
   git push -u origin main
   ```

2. **Deploy to Railway:**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your tic-tac-toe repository
   - Railway auto-detects Python and deploys!

3. **Access Your Game:**
   - Get URL like: `https://your-app-name.railway.app`
   - Share with friends for multiplayer!

---

## Option 2: Render

**Steps:**
1. **Push to GitHub** (same as above)

2. **Deploy to Render:**
   - Go to [render.com](https://render.com)
   - Click "New" → "Web Service"
   - Connect GitHub repository
   - Use these settings:
     - **Runtime:** Python 3
     - **Build Command:** `pip install -r requirements.txt`
     - **Start Command:** `python app.py`

3. **Configure Environment:**
   - Set `PYTHON_VERSION` to `3.11.5`
   - Your app will be available at `https://yourapp.onrender.com`

---

## Option 3: Fly.io

**Steps:**
1. **Install Fly CLI:**
   ```bash
   # Windows (PowerShell)
   iwr https://fly.io/install.ps1 -useb | iex
   ```

2. **Deploy:**
   ```bash
   fly auth signup
   fly launch
   fly deploy
   ```

---

## Deployment Files (Auto-Created)

### For Railway/Render (requirements.txt already exists ✅)

### For Fly.io - Need Dockerfile:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["python", "app.py"]
```

### For Railway - Optional railway.toml:

```toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "python app.py"

[[services]]
httpPort = 5000
processes = ["app"]

[env]
FLASK_ENV = "production"
```

---

## Cost Comparison

| Service | Free Tier | Best For | WebSocket Support |
|---------|-----------|----------|-------------------|
| **Railway** | $5 credit/month | Full-stack apps | ✅ Excellent |
| **Render** | 750 hours/month | Simple apps | ✅ Good |
| **Fly.io** | 3 apps, 256MB | Performance | ✅ Excellent |
| **Heroku** | Discontinued | - | - |

---

## Production Configuration

### Update app.py for Production:

```python
if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    socketio.run(app, debug=False, host='0.0.0.0', port=port)
```

### Environment Variables:
- `PORT`: Auto-set by hosting service
- `FLASK_ENV`: Set to "production"
- `SECRET_KEY`: Use a secure random key

---

## Quick Deploy Commands

### Railway (Recommended):
```bash
# 1. Push to GitHub
git init && git add . && git commit -m "Deploy"

# 2. Go to railway.app and connect repo
# 3. Auto-deployed! 🚀
```

### Render:
```bash
# 1. Push to GitHub
# 2. Connect at render.com
# 3. Set build/start commands
```

### Fly.io:
```bash
fly launch --name my-tic-tac-toe
fly deploy
```

---

## After Deployment

### Test Your Live Game:
1. **Open your live URL**
2. **Create a room** with your name
3. **Share the room ID** with a friend
4. **Play multiplayer Tic-Tac-Toe** in real-time!

### Share Your Game:
- Direct link: `https://your-app.railway.app`
- Room system: Players can create/join rooms
- Mobile-friendly: Works on phones and tablets

---

## Troubleshooting

### Common Issues:
1. **WebSocket not working**: Ensure hosting service supports WebSockets
2. **App sleeping**: Free tiers may sleep after inactivity
3. **Port issues**: Make sure app listens on `0.0.0.0:$PORT`

### Logs:
- **Railway**: Built-in logs in dashboard
- **Render**: View logs in service dashboard
- **Fly.io**: `fly logs` command

Choose **Railway** for the easiest deployment with best WebSocket support!

# Installation Guide - TNEB Electricity Bill Calculator

## System Requirements

### Minimum Requirements
- **Operating System:** Windows 10/11, macOS 10.15+, Linux (Ubuntu 20.04+)
- **Python:** 3.8 or higher
- **RAM:** 2 GB minimum
- **Storage:** 100 MB free space
- **Browser:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

### Recommended Requirements
- **Python:** 3.11 or higher
- **RAM:** 4 GB or more
- **Storage:** 500 MB free space

---

## Quick Start Installation

### Step 1: Install Python

**Windows:**
1. Download Python from [python.org](https://www.python.org/downloads/)
2. Run the installer
3. **Important:** Check "Add Python to PATH" during installation
4. Verify installation:
   ```cmd
   python --version
   ```

**macOS:**
```bash
# Using Homebrew
brew install python3

# Verify installation
python3 --version
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install python3 python3-pip
python3 --version
```

### Step 2: Download Project Files

```bash
# Clone the repository (if using Git)
git clone https://github.com/yourusername/tneb-calculator.git
cd tneb-calculator

# OR download and extract ZIP file
# Then navigate to the extracted folder
```

### Step 3: Create Virtual Environment (Recommended)

**Windows:**
```cmd
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Verify Installation

```bash
# Check if all packages are installed
pip list
```

### Step 6: Run the Application

```bash
python app.py
```

### Step 7: Access the Application

Open your web browser and navigate to:
```
http://localhost:5000
```

---

## Project Structure

```
tneb-calculator/
â”œâ”€â”€ app.py                      # Flask application (backend)
â”œâ”€â”€ requirements.txt            # Python dependencies
â”œâ”€â”€ README.md                   # Project documentation
â”œâ”€â”€ INSTALLATION.md            # This file
â”œâ”€â”€ API_DOCUMENTATION.md       # API endpoints documentation
â”œâ”€â”€ templates/
â”‚   â””â”€â”€ index.html            # Main HTML template
â”œâ”€â”€ static/
â”‚   â”œâ”€â”€ css/
â”‚   â”‚   â””â”€â”€ style.css        # Stylesheet with gradient design
â”‚   â””â”€â”€ js/
â”‚       â””â”€â”€ script.js        # JavaScript functionality
â””â”€â”€ venv/                     # Virtual environment (after setup)
```

---

## Installation Methods

### Method 1: Development Setup (Recommended for Testing)

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run in Debug Mode**
   ```bash
   python app.py
   ```
    - Application runs on `http://localhost:5000`
    - Auto-reloads on code changes
    - Debug mode enabled

### Method 2: Production Setup with Gunicorn (Linux/macOS)

1. **Install Gunicorn**
   ```bash
   pip install gunicorn
   ```

2. **Run with Gunicorn**
   ```bash
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```
    - `-w 4`: 4 worker processes
    - `-b 0.0.0.0:5000`: Bind to all interfaces on port 5000

3. **Run as Background Service**
   ```bash
   gunicorn -w 4 -b 0.0.0.0:5000 app:app --daemon
   ```

### Method 3: Production Setup with Waitress (Windows)

1. **Install Waitress**
   ```bash
   pip install waitress
   ```

2. **Run with Waitress**
   ```bash
   waitress-serve --port=5000 app:app
   ```

### Method 4: Docker Installation

1. **Create Dockerfile**
   ```dockerfile
   FROM python:3.11-slim

   WORKDIR /app

   COPY requirements.txt .
   RUN pip install --no-cache-dir -r requirements.txt

   COPY . .

   EXPOSE 5000

   CMD ["python", "app.py"]
   ```

2. **Create .dockerignore**
   ```
   venv/
   __pycache__/
   *.pyc
   .git/
   .env
   ```

3. **Build Docker Image**
   ```bash
   docker build -t tneb-calculator .
   ```

4. **Run Docker Container**
   ```bash
   docker run -p 5000:5000 tneb-calculator
   ```

### Method 5: Using Docker Compose

1. **Create docker-compose.yml**
   ```yaml
   version: '3.8'

   services:
     web:
       build: .
       ports:
         - "5000:5000"
       volumes:
         - .:/app
       environment:
         - FLASK_ENV=production
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose up
   ```

---

## Configuration

### Port Configuration

To change the default port (5000), edit `app.py`:

```python
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=8080)  # Change port here
```

### Debug Mode

**Development:**
```python
app.run(debug=True)  # Enable debug mode
```

**Production:**
```python
app.run(debug=False)  # Disable debug mode
```

### CORS Configuration

Edit `app.py` to modify CORS settings:

```python
from flask_cors import CORS

# Allow all origins (development)
CORS(app)

# Restrict origins (production)
CORS(app, origins=["https://yourdomain.com"])
```

---

## Troubleshooting

### Issue 1: Port Already in Use

**Error:**
```
OSError: [Errno 48] Address already in use
```

**Solution:**
```bash
# Find process using port 5000
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9

# OR change port in app.py
```

### Issue 2: Module Not Found

**Error:**
```
ModuleNotFoundError: No module named 'flask'
```

**Solution:**
```bash
# Ensure virtual environment is activated
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### Issue 3: Permission Denied

**Error:**
```
PermissionError: [Errno 13] Permission denied
```

**Solution:**
```bash
# Windows: Run Command Prompt as Administrator
# Linux/macOS:
sudo python app.py
# OR change permissions
chmod +x app.py
```

### Issue 4: Python Not Found

**Error:**
```
'python' is not recognized as an internal or external command
```

**Solution:**
1. Add Python to PATH (Windows)
2. Use `python3` instead of `python` (macOS/Linux)
3. Reinstall Python with PATH option checked

### Issue 5: Static Files Not Loading

**Symptom:** CSS and JS not working

**Solution:**
1. Verify folder structure:
   ```
   static/
   â”œâ”€â”€ css/
   â”‚   â””â”€â”€ style.css
   â””â”€â”€ js/
       â””â”€â”€ script.js
   ```
2. Check Flask static folder configuration
3. Clear browser cache (Ctrl+Shift+Del)
4. Check browser console for errors

---

## Environment Variables (Optional)

Create a `.env` file for configuration:

```bash
FLASK_ENV=production
FLASK_DEBUG=False
PORT=5000
HOST=0.0.0.0
SECRET_KEY=your-secret-key-here
```

Install python-dotenv:
```bash
pip install python-dotenv
```

Load in `app.py`:
```python
from dotenv import load_dotenv
import os

load_dotenv()

app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
```

---

## Deployment

### Deploy to Heroku

1. **Install Heroku CLI**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Create Procfile**
   ```
   web: gunicorn app:app
   ```

3. **Deploy**
   ```bash
   heroku login
   heroku create your-app-name
   git push heroku main
   ```

### Deploy to PythonAnywhere

1. Upload files to PythonAnywhere
2. Create virtual environment
3. Install dependencies
4. Configure WSGI file
5. Reload web app

### Deploy to AWS/Azure/GCP

Refer to cloud provider documentation for Flask deployment.

---

## Updating the Application

```bash
# Pull latest changes (if using Git)
git pull origin main

# Update dependencies
pip install -r requirements.txt --upgrade

# Restart application
# Development:
python app.py

# Production (Gunicorn):
pkill gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app --daemon
```

---

## Uninstallation

```bash
# Deactivate virtual environment
deactivate

# Remove project folder
cd ..
rm -rf tneb-calculator

# OR on Windows
rmdir /s tneb-calculator
```

---

## Getting Help

- **Issues:** Open an issue on GitHub
- **Email:** support@example.com
- **Documentation:** README.md, API_DOCUMENTATION.md
- **Community:** Join our Discord/Slack

---

## Next Steps

After installation:
1. Read README.md for features overview
2. Check API_DOCUMENTATION.md for API details
3. Start adding appliances and calculating bills
4. Export your first PDF report

---

**Installation Complete!** ðŸŽ‰

Your TNEB Electricity Bill Calculator is ready to use.
# Matthew Stacey Portfolio - Backend

## Tech Stack
- Python 3.11+
- Django 4.2
- Django REST Framework
- PostgreSQL
- Redis
- Celery
- Coze API / Dify AI

## Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment variables
cp .env.example .env
# Edit .env with your actual values

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start development server
python manage.py runserver

# Start Celery worker (in another terminal)
celery -A portfolio_backend worker -l info
```

## API Endpoints
- `POST /api/contact/` - Send contact message
- `POST /api/chat/` - Chat with AI assistant
- `GET /api/health/` - Health check

## Coze/Dify Configuration
1. Create an account on [Coze](https://www.coze.com) or [Dify](https://dify.ai)
2. Create a bot/agent with Matthew's portfolio information
3. Get your API key and Bot ID
4. Add them to your `.env` file

## Deployment
The backend is configured for deployment with:
- WhiteNoise for static files
- Gunicorn as WSGI server
- PostgreSQL database
- Redis for caching/Celery

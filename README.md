# Juneko

"A little world, just for us."

A beautiful, responsive, private couples website designed for Habeeb & Nazneen to write about their days, preserve meaningful memories, upload photographs, and revisit the story of their relationship.

## Features
- **Our Journal**: A shared and private journaling system with a distraction-free writing interface.
- **Our Story**: A memory timeline where you can add events with multiple photographs and stories.
- **Beautiful Design**: A romantic editorial aesthetic with a warm palette and elegant typography.
- **Privacy First**: Secure authentication and permissions ensuring private entries remain private.

## Tech Stack
- **Frontend**: React + Vite, Tailwind CSS, React Router, Lucide Icons.
- **Backend**: Python + Django, Django REST Framework, JWT Authentication, SQLite.

## Setup Instructions

### 1. Backend (Django)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers pillow
python manage.py migrate
```

**Create default accounts:**
Run the following inside the django shell (`python manage.py shell`) to create the accounts for Habeeb and Nazneen and link them to a shared space:
```python
from django.contrib.auth.models import User
from core.models import CoupleSpace, CoupleMembership

h = User.objects.create_user('habeeb', 'habeeb@example.com', 'password123', first_name='Habeeb')
n = User.objects.create_user('nazneen', 'nazneen@example.com', 'password123', first_name='Nazneen')
s = CoupleSpace.objects.create(name='Our World')
CoupleMembership.objects.create(user=h, space=s)
CoupleMembership.objects.create(user=n, space=s)
```
*(This was already executed during setup! You can log in with username `habeeb` or `nazneen` and password `password123`)*

**Run the backend server:**
```bash
python manage.py runserver
```

### 2. Frontend (React)

Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173`.

### Phase 2 Additions
- **Personalized Login**: Two profiles (Habeeb and Nazneen).
- **Our Thoughts**: Quick personal and shared thoughts (`thoughts` app).
- **Letters to You**: Write dedicated letters to your partner (`letters` app).
- **Our Goals**: Shared checklist for couple goals (`goals` app).

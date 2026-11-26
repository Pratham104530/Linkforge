# LinkForge – URL Shortener

A Dockerized URL shortener built with Flask, PostgreSQL, Redis, Nginx, and vanilla JavaScript.

Create short links, generate QR codes, track clicks, and manage shortened URLs through a web interface.

## Features

- Create short URLs with unique six-character codes
- Redirect users to original URLs
- Generate QR codes
- Track link clicks
- View, search, and delete shortened URLs
- Responsive frontend dashboard
- Persistent PostgreSQL storage
- Docker Compose multi-container deployment
- Nginx frontend serving and API reverse proxy
- Container health checks and restart policies

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, Flask, Gunicorn |
| Database | PostgreSQL |
| Cache service | Redis |
| Web Server / Reverse Proxy | Nginx |
| Containerization | Docker |
| Orchestration | Docker Compose |

**Note:** Redis is included as a running service but is not yet integrated into the Flask application logic.

## Architecture

```text
              Browser
                 |
                 v
             Nginx :8080
              /       \
        Frontend     API / Short URLs
                         |
                         v
                    Flask :5000
                     /       \
               PostgreSQL   Redis
```

## Project Structure

```text
linkforge/
├── assets/
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── init_db.py
│   ├── requirements.txt
│   └── .env.example
├── css/
├── js/
│   ├── components/
│   ├── api.js
│   ├── app.js
│   └── config.js
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── index.html
├── README.md
└── .gitignore
```

## Requirements

- Linux, macOS, or Windows with WSL
- Docker Engine
- Docker Compose plugin

## Installation and Deployment

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/linkforge-url-shortener.git
cd linkforge-url-shortener
```

### 2. Configure environment variables

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and configure your own database credentials.

Never commit your actual `.env` file.

### 3. Build and start containers

```bash
sudo docker compose --env-file ./backend/.env up -d --build
```

### 4. Verify running containers

```bash
sudo docker compose --env-file ./backend/.env ps
```

### 5. Open LinkForge

Visit: http://localhost:8080

This URL is for local deployment only.
For public access, deploy LinkForge to a cloud server
and use its public IP address or domain name.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend root |
| GET | `/health` | Health check |
| POST | `/api/links` | Create a short link |
| GET | `/api/links` | List shortened links |
| DELETE | `/api/links/<short_code>` | Delete a link |
| GET | `/<short_code>` | Redirect to original URL |

## Useful Docker Commands

**View container status**

```bash
sudo docker compose --env-file ./backend/.env ps
```

**View logs**

```bash
sudo docker compose --env-file ./backend/.env logs -f
```

**Stop containers**

```bash
sudo docker compose --env-file ./backend/.env down
```

**Rebuild services**

```bash
sudo docker compose --env-file ./backend/.env up -d --build
```

## Data Persistence

PostgreSQL and Redis use Docker named volumes to preserve their data across container recreation.

Database backups should be stored securely and must not be committed to Git.

## Security Notes

- Keep `.env` files out of version control.
- Use a strong database password.
- Never commit database backups, private keys, or credentials.
- Configure HTTPS and production-grade secrets management before public production deployment.

## Future Improvements

- Redis caching integration
- User authentication
- Custom short URL aliases
- Link expiration
- Advanced analytics
- Production HTTPS deployment

## Author

Developed as a hands-on DevOps and containerization project.

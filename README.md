# EduAssess Frontend (React + Vite)

React frontend for the **Online Examination & Automatic Evaluation** microservices.

## Environment Configuration (`.env`)

All backend URLs are stored in `.env` (see `.env.example`) and called directly via standard CORS requests:

- `VITE_API_GATEWAY_URL`: Default base URL for all services (`http://localhost:8000` locally, or your deployed gateway URL in production).
- `VITE_USER_SERVICE_URL`, `VITE_EXAM_SERVICE_URL`, `VITE_SUBMISSION_SERVICE_URL`, `VITE_EVALUATION_SERVICE_URL`: Optional per-service overrides when services are hosted separately.

## Commands

```bash
npm install
npm run dev
npm run build
```

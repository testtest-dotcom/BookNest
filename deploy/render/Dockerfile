FROM node:22-alpine AS frontend
WORKDIR /web
COPY booknest-web/package*.json ./
RUN npm install --no-audit --no-fund
COPY booknest-web/ .
RUN npm run build

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends nginx && rm -rf /var/lib/apt/lists/*
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app
COPY backend/migrations ./migrations
COPY backend/alembic.ini .
COPY --from=frontend /web/dist /usr/share/nginx/html
COPY deploy/render/nginx.conf /etc/nginx/nginx.conf
COPY deploy/render/start.sh /app/start.sh
EXPOSE 10000
CMD ["sh","/app/start.sh"]

FROM node:22-alpine

WORKDIR /app

# Bağımlılıklar
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN cd backend && npm install --omit=dev
RUN cd frontend && NODE_ENV=development npm install --include=dev

# Kaynak kod
COPY backend backend
COPY frontend frontend

# Frontend derleme.
# GÜVENLİK: AI anahtarı ARTIK bundle'a GÖMÜLMEZ. Live oturumu sunucuda kurulur (backend/live.js).
# Anahtar RUNTIME ortam değişkeni olarak verilir: GEMINI_API_KEY (ve isteğe bağlı USE_VERTEX=true).
# Bu değişkenler Coolify'da "Environment Variables" olarak eklenir, BUILD ARG olarak DEĞİL.
RUN cd frontend && npx vite build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "backend/server.js"]

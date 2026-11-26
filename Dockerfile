FROM node:22-bookworm

WORKDIR /app

COPY apps/server/package.json apps/server/package-lock.json apps/server/
COPY apps/web/package.json apps/web/package-lock.json apps/web/
RUN npm ci --prefix apps/server && npm ci --prefix apps/web

COPY apps/web apps/web
RUN npm run build --prefix apps/web

COPY apps/server apps/server
COPY contenuti contenuti
COPY laboratorio laboratorio
COPY soluzioni soluzioni

WORKDIR /app/apps/server
ENV CADMO_ROOT=/app
ENV NODE_PATH=/app/apps/server/node_modules
ENV PORT=8080
EXPOSE 8080

CMD ["npx", "nodemon", "--legacy-watch", "--watch", "src", "--ext", "ts", "--exec", "npx ts-node --transpile-only src/index.ts"]

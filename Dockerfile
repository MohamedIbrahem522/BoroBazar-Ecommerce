# Demo image for free container hosts (Back4App and similar).
# The API runs its own MongoDB instance inside the container and seeds sample data on start.
FROM node:20-slim

ENV NODE_ENV=production \
    MONGOMS_DOWNLOAD_DIR=/opt/mongo-bin \
    MONGOMS_VERSION=7.0.14 \
    MONGOMS_DISABLE_POSTINSTALL=0

WORKDIR /app

COPY BackEnd/package.json BackEnd/package-lock.json ./
RUN mkdir -p /opt/mongo-bin && npm install --no-audit --no-fund

COPY BackEnd/ ./

EXPOSE 10000
CMD ["node", "server.js"]

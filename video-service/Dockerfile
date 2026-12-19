FROM node:20-alpine
RUN apk add --no-cache ffmpeg
WORKDIR /app
COPY package.json server.js render.js musica.js ./
COPY fonts ./fonts
ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "server.js"]

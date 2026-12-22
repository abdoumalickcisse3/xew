# Miroir officiel de Docker Hub, sans sa limite de téléchargements.
ARG DEPOT=public.ecr.aws/docker/library

FROM ${DEPOT}/node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM ${DEPOT}/node:22-alpine
# Pour monter les vidéos d'annonce.
RUN apk add --no-cache ffmpeg
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]

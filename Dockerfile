FROM node:20-bookworm-slim

WORKDIR /app

# LibreOffice is required for on-demand DOCX to PDF conversion.
# Fonts improve PDF rendering for Word documents.
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice \
    libreoffice-writer \
    default-jre-headless \
    fontconfig \
    fonts-liberation \
    fonts-dejavu \
    fonts-noto-core \
    ca-certificates \
  && fc-cache -f -v \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]

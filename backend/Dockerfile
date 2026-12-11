FROM oven/bun:1
WORKDIR /app
COPY package.json ./
RUN bun install --production
COPY index.js ./
ENV PORT=3001
EXPOSE 3001
USER bun
CMD ["bun","run","start"]

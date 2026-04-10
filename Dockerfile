FROM node:20-slim

# System deps needed for native npm modules (sqlite3 etc.)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ git curl unzip \
    && rm -rf /var/lib/apt/lists/*

# Install bun, then elizaos CLI
# --ignore-scripts skips the ollama plugin postinstall (not needed — we use Groq)
RUN curl -fsSL https://bun.sh/install | bash && \
    export PATH="/root/.bun/bin:$PATH" && \
    npm install -g @elizaos/cli@1.7.2 --ignore-scripts

ENV PATH="/root/.bun/bin:$PATH"

WORKDIR /app

# Copy package files and install project deps
COPY package.json ./
RUN npm install

# Copy all source files
COPY . .

EXPOSE 3000

# LLM provider — override at deploy time
ENV OPENAI_BASE_URL=https://api.groq.com/openai/v1
ENV NODE_ENV=production

CMD ["elizaos", "start", "--character", "characters/agent.character.json"]

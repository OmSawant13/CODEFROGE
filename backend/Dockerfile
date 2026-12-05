FROM node:20-bookworm-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      python3 \
      g++ \
      openjdk-17-jdk-headless \
      time \
 && rm -rf /var/lib/apt/lists/*

# Precompile <bits/stdc++.h> matching judge flags (-std=c++17 -O2 -pipe)
RUN H="$(echo '#include <bits/stdc++.h>' | g++ -std=c++17 -H -fsyntax-only -x c++ - 2>&1 \
        | grep -m1 'bits/stdc++.h' | awk '{print $2}')" \
 && g++ -std=c++17 -O2 -pipe -x c++-header "$H" -o "$H.gch"

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY problems ./problems

ENV NODE_ENV=production
ENV PORT=10000
ENV JUDGE_MODE=process

EXPOSE 10000
CMD ["node", "src/server.js"]

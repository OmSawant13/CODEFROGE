# CodeForge sandbox runner image.
# One image holds every supported toolchain so a submission needs exactly one container.
# The container itself has no network, a read-only root filesystem and runs as `nobody`;
# those restrictions are applied at `docker run` time by backend/src/judge/sandbox.js.
FROM debian:bookworm-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      python3 \
      nodejs \
      g++ \
      openjdk-17-jdk-headless \
      time \
 && rm -rf /var/lib/apt/lists/*

# Precompile <bits/stdc++.h> with the exact flags the judge uses. Almost every competitive
# C++ solution includes it, and parsing it from scratch costs several seconds per compile.
# GCC picks up the .gch automatically when the flags match.
RUN H="$(echo '#include <bits/stdc++.h>' | g++ -std=c++17 -H -fsyntax-only -x c++ - 2>&1 \
        | grep -m1 'bits/stdc++.h' | awk '{print $2}')" \
 && g++ -std=c++17 -O2 -pipe -x c++-header "$H" -o "$H.gch"

COPY run.sh /usr/local/bin/cf-run
RUN chmod 0555 /usr/local/bin/cf-run

WORKDIR /box

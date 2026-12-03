# The website as a container: the static build, served by Caddy on port 80.
# zentlink-deploy runs it behind its own Caddy, which terminates TLS.
#
# The build stage runs on the builder's own platform. Its output is plain files,
# so every target platform gets the same dist/ and nothing is emulated.
FROM --platform=$BUILDPLATFORM node:22-bookworm-slim AS build
WORKDIR /src
# The site's dependencies come from its lockfile. Install scripts are skipped:
# the build needs none of them.
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund --loglevel=error
COPY . .
RUN npm run build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /src/dist /srv
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1

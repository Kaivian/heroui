FROM node:24-bookworm-slim
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1 HUSKY=0 NEXT_PUBLIC_CDN_URL=https://heroui-assets.nyc3.cdn.digitaloceanspaces.com
COPY . .
RUN corepack enable && pnpm install --frozen-lockfile && pnpm build && pnpm --filter @heroui/docs predev
WORKDIR /repo/apps/docs
CMD ["pnpm", "exec", "next", "dev", "--hostname", "0.0.0.0"]

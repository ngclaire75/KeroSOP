This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy to Cloudflare Workers

The frontend uses the OpenNext Cloudflare adapter. Set the `NEXT_PUBLIC_FIREBASE_*` values and `NEXT_PUBLIC_API_URL` in the build environment before building; these public values are embedded at build time. The API is a separate Python service in `backend/`, currently hosted on Railway with PostgreSQL and persistent file storage. The production frontend defaults to the existing Railway API; `NEXT_PUBLIC_API_URL` overrides it at build time. Its CORS configuration must allow the frontend origin. AI review requires a separately configured model service and is currently disabled.

Sign in with `npx wrangler login`, then run `npm run cf:build` to build or `npm run cf:deploy` to build and deploy. Configure the custom domain in Cloudflare after verifying the deployment. See [Cloudflare's OpenNext guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) for details.

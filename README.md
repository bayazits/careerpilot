This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Create `.env.local` from `.env.example`, then add a Gemini API key from
[Google AI Studio](https://aistudio.google.com/apikey):

```bash
GEMINI_API_KEY=your_google_ai_studio_api_key
```

The key is read only by the server-side route and must not use a `NEXT_PUBLIC_`
prefix. Restart the development server after changing environment variables.

### Logging and observability

Server logs use [LogTape](https://logtape.org/) and are always written to the
console. To also send them to Better Stack, create a Logs source and add its
credentials to `.env.local`:

```bash
BETTER_STACK_SOURCE_TOKEN=your_source_token
BETTER_STACK_INGESTING_HOST=your_ingesting_host
```

Both values are available on the Better Stack source setup page. The
integration records operational metadata and exceptions, but does not log CV
content, job descriptions, generated letters, or credentials. Use the `route`,
`durationMs`, `level`, and `category` fields for Live tail queries, dashboards,
and alerts.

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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## CrowdFlow Lite

Smart Stadium Assistant: live crowd levels + wait times, updated in real time by staff/vendor inputs.

### How to use

- **Sign in**: `/sign-in`
- **Set your current location** (recommended): `/where`
- **Dashboard**: `/dashboard`
- **2D zones map**: `/map`
- **3D traffic view**: `/map-3d`
- **Heatmap view**: `/heatmap`
- **Admin updates**: `/admin`

### Recommendation algorithm (what “best gate/food” means)

We rank candidate zones by a **score** (lower is better). For each candidate zone \(z\):

\[
\text{score}(z)=
w_{wait}\cdot \text{waitNorm}(z)+
w_{crowd}\cdot \text{crowdNorm}(z)+
w_{dist}\cdot \text{distNorm}(z)+
w_{stale}\cdot \text{staleNorm}(z)
\]

- **waitNorm**: \(\min(1.5, \text{waitMinutes}/20)\)
- **crowdNorm**: `low=0`, `medium=0.6`, `high=1.2`, `unknown=1.0`
- **distNorm**: normalized map distance from your selected location (based on overlay centers)
- **staleNorm**: 1 if stale/unknown, else 0

Default weights (tunable): `wait=1.0`, `crowd=8.0`, `distance=0.25`, `staleness=10.0`.

Implementation lives in `src/lib/recommendations.ts`.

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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

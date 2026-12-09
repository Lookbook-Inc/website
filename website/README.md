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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Lookbook iOS account recovery

The iOS sign-in screen requests a reset email from its configured Supabase project. Edits links open `/edits/account/recovery` and use Testing. Lookbook links open `/account/recovery` and use MVP. The old `/account/testing/recovery` and `/account/mvp/recovery` links still work. Set these server-side variables before enabling the flow:

- `LOOKBOOK_TESTING_AUTH_PUBLIC_KEY` for the Testing Database publishable or legacy anon key
- `LOOKBOOK_MVP_AUTH_PUBLIC_KEY` for the MVP publishable or legacy anon key
- `LOOKBOOK_RECOVERY_COOKIE_KEY` for a 32-byte base64-encoded secret shared by all instances of this deployment

Once the website is deployed, start with Testing. In Supabase Auth, add `https://www.lookbook.inc/edits/account/recovery` to Redirect URLs and keep the existing Testing redirect for installed builds. Apply the Testing reset email HTML in [auth-email](auth-email). Verify transactional SMTP delivery to a real inbox, with link rewriting disabled. Repeat with `https://www.lookbook.inc/account/recovery` and the MVP template after Testing passes. Record the prior live settings before changing templates.

Request a link from the signed-out app’s Forgot password screen. Confirm that the request stays in iOS, then open the email link in another browser or device. Confirm that opening the page alone leaves the link usable and that a new password works in the original app. Check expiry, reuse, wrong-project links, and that the old password is rejected. Monitor recovery requests, rate limits, and mail delivery in the Supabase Auth logs. The website logs aggregate `verified` and `updated` outcomes. A send acceptance event shows that Supabase accepted the request.

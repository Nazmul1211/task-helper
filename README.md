This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Run `npm ci` and `npm run dev`, then open [Task Helper](http://localhost:3000).

The workspace uses one account. Configure `TASK_HELPER_EMAIL`, `TASK_HELPER_PASSWORD_HASH` (a hex salt and a 64-byte scrypt hash in the form `salt:hash`), and `TASK_HELPER_SESSION_SECRET` (at least 32 characters) in the server environment. Keep these values in an untracked `.env` file for local development.

Set `MONGODB_URI` to the MongoDB connection string, or use the existing `DATABASE_URL`. Include the database name in the URI when targeting a specific database. While signed in, open `/api/health` to ping the configured MongoDB server.

Draft fields autosave in the current browser. Use **Save to MongoDB** to create or update the database copy. Browser drafts remain available on that browser after signing out and back in.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# task-helper

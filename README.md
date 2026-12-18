# Chai or Coffee? ☕
 
A small web app that helps an office decide how much chai and coffee to make, by asking everyone before the kettle goes on.
 
**Live app:** https://chai-vote.vercel.app
 
---
 
## The story
 
In our office, one person, everyone calls him Uncle, makes chai and coffee for the whole team. Chai is made at 9 PM and coffee at 11 PM.
 
The trouble was simple: he never knew who actually wanted what. Some people said "not for me today" after the cups were already made. Some cups went unwanted, and some people didn't get what they wanted.
 
This app fixes that. Before each round, Uncle asks. Everyone answers in a couple of taps. Uncle then sees exactly how many cups to make, and for whom.
 
## What it does
 
- **Separate voting for chai and coffee.** Uncle opens each one on its own, because they are made at different times.
- **One-tap answers.** Everyone just chooses Yes or No for the drink that's open, and can change their mind until Uncle closes voting.
- **A clear count and names for Uncle.** For each drink he sees how many people want it, who they are, and who hasn't answered yet.
- **A fresh start for every round.** Asking everyone again clears only that drink's old votes, so coffee votes are never wiped by a chai round.
 
## Two roles
 
| | Uncle (admin) | Everyone else |
|---|---|---|
| Open or close voting for chai / coffee | ✅ | ❌ |
| Vote Yes / No | ✅ | ✅ |
| See totals | ✅ | ✅ |
| See who voted for what | ✅ | ❌ |
| Change the chai and coffee times | ✅ | ❌ |
| Remove people from the app | ✅ | ❌ |
 
Staff sign up with an office join code, so only people in the office can create an account. Uncle's account is set up by the person who deploys the app.
 
## How a round works
 
1. Uncle taps **Ask everyone for Chai**.
2. Everyone's phone shows chai voting as open, and they tap Yes or No.
3. Uncle watches the count and the names update live.
4. When it's time, he closes voting and makes exactly that many cups.
5. Later, he does the same for coffee.
 
## Built with
 
- **Next.js 14** (App Router) for the pages and the API
- **React** and **Tailwind CSS** for the interface
- **Upstash Redis** to store accounts and votes
- **Vercel** for hosting
 
## Security, briefly
 
- Passwords are hashed with scrypt and never stored in plain text.
- Sessions use signed tokens in HttpOnly cookies.
- Every admin action is checked on the server, so a regular user can't open or close voting by calling the API directly.
- Other people's votes are hidden from regular users; only Uncle sees names.
 
## Why I built it
 
Some of the best problems to solve aren't on a product roadmap. They're sitting right next to you at the office. This was a small one, and a fun excuse to practise role-based access, per-item state and a simple real-time dashboard.
 

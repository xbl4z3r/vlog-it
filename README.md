# Vlog IT - My submission for the 2026 LSAC IT Department contest

Just a small vlog platform: make an account, post vlogs with a video and a thumbnail, and watch them. That easy!

## Login/Register System Architecture

Client hashes its own password to not send them via plaintext (I've seen too many warnings in Burp Suite to not worry about this) -> they reach the endpoint for register/login where they get hashed again and then get stored/are compared against the db value

Forgot password uses nodemailer to send a hashed expiring token to allow the user to reset its password

OAuth uses the user's Google profile to auto populate the required fields for an account or links this access method to an existing account

Sessions are JWTs stored in an HTTP-only cookie, so the API routes can check who is making a request.

## Profile and vlogs

The profile page shows your name and subscriber count, and lets you edit your profile. There you can create a vlog (title, description, tags, video, thumbnail), edit or delete your own vlogs, and filter the list by tag.

The thumbnail can be uploaded separately or grabbed automatically from a frame of the video. Clicking a vlog opens its own page with a video player.

## Feed, likes and tag filters

The `/search` page (the header's "Search" item) lists every vlog and, next to it, the "Most Liked" leaderboard.

Each vlog stores the ids of the users who liked it. On the vlog page, pressing the heart toggles the like for the logged in user and is persisted in MongoDB, so the counter survives a page refresh. The feed, leaderboard and profile only display the like count.

The Filters menu searches tags by name and lets you pick several of them. The vlog list is then fetched from the backend using OR logic: a vlog is shown if it has at least one of the selected tags. The top search bar additionally filters vlogs by title/description. The profile page uses the same Filters menu for your own vlogs.

Videos and thumbnails are saved on the server's (or my machine to be precise) filesystem under `public/uploads/`. MongoDB only holds the vlog data and the paths to those files.

## Stack

Next.js (App Router), React, TypeScript, Tailwind, MongoDB/Mongoose, JWT cookies, Nodemailer, Google OAuth.

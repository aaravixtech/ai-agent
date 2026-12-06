# StoryTutor – learn with animated stories

A friendly robot, an AI-style chatbot, and story-based lessons with animations
built in the browser (SVG + CSS). No build step, no external assets, no internet needed.

## Run it
Put these files in one folder and open `index.html` in any modern browser:

```
index.html   – page structure (robot, lesson area, chat panel)
styles.css   – colors, layout, and the animation classes
lessons.js   – ALL lesson content and animated scenes
app.js       – lesson player, progress, chatbot
```

## What students get
- Home page with a waving robot. Click it, or type a question under it, to open the chat.
- Lessons told as Beginning → Middle → End story scenes, each with an animation,
  a "Read to me" button, small steps, plain-words summary, and a quick check question.
- Progress bar, end-of-lesson recap, 4-question quiz with stars. Progress is saved in the browser.
- Chat that greets, answers questions, explains more simply (and then step by step)
  when the student says "I am confused", and retells a lesson as a story on request.

## Add a new lesson
1. Open `lessons.js`, copy the `water-cycle` object inside `LESSONS`, and change `id`, `title`, `emoji`, `color`, `blurb`, and `keywords`.
2. For each scene fill in `part` (Beginning / Middle / End), `title`, `story`, `steps`, `plain`, `easier`, and `check`.
3. Pick an animation for each scene's `art`:
   - an existing scene name from `ART` (for example `'meet'`), or
   - `ART.emoji('🍎', '#FFF3E0')` for a quick bouncing emoji scene, or
   - a new function in `ART` that returns an `<svg>` string using the helper classes
     (`bob`, `rise`, `fall`, `grow`, `pulse`, `shiver`, `slide`, `bounce`, `flow`, `orbit`, delays `d1`–`d4`).
     New animations go at the bottom of `styles.css`.
4. Add `recap`, `quiz`, and optional `faq` entries (the chatbot uses `faq` and `keywords`).
5. Save and refresh. The new lesson card appears on the home page automatically.

Tips for slow learners: keep each story to 2–3 short sentences, use things the student
sees every day in `easier`, and keep `steps` to 3–4 tiny lines.

## Connect a real AI later
The chatbot's brain is the `askAI()` function in `app.js`.
Set `AI_ENDPOINT` to your own server URL. The page sends `{ message, context }`
(context has the current lesson, scene, and a style hint) and expects `{ "reply": "..." }`.
Keep any API key on your server, never in front-end files. If the call fails,
the built-in placeholder tutor answers instead.

## Notes
- "Read to me" uses the browser's built-in voice, so voices vary by device.
- Animations calm down automatically for users who enable "reduce motion".

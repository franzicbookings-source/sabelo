# RSVP flow video (HyperFrames source)

Source for `public/assets/video/rsvp-flow.mp4`, the phone video in the "How it works" section of the landing page.
A copy for sharing is `../afri-masterclass-rsvp.mp4`.

- 720 x 1548, 20.4 s, silent (it autoplays muted on the page).
- Scenes: reserve (0 to 12.4 s), ticket (12.4 to 14.6 s), reminder (14.6 to 16.6 s), door check-in (16.6 to 20.4 s). The page's step list uses these times, so keep `SEG` in `public/index.html` in step if they change.
- The ticket image comes from `lib/ticketImage.js`. Keep the wording in step with `lib/flow.js`.

Edit it in the HyperFrames desktop app, or from this folder:

```
npx hyperframes preview
npx hyperframes check --json
npx hyperframes render -o renders/rsvp-flow.mp4 --fps 30 --crf 24 --keyframe-interval 1
ffmpeg -i renders/rsvp-flow.mp4 -c copy -movflags +faststart -an ../../public/assets/video/rsvp-flow.mp4
```

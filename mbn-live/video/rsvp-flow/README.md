# Afri-MasterClass RSVP video (HyperFrames source)

A 47 s vertical film (1080 x 1920, 30 fps, with UI sounds) of the WhatsApp RSVP, in the bot's real words:
the event page, "Reserve on WhatsApp", a typed question the bot answers, role, email, opt-in, the ticket,
a voice-note question, the organiser dashboard, the reminder, the door scan and an end card.
The finished file is `../afri-masterclass-rsvp.mp4`.

`index.html` is generated: edit `src/template.html` (layout and motion) or the timings in `src/build.mjs`, then:

```
node src/build.mjs
npx hyperframes snapshot --at 2,12.4,31.9,41
npx hyperframes render -o renders/afri-masterclass-rsvp.mp4 --fps 30
ffmpeg -i renders/afri-masterclass-rsvp.mp4 -c:v copy -af "loudnorm=I=-16:TP=-2:LRA=11,alimiter=limit=0.84:level=false" -ar 48000 -c:a aac -b:a 160k -movflags +faststart ../afri-masterclass-rsvp.mp4
```

The ticket image comes from `lib/ticketImage.js`. The sounds in `assets/sfx/` were made with ElevenLabs.

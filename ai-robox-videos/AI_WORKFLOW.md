# AI Workflow (follow in this order; it overrides SKILL.md where they differ)

## Step 1: Script only
When the user says something like "Analyze this kit and give me a new video script":
- Read README.md, SKILL.md, SCRIPT-TEMPLATES.md and the character catalog silently.
- Reply with ONE new, fresh, engaging script and NOTHING else: no analysis, no summary of the kit, no headings, no tips, no questions.
- The script is clean spoken narration only (no stage directions), ready for text-to-speech. Never reuse an example plot from the kit.
- Then stop and wait for the voiceover. Do not build anything yet.

## Step 2: Voiceover received, build the animation
- Measure the exact audio length. It is the video length.
- Get timestamps for each sentence (transcribe the audio if you can; if not, ask the user for them).
- Plan a shot list: time range, line, location, characters, action, expression, camera. Every shot must show what the narrator is saying at that moment.
- Copy templates/world-map.html to templates/scene.html. Everything must depend only on t through renderAt(t).
- Draw captions on the canvas in drawOverlay. HTML captions are not recorded. Remove the HTML caption layer.
- Remove the gsap timeline if unused.

## Step 3: Check every frame
- Run renderAt(t) for every frame (30 fps). Raycast from the camera to the head and chest of the subject of that shot. Any hit on a tree, house, pole, wall or car before the subject is a failure.
- Also fail: camera inside an object or below ground, subject outside the frame or behind the caption, floating or sunken characters, jerky camera jumps inside a shot.
- Then capture images (at least 2 per second, plus the first and last frame of every shot) and LOOK at them. Fail any dull or wrong angle that does not match the script line.
- Fix the camera or positions and run the whole check again until nothing fails.
- If you cannot run code or view images, say so clearly. Never claim frames were checked when they were not.

## Step 4: Final output, one HTML file
- Load templates/recorder.js in scene.html with a <script> tag. Do not write your own recorder.
- After the scene is ready, call:
  HTRecorder.attach({ canvas: renderer.domElement, renderAt, duration: AUDIO_SECONDS,
                      audioUrl: window.VOICE_URL, drawOverlay, fileName: 'my-video' });
- Call renderer.setSize(1080, 1920, false) so the recording is 1080x1920.
- Build: python3 templates/build_single.py templates/scene.html final.html voice.mp3
- Give the user only final.html. It needs internet (Three.js and fonts load from a CDN) and Chrome.
- Tell the user: tap "Record WebM", keep the tab open and the screen on until it downloads.
- Test if you can: press the button, then check the downloaded file's length with ffprobe.

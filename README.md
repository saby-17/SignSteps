# SignSteps

[Open SignSteps](https://signsteps-conversation.vercel.app/) · [Live translator](https://signsteps-conversation.vercel.app/#translator)

Practise Indian Sign Language (ISL) and American Sign Language (ASL) with animated tutors, a searchable sign directory, quizzes and optional camera feedback. The translator recognises a limited set of signs and cannot interpret free conversation.

## Run locally

From this folder, run `python3 -m http.server 8000` and open http://localhost:8000 in a current browser. Use HTTPS for mobile testing on another device. No build or API key is needed.

Run `node play.cjs`, `node hands.cjs`, `node movement.cjs` and `node translator.cjs` from the same folder. These cover curriculum, mock quiz and game state, directory membership, joint coordinates and segment lengths, static finger positions, directed and mirrored trajectories. They do not measure human signing accuracy.

## Using the app

- Choose Create profile on the first visit or Log in on subsequent visits. A local profile uses a salted password-derived storage key. This is a convenience switch for learners sharing one browser. Progress itself is readable in browser storage. There is no server account, password recovery or cross-device sync. Use a unique password and export backups before clearing browser data. Guest opens earlier progress under steps1.
- Leave the camera option selected to keep a preview across screens. A supported lesson starts feedback when opened. Stop camera, hiding the page or logging out releases the camera. Hand detection only runs during a practice or translation session.
- Hand close-up freezes the current shape and frames both hands where needed. Return to Show tutor for the complete motion. Static matches require multiple frames spanning at least 320 ms in practice and 240 ms in the translator. Movement checks still require the relevant trajectory.

- Learn opens the path. Clear a chapter by practising every item and scoring at least 4 of 5. Practice nodes repeat a quiz. Each eligible chest can be claimed once. A leaderboard unlocks a preview only. Hearts reset daily and never block access.
- Directory is also a practice shortcut. Words labelled Fingerspelled are sequences of letters. A moving letter inside a sequence needs separate practice. Use the individual J or Z entry for scoring.
- Sign together supports a small set of prompted exchanges. It is a rule-based exercise with signed responses, not an open-ended interpreter. ISL call examples are experimental, with provisional references below. The chapter list excludes entries without a lesson reference.
- The camera needs permission and internet access for the MediaPipe runtime and models. Live mirror hides tracking dots by default. Use Show dots to inspect tracking, Unmirror to compare orientation and Hold pose to pause the tutor. Palm direction is an estimate. Hand points mode hides the live image but still processes the camera locally. No camera data is uploaded. Only explicitly taught patterns are saved. Close the camera to clear its short buffer. Progress uses steps1 on this browser. Use Resources to export and restore JSON.
- Source archive uses local ONNX Runtime Web. The public deployment loads its pinned runtime from jsDelivr. The ONNX model is local to both versions.

## Continuing a course

Signed-in profiles can stay active in this browser until Log out. Camera permission is separate. On automatic return the camera stays off until requested. Use the same URL, browser and device. The Vercel and ChatGPT copies have separate storage. Use Resources to move a progress backup between them.

The Continue card remembers your current item. The read test saves on the fifth graded answer. Scoring at least 4/5 opens the next chapter, with practice ticks kept separately. Conversation chapters are also available immediately. ASL sequences combine known signs and fingerspelling. ISL word and sentence exercises use fingerspelling with links to the official ISL dictionary by letter. These English-order drills do not model sign-language grammar.

Use Live play → Sign with AI for camera or typed turns. Supported browsers can run the on-device LanguageModel API with a browser-managed download. Otherwise guided responses are used. Camera interpretation still uses the same limited recognition system as the translator. Voice uses device speech synthesis. Listen plays once and Music generates soft tones locally.

## Rewards and live feedback

The first practice each local day earns 3 diamonds and maintains the profile streak. Each live lesson or completed live scene earns 1 more diamond the first time, keyed by language, chapter and item. Repeating a lesson on a later day can earn the daily bonus again. The balance includes earned chests and stays available for future use. No real money is involved.

Supported signs receive automatic feedback. Other lessons check framing, hand count and finger cues, with a comparison step per character. These are recorded as self-checks, not automatic passes. Live Play also includes four prompted three-turn conversations.

Auto mode combines the supported signs and experimental ASL letter predictions. Choose between ambiguous matches like V and 2. Teach me a sign stores a short, sampled hand pattern and its label on this device per profile and language. These personal examples are separate from progress backups and can be removed individually. Only teach gestures you want saved. Position relative to the face, meaning and grammar cannot be inferred from a hand pattern alone. Similar gestures may be confused.

## Motion engineering notes

The adapter in movement.js accepts one hand with 21 MediaPipe points. A 30-frame window keeps wrist-relative normalized geometry plus raw coordinates for the trajectory and ASLNow input. The model processes the most recent 14 frames as a batch. Class evidence for the I/J or D/Z families modulates the trajectory similarity. HELLO, EAT, YES and ASL NO use geometric rules alone. Scores are heuristic match scores, not calibrated probabilities. A matching label with score at least 0.70 is required. For unsupported movements or failed model loading, use Watch and copy. No static pose earns a movement pass. To swap a model, change MOTION_MODEL and supply a compatible model file. Different feature layouts or vocabularies require a new adapter.

## Reference checklist

signInfo in course.js distinguishes source checks from fluent signer validation. Signing and visibility can vary by viewing angle and region. A Deaf ISL instructor and an ASL instructor should check all rendered poses and transitions before classroom use. The bounds tests check numerical plausibility only.

- ISL A–Z and 0–9 use the separate ISLRTC posters at https://islrtc.nic.in/document-category/awareness-material/ . The ISL Live examples for HELLO, EAT and YES are pending direct signer review. Reference leads https://usesignify.org/signs/hello , https://usesignify.org/signs/eat and https://usesignify.org/signs/yes .
- ASL manual alphabet https://www.handspeak.com/learn/408/ and https://www.lifeprint.com/asl101/fingerspelling/fingerspelling.htm
- ASL digits https://www.lifeprint.com/asl101/pages-signs/n/numbers1-10.htm
- ASL word references under https://www.lifeprint.com/asl101/pages-signs/ include h/hello.htm, s/sorry.htm, p/please.htm, w/water.htm, e/eat.htm, y/yes.htm, n/no.htm, t/thankyou.htm and m/momdad.htm.

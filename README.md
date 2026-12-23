# SignSteps

[Open SignSteps](https://signsteps-conversation.vercel.app/) · [Live translator](https://signsteps-conversation.vercel.app/#translator)

Practise Indian Sign Language (ISL) and American Sign Language (ASL) with animated tutors, a searchable sign directory, quizzes and optional camera feedback. The translator recognises a limited set of signs and cannot interpret free conversation.

## Run locally

From this folder, run `python3 -m http.server 8000` and open http://localhost:8000 in a current browser. Use HTTPS for mobile testing on another device. No build or API key is needed.

Run `node play.cjs`, `node hands.cjs`, `node movement.cjs` and `node translator.cjs` from the same folder. These cover curriculum, mock quiz and game state, directory membership, joint coordinates and segment lengths, static finger positions, directed and mirrored trajectories. They do not measure human signing accuracy.

## Using the app

Choose Day, Dark or Night from the appearance menu. The sparkle button switches decorative animation on or off. Both settings persist locally. System reduced motion suppresses decorative effects without stopping lesson playback.

- SignSteps opens directly on Learn. Progress is saved locally. Previously active saves continue automatically. Resources → Previous progress can reopen an older named save on the same browser.
- Leave the camera option selected to keep a preview across screens. A supported lesson starts feedback when opened. Stop camera, hiding the page or logging out releases the camera. Hand detection only runs during a practice or translation session.
- Hand close-up freezes the current shape and frames both hands where needed. Return to Show tutor for the complete motion. Static matches require multiple frames spanning at least 320 ms in practice and 240 ms in the translator. Movement checks still require the relevant trajectory.

- Learn opens the path. Pass a chapter with 3 of 5 on the graded test. A score of 4 or 5 earns a star and 25 bonus XP. Practice nodes repeat a quiz. Each eligible chest can be claimed once. A leaderboard unlocks a preview only. Hearts reset daily and never block access.
- Directory is also a practice shortcut. Words labelled Fingerspelled are sequences of letters. A moving letter inside a sequence needs separate practice. Use the individual J or Z entry for scoring.
- Sign together supports a small set of prompted exchanges. It is a rule-based exercise with signed responses, not an open-ended interpreter. ISL call examples are experimental, with provisional references below. The chapter list excludes entries without a lesson reference.
- The camera needs permission and internet access for the MediaPipe runtime and models. Live mirror hides tracking dots by default. Use Show dots to inspect tracking, Unmirror to compare orientation and Hold pose to pause the tutor. Palm direction is an estimate. Hand points mode hides the live image but still processes the camera locally. No camera data is uploaded. Only explicitly taught patterns are saved. Close the camera to clear its short buffer. Progress uses steps1 on this browser. Use Resources to export and restore JSON.
- Source archive uses local ONNX Runtime Web. The public deployment loads its pinned runtime from jsDelivr. The ONNX model is local to both versions.

## Continuing a course

The camera stays off until you start it. Use the same URL, browser and device. The Vercel and ChatGPT copies have separate storage. Use Resources to move a progress backup between them.

The Continue card remembers your current item. The read test saves on the fifth graded answer. Scoring at least 3/5 opens the next chapter, with practice ticks kept separately. Conversation chapters follow the same sequence. Continue opens the first unpassed chapter. Browsing or practising in the Directory does not unlock chapters. ASL sequences combine known signs and fingerspelling. ISL word and sentence exercises use fingerspelling with links to the official ISL dictionary by letter. These English-order drills do not model sign-language grammar.

Use Live play → Sign with AI for camera or typed turns. Supported browsers can run the on-device LanguageModel API with a browser-managed download. Otherwise guided responses are used. Camera interpretation still uses the same limited recognition system as the translator. Voice uses device speech synthesis. Listen plays once and Music generates soft tones locally.

## Rewards and live feedback

The first practice each local day earns 3 diamonds and maintains the practice streak. Each live lesson or completed live scene earns 1 more diamond the first time, keyed by language, chapter and item. Repeating a lesson on a later day can earn the daily bonus again. The balance includes earned chests and stays available for future use. No real money is involved.

Prompted practice uses target-specific rules for A–Z and 0–9 in both courses, plus ten ASL word movements. Spelled items are checked one step at a time. Two-hand checks estimate proximity in the camera image. Depth, actual contact, palm orientation, exact repetition counts, expression and grammar are not reliably scored. Face-relative steps offer manual comparison when the detector cannot load. Any manual step keeps the result self-checked. These rules do not expand free translation. Live Play also includes four prompted three-turn conversations.

Auto mode combines the supported signs and experimental ASL letter predictions. Choose between ambiguous matches like V and 2. Teach me a sign stores a short, sampled hand pattern and its label on this device per save and language. These personal examples are separate from progress backups and can be removed individually. Only teach gestures you want saved. Position relative to the face, meaning and grammar cannot be inferred from a hand pattern alone. Similar gestures may be confused.

## Motion engineering notes

The adapter in movement.js accepts one hand with 21 MediaPipe points. A 30-frame window keeps wrist-relative normalized geometry plus raw coordinates for the trajectory and ASLNow input. The model processes the most recent 14 frames as a batch. Class evidence for the I/J or D/Z families modulates the trajectory similarity. The ten word targets use geometric rules. Chest height is estimated from the face. Scores are heuristic match scores, not calibrated probabilities. A matching label with score at least 0.70 is required. If ASLNow fails to load, J and Z still require the traced path. No static pose earns a movement pass. To swap a model, change MOTION_MODEL and supply a compatible model file. Different feature layouts or vocabularies require a new adapter.

## Reference checklist

signInfo in course.js distinguishes source checks from fluent signer validation. Signing and visibility can vary by viewing angle and region. A Deaf ISL instructor and an ASL instructor should check all rendered poses and transitions before classroom use. The bounds tests check numerical plausibility only.

- ISL A–Z and 0–9 use the separate ISLRTC posters at https://islrtc.nic.in/document-category/awareness-material/ . The ISL Live examples for HELLO, EAT and YES are pending direct signer review. Reference leads https://usesignify.org/signs/hello , https://usesignify.org/signs/eat and https://usesignify.org/signs/yes .
- ASL manual alphabet https://www.handspeak.com/learn/408/ and https://www.lifeprint.com/asl101/fingerspelling/fingerspelling.htm
- ASL digits https://www.lifeprint.com/asl101/pages-signs/n/numbers1-10.htm
- ASL word references under https://www.lifeprint.com/asl101/pages-signs/ include h/hello.htm, s/sorry.htm, p/please.htm, w/water.htm, e/eat.htm, y/yes.htm, n/no.htm, t/thankyou.htm and m/momdad.htm.

## ISL sign reels

Select ISL on Learn and open Sign reels. Nine original experimental avatar demonstrations use the movement guides at https://usesignify.org/learn/basics and https://usesignify.org/learn/phrases. These studies require fluent signer review and are separate from graded lessons. Guess the sign tests visual recognition. Camera comparison is manual.

Daily phrases maps nine prompts to the original SignSetu reel at https://www.instagram.com/reel/Dg7eRGNhQwo/ . Instagram loads only after the user requests the embed. No video is bundled. Browser settings or Instagram may restrict playback. Practice ticks are stored separately per set, included in progress backups, and never unlock course chapters.

The six sets include 18 experimental tutor animations, 9 SignSetu prompts, 9 sign-order activities linked to the corresponding Talking Hands sentence lessons (https://talkinghands.co.in/dictionary/you), and 18 original creator links from https://www.youtube.com/@vocabularywithisl/shorts (Parts 1–16, greetings, weekdays). Each vocabulary title highlights an example from that Short. YouTube embeds are optional. Sign-order labels describe the linked example, not all valid ISL variants.

## Install SignSteps

Open the public site with ?install=1 or use Install SignSteps on Learn. This progressive web app starts in standalone mode. Use the same browser and site address as your existing save. Back up progress from Resources before changing browsers or devices. Installed web apps can have separate storage.

Serve the site at HTTPS or localhost. After the first successful setup, core lessons, local avatar demos and quizzes work offline. External videos, online services and camera recognition assets need internet. The service worker caches only listed static assets. Increment the cache version in sw.js whenever the offline bundle changes. Test with node pwa.cjs.

### Signed conversations

Open `/#conversation` or choose Signed conversations in Learn or Live play. Four branching scenarios per language offer demonstrations, Hindi and English captions, and optional caption-free challenges. Replay a sign from its button, or use Show my reply before answering. First completions are tracked per language on this device. They do not unlock course chapters.

The browser language model, when enabled and available, maps typed replies to allowed choices. The fallback uses guided branches. Camera matching uses local landmark heuristics for selected replies and guided fingerspelling. HELP looks for a coordinated lift. It cannot verify palm contact or sentence grammar. No video is sent to the language model.

Animation references include Lifeprint (ASL HOW and NAME) and Talking Hands (ISL conversation examples). The tutor uses selected key signs and experimental poses. The new sequences and expressions still need fluent signer review before use as assessed lessons.

### Camera coaching and personal examples

ASL letter practice loads the existing Hugging Face ASLNow network for secondary handshape suggestions. The exercise still checks the target independently. The ISL translator uses paired hand geometry in Auto and Letters. These are experimental matches. Similar shapes may need confirmation.

In Live translator → Auto, use Teach me a sign and add examples with the same name. Banded dynamic time warping compares 7-point sequences across several time windows. Close matches to different names are withheld. Up to 40 examples are kept locally per profile and language. No video is saved. Gesture examples are separate from progress backups.

### Review studio

Visit `/#review` or choose Review studio on Learn. Daily Five starts with due signs, then draws from unlocked lessons. A wrong first answer or revealed answer enters the review queue. Each correct review on a new day advances the interval through 1, 3, 7 and 14 days. The seven-day chart counts first attempts in graded quizzes and review, excluding self-checks. Completing Daily Five counts toward the existing shared daily reward. Reviews never grant chapter passes.

Save favourites from a lesson or Directory. Favourites, review dates and weekly activity are stored per language in browser progress and included in backup and restore. Old scores do not contain per-sign history.

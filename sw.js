// Offline cache. Bump VERSION on every release so phones get the new files.
const VERSION = 'ruleta-v1.97.0';
const FILES = [
  'assets/cities/trail-cartagena.webp',
  'assets/cities/trail-medellin.webp',
  'assets/cities/trail-salento.webp',
  'assets/cities/trail-cali.webp',
  'assets/cities/trail-bogota.webp',
  'assets/cities/trail-leticia.webp',
  'js/word-senses.js','js/word-sense-data.js','js/sense-library.js',
  'css/library.css','js/library-row.js',
  'js/medallion.js',
  'js/transfer-worker.js','js/stage-situations.js','checker/read.js','checker/parse.js','checker/words.js','checker/senses.js',
  'js/transfer-evidence.js','js/transfer-lessons.js','js/transfer-result.js','js/transfer-path.js','js/transfer-ui.js',
  'js/repair-practice.js','js/repair-variants.js',
  'js/transfer-dialogue.js','js/transfer-city.js','js/transfer-everyday.js','js/transfer-outings.js',
  'js/cloudflare-provider.js','js/backup-data.js','js/cloud-backup.js','js/cloud-config.js','js/cloud-provider.js','css/cloud.css',
  'vendor/firebase/firebase-app.js','vendor/firebase/firebase-auth.js','vendor/firebase/firebase-firestore-lite.js','vendor/firebase/LICENSE.txt',
  'js/conversation-goals.js','js/decisions.js','js/social-decisions.js','js/city-decisions.js','js/grammar-decisions.js',
  'js/plan-days.js','js/plan-calendar.js','css/plan-calendar.css',
  'js/welcome.js','css/welcome.css',
  'js/device-speech.js','js/speech-packs.js','js/offline.js','vendor/three.module.min.js',
  'js/tour.js','js/chiva.js','css/tour.css',
  'assets/tour/coffee.webp','assets/tour/drum.webp','assets/tour/flowers.webp','assets/tour/guitar.webp','assets/tour/laguna.webp','assets/tour/macaw.webp','assets/tour/mango.webp','assets/tour/maracas.webp','assets/tour/pitaya.webp',
  'js/souvenirs.js','js/postcards.js','js/voyage.js','css/voyage.css',
  'assets/salento.webp','assets/medellin.webp','assets/cartagena.webp','assets/velitas.webp',
  'js/meaning-map.js','js/nearby-data.js','js/word-links.js','css/word-links.css',
  'js/independent.js','js/independent-ui.js','js/competencies.js','js/verb-uses.js','css/independent.css',
  'js/category-slots.js','js/order-goals.js','js/batch-registry.js','js/content-batches.js','js/learning-batches.js','js/foundation-batches.js','js/bronze-goals.js','js/phrase-variants.js','js/accepted-answers.js','js/independent-cases.js','assets/topics/market.webp',
  'js/camino.js','assets/sounds/camino.mp3','assets/sounds/calma.mp3','assets/sounds/carrera.mp3',
  'js/curriculum.js','js/unit-path.js','js/notebook-exchange.js',
  'js/feedback.js','css/feedback.css',
  'js/adaptive-review.js','js/part-practice.js',
  'js/similar.js','js/word-home.js','js/word-parts.js','js/guided-pass.js','js/practice-plan.js','js/answer-parts.js','js/verb-attribution.js','js/measures.js',
  'js/dictionary-forms.js','js/metadata-enrichment.js','js/topic-study.js','js/topic-lobby.js','js/topic-view.js','js/connections.js','css/connections.css','js/scenario-progress.js','js/dialogue-tasks.js','js/dialogue-domains.js','js/scenario-data.js','js/scenario-engine.js','css/topic-lobby.css','css/topic-study.css',
  'js/meeting.js','js/meeting-engine.js','js/verb-progress.js','js/roulette-recall.js','js/verb-wall.js','js/verb-start.js','js/related-books.js','js/verb-prep.js','js/sense-context.js','js/sentence-memory.js','js/sentence-terms.js',
  'js/journey-data.js','js/journey.js','js/journey-ui.js','css/journey.css',
  'js/coach.js','js/coach-ui.js','js/blocks.js','css/coach.css',
  'js/path.js','js/path-ui.js','css/path.css',
  'js/grammar-context.js','js/grammar-memory.js','js/grammar-drills.js','js/grammar-menu.js','js/grammar-evidence.js',
  'js/grammar-use.js','js/grammar-order.js','js/rule-session.js','js/grammar-patterns.js','js/rule-words.js','js/rules.js','js/rule-engine.js','js/rule-links.js','js/rule-data.js','css/rules.css',
  'js/intent.js','js/intent-data.js','css/choices.css','js/choices.js','js/word-lesson.js','js/word-cue.js','js/example-rotation.js','js/rounds.js','js/next-step.js','js/placement.js','js/placement-plan.js','css/placement.css','css/pace.css',
  'js/trials.js','assets/topics/hike.webp','assets/topics/meet.webp',
  'assets/sounds/cheers/good.wav','assets/sounds/cheers/great.wav',
  'assets/sounds/cheers/super.wav','assets/sounds/cheers/perfect.wav',
  'assets/sounds/cheers/good.ogg','assets/sounds/cheers/great.ogg',
  'assets/sounds/cheers/super.ogg','assets/sounds/cheers/perfect.ogg',
  'assets/sounds/cheers/congratulation.wav','assets/sounds/cheers/awesome.wav',
  'assets/sounds/cheers/congratulation.ogg','assets/sounds/cheers/awesome.ogg',
  'assets/sounds/cheers/CREDITS.txt','assets/sounds/cheers/COPYING.txt',
  'js/study-cards.js','js/memory.js','js/memory-ui.js','js/word-start.js','js/word-start-ui.js','css/memory.css',
  'js/verb-roster.js','js/extra-verbs.js','js/extra-verb-data.js',
  'js/daily.js','assets/topics/daily.webp',
  'js/quantities.js','assets/topics/quantities.webp',
  'css/pronunciation.css','js/pronunciation.js','js/articulation.js','js/voice-mirror.js',
  'assets/sounds/rr/ara.wav','assets/sounds/rr/arra.wav','assets/sounds/rr/pero.wav',
  'assets/sounds/rr/perro.wav','assets/sounds/rr/caro.wav','assets/sounds/rr/carro.wav',
  'js/time-data.js','assets/topics/time.webp','js/group-practice.js',
  'js/dictionary-gender.js','js/word-hints.js','css/word-hints.css',
  'js/lookup.js','js/lookup-index.js','css/lookup.css',
  'js/social.js','js/social-data.js',
  'js/trip-sections.js','js/trip-plan.js','js/trip-ui.js','js/objective-evidence.js',
  'css/daily-goal.css','js/word-evidence.js','js/goal-calendar.js','js/goal-words.js','js/goal-ui.js',
  'css/rumbo.css','assets/rumbo.webp','css/drill.css','css/verb-filters.css','css/mosaico.css',
  'js/mark-cycle.js','js/known.js','js/frequency.js','js/frequency-data.js','js/prompt-gloss.js','js/topic-art.js','js/venue-lines.js',
  'js/transfer.js','js/filter-menu.js','js/verb-filters.js','assets/topics/agreement.webp','assets/topics/animals.webp',
  'assets/topics/body.webp','assets/topics/bridge.webp','assets/topics/clock.webp',
  'assets/topics/colombia.webp','assets/topics/colors.webp','assets/topics/friends.webp',
  'assets/topics/group-run.webp','assets/topics/landscape.webp','assets/topics/link.webp',
  'assets/topics/motion.webp','assets/topics/objects.webp','assets/topics/outdoors.webp',
  'assets/topics/people.webp','assets/topics/pronouns.webp','assets/topics/questions.webp',
  'assets/topics/restaurant.webp','assets/topics/speed.webp','assets/topics/tastes.webp',
  'assets/topics/verbs.webp','assets/topics/wish.webp','assets/topics/writing.webp',
  'js/advance.js','css/advance.css','css/impulso.css','js/mistakes.js','js/topics.js',
  'js/levels.js','js/flow-feedback.js','js/flow.js','js/flow-controls.js','js/frames.js','js/exchange.js','js/exchange-ui.js',
  'css/flow.css','css/exchange.css',
  'js/target-kind.js','js/playback.js','js/repairs.js','js/correction.js','js/gloss.js','js/quick-settings.js',
  'css/correction.css','css/gloss.css','css/quick-settings.css',
  'assets/pair.webp','assets/lift.webp','css/lift.css',
  'js/introduce.js','js/free.js','js/bilan.js','js/free-data.js','js/free-engine.js','js/sprint-plan.js','css/free.css',
  'assets/topics/run.webp','assets/topics/feel.webp','assets/topics/coffee.webp','assets/terrain.webp',
  'assets/cities/bogota.webp','assets/cities/bus.webp','assets/cities/cafe.webp','assets/cities/cali.webp','assets/cities/cartagena.webp','assets/cities/gym.webp','assets/cities/leticia.webp','assets/cities/medellin.webp','assets/cities/salento.webp','assets/cities/salsa.webp',
  'js/notebook.js','js/library.js','js/notebook-ui.js','css/notebook.css','js/dictionary.js','js/dictionary-data.js','assets/symbols.svg','vendor/phosphor.LICENSE','css/search.css','js/search.js','js/search-index.js','js/nature.js','js/taxonomy.js','js/route-plan.js','js/verb-sheet.js','css/verb-sheet.css','js/lesson.js','js/catalog.js','js/review.js','js/learning-policy.js','js/learning-settings.js','js/recall.js','css/recall.css','assets/cafe.webp','assets/bus.webp','assets/salsa.webp','assets/gym.webp','assets/band.png','assets/sounds/nylon36.wav','assets/sounds/nylon40.wav','assets/sounds/nylon45.wav','assets/sounds/nylon48.wav','assets/sounds/nylon53.wav','assets/sounds/nylon60.wav','assets/sounds/nylon64.wav','assets/sounds/nylon67.wav','assets/sounds/nylon72.wav','assets/sounds/nylon76.wav','assets/sounds/nylon79.wav','vendor/nunito.woff2','vendor/baloo-2.woff2','vendor/three.LICENSE','vendor/nunito.LICENSE','vendor/baloo-2.LICENSE','js/voice-input.js','js/drill.js','js/verb-round.js','js/rewards.js','css/aventura.css','css/voice-input.css','assets/cup.png','assets/compass.png','assets/colombia.svg','assets/plaza.png', 'js/situations.js', 'assets/sounds/clave.wav', 'assets/sounds/conga.wav', 'assets/sounds/bongo.wav', 'assets/sounds/maracas.wav', 'assets/sounds/muted.wav', 'js/plaza.js','js/contexts.js','js/dialogue.js','js/sprint.js','css/plaza.css','css/contexts.css','css/dialogue.css','css/sprint.css','js/cafe.js', 'js/cafe-data.js', 'js/stars.js', 'js/directions.js', 'js/vocab.js', 'js/word-building.js', 'css/cafe.css', './', 'index.html', 'css/style.css', 'js/app.js', 'js/lexicon.js', 'js/grammar-groups.js', 'js/lexicon-data.js', 'js/quiz.js', 'css/lexicon.css', 'css/quiz.css', 'js/course.js', 'js/map.js', 'js/mic.js', 'js/spoken.js', 'css/mic.css', 'css/map.css', 'js/verbs.js', 'js/conjugate.js', 'js/sentences.js', 'js/store.js', 'js/audio.js', 'manifest.webmanifest', 'assets/cocora.webp', 'js/trip.js', 'js/chapters.js', 'js/itinerary.js', 'css/itinerary.css', 'assets/stop1.webp', 'assets/stop2.webp', 'assets/stop3.webp', 'assets/stop4.webp', 'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png'];

// Generated by scripts/offline_integrity.py. The root and index serve identical bytes.
const integrity = {
  "assets/cities/trail-cartagena.webp": "sha256-8tSrupS594ZYSk3vFnEq+BqaApASiZ8QCB2Se2PHWxE=",
  "assets/cities/trail-medellin.webp": "sha256-NrFvb4TKacpL6bvqiPh3Adwq3Shq4y4BIg/qPi09iNo=",
  "assets/cities/trail-salento.webp": "sha256-cuEHfTX3a8SP8phPCDTUOBkgvDH9ttmZjiJ5+TsvIsE=",
  "assets/cities/trail-cali.webp": "sha256-zpCr4ZgnKAJKtuS7c7T/X+KZH8DLMjvwCtnZMIRQqCE=",
  "assets/cities/trail-bogota.webp": "sha256-/aKbL+SLPgZ38oKgd5xVh6mdiesbbV99UOJlLA3yaJo=",
  "assets/cities/trail-leticia.webp": "sha256-284J9g8wCwnl5wn4m6j009W5YLfBkWWkb5GCz55EIeE=",
  "js/word-senses.js": "sha256-490Z0k0CaGZH/Wrrgk2uASm5dEadDHKsKICXHETv45w=",
  "js/word-sense-data.js": "sha256-kWOWoVehV9a8k83EH3Iukenm3aNmmgbhRw5l1cFpWYI=",
  "js/sense-library.js": "sha256-Jlcc//18ikce0LXJ8IIMd4gx8Q83aOQoN/jX17siylk=",
  "css/library.css": "sha256-HctiKqPyPMk1K9EBRlFcn7kJzMQWqLIrwzrW8R4me24=",
  "js/library-row.js": "sha256-+FgADUQFud4clJ8HIv+wF+E88RHVceQJcHhYHhblj14=",
  "js/medallion.js": "sha256-XY1fUi0mSTx/GacUJlugZmGtdLUjoU9xiu+vaQHMjxE=",
  "js/transfer-worker.js": "sha256-IT0jO//j8LyC9UnfEayZoRmDlPQdd4PuBL4VlKWUYOg=",
  "js/stage-situations.js": "sha256-80lQj4b67n6OE6HTBGhfrZHSO1jf4xT1PCZnpGYSdQ4=",
  "checker/read.js": "sha256-nySaUiFyeC8w6Xe+xgiXHs/e/xuFdWxM6+IeOyqTxiU=",
  "checker/parse.js": "sha256-W3oH1yfTJrImYZX8wUeoBa3jnYRaP65VF4BDPgk/9yI=",
  "checker/words.js": "sha256-xAv+4f5aAvWzD/+a67nCUzY7it8BOmc6x7x/HJTmm+g=",
  "checker/senses.js": "sha256-f22PllfLY9CtoSFw1Tv2VbUjDCLlYBNrTu06SGuuQmI=",
  "js/transfer-evidence.js": "sha256-4MDakd6dt8UY5/0CwvAezLUIwknAKs1e2TMYBh6I5CI=",
  "js/transfer-lessons.js": "sha256-op3fgSvptfdDjz3LvUr/F7NQtrnIZTSEhGP2+T7kfM4=",
  "js/transfer-result.js": "sha256-JfIT/lpTCbSlK1Hf066e7PYwgE6ySpnk4XfneEeCgdA=",
  "js/transfer-path.js": "sha256-ER5Oe4i2G1C19jIKatOVR4Vh+eOCf6+ztJwWMpSRgSU=",
  "js/transfer-ui.js": "sha256-fMVGcKasDE4Xzar8ewhYfBLn3aiJ1PC7O8A0Wxd4L7c=",
  "js/repair-practice.js": "sha256-8o7ugGyMX9UEJHlkuTyZtDHoQ9bForLfMxNHy1lzVlU=",
  "js/repair-variants.js": "sha256-3FwrAWuiwUqW6GfUUoLMtgovcfSbXrkIce18H/k3dDI=",
  "js/transfer-dialogue.js": "sha256-318DLpdGkCdy5W5SvpmF72e/AKF/klI4zXgNkqJ1wwg=",
  "js/transfer-city.js": "sha256-iAb+E0w6eNSmeiTo9w3xjfnPCN1QjzgiRRcDTkCD8YQ=",
  "js/transfer-everyday.js": "sha256-44WmCxZuqW6RH1+W2qVB6WVynKF0gPOWxndgmxUe4tA=",
  "js/transfer-outings.js": "sha256-FNc+W2dI38XO2GFONol9RmEhZ2w3JxelkSi1AHXBsJE=",
  "js/cloudflare-provider.js": "sha256-ed7CqWFDA7HsqT1Mv6lrWKPw7D8TzJCg7dyRqVm4roU=",
  "js/backup-data.js": "sha256-F1iaCkvocoBWP/omrOnZXBv+uAKsbQ4PlazXUYJNY/U=",
  "js/cloud-backup.js": "sha256-a6j7U8u0aEcbU6lXsCnVr+LVLnAUjgprll3l89Q+6Ds=",
  "js/cloud-config.js": "sha256-vzRP/DV/J3nEv4hiTJ2305CiTchwZdH1bRptgxAA+vQ=",
  "js/cloud-provider.js": "sha256-fdcMDcLSG2480zjGtYW3CL9iHvP7IBY9qKU0XTgaVH0=",
  "css/cloud.css": "sha256-5kV2OsQpMH0T43ErYvD3f4ZU/qIWTEUi+tmhL6vGsHc=",
  "vendor/firebase/firebase-app.js": "sha256-+WeCL907qq5eijNkZqDZtftfvQPbL2caYe2Dj9avtzY=",
  "vendor/firebase/firebase-auth.js": "sha256-MfM1Tk9Emh2adNDJ1nq49498qsc+2sIu361S84VWAoo=",
  "vendor/firebase/firebase-firestore-lite.js": "sha256-DM7zIGC9y1yc2rRwhBhGXLbAzJ/cobVv3sZmFQCPUUY=",
  "vendor/firebase/LICENSE.txt": "sha256-z8d0m5b2O9McPEK1xHG/dWgUBT6EfBDz6wA0F7xSPTA=",
  "js/conversation-goals.js": "sha256-/9slQIR84JDNHL3CI7L8aERbEyljFfCafWHJ5k2DYyc=",
  "js/decisions.js": "sha256-HGN7laKwyfBZT5BNSLPJx4swvXr8LEUCvwD5pZMUmd8=",
  "js/social-decisions.js": "sha256-xqxbTI16OCK2QvZMlCwKQ4aG3VqrbUYUNlma46f9jaE=",
  "js/city-decisions.js": "sha256-FA46RjzcHpeI7zl6JjnWfjJfo6WQpNy69GMswbd0YYc=",
  "js/grammar-decisions.js": "sha256-M+bOav8D2jzhaJVV+gz1xKYiQotLdzuBGRgt2ec3OYs=",
  "js/plan-days.js": "sha256-6xgD+ZZT6q/VJcWRizoGxvpXkPG3/yArUoDL5NGWs8Q=",
  "js/plan-calendar.js": "sha256-lOEGuf50fwS30bdwQNakqfGDa0brUa6wcUqa6L43l0g=",
  "css/plan-calendar.css": "sha256-cOHF1tZ4dDBM0wvkQHSUYbKBpuBCa6urk8Gtc/UrOqU=",
  "js/welcome.js": "sha256-5htf/Ees3XlJvN+KaRBS/5VMxoyPQ1HiZuV3IIn4xYA=",
  "css/welcome.css": "sha256-AVEqVjX3RRLxn9E6BMIlQPqgiFdPzrZ6e16cG8UqwNs=",
  "js/device-speech.js": "sha256-6XmdAOxA4jetvptRYTgxzVkWUjuNekxY2MQMm/ikcVU=",
  "js/speech-packs.js": "sha256-DCldv/dq44Ydj1rm4vnCmaNhS/qZ+6Kfda/0ZKkwNqM=",
  "js/offline.js": "sha256-CfOWARInBGZ0/X67kytHFwekq1oLumbbTvZc9zNgcyI=",
  "vendor/three.module.min.js": "sha256-PmkKx9GAsKrfCJG+o57sZD4p4tPnXJmxholRhmX2m6Y=",
  "js/tour.js": "sha256-jNiMzG13U3ImeYDlbpOJ1XRMUpFSI7EHT/jU1er3lDw=",
  "js/chiva.js": "sha256-O56dpzT8BZX50b33nqIX17icxP+aMW+FIT/YB/yBE+I=",
  "css/tour.css": "sha256-iGlPsWXJRKKfytU9ICvysG8c/fLXpz5Yr9AbbHTnt84=",
  "assets/tour/coffee.webp": "sha256-/s+BfxUie4I9znLdngE3+pUr0BAa4lTov6O7ZyXtitQ=",
  "assets/tour/drum.webp": "sha256-mmWfeCqwFsIn6MwAaOkPvxClkSUPgK/Occy4050VGXc=",
  "assets/tour/flowers.webp": "sha256-8k/NaEaGcKmVYxr4kYCLh2eYQDd643M6YbLGYxol/h4=",
  "assets/tour/guitar.webp": "sha256-6J9Zo35+287BInLaPBzdMUFNVsf21ZsYe7qExdg5nqk=",
  "assets/tour/laguna.webp": "sha256-IP4FobyI0TlCRx0voBptHPCce0jvw+V5PQU5kRrX0vE=",
  "assets/tour/macaw.webp": "sha256-3LzM8M8p13axRl8JZQf2hL/UjSYOJITtqtm6fqltdjA=",
  "assets/tour/mango.webp": "sha256-ylqf4huMiTzZ0PiWuzbFXySYvVfNEaeZO5HTWrwovCM=",
  "assets/tour/maracas.webp": "sha256-YoGf90fEWP0TV6TkrlU9iPhFLDxjccLuPVfPxhHe+DQ=",
  "assets/tour/pitaya.webp": "sha256-xkemUj9Ojv/WWLJJTpEeNkFHiVh8WXpWN/PFJIpBhs4=",
  "js/souvenirs.js": "sha256-9EePa6QEwyqFRmx+QCzEmQy7mYpWqoA2JxUQaehF4yY=",
  "js/postcards.js": "sha256-nUPdOS8vV/7j+WkeQ0bz2D75n9yAMq0mIbbufj5RiQQ=",
  "js/voyage.js": "sha256-zv7gUF2vZxaS1rX2YRnsItzTOXdW5pKLRHK6/5U17/4=",
  "css/voyage.css": "sha256-6r7INKJEe7fImoM6Y919PzqIj97C5L6kBr/4uCGJ8nI=",
  "assets/salento.webp": "sha256-/To1BJL72BBx/X9eqGK4N9jtN4e57l1K8iSH0oPzjTk=",
  "assets/medellin.webp": "sha256-XLTGNtHJ8CJkt4azVNwQzMDTh3aPeH8VNqQ4MNB6TDc=",
  "assets/cartagena.webp": "sha256-TMdg0GdZZpmUX9IM19Lc6RkI966BlT5c+tkYM7mGwqY=",
  "assets/velitas.webp": "sha256-DKJ2O7vgMrrxm9TGpm1B64hEuTfLrhWQILi5CZf6MQc=",
  "js/meaning-map.js": "sha256-dJwAgPSHy368/ZslavB/riy01+o62iW+mB/wo8UPv2Q=",
  "js/nearby-data.js": "sha256-gcRgP+CjUZGCJP3YbErx/HGbpvhqevQTDEIOKMW2STM=",
  "js/word-links.js": "sha256-4NDEl9B2708HMXeeWhf2wQNGKXL6rjMak+usy9trcu4=",
  "css/word-links.css": "sha256-jxmbIgfeEb3BzazWahJJH8aCRxirP+ximViHvssMRf0=",
  "js/independent.js": "sha256-JoVkgXjjkOefAZQdeEXGNAZYM+kE0X+HLxRz828j5Rw=",
  "js/independent-ui.js": "sha256-jlijRjVW66VfUG/YRSo0jIL7p0FeIWMw5VTO3ZTRHHA=",
  "js/competencies.js": "sha256-ZWol5bdZsKaHEAJ3D01pr02aH25wpbn870p2PJKXdsw=",
  "js/verb-uses.js": "sha256-QmYD5aXNGZj1VeUq5KYJCKFHTmy8xzql7TDQVwmbd58=",
  "css/independent.css": "sha256-BB53FebUCaufkNR5+CsOtYSLzOrHTUkrCns9qs6JuW4=",
  "js/category-slots.js": "sha256-h2k6BbrGbTG6vBiDZ9fcLLeLVJnB02VpCjRVsHF5n6U=",
  "js/order-goals.js": "sha256-g6ThdjiY7TStYjs9w6HuJSvG07mpL6a8aiuoOmSrSkg=",
  "js/batch-registry.js": "sha256-URhrnfL6sq/Lh9rEWMG5Dm2YZOjIHd+0GA1QZDga9aA=",
  "js/content-batches.js": "sha256-RSGomv5B3ffCe88SYdxvdentj5Nt+ZObjMbTqh1n+/Y=",
  "js/learning-batches.js": "sha256-ck3n3b4UmvJsmVaP9/9PwMKwl5n2U8eNleRaunaXjWs=",
  "js/foundation-batches.js": "sha256-f+skiWsNM2PLQMNJg0aK5I4hxeoiCGValmlc1K3fl88=",
  "js/bronze-goals.js": "sha256-bhjSJjHSzSRQridvGGQ+8hOnh/M7NCyYGWr4nbk/qS0=",
  "js/phrase-variants.js": "sha256-WdwWVN5kw5eKXeg/GnNMUEPrz34oIpcBWn9ZW0SsfvQ=",
  "js/accepted-answers.js": "sha256-4U4eRtQlVi+Fo9AATxRvSzCzc2vZKCY9gMB3me6FGpI=",
  "js/independent-cases.js": "sha256-sHZwTqgbD6xtmAMFCGNGsWjrc+BgO3JnsomIho/cvAA=",
  "assets/topics/market.webp": "sha256-wQEhh0Psb4z9EOjo4H6rKKTxrocNVs7Y10+Z5S6Xi4E=",
  "js/camino.js": "sha256-2ws5OzZ21XtA8lSUynVyI0gVqXf64eAdGu7x2JfOo2I=",
  "assets/sounds/camino.mp3": "sha256-WEZaopv2a3N7DqWs+Jvm0P5GGG1kaaPRsZhth+6aSF8=",
  "assets/sounds/calma.mp3": "sha256-pbgxEN5brKaqGdeEBwU6VaFpBkUrMCXISUB56SMLB88=",
  "assets/sounds/carrera.mp3": "sha256-qXLC+zUZ22z2Fpan3AsUAHcxkUSLwI1znwijKvpLICo=",
  "js/curriculum.js": "sha256-kViaU+cW9/vyBbQtPRX3Et8qNcmK+BWt59+9Z2dus2E=",
  "js/unit-path.js": "sha256-jPO3QFRTz/lHZJLEgHbWRK/BOQACrXz4JtIpufLYbWI=",
  "js/notebook-exchange.js": "sha256-22uTB+GaB28X9s5La+uCbmFGAm+cjgFcP1wjc+o1940=",
  "js/feedback.js": "sha256-2yJ5fpt7hqtKD+xZ9iUjbFnFRtsiJtJ8s5tFERzBoXs=",
  "css/feedback.css": "sha256-I5R09/ltoTnjNzl3JwxGils2aj1InAm6eYhK3CTHuKU=",
  "js/adaptive-review.js": "sha256-Ikkik/Vq/F/Fi/MZtJ3PiaTA8FWLfXhxtnqDPvyMFCI=",
  "js/part-practice.js": "sha256-l/LI5Y6rtSHzHPMqePFYxdYoZW/FUfS8lVZ8RV4rIJQ=",
  "js/similar.js": "sha256-scSZXcmaqCbjfHRBL4tj2RTXjmaBdguYaNP/dz0DM/A=",
  "js/word-home.js": "sha256-yDD6qQmX1akFpZTT7AgSZ66EIEFDb+JDQQa+YxWepPo=",
  "js/word-parts.js": "sha256-0MbQWNkVlVGrNYD2JPOc3eGRGlwoVKJ4ZoS7CLvURL4=",
  "js/guided-pass.js": "sha256-wg/3fSDXWD5WhpDbmfz5OVhHlSYKyI6TOKKGPZryPOI=",
  "js/practice-plan.js": "sha256-uRbHCHXUnYvuywyDEfAQUjh7VaW+CA/CPjRzrVPnmE4=",
  "js/answer-parts.js": "sha256-1Sw6AB/wk5mWF5xHhDOFU6qz2NNne2Pc0O1HTi4Tlwg=",
  "js/verb-attribution.js": "sha256-dRTwWdNnwYhNsnmhDsUWfpucL0LSIuEV4bAdvRPVp94=",
  "js/measures.js": "sha256-OeNgndNPTDewouN/ZABT9ej3lO0xojZImY5nLzS2wds=",
  "js/dictionary-forms.js": "sha256-prJaOmXbCTJx219QJZyNvJ6TWl1d9P65FRNzODi0Ky4=",
  "js/metadata-enrichment.js": "sha256-NIoAGQeHrQszcbKNNzOiZF0uwuKzj73OvyLKzGx6y+E=",
  "js/topic-study.js": "sha256-8s4HbyYOQpYPYcQs9v6vcRbnOyDA/usJuM4VCYo/9jk=",
  "js/topic-lobby.js": "sha256-2F63Y8YHyjBkTIDGjpEICb/cWcPeGyosFi6rNBNeq04=",
  "js/topic-view.js": "sha256-FUNZzrHZt9lyf9FtkViaRgddR5aVEeQ8Ftm8A9Xmp7s=",
  "js/connections.js": "sha256-QN9kjQEOFXFqZxDF8KeOOh6YFKQ0LcSbK3/JkWpngaI=",
  "css/connections.css": "sha256-7LbPBehLwKVs18jNKH5jGYSRTTnEEDhc3nr9iD+Lxwc=",
  "js/scenario-progress.js": "sha256-74NyGxsLX1cHF8q8QUJ8jcvopPRs6GlzgfV60MYnyns=",
  "js/dialogue-tasks.js": "sha256-6YEeyHuYjhb0eHQq3F5c+tV8hakjkBaSlj3MKoXUsO0=",
  "js/dialogue-domains.js": "sha256-/fpt9O2BKuvYx50aWBYPwb27Sk93r8yQ6hq/67jxX4Q=",
  "js/scenario-data.js": "sha256-oYgtxZTr5+VT9g75mawHIo0Sm5auN4a69MaQHwezrxk=",
  "js/scenario-engine.js": "sha256-dboNARgmjwGOkESej9gaENSwOu/vCZpys1rjv81PPmE=",
  "css/topic-lobby.css": "sha256-LZUx4yVlTemaotDHJW+TXG2LkjPcob1AV7gvO6Cue/Y=",
  "css/topic-study.css": "sha256-9IoeMFkeVoUa/l/TrproRlP/4b3sagNRSheg2z4tN5M=",
  "js/meeting.js": "sha256-xFvpIW57Y/9JwDseejmC6jyNwJudO9TGKjePp1tcn+E=",
  "js/meeting-engine.js": "sha256-Tf21p9jndxj/Waw2tQIuJNOCNAtMoT5Hlh28Us2mWmM=",
  "js/verb-progress.js": "sha256-0DfL+x7bbdX1llam4CflYEVntkiNoLY18vpWa1u+z50=",
  "js/roulette-recall.js": "sha256-Ug4BuvNxmSKFGFkvpTSMcpUcu8c0Hms1SQs+lt8lCUk=",
  "js/verb-wall.js": "sha256-uHk9yzpTG3pzD4e19Kl8c/sN9eG6TMO8SSSvLCD3c00=",
  "js/verb-start.js": "sha256-hPmSEuxQE9QSKxUffS9jFjPXAFQiGSEdm+R1SZq6XaI=",
  "js/related-books.js": "sha256-MTHUwrpQ0UDn8avynbxhf/7jLnRTpLZ+TC8K5Yf9Ez4=",
  "js/verb-prep.js": "sha256-qItjYCq5JbXUXNRnFhM24VpZeecamvGJlbvE4Cx5vJE=",
  "js/sense-context.js": "sha256-lMAgEUZ6XSRE/gvj8HFOeBKEW4wSjhKHL/WpA7QCGxU=",
  "js/sentence-memory.js": "sha256-2Yk4P17kDDJmbfyz9sOLVzANo8hfNBIj4rca3UE1uE8=",
  "js/sentence-terms.js": "sha256-DxUOMRw9P9szRlt0gFKP/NM10JSRAzItcyrfx0PcuHA=",
  "js/journey-data.js": "sha256-m5jGJotCGC56I/y5uCY/yzcTnYvq8NuEzi3sDZQmg2E=",
  "js/journey.js": "sha256-ga/ABOCvTeQx9OEXlyFVRY7clUIQvnefnz3XfdSMUJo=",
  "js/journey-ui.js": "sha256-0zFZtMofDhsFkJOsb/iBggTtHkR2CZ/xqGorJu8997U=",
  "css/journey.css": "sha256-cJkHL7DilqCP8eGuOGL50y+Uia2GtLpBq7yQLGiycCY=",
  "js/coach.js": "sha256-E1Zh9jYvU6KAr+zOoJk8GPZg396v1bBox9hQf+omGlk=",
  "js/coach-ui.js": "sha256-wvqzXCiKQd5hJkiVbnOGLT8aWEHFm/LEZsOJJEhvGKQ=",
  "js/blocks.js": "sha256-AaHE1E1KFDatYB3ryX6+uYoshXCqlK1rDV+GxUM9Tr8=",
  "css/coach.css": "sha256-518daqyrL/kw6HDRwCvbxVl7/5af2Shr1aDVYJM1A8Q=",
  "js/path.js": "sha256-kQ33C2VjKYwh0xEe1/rLWoyui31wn0I874HhwEkLMzo=",
  "js/path-ui.js": "sha256-D/nLbPjI5E4VixntZB19vjorbNnYJztQC7MlDl6ksqA=",
  "css/path.css": "sha256-KlPOqkBac1ki7IHwA2lMV/lv7r6utACShOycwqzznNA=",
  "js/grammar-context.js": "sha256-7FOkQv0s1m1fU1CQzUrvyfrAGOPHsHU+j9JqVhx++2M=",
  "js/grammar-memory.js": "sha256-dV6R0hlrv5dIekNP83IxlxONv3hsMcgszpJtfvgmMHE=",
  "js/grammar-drills.js": "sha256-UycTkOM7WmK+knq3LXjc/NTyesv8JSK2Fojr8Swo9xQ=",
  "js/grammar-menu.js": "sha256-BPDmpbFLvZYvyCReqf69Jns3x9+ER/LvwLuseDvwdow=",
  "js/grammar-evidence.js": "sha256-GwZfC7xwN1JL5sj9e4diZ1B5ARmbuGQ/iM0EXHjgWfA=",
  "js/grammar-use.js": "sha256-3g9ZapZIIjfkoKKpaMhdCdJgdb8w46MrnO5uHVzE2Ws=",
  "js/grammar-order.js": "sha256-JI04uR2ZObReNSRwVbpI0ZB/k1LdAaWDMJIACgkndMs=",
  "js/rule-session.js": "sha256-eWJ5CDjfhH/ueeKJ6OJ6U6/u2o4wA30trav/d2l7ONk=",
  "js/grammar-patterns.js": "sha256-+/HNTbmCWAUMNQKCj1WEh9VhRDAML6jRejLev4EHKxU=",
  "js/rule-words.js": "sha256-V677/jRtMOYHs/sBHw0DZLwS2kIiK0rn/l1jqWTPSfk=",
  "js/rules.js": "sha256-uXy3TbuaudE0XgN4lL9pzm1UDH8jauM8csqz7QvY0R0=",
  "js/rule-engine.js": "sha256-3azqfuNdkL1kIVY3CpB8pYgK6a86lP+XA07OPMwTDDg=",
  "js/rule-links.js": "sha256-Cg8birmcndG4zu2b5YzHHDUnsn2w7v4bPyGrHoZ50DI=",
  "js/rule-data.js": "sha256-UCbT6dbN3cmb8SSQRKhD3zUfYvRAHfPPd5sUlWju1MQ=",
  "css/rules.css": "sha256-kTXgGYuMiDxR2N/oWAEp6U0aUS+B2BUCyM6DtgP5MRE=",
  "js/intent.js": "sha256-LFKAnzDTe+IddGHz0PCvKTqdVJrYHfN22J7+gC1grAU=",
  "js/intent-data.js": "sha256-ngQ2YXFbO/bXcjxzfDG2ps5+99o3t8kzSiu5AP+PQTc=",
  "css/choices.css": "sha256-SfYXQOpTB8etdEHKC0Vz6hlK0kFYqPxdwQxrk+S2laY=",
  "js/choices.js": "sha256-+6KWS/dxiEw09tCGK5QudHbY7+ieHydraEpYRifJW5E=",
  "js/word-lesson.js": "sha256-IR/TdB+jGLNytLtbnyQZ5bmHChCBY0SjLsQxaC26LRU=",
  "js/word-cue.js": "sha256-IyPga4OOHRIwkLj44Kv5Jdp6jT47tyzrzPkrCW2a9SM=",
  "js/example-rotation.js": "sha256-WHBPGMbPwSPxXy45BTmZSfP9TmIfUKojvXQ/tjp0VNk=",
  "js/rounds.js": "sha256-Vdw1pZFO49NeFtOnitRMNNwNk8FYnRlY4egdKe8SbS0=",
  "js/next-step.js": "sha256-+P1WfWqlMrqb6a+kAx2IyAaeTwe1BcQagUHVptn050M=",
  "js/placement.js": "sha256-WOPAEdrnh3/6tsy41L5glMG62JRnWTkPnxXXg6c/buU=",
  "js/placement-plan.js": "sha256-K15RgbHc4ryDQeJqX9lbk+acuxSLWdcAyKHIhu6rMW8=",
  "css/placement.css": "sha256-tBUA2jj1wbJ4GycnSHr5fb47WAay8u+ATTJs/dEJOVg=",
  "css/pace.css": "sha256-fqPU0LiClCrSR0x5a3B/99joDlsykHVbuKeTI9VYJ7k=",
  "js/trials.js": "sha256-KpLnfQsCOfzxhYDsQr4RZ9sjOoAEF42Lbc8yhcLV8Qo=",
  "assets/topics/hike.webp": "sha256-p5Ol1P4g7F5uJTTd09uUfeXri7qteEl3RcG4VsitAbo=",
  "assets/topics/meet.webp": "sha256-2iS4Z7sd6XZvjU9/JOPBgHCq+HWGlZbYhn4LAVe4PAU=",
  "assets/sounds/cheers/good.wav": "sha256-Gmy3YT84XQOPwDA/AkV6EzHN7aHDTqJX8MqxRLVE6ew=",
  "assets/sounds/cheers/great.wav": "sha256-JlgI2jvkJlbiGJ4vrdbN4UvOIoefkCVYtReMyHytXpQ=",
  "assets/sounds/cheers/super.wav": "sha256-IGBwbRzZRHkGhFThmdM2s/XkGREKD0j2Wd9pbVY62hM=",
  "assets/sounds/cheers/perfect.wav": "sha256-iU2wPhFcJAeDeGgAaBU00znBZwPnK9znG5t49kVslQc=",
  "assets/sounds/cheers/good.ogg": "sha256-yXoEKmRDF/vEDsoukdiFSlzluW+6fVc/2U3WnJaM1ig=",
  "assets/sounds/cheers/great.ogg": "sha256-7U8insdx+BLFpFr58HSEv+QkQfcocK+kWpA+DcQ0ukE=",
  "assets/sounds/cheers/super.ogg": "sha256-Jl8fYhAz5fvOxf1N0QNURBJu37qYXHzGIi1Tqz2+zwM=",
  "assets/sounds/cheers/perfect.ogg": "sha256-AyWIPTvOjKVVK4rnfCW0P725idqwEtvsFowp/YXRKKI=",
  "assets/sounds/cheers/congratulation.wav": "sha256-Hfei9UVUlSrfclapHAcAcEhNtdps0LZty+i3gppyMQk=",
  "assets/sounds/cheers/awesome.wav": "sha256-z7XWuTLEGD1BmWC4fy/PMrGTtTpMqghis/BEmWS+Q0o=",
  "assets/sounds/cheers/congratulation.ogg": "sha256-Ozt0eQPrQOeg5p7avfWNg+7KXEsSV9F4LAYPyYKt0aE=",
  "assets/sounds/cheers/awesome.ogg": "sha256-CtybdPa6xQbco34wxvvYHWTTmHYYBFz4fjVlVyAK5s0=",
  "assets/sounds/cheers/CREDITS.txt": "sha256-zs3yopDkdQiziGMTNcboDIjIb7CO3tu1t9mC32tZafo=",
  "assets/sounds/cheers/COPYING.txt": "sha256-OXLcl0T2SZ8Pmy2/dmlvKuetivmyPd5m1q+Gyd+zaYY=",
  "js/study-cards.js": "sha256-jjnrdRmxJ/5l9rJWxjpX8oW/FJsKl29m2q9db7OPMKo=",
  "js/memory.js": "sha256-qsa/VBdKiGQvcNctK5AhHFOL9uGEEw6MYBZg+FhZjWQ=",
  "js/memory-ui.js": "sha256-lowlkRCBQdGGiEHJILw93temtYtXr+siUxaLGHLSSW8=",
  "js/word-start.js": "sha256-oeC4+irk2uuA7mmvKlxCUa512w2YV58EejACE9jQYMQ=",
  "js/word-start-ui.js": "sha256-FTK1wOIj8H86k1+r5UymfGVZQkEuKbUfXhBy0urtHA0=",
  "css/memory.css": "sha256-EzQDTwlugIaav+Mdel0rjMPKej1giuoYrib08SP31tg=",
  "js/verb-roster.js": "sha256-NMT2tUIzTYqotF2Z+qzUOP0gNGCEHKN2EgBX/OJjcQU=",
  "js/extra-verbs.js": "sha256-T4hgt6GkbCBo9Ci4Yqy4dmoLJAKqbTbRcyZuma5m1i4=",
  "js/extra-verb-data.js": "sha256-CU6tw0rItmizt7C28I1o/klNkfrm6R/POrrqrGx+4yQ=",
  "js/daily.js": "sha256-xEwruvfHqEz0miD22sP9eVJDREyj8nbOX0MLOzEwjm0=",
  "assets/topics/daily.webp": "sha256-7ue73mZCiWifUbOh1eA8rZ0D3xR8EqeJ4pjrHwFnWN8=",
  "js/quantities.js": "sha256-DXCSpn02RxK6gv3rkWUwElQBx77clRZ9O0aT8ikgCec=",
  "assets/topics/quantities.webp": "sha256-eu1TIxOblPyqbKZq5992ql1gyKJng6gtMMUhur2algw=",
  "css/pronunciation.css": "sha256-VyVM0xTqFgglSxsyYoZ3nZdrw8Z4w7yOKfUFtQe1V18=",
  "js/pronunciation.js": "sha256-dWgn5MriHtjTA9HnZF4gmzQ5UictBTL1QamMABeoQQw=",
  "js/articulation.js": "sha256-q7e/BRfYfdOZeX1M+RqEmTb+JIXUTG5t/KiEvVRpdtQ=",
  "js/voice-mirror.js": "sha256-QZtxnx2l6fyh2+NBScrlmg6F3wLrY/mRxp/urEpZoZg=",
  "assets/sounds/rr/ara.wav": "sha256-+n9FDbTaDvchAzzW5/gN6GDzttbAanpp8YWQEc91aSY=",
  "assets/sounds/rr/arra.wav": "sha256-l77gqd1U7+RAnNNxt4tt0HCefeDZdYG4Y7C3R4xk2sU=",
  "assets/sounds/rr/pero.wav": "sha256-vKCmzxjUYohN8LdAaf/tKS5nLVQSty+9Y3dDWLvIGns=",
  "assets/sounds/rr/perro.wav": "sha256-okXmDV1kJJbdwaGBfb3qUCW/OhtJMZz+j8do4m/bGgs=",
  "assets/sounds/rr/caro.wav": "sha256-9awR05yVoJgNw1XGjSxGqMzBhA6j6kVp+Z46sc1920k=",
  "assets/sounds/rr/carro.wav": "sha256-EwaltMr9YBpEMNfeWLwHTiR7c4b5rkWOdH3EpmxmGug=",
  "js/time-data.js": "sha256-VifO4VYWcsUMMxoUm2smWVTNptJSezCn73qtAK4y/bg=",
  "assets/topics/time.webp": "sha256-AC2AYcpkYgNeCxiuNPBktAZg4Iy0us1d5k4cim9ecTM=",
  "js/group-practice.js": "sha256-nsUK5NsAYE/WScCXVE55ma93MKfvadtTqM7G6QzZLqM=",
  "js/dictionary-gender.js": "sha256-DItxsdKds2OpSioabJYdpS1QizmbrI3/Er/4ZyrfTiU=",
  "js/word-hints.js": "sha256-hVdqUfTnyrwHVeUL3URfWUlHbNM7kwr3J48e1wZuQgQ=",
  "css/word-hints.css": "sha256-t4rcbCbRDWLKE/99VtcdFs0uijnoyFY9oO4sjkzzuWE=",
  "js/lookup.js": "sha256-jx8+qM1xwPf1k/EdEduAg9Z4A5UmHc0v6F4+nucb6UA=",
  "js/lookup-index.js": "sha256-2Bx4Ep86iFkXwodoL1CB8ZKrh6WRbyKvVN2fQHIwybM=",
  "css/lookup.css": "sha256-b2QO8UF1ckQpBnVcgD4AFwSvNiABjULdSfcvUDZR88g=",
  "js/social.js": "sha256-Ik1y/jb+QWt9YyaTWlBLCG1RaPa8jOVGhnSDLphqJY8=",
  "js/social-data.js": "sha256-OfZx+BKz+zIydHFa4+UFvmikdtEbrFIXkZYfrwSFh+A=",
  "js/trip-sections.js": "sha256-4shWbn8r9EuSs12/SzdOQ7M0MEa7trhwtREwCVaSCkQ=",
  "js/trip-plan.js": "sha256-6grlVIetl7vW8f1+zNcqPpRW1+fkATxVWl1G6sD8KLo=",
  "js/trip-ui.js": "sha256-W65haQTigdQYvXkZxUXyu9d3HlvqB9jS1mt7YAitiws=",
  "js/objective-evidence.js": "sha256-JDSOaiaoCR6buHD6XYZtlPTjdXhSLstg8SksCZZMea4=",
  "css/daily-goal.css": "sha256-gHjfx2TNT2E7WEVkcKlwjvfwAEr4U3dJtnnfkS+HyYU=",
  "js/word-evidence.js": "sha256-2zPL1VpJ6e4EBj+82IYUgtsuduhUvaVwjzq6P0aBmtU=",
  "js/goal-calendar.js": "sha256-Xh5GlhZHrRGQX1uDXXGQgcO5EnO7z3MmjVZern0mEUQ=",
  "js/goal-words.js": "sha256-NMATsmY2zOWLBTMaMiQ5R76tyNaj3MMsrnvuxy8VtOA=",
  "js/goal-ui.js": "sha256-M77rVi6uUI8l/Vrw5FgFi3m8cmD4RAMBechy0QTpVMw=",
  "css/rumbo.css": "sha256-84tk57NqXDNoYFsbSywacyIdQf8y47y0Oz+C/CQjB80=",
  "assets/rumbo.webp": "sha256-8AboGjgS+t4zhm3CpPELZBLyRmN/7H/fIicC+W994nI=",
  "css/drill.css": "sha256-YjqL6ZhrOIg7APVkSVFJxANKawupnJLkAB3wNubArOs=",
  "css/verb-filters.css": "sha256-oIdoQtPTknbnEwoIZb/IHucrKugLu1YmZYs4YqrQ5kI=",
  "css/mosaico.css": "sha256-+mI9exq0KR0UEfFBSGQpAjBpd4y/MZpM+lmrj397XgY=",
  "js/mark-cycle.js": "sha256-HsBBDcC8cCdL0ijdaxboiz5HnVUcglkRfhSbqAFetuo=",
  "js/known.js": "sha256-FJj+Ns/f8ZszXszNlDsTS4dX/pq/lJcS10Kzey+AhX8=",
  "js/frequency.js": "sha256-L066fDtQK2pzqp9rzdUjGM0rhCBrzlpRypSQefrwU2U=",
  "js/frequency-data.js": "sha256-qkHYdDLcuCuYH5I9EN9dmIS60q3DCSokJD3RBJJDoV4=",
  "js/prompt-gloss.js": "sha256-5dUmXatGXlaNGuI9whoBqFjYEnRG3UGS+krKc7zQkIg=",
  "js/topic-art.js": "sha256-e0mxH+U9OZxP5O0djNNoKlnYiv9dIC1XvcN8iJ2eKxQ=",
  "js/venue-lines.js": "sha256-6RC75MY2um8kd9vmifGsy4xzt+9MAGK/Kl2GVkxjl/E=",
  "js/transfer.js": "sha256-wxy2PZJEHCBDZwoapbaOZrppIWAOvQphlEtH76M+qV0=",
  "js/filter-menu.js": "sha256-jZezU62v2Hoe4/9YN1EnVOwcAdVdK6BvpcShjfvHMoA=",
  "js/verb-filters.js": "sha256-0d52HdpjgywkGLUnQHsc6CtCAuqKE4xuosvOmDUFDSA=",
  "assets/topics/agreement.webp": "sha256-WT/F39RgRUwQaJuquwQtis+qXdKfruTzAGvHio5LgXE=",
  "assets/topics/animals.webp": "sha256-/IHY0TPPv+Z6OAUaTdg8ShunzB9M6Q6jJyEMAtaoxCI=",
  "assets/topics/body.webp": "sha256-Fz7DclnLp94vmBbnUid3exjWwz7whHn2/8bJdEDsZcM=",
  "assets/topics/bridge.webp": "sha256-HchNckUmUvO+L3FDoxFbvAeaa6gBZVnMOdnSOUe5JAs=",
  "assets/topics/clock.webp": "sha256-tp9rvsObAh1FyplmfA/tUo62y15cUScKiD5OXP23sQA=",
  "assets/topics/colombia.webp": "sha256-Vio39imTTJsh2yan44MT2I7TzEBkD29onyX8lwNgInE=",
  "assets/topics/colors.webp": "sha256-tG58EzO3kgKEu8DXYe/xkDha8apigp1AOYaKPEEmZxM=",
  "assets/topics/friends.webp": "sha256-3Ra9V9TX/f78Hefol599RSmYgyVUSEv+CTIWHCikWWY=",
  "assets/topics/group-run.webp": "sha256-GdEJ6pP+hVjLc/oY+bDhyBGICdKN6IDBW5pTnW8x+B0=",
  "assets/topics/landscape.webp": "sha256-JyiCM8fn78VRgECZlXjI8QSMknSiahaSdjwAga2ogWE=",
  "assets/topics/link.webp": "sha256-W4c+niZhM0UnJjZFXlAGS7T4aHmdDpJ4KNE3NqFWRwI=",
  "assets/topics/motion.webp": "sha256-XSO+0ZJ+r1NNkSsTu5QVAdoBzNH4PAxEiwTZ+CyW7nY=",
  "assets/topics/objects.webp": "sha256-tFetYAGjSwkM8JnwU5BlIOzkZF7pn2GP2OWsCrsrf8E=",
  "assets/topics/outdoors.webp": "sha256-tW5c6FtC383UjR7MdBCXmYnEduXxHnh0jOH7vGunCiE=",
  "assets/topics/people.webp": "sha256-XE/4I/tydqslqX6cjU9G8qi3SzLp95rSNSBUhaU6QBs=",
  "assets/topics/pronouns.webp": "sha256-QpvYX/V96HhXOPY2xS88sndeHr+W43V6g/saRST3Wcc=",
  "assets/topics/questions.webp": "sha256-b0vrUG8D2XAaXXTyuexsx2X557oWsJx1Ha4MS7d+lz8=",
  "assets/topics/restaurant.webp": "sha256-fK9vb0zpG5dBZPVXI/cc/8yHyTAj1kcJ+dNFfT3E2lg=",
  "assets/topics/speed.webp": "sha256-rDWYagH3bxK6i64b4JUWLxmPsxpqjZjqY/KeAELK38k=",
  "assets/topics/tastes.webp": "sha256-eI0tlOZEHJpgWy/bHH+lALJ2oynmZp1zDyT4RBxr/20=",
  "assets/topics/verbs.webp": "sha256-UUV5RXbMMNtfSkLz58hpC0bwTXoTXAfPzhXHDTTiGvA=",
  "assets/topics/wish.webp": "sha256-DlG2grsID4/ypb85chP6j+9yjoaDUTNXaegyRf4htOQ=",
  "assets/topics/writing.webp": "sha256-69FFfkdpRI3Fo3W4UgyHKbLZ/gDoavb98RKGqERe5nk=",
  "js/advance.js": "sha256-EWI3yxJRgNKldif2zT+o5hYExuu06eQqyAl1gJaWcV8=",
  "css/advance.css": "sha256-TQmtxmnLwjp7j0aoNdpyUl+yzSdRfdUc2mtxbIebGOc=",
  "css/impulso.css": "sha256-+Q6Ho5DS/tzl5rUWGF/kj0sDEbeXzBS6wSE9KkVmQmw=",
  "js/mistakes.js": "sha256-Vx6J7jSUzadxfcK9ejMXD1WpGTJJEnb0qHwl0QkRPzU=",
  "js/topics.js": "sha256-qb0KZ/z1LFQy6X5J+ETb7ye1TOHhqR83ZvbTW75pBVE=",
  "js/levels.js": "sha256-E26UxS7731ZWE/QgYyMKwcWibCa5t5//aCwOnjDFKiw=",
  "js/flow-feedback.js": "sha256-PO9NUMU3KBnHiTjNOE8WnUrqI/oNtYhZUxSlAw+o5nk=",
  "js/flow.js": "sha256-YWF/CMzs58wn8ZNlApq9RtO+ClNDPH0divxu0NSHo1I=",
  "js/flow-controls.js": "sha256-p/YO083+vAUcaeONgbKlN5iNo19Nkmao18W+d/jnbOM=",
  "js/frames.js": "sha256-WRXh6FI6XilmyqKH1qJaDMvOxtPk7z3X8GrYywEKLvk=",
  "js/exchange.js": "sha256-B2g/v4fKliazkDwPbQCGctbPAsQXuyKugEDuFeMgMhY=",
  "js/exchange-ui.js": "sha256-GVuIXK+ZcxWJmMktSxYYsnHufpp0EYmg2vpWp+ahnzw=",
  "css/flow.css": "sha256-lS4fF3oA5zuA2N5fSvCJY+U+BL7SdOPFBCWjsOyHScg=",
  "css/exchange.css": "sha256-vS2Hkbx0CkBXkeROMN5tgxDW5kyZMeJHWBWY9rLu1Xo=",
  "js/target-kind.js": "sha256-MfkDN4fg9w4cu4h90wNbTuUWvSOegG88ieqF7DyVvFA=",
  "js/playback.js": "sha256-N/ETSYtIB/W1IDs4/EX0/hmwIbDkuyHSMAnFKi42p8Y=",
  "js/repairs.js": "sha256-snnOkLaypb0DRF8MwKH5A+u8gJpPyfWyW6rizq/HCao=",
  "js/correction.js": "sha256-i0Aw25dWkWYeuEyzcboDtmGxpGV6x20lB27TZCtomc0=",
  "js/gloss.js": "sha256-ZGanzk/yaXz5XWqjW7V5C8WS3q4NoFcDrV1m8H5IZoc=",
  "js/quick-settings.js": "sha256-9qqxylFEkBQbjIGdNqZSBzLTX1jzbg5Vr2xgB9anl1c=",
  "css/correction.css": "sha256-JNq0X0CrPs/JLMISCf36UrCCgySSc12jEYG1QKT1ETM=",
  "css/gloss.css": "sha256-8QNBsznBwZ81LH5zJSB5Ts794728uTFJoVoL+ZODXm4=",
  "css/quick-settings.css": "sha256-0Ua2peidvWkm8u6j+D/PR0IFbJUjxw+GgjwkuF++IEw=",
  "assets/pair.webp": "sha256-lmqtdcK0iZTzYS6Zap5jhrgp3vhnKv1EPaU67QlUaL4=",
  "assets/lift.webp": "sha256-QD5PW+WFiVsbwUm9CdTCyGI16sbtTf3Z9SVc36ZV4yg=",
  "css/lift.css": "sha256-LPApCVCqfkTChCqTDUW9KdpgyupLAfu8ft05LdxqHF4=",
  "js/introduce.js": "sha256-REja5yKBQuA+qj3cF2sJuiKHYdoSzPkO9BnOtgsVmfg=",
  "js/free.js": "sha256-TsNeFj4JRtZGarnLjKyMeM3oUJ4s1edi+fni2uAYNw4=",
  "js/bilan.js": "sha256-ur2DI1fnxarye4XKOLeFqBn0PbYuEs5JSkjuslRd34w=",
  "js/free-data.js": "sha256-LEHXSRrq4nBtJ+czQwlw2h8zmlO98dn3uWj80t213Vk=",
  "js/free-engine.js": "sha256-0asS0TzZzo0NncSgQeTTVQ4a2Ibm1mEDaVVUO07LmFo=",
  "js/sprint-plan.js": "sha256-/d/toTRu4Ffy+30kezmQQz6NUPeETsqqjQed+KXhXFg=",
  "css/free.css": "sha256-7DXD3SNgS5OHQcLLXuEsV0/jil83x3OSudoQAJnSUKs=",
  "assets/topics/run.webp": "sha256-EfFXGTpdxB+L6NUFxDceGxH/vISNSd25/AFOpNfZR7E=",
  "assets/topics/feel.webp": "sha256-c7FWl+7Rn1hhS83prA3Kss+Ufa1DWS8B4Q0nlewiA1w=",
  "assets/topics/coffee.webp": "sha256-igNxsL10wHCVyuqTnzIAbzbMDG6olEPDuGMsGJQ5lxQ=",
  "assets/terrain.webp": "sha256-Qy+XwlRNrSjbnu/io3rt5tpf3FgUZRWZyG+RaIg38hg=",
  "assets/cities/bogota.webp": "sha256-AZ8KXM8aKFNfEQg6/kz9oMkdNgLuMlhWfpaAKE7QDnY=",
  "assets/cities/bus.webp": "sha256-uagVkH3M3oQ2XH8MrqiqW76xW3FLqWrQUzkUHK2hvD4=",
  "assets/cities/cafe.webp": "sha256-2nf8X3ycKvErOzyJx1notUDsZEltTNJIrJevq1GX098=",
  "assets/cities/cali.webp": "sha256-V4GH4yPhJOXeDui/9sat8lU35Ri+Dx7vBml1daUaid8=",
  "assets/cities/cartagena.webp": "sha256-WCnMmQtElERcewKThC0M86TLZ7ETnR+5NXes38j8X2k=",
  "assets/cities/gym.webp": "sha256-m31IzqzZzJq1i44Le5VejYdjOtIDhUyGNWxt1yW2jeM=",
  "assets/cities/leticia.webp": "sha256-FO7ASSmnrVm9h0Oo8eSHWyh9HSvNShavYQ2fAZp6kqU=",
  "assets/cities/medellin.webp": "sha256-4vAhedaHQSiwDjoxS8XI55S/E7J9W3QN1uZc7UlKdNg=",
  "assets/cities/salento.webp": "sha256-UVuJ+df8q5whfQ3S4VcbiIktkhWk1fqZOJsdHj32F0c=",
  "assets/cities/salsa.webp": "sha256-xfAwX84Je9b8KXgW2q0DkfGCunpbyUbfTXi4wLZ28rA=",
  "js/notebook.js": "sha256-cvBxYJR2eAAQnLtWOl57YEg2lPpS8+AbP8p6bz+KA0I=",
  "js/library.js": "sha256-93Vghzjp/4v3st8GN8uYNIYBAYPsn+BBfWXjtvP68p0=",
  "js/notebook-ui.js": "sha256-YFGjGIYjyan3v9tO9xgN0RwXY5BOAFPGAZs0+x2eCBw=",
  "css/notebook.css": "sha256-H/NXddTFW0ck6DjCDXb/iJHIWkcdTN5lXmKBcugJkDU=",
  "js/dictionary.js": "sha256-qzfCYQc3Osd6Nj4H9M7D6Du1czdRtSKjv7k7w9VYBrI=",
  "js/dictionary-data.js": "sha256-BC8xJ3P5amjz9eLLQWyF52tPumHcx9z/J5fPcpAbyr0=",
  "assets/symbols.svg": "sha256-yp+pstqLLCOKcvyhPeN5UBuMCqcO4TFFlFPCK4zDog0=",
  "vendor/phosphor.LICENSE": "sha256-tbHx2hEtGOohR97P1I3cG/K1rrbCZTgVeTQOlbFaK7I=",
  "css/search.css": "sha256-GjAWZ5I7FtYKCB5T1jbqN0RNIEqlXhE/bEiL36e84zk=",
  "js/search.js": "sha256-GzuAtKncoBf9Oj4cYpFABsATRy7O38IMJqrrrH/VA0s=",
  "js/search-index.js": "sha256-Cuts8jeeN11b98BliWcPMSDEBS2oV/mb9faCkuKHENs=",
  "js/nature.js": "sha256-XIctwKE8bPhjBqpamgEvovpdZLBp5St/EmGvUhO+1do=",
  "js/taxonomy.js": "sha256-QFm3aXKdg4dKrebZcru/63v9e1qyFhQVDJ6WJKh29kI=",
  "js/route-plan.js": "sha256-RvkLIqo/DeDBNxyQwpi1xrjknFNm9FQCGObihrO5nXE=",
  "js/verb-sheet.js": "sha256-RlE7YPcPCQr8cAVYGWIALqJdchaVnNRieytQa2v0k4k=",
  "css/verb-sheet.css": "sha256-6Z2QwAyxVpdRb+RBcBn+jhgWOdaKzQKusEbIGawm5+s=",
  "js/lesson.js": "sha256-mfecyL9C9ZPtjgbqztJleqKCIJKIXf8lcTeI+o9D9D4=",
  "js/catalog.js": "sha256-qhzzm0JabzJ2ZaN/AL2bCOqf9Q5dXezIXcQGGi6kROM=",
  "js/review.js": "sha256-Mt0qQR6yWvOIut5ORpB6raEBEiqVOodqAroYEhVi47o=",
  "js/learning-policy.js": "sha256-MkcdLuY2YerdSFXvXlzCMp2nIxnU9mcfVW/3aLpLYpQ=",
  "js/learning-settings.js": "sha256-9KOcRyy/sq05GWrMdMSBnrEGIQJRkz1YkTv2g9sAjYY=",
  "js/recall.js": "sha256-zE5NED0b5NyXaodlFXNCR2OPvJMA9REaNSmhQwnR/7Q=",
  "css/recall.css": "sha256-v8FPdq7dnZDWZIKPf/DKNu4x6j6+BHt64kw1DbwytVc=",
  "assets/cafe.webp": "sha256-qvsrosY4ky8jliJWesw7+9oLU7ZlBuwm+eI3X79CdHs=",
  "assets/bus.webp": "sha256-sCUhVlx6qcXMP0UaIYj0xJVRsVGoXzgrnbr9RKZ/4iM=",
  "assets/salsa.webp": "sha256-uffyU/X2Nj/QRX1JdhzG2HLxVtX4x2GSXZjqg9ELYK8=",
  "assets/gym.webp": "sha256-emJvOAdQlsDZg3QCpCAayFAXSvDbBXnl3KlZOoLOLWo=",
  "assets/band.png": "sha256-wJRUXcmUa4r+5tDVxtxi/dbPhgCx5JkN7THTkNKlOBk=",
  "assets/sounds/nylon36.wav": "sha256-DZSF/j4Jpy2q95PJ6Lx/oNlME+RnkcITi24LKLkhDDw=",
  "assets/sounds/nylon40.wav": "sha256-KyqyGc6RmBXOm8v9Hqmj5Sz1BNco4ZWXPewl22Mj7l4=",
  "assets/sounds/nylon45.wav": "sha256-G2J7v07SENQWSO7bYhc8pMBnMMrFNZlUkcrF52gvjtk=",
  "assets/sounds/nylon48.wav": "sha256-vMVIvwaH/K+areZoqcAplN3AjwH+sj5lD4r8aLpC7Q8=",
  "assets/sounds/nylon53.wav": "sha256-WPFUIMXN2Ze+S6b2URTWf+JFNNovmcNhDQ3JG49nZ1w=",
  "assets/sounds/nylon60.wav": "sha256-Zr0H9CuZJ4VyHehjJ9ugEfKJIAQ0hX+2IoGJrJW5G2w=",
  "assets/sounds/nylon64.wav": "sha256-LPrDeZybcgyr46/dEM8qtN3IBKzR9vDfGE2iSbhKsk4=",
  "assets/sounds/nylon67.wav": "sha256-FQYFMNmu1IVsJAbFa4G9fxerwHAdFuopQXfeK3KKL6I=",
  "assets/sounds/nylon72.wav": "sha256-C7OU9EJbCsqIVmRvIwux/+1cpdfHtpA1tve0wLqlhWQ=",
  "assets/sounds/nylon76.wav": "sha256-WWHyd6tGL1kom95LA2OUhUOvhS2KI0DDC4honrK4Cv0=",
  "assets/sounds/nylon79.wav": "sha256-SmS21gbef8bmCrk57Tjx/6QsYR314rxwWCgfxVrcjKw=",
  "vendor/nunito.woff2": "sha256-ujREUeqyWyF6FlNjsZggSKXlgwoNrzZXeXOVWgTKx5M=",
  "vendor/baloo-2.woff2": "sha256-JvtGENS8l20lhMoV5mwRRl28HyZ6ENymaPyzCA3+WcE=",
  "vendor/three.LICENSE": "sha256-hS4OhpkWm/n2/ca9o+aC0HjcvHOLXTPnTfWUchv/Jx0=",
  "vendor/nunito.LICENSE": "sha256-QJkb+gKsYgquFtxSfzxHdlol5D8nDUwwHuarZjqNkBU=",
  "vendor/baloo-2.LICENSE": "sha256-Jz1LtNMNf3ARrfoR7oWLHXCmsflMronm+iYe2PG4g5o=",
  "js/voice-input.js": "sha256-V/Y857tU8Y0/KsBUiw96ZbWmYyGbJECo9HS2NQwzoZA=",
  "js/drill.js": "sha256-S4+X1w2661nyP6T/NglI/n/MVXxXjcgMcAuFQKIOoNc=",
  "js/verb-round.js": "sha256-Y6tjsDvH8L70/octx+97EWiBLY1rAXa+jFwe2W59Mqg=",
  "js/rewards.js": "sha256-vBZe/TNRIhTFnVv9WVM5R5eSvm1/7ihV2jBiLDliNm0=",
  "css/aventura.css": "sha256-5nB6gMFrQfLoNFC6AWN6qbjOrF6d+YJmEGab26gQvXM=",
  "css/voice-input.css": "sha256-Eu2xIYIzjD+LaPSOYLf+4fl+VtBCDVKh1V9B2Ipnt/A=",
  "assets/cup.png": "sha256-p075W1Bfodse5b3JC4RHjTBqCg4iln0ehBWR8yku1LU=",
  "assets/compass.png": "sha256-sOc1kNFtsUXl8Gbml0WJ71lJ9glGWJOjk8d8483I11E=",
  "assets/colombia.svg": "sha256-CUbpdhp40aPjdwABq1ehLUKayY5jELJSAXPvhkDptJg=",
  "assets/plaza.png": "sha256-ZP9tbM04wFQlonxc30UEJjA6U4KIq2JYh0tuZPDoKCg=",
  "js/situations.js": "sha256-1DFdnj9XM65oDJzy4IW1ivA1+K1eb0rLeaur4pS7Wro=",
  "assets/sounds/clave.wav": "sha256-EdGmYAL7KFscmEAgD8oj9G+uk3xxGVm+jZ+gsFlAfC4=",
  "assets/sounds/conga.wav": "sha256-Lsy/rleBW3Rwxhypg2Cs7m3vAkTnZ+v09q6UBVZ5hAU=",
  "assets/sounds/bongo.wav": "sha256-HkT+HA+X2g3MMtxVEInnEaweGHuqWljEdxVPxN5FCRQ=",
  "assets/sounds/maracas.wav": "sha256-MYKxRAYWtzRKbV9cV7gZt55h0/W9WrwOUPAWMrJORBk=",
  "assets/sounds/muted.wav": "sha256-Q6o6pnLgwXI8AldmKPIYCtwXu3dGXKRngUBnI0Khils=",
  "js/plaza.js": "sha256-3188zvp42LP9k7Ilv7JVqqt6WODC79DDhQ3fkxxC7Ro=",
  "js/contexts.js": "sha256-F73zUMCmuK23funq4GVZUt2JDX80/ecSUD3fddsuJRI=",
  "js/dialogue.js": "sha256-QGz7yt1zNkz/uFrasN1asA3FnlUgYTQ6BVTdDcp08Bs=",
  "js/sprint.js": "sha256-2kwI5LYvcEAgvIC4/8DeWZTfMH21wpmrQv8+qMnHY8Q=",
  "css/plaza.css": "sha256-n1qXaSLC9xdSMW3Ne83s3AW4J7OJUBzZrU1rbGQISII=",
  "css/contexts.css": "sha256-fTkamBLsaCTrNzBtrgIL/6lh4C6d1etZJcPHAK/mpLo=",
  "css/dialogue.css": "sha256-dpt9MGH4tAQht8eC5EXtpyUeuEjwd+OjtQtsdri+K5A=",
  "css/sprint.css": "sha256-6bO4efda6HVJxAU6Lk7NnHcdAaVIpYSv7O6rkdIahZU=",
  "js/cafe.js": "sha256-uAYWJbab5qT8ZWSegGWl0t0wyNObI1xhnWhSawAf5pY=",
  "js/cafe-data.js": "sha256-SwLZpZwrRadYV1pa1MmSn0biIhL+cak0WrpszaG2CHQ=",
  "js/stars.js": "sha256-dRwBHtuOAlvdjdoXEfm/MkI4VLc47+3hi3KhEfYAi2Q=",
  "js/directions.js": "sha256-E4L+qDVfRJ1U/2HzS1LdKeDBB7/kMXZppJnvXTigijw=",
  "js/vocab.js": "sha256-VStA4UjGs052pKKBHvB9nxX8iyw8Q9FvGWOazV4qbhE=",
  "js/word-building.js": "sha256-lD8OCvylkLlcvp2GpKOz7Uw4E3YamXyTroZFC0uPh1U=",
  "css/cafe.css": "sha256-Vo+ZcCAG/qaG+DWXDAh4YuJWzUuu/6f22fRUWDniJpM=",
  "./": "sha256-YEMkrJ/TzqvyJwKuAhrt+QBoLAKo9kwbVh57Z9wzaG0=",
  "index.html": "sha256-YEMkrJ/TzqvyJwKuAhrt+QBoLAKo9kwbVh57Z9wzaG0=",
  "css/style.css": "sha256-0aCmsxCi92cefbOjqRwagQVB7HeOmw/MDcEukAoHVhQ=",
  "js/app.js": "sha256-oFOYj3bttkgKPai/Qi0C21nivg+InfeCekYoj+78+Jk=",
  "js/lexicon.js": "sha256-r0kZLS/5aPcHFJBWX+Dl7khFCUMKxgFskkzE4PcdIkE=",
  "js/grammar-groups.js": "sha256-V+jC097u/mvZxyiOtqLi2uuKHafFuh8msYgJyf/uaIE=",
  "js/lexicon-data.js": "sha256-pbo+q9bR0ApJWingnUJ+uNEfl3/6xvjEqG2BQvchRl0=",
  "js/quiz.js": "sha256-uxF5U1PlXU5mhszBYtK7eTzE6eMwwMFE3vO+jKZ0LyQ=",
  "css/lexicon.css": "sha256-SKqmBCcnwdVC14oek2dF80cLtOpNbfFLu8FwKrQdr8s=",
  "css/quiz.css": "sha256-MVkxhTyiSz3oQ4g2KsrgGFvHPUqvwndjRSfFgQme/mA=",
  "js/course.js": "sha256-udEXfjSYTjSsduLA3gLndGdQM38DZZ3ZpcwpKriIIKs=",
  "js/map.js": "sha256-ZWdK5iHt65klF5ZmJBvfrUscKEYNB8b0Y3NOyQKY9jE=",
  "js/mic.js": "sha256-vldlLKZTtBGconQIQFdZLG2ye1hjEFn5GU3rTSC6rlo=",
  "js/spoken.js": "sha256-fCebFdm/IVPThpE8V3fmXgjaKNvgaAnDakX/Au35uL8=",
  "css/mic.css": "sha256-GSjKa3fiK+eClLbAk2oza69R8MyaYCMc5eyB2ERIybU=",
  "css/map.css": "sha256-/wVaTKTD90HBy4o5+qqbhAtXMayTpVRiOyydB7PeGBU=",
  "js/verbs.js": "sha256-+tzY+mcEjO4bDoA1VtBpwMQoEthzoJQuIsw+EXi+65s=",
  "js/conjugate.js": "sha256-fNL1V7dxjhtXhTTfnBmtT8kvfpwsbOnghZ9vroZVlAA=",
  "js/sentences.js": "sha256-dpwBz4Tdol5i3sYkKzRPOrN2OAHaREPd+I030gAzUf4=",
  "js/store.js": "sha256-0kx2VmyIuS56BPPKE7O9ApGZKmVdzzsm7dJYNowBwBk=",
  "js/audio.js": "sha256-LSqoDhwZpYp+9feH+DRBIXPD5FFS816JSsLSjV3VgoI=",
  "manifest.webmanifest": "sha256-W8WciOcL+RPY5oBZ1upQW0SU7cexmhBmkDydOUwuxzI=",
  "assets/cocora.webp": "sha256-C+lAgvxQPl0Yj8HvSxnJiT5K3Bf8hBKAqKHyHMqByyQ=",
  "js/trip.js": "sha256-nUMGyx5srvqTaIC/HaM9Nx6Me/JtGKmlhiYoHBc45fE=",
  "js/chapters.js": "sha256-eXNAU9D4stJAIZCo6dLA+z6gCi+jcASGzTbQFek7nrA=",
  "js/itinerary.js": "sha256-FC16CUZyarNuschqAPy14Y7oXafUmpn2rTTo/lO922M=",
  "css/itinerary.css": "sha256-YeANjNRYq9wtgJN1W660amqwyhoMymvwJieZzi12K+w=",
  "assets/stop1.webp": "sha256-em/Spx7578DWgidtK03K5cZeXsH89FuliiXnfcYt70Y=",
  "assets/stop2.webp": "sha256-ccwHbb6iFFvscqvaxZOZnpCQYOT97nW6bT7hU6FraUo=",
  "assets/stop3.webp": "sha256-H+8otMJxu7SVJZekoVQyiRWqsUTOaeKdniBdQJoifbU=",
  "assets/stop4.webp": "sha256-46Lec4JOGB23hs3wpgR7oan0KQi2TjRGxhv/bYKZHoQ=",
  "assets/icon.svg": "sha256-Ecr4kK9Oj/5l+4U5hVE15B9D/fnAnFrUy6LV8ozOUwQ=",
  "assets/icon-192.png": "sha256-avCXlQI30GNEpsgPmfbduu1lN+jBM0kQZvXzVqIIQcc=",
  "assets/icon-512.png": "sha256-NFjBEjK398LCF0DGky2CvP6JkoLxolbI0VqQcfhUBik="
};

// CacheStorage belongs to an origin. Isolate other apps and previews on the
// same host, and never serve their responses to this installation.
const prefix='ruleta-v';
const scope=self.registration.scope;
const cacheName=VERSION+'@'+scope;
const files=new Set(FILES.map(path=>new URL(path,scope).href));
const digests=new Map(FILES.map(path=>[new URL(path,scope).href,integrity[path]]));
const requestFor=url=>new Request(url,{
  cache:'reload',credentials:'same-origin',redirect:'error',integrity:digests.get(url)
});

// Check the decoded bytes and the browser's ability to use modules and styles.
// Limit concurrent reads so checking a large course doesn't hold it all in RAM.
async function valid(url,response){
  if(!response || response.status!==200)return false;
  const type=response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if(url.endsWith('.js') && !/^(text|application)\/(java|ecma)script$/.test(type))return false;
  if(url.endsWith('.css') && type!=='text/css')return false;
  if((url===scope || url===index) && type!=='text/html')return false;
  const digest=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
  return 'sha256-'+btoa(String.fromCharCode(...new Uint8Array(digest)))===digests.get(url);
}
const index=new URL('index.html',scope).href;
async function invalid(cache,urls){
  const missing=[];
  const queue=urls.values();
  async function read(){
    for(const url of queue){
      try{if(await valid(url,await cache.match(url)))continue;}catch{}
      missing.push(url);
    }
  }
  await Promise.all(Array.from({length:6},read));
  return missing;
}

// Stage the new course separately. On a slow connection one stale response
// must not force hundreds of unchanged requests on the next launch.
async function stage(cache){
  const previous=(await caches.keys()).find(name=>name!==cacheName &&
    name.startsWith(prefix) && name.endsWith('@'+scope));
  const old=previous && await caches.open(previous);
  const queue=files.values();
  let failure;
  async function copy(url){
    if(old){
      try{
        const response=await old.match(url);
        if(response && await valid(url,response.clone())){
          await cache.put(url,response);
          return;
        }
      }catch(error){
        if(error.name==='QuotaExceededError')throw error;
        // A damaged local file must not prevent fetching a clean replacement.
      }
    }
    for(let attempt=0;attempt<3;attempt++){
      try{
        const request=requestFor(url);
        const target=attempt ? url+'?release='+VERSION+'&retry='+attempt : url;
        const response=await fetch(new Request(target,{
          cache:request.cache,credentials:request.credentials,redirect:request.redirect,
          integrity:request.integrity,signal:AbortSignal.timeout?.(30000)
        }));
        if(!await valid(url,response.clone()))throw new Error('Incomplete Ruleta package');
        await cache.put(url,response);
        return;
      }catch(error){
        if(attempt===2 || error.name==='QuotaExceededError')throw error;
      }
    }
  }
  async function load(){
    for(const url of queue){
      if(failure)return;
      try{await copy(url);}catch(error){failure=error;return;}
    }
  }
  // Wait for every in-flight write before discarding a failed staging cache.
  await Promise.all(Array.from({length:6},load));
  if(failure)throw failure;
  if((await invalid(cache,files)).length)throw new Error('Incomplete Ruleta package');
}

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    try{await stage(cache);}
    catch(error){
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await self.clients.claim();
    for(const name of await caches.keys()){
      if(name===cacheName || !name.startsWith(prefix))continue;
      const legacy=/^\d+\.\d+\.\d+$/.test(name.slice(prefix.length));
      if(name.endsWith('@'+scope) || (legacy && await caches.match(scope,{cacheName:name}))){
        await caches.delete(name);
      }
    }
  })());
});

async function inspect(repair,verify){
  const cache=await caches.open(cacheName);
  const present=new Set((await cache.keys()).map(r=>r.url));
  const missing=verify || repair ? await invalid(cache,files) : [...files].filter(url=>!present.has(url));
  if(repair && missing.length){
    await cache.addAll(missing.map(requestFor));
    return inspect(false,true);
  }
  return {version:VERSION.slice(prefix.length),total:files.size,missing:missing.length};
}
self.addEventListener('message',event=>{
  const port=event.ports[0];
  if(!port || event.data?.type!=='ruleta-offline')return;
  event.waitUntil(inspect(event.data.repair===true,event.data.verify===true).then(
    status=>port.postMessage(status),()=>port.postMessage({error:true})
  ));
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  url.search='';
  url.hash='';
  if(!files.has(url.href))return;
  event.respondWith((async()=>{
    // The browser checks sw.js separately for updates. Neither a spotty
    // connection nor an HTTP error should replace a working lesson.
    try{
      const cached=await caches.match(url.href,{cacheName});
      if(cached)return cached;
      if(url.href===scope || url.href===index){
        const alternate=await caches.match(url.href===scope?index:scope,{cacheName});
        if(alternate)return alternate;
      }
    }catch{ /* The browser may have removed local storage. */ }
    // Never mix a newer module into an older lesson. A reconnect can restore
    // a missing startup file before the settings screen is available.
    const fresh=await fetch(requestFor(url.href));
    if(!await valid(url.href,fresh.clone()))return Response.error();
    try{await (await caches.open(cacheName)).put(url.href,fresh.clone());}catch{}
    return fresh;
  })());
});

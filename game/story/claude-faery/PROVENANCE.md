# The Unsung Wood: provenance of the generated media

Every image, voice, music and video file in `media/` was generated for this story by Claude (Anthropic) through paid APIs on the maintainer's accounts, on the dates below, and then re-encoded with FFmpeg (stills to WebP, narration and music to MP3, clips to H.264 + AAC; metadata stripped). No stock or third-party assets. Prompts name no living artist, studio or existing franchise.

Story, script and narration text: written by Claude for this game (original setting; monsters and heroes are the game's own SRD 5.2.1 content). Scene stills that show the recurring cast were painted with reference sheets of the cast generated the same way (listed at the end); clips are image-to-video from the scene's own still.

## Revisions

- 2026-11-26: Vesper, the bard, takes the place of Curogana, the sorcerer. The six narration lines that named her were rewritten for him and only those were re-recorded (`media/voice/c1b.mp3`, `c3b.mp3`, `c6b.mp3`, `c7b.mp3`, `c7c.mp3`, `c8b.mp3`), with the same model (gemini-3.8-flash-tts), narrator voice (Schedar) and style text as every other line, re-encoded the same way; 7 calls (one lost to a connection reset), 0.027 EUR. Every other file is unchanged. The stills and clips were not regenerated, so the pictures of the party (p2, p3, c1b, c3b, c4a, c4b, c6b, c6c, c7b, c7c, c8b, e2) still show Curogana; their prompts below are the ones they were made with.

## Files

| File | Service | Model | Settings | Date | SHA-256 (first 16) |
|---|---|---|---|---|---|
| `media/clips/c1a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c1a | 2026-11-25 | `74fe6bf6b86820d8` |
| `media/clips/c1b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c1b | 2026-11-25 | `371c87a03dcc81e1` |
| `media/clips/c1c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c1c | 2026-11-25 | `d6f149db8279d476` |
| `media/clips/c2a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c2a | 2026-11-25 | `0541297ae5978b68` |
| `media/clips/c2b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c2b | 2026-11-25 | `e905727525bb59d1` |
| `media/clips/c2c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c2c | 2026-11-25 | `8cd59c51e07f79d9` |
| `media/clips/c3a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c3a | 2026-11-25 | `5e9abd21a09a01d2` |
| `media/clips/c3b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c3b | 2026-11-25 | `f50f571239c85afb` |
| `media/clips/c3c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c3c | 2026-11-25 | `66b3d25d9391cf9a` |
| `media/clips/c4a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c4a | 2026-11-25 | `27b6ec596aa06f00` |
| `media/clips/c4b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c4b | 2026-11-25 | `36d05fdfb42a4a60` |
| `media/clips/c4c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c4c | 2026-11-25 | `777c83950ac3e254` |
| `media/clips/c5a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c5a | 2026-11-25 | `9db9c552cdcf265c` |
| `media/clips/c5b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c5b | 2026-11-25 | `66e6a6ff766f0965` |
| `media/clips/c5c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c5c | 2026-11-25 | `6e5d683c28bdc80d` |
| `media/clips/c6a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c6a | 2026-11-25 | `178d67bddc6d598d` |
| `media/clips/c6b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c6b | 2026-11-25 | `0f3094bcaba5be53` |
| `media/clips/c6c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c6c | 2026-11-25 | `c264d25f8a52cf0a` |
| `media/clips/c7a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c7a | 2026-11-25 | `14d2cd9c676d2052` |
| `media/clips/c7b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c7b | 2026-11-25 | `1274a160e1761ede` |
| `media/clips/c7c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c7c | 2026-11-25 | `2d58939adad61a52` |
| `media/clips/c8a.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c8a | 2026-11-25 | `53ae78b4950f51e1` |
| `media/clips/c8b.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c8b | 2026-11-25 | `8765adb5845f9fd8` |
| `media/clips/c8c.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c8c | 2026-11-25 | `152e3cc08b415956` |
| `media/clips/e1.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still e1 | 2026-11-25 | `45d88900a077a031` |
| `media/clips/e2.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still e2 | 2026-11-25 | `3de11f0b6f511bb4` |
| `media/clips/p1.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still p1 | 2026-11-25 | `41aed6e2df9821e3` |
| `media/clips/p2.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still p2 | 2026-11-25 | `0ab08543ef1b7790` |
| `media/clips/p3.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still p3 | 2026-11-25 | `7c222105d266f8f1` |
| `media/map.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium | 2026-11-25 | `47501a4c77644108` |
| `media/music/dread.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-11-25 | `86f09f2e03995cca` |
| `media/music/ending.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-11-25 | `29fc00992aceb765` |
| `media/music/mischief.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-11-25 | `3221e35f3d81c5d1` |
| `media/music/wood.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-11-25 | `6d23f6478e7dc644` |
| `media/stills/c1a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium | 2026-11-25 | `c232e1dce0427e67` |
| `media/stills/c1b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, elion, curogana | 2026-11-25 | `04a7c88019f15042` |
| `media/stills/c1c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: tansy, elion | 2026-11-25 | `ec89bd1b860cf142` |
| `media/stills/c2a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: tansy, guy, elion, mara | 2026-11-25 | `cb666bdb64c80bd3` |
| `media/stills/c2b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, mara | 2026-11-25 | `688c5e5fa8470498` |
| `media/stills/c2c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: mara, tansy | 2026-11-25 | `c3fa07d298cbb308` |
| `media/stills/c3a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium | 2026-11-25 | `6f78744e9f00f031` |
| `media/stills/c3b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, elion, curogana | 2026-11-25 | `1937203c69cfcd03` |
| `media/stills/c3c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: elion, tansy | 2026-11-25 | `4d37ed7fa2727304` |
| `media/stills/c4a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, elion, curogana | 2026-11-25 | `b07bc22bd5d77f8e` |
| `media/stills/c4b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, curogana | 2026-11-25 | `c67e7b5faf307f01` |
| `media/stills/c4c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: elion | 2026-11-25 | `7e9c883e1194a4cd` |
| `media/stills/c5a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: chruna, elion, mara | 2026-11-25 | `b4aa8663a608e880` |
| `media/stills/c5b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: chruna, mara | 2026-11-25 | `fe927a52fe79f938` |
| `media/stills/c5c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: chruna | 2026-11-25 | `9cb636a5c466de1a` |
| `media/stills/c6a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium | 2026-11-25 | `063c251314b588ae` |
| `media/stills/c6b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, elion, curogana | 2026-11-25 | `58217ecd83a5d48f` |
| `media/stills/c6c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, elion, curogana | 2026-11-25 | `c87af286f86a0671` |
| `media/stills/c7a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium | 2026-11-25 | `5fca1473b7eca325` |
| `media/stills/c7b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, elion, curogana | 2026-11-25 | `dd0c8c0ec7ef9f58` |
| `media/stills/c7c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: curogana | 2026-11-25 | `346e259ec44829aa` |
| `media/stills/c8a.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: greenhag, seahag | 2026-11-25 | `ef54b2795d789823` |
| `media/stills/c8b.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: chruna, elion, curogana, greenhag, seahag | 2026-11-25 | `22b9d41b2a79781e` |
| `media/stills/c8c.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: chruna | 2026-11-25 | `f33ff7ef9129e598` |
| `media/stills/e1.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: tansy | 2026-11-25 | `a4aa313d163fb90b` |
| `media/stills/e2.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: ada, tansy, guy, elion, curogana, mara, chruna | 2026-11-25 | `4c3c2f964ccd3145` |
| `media/stills/e3.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium | 2026-11-25 | `31880b8261323a9a` |
| `media/stills/p1.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium | 2026-11-25 | `0dbdd964a9ff252e` |
| `media/stills/p2.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: ada, guy, elion, curogana, mara, chruna | 2026-11-25 | `4fbf8c4136120c21` |
| `media/stills/p3.webp` | OpenAI API | gpt-image-2 | 1536x1024, quality medium, cast sheets: guy, elion, curogana, mara, chruna | 2026-11-25 | `a4b9337e74658428` |
| `media/voice/c1a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `a85ab4c3550f1a04` |
| `media/voice/c1b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-26 | `e06a91292dbc87a3` |
| `media/voice/c1c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `635cbf1dfed217f8` |
| `media/voice/c2a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `6079198c7cd15dc3` |
| `media/voice/c2b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `18cc9bef60de8e91` |
| `media/voice/c2c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `02c0fefb3083885a` |
| `media/voice/c3a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `6067d828ae5e008e` |
| `media/voice/c3b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-26 | `f1f06ba5fbf411e3` |
| `media/voice/c3c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `e8c3cf028f14d8cc` |
| `media/voice/c4a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `bd68c0c1ecfdd96e` |
| `media/voice/c4b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `00b8421359c765d4` |
| `media/voice/c4c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `1740737cdeb0ed14` |
| `media/voice/c5a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `d456910093d0a79c` |
| `media/voice/c5b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `c0f6fcf94fa44fbf` |
| `media/voice/c5c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `b69ef2aeac0dcc16` |
| `media/voice/c6a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `0ebc0c0dbccff678` |
| `media/voice/c6b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-26 | `1ad61163eece4279` |
| `media/voice/c6c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `a247bf1bca25324d` |
| `media/voice/c7a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `0354a20e52d1dd28` |
| `media/voice/c7b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-26 | `89c07f6d835a48b7` |
| `media/voice/c7c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-26 | `b627f2935e5b94ae` |
| `media/voice/c8a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `3f6f5b549a786d45` |
| `media/voice/c8b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-26 | `61044a49b7c57942` |
| `media/voice/c8c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `bf744019515bd872` |
| `media/voice/e1.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `6462074c8df3cc99` |
| `media/voice/e2.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `b132aa8000063350` |
| `media/voice/p1.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `66a548146c74f295` |
| `media/voice/p2.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `81c81e1777d2e66b` |
| `media/voice/p3.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Schedar | 2026-11-25 | `3d9cdbc0e97539be` |

## Prompts

### `media/clips/c1a.mp4`

The sprites whirl in a dancing circle above the ring of violet fungi, wings glittering; the fungi's long tendrils sway; pollen drifts; slow camera arc around the ring. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c1b.mp4`

Action: the sprites loose tiny arrows that glint through the air, the fungi lash their tendrils, Guy swings his sword through a tendril, Curogana's hand flares with fire; quick handheld camera move. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c1c.mp4`

The tiny sprite talks up at Elion with small gestures, her dragonfly wings flutter and catch the light; Elion nods slowly; leaves drift behind; gentle slow push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c2a.mp4`

The tiny sprite flits ahead down the bramble tunnel leaving a faint trail of light; the three adventurers walk towards the camera, Mara pushing thorns aside with her shield; the camera drifts slowly backwards ahead of them. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c2b.mp4`

Action: a blink dog vanishes in a shimmer of light and reappears in a flash on the other side; the dogs dart and snap; Mara turns with her shield, Guy swings; sprites dart above; quick camera move. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c2c.mp4`

The blink dog sniffs Mara's hand, its ears twitch, it looks at the sprite, then it fades away in a soft shimmer of golden light; Mara stays kneeling; the sprite's wings flutter. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c3a.mp4`

A cheerful fairy-tale dance: the goat-legged satyrs skip in a ring around the maypole playing their panpipes, a little tired and wobbly; ribbons flutter; dust motes drift in the sunbeams; slow circling camera. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c3b.mp4`

Action: the giant wasps pour out of the nest and dive at the adventurers; Guy swings, Elion raises his shield, Curogana throws a bolt of fire that streaks across the glade; the satyrs keep piping; fast camera move. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c3c.mp4`

Elion gently lays the cloak over the sleeping satyr, who sighs and turns over; fireflies drift; the sprite swings her legs on the maypole; slow push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c4a.mp4`

The bark of the two great oaks shifts and the faces in it open their eyes; leaves stir; the three adventurers step back; slow tilt up the trunks to the arch. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c4b.mp4`

Action: the dryads step out of the trees, roots heave up out of the earth and vines lash; a blink dog appears in a flash of light; Guy cuts through a vine, Curogana's fire flares; leaves whirl; dynamic camera. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c4c.mp4`

The dryad speaks and slowly raises her arm to point into the forest, her leafy hair moving in the breeze; Elion turns to look where she points; slow push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c5a.mp4`

The three adventurers push through the ferns; in the foreground a pair of yellow eyes in the undergrowth blinks and follows them; leaves tremble; slow sideways tracking camera. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c5b.mp4`

Action: the bugbears burst out of the ferns, a hammer crashes onto Mara's shield, Chruna sweeps her polearm, leaves and twigs fly; fast handheld camera. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c5c.mp4`

The gold coins in Chruna's hand turn into dry brown oak leaves and blow away on the wind; she frowns and closes her hand; slow push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c6a.mp4`

A misty fairy-tale fen: steam rolls off the hot pools, the big feathered harpy birds ruffle and spread their wings on the dead branches, small wisps of steam rise and swirl; slow push in through the mist. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c6b.mp4`

Action: a harpy dives with talons out and Guy ducks and swings; a steam mephit bursts out of the pool in a gust of steam; Curogana's fire lights the mist; Elion raises his shield; dynamic camera. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c6c.mp4`

Over the dark marsh, small pale lights come on one by one and drift slowly; the three adventurers stand still and watch; mist moves; very slow push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c7a.mp4`

The will-o'-wisps bob and drift along the winding line over the black water, their light rippling on the surface; reeds sway; slow push forward as if following them. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c7b.mp4`

Action: the wisps flare and dart, one blinks out and reappears; Elion raises his warhammer with a glow of holy light; a bugbear charges through the water; Curogana spins with fire; fast camera move. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c7c.mp4`

The black thorn chains catch fire, crumble to ash and fall away; the dryad breathes and lifts her head, her leaves turning green again; sparks drift up; slow push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c8a.mp4`

The green fires flicker in the oak's roots, smoke rises, the silver light beats inside the reed cage like a trapped bird; the crones turn their heads slowly towards the camera; slow push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c8b.mp4`

Action: the three adventurers charge through the splashing water; the green hag raises her claws and half fades from sight; the sea hags' eyes glare; Curogana's fire lights the roots; dynamic camera. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c8c.mp4`

The reed cage splits, the silver light flies up into the oak's branches and spreads through them, the leaves glow and stir, birds burst from the branches; the camera tilts up with the light. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/e1.mp4`

The sprites spiral through the sunbeams, the blink dog leaps and blinks to another spot in a shimmer, birds fly through the trees, the tiny sprite laughs and turns in the air; slow camera glide. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/e2.mp4`

The mill wheel turns and splashes, the stream flows down to the mill the right way; the sprite waves from the last tree; the adventurers walk away towards the village; slow pull back. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/p1.mp4`

Slow push in towards the forest edge. The stream flows the wrong way, uphill and away from the still mill wheel into the dark trees; leaves and petals float along it into the wood. Light wind in the willows, soft morning haze. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/p2.mp4`

The miller gestures towards the forest as she talks, the adventurers listen and turn their heads to look; flour dust drifts in the sunbeams; gentle slow camera move to the right. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/p3.mp4`

The camera follows slowly behind the five adventurers as they walk along the stream into the misty forest; light shafts shift, mist moves, birds cross the light, the trees close in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and creature exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/map.webp`

A hand-drawn storybook map of an ancient forest seen from directly above, drawn on old cream parchment in brown and green ink with soft watercolour washes. A small village with a watermill on a stream sits at the far left edge, outside the trees. From it a faint dotted path winds right and slightly down through the wood, past eight small pictorial landmarks spread across the sheet: a ring of purple mushrooms in a sunny clearing; a tunnel of brambles; a glade with a broken maypole; a gate of two tall living trees grown together; a thicket of tangled undergrowth; a misty fen with steam rising from hot pools; a marsh dotted with tiny pale lights; and, near the right edge, one enormous ancient oak standing in black water. Big trees, ferns and streams hatched between them, large plain areas of parchment. Absolutely no text, no letters, no words, no labels, no numbers, no compass lettering, no legend, no cartouche.

### `media/music/dread.mp3`

Dark enchanted forest ambient instrumental: low cello drone, eerie glass harmonica and distant wordless wind sounds made by instruments, slow and suspenseful, restrained, meant to sit under a narrator's voice. Instrumental only, no vocals.

### `media/music/ending.mp3`

Original slow instrumental in a major key for the last page of a quiet fairy tale: a solo alto flute melody over gently rolling harp, joined late by a soft string pad, peaceful and glowing, no big climax. Instrumental only, no vocals, no percussion.

### `media/music/mischief.mp3`

Playful, slightly mischievous fairy dance instrumental: quick plucked harp, recorder and tambourine taps, light and bouncy but a little uncanny, quiet enough for a narrator. Instrumental only, no vocals.

### `media/music/wood.mp3`

Gentle enchanted forest folk instrumental: celtic harp, soft wooden flute and light pizzicato strings, warm and wondering, unhurried, with space for a narrator's voice. Instrumental only, no vocals, no drums.

Image prompts below begin with this shared style text, written as `[STYLE]`:

> Luminous painted storybook illustration for an original fairy tale: fine ink linework with rich watercolour and gouache, deep moss and fern greens, birch white, honey-gold sunlight and violet dusk, soft glowing light through leaves, the gentle grain of textured paper. Wide cinematic composition with depth and atmosphere. Enchanted, wondering, a little eerie. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border.

### `media/stills/c1a.webp`

[STYLE] Scene: a sunny clearing in the deep forest, with a wide ring of violet fungi: tall purple mushroom-like growths taller than a man, with soft fleshy caps and several long whip-like purple tendrils hanging from under the cap standing in the grass. Above the ring, tiny sprites the size of a hand, slender fey with dragonfly wings and needle-thin bows, in clothes of leaves and petals dance in a circle in the air, glittering in the light. Dandelion seeds and pollen float. No gore, no blood.

### `media/stills/c1b.webp`

The attached images are character reference sheets (Guy, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: in a sunny forest clearing by a ring of violet fungi: tall purple mushroom-like growths taller than a man, with soft fleshy caps and several long whip-like purple tendrils hanging from under the cap, tiny sprites the size of a hand, slender fey with dragonfly wings and needle-thin bows, in clothes of leaves and petals hover drawing their tiny bows. The fungi lash their tendrils towards three adventurers: Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim. Guy raises his sword, Curogana raises a hand glowing with fire. No gore, no blood.

### `media/stills/c1c.webp`

The attached images are character reference sheets (Tansy, Elion, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: close view in soft afternoon light: Tansy, a sprite no taller than a hand: a tiny slender fey girl with nut-brown skin, bright green eyes and short tufty white hair, wearing an acorn-cup cap and a tunic of stitched oak leaves, with four clear dragonfly wings and a bow no longer than a finger sits on the open steel-gauntleted palm of Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, who looks down at her kindly. She is sad and earnest, speaking up at him. Behind them a broken ring of mushrooms and a sunny clearing, softly blurred. No gore, no blood.

### `media/stills/c2a.webp`

The attached images are character reference sheets (Tansy, Guy, Elion, Mara, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: a long green tunnel of ancient brambles and thorns arching overhead, dappled light. Tansy, a sprite no taller than a hand: a tiny slender fey girl with nut-brown skin, bright green eyes and short tufty white hair, wearing an acorn-cup cap and a tunic of stitched oak leaves, with four clear dragonfly wings and a bow no longer than a finger flies ahead with a tiny glow; behind her walk Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield, Mara pushing thorns aside with her shield. No gore, no blood.

### `media/stills/c2b.webp`

The attached images are character reference sheets (Guy, Mara, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: in a bramble tunnel in green twilight, blink dogs: lean, intelligent dogs with short tawny-yellow fur, long legs and large ears, some of them half-faded, flickering as they vanish and reappear in a shimmer of light spring at Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield; one dog is half-faded in a shimmer of golden light as it vanishes, another reappears beside Mara. tiny sprites the size of a hand, slender fey with dragonfly wings and needle-thin bows, in clothes of leaves and petals hover in the thorns above. No gore, no blood.

### `media/stills/c2c.webp`

The attached images are character reference sheets (Mara, Tansy, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: in a quiet bramble clearing, Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield kneels and holds out her open hand to a single blink dog, a lean tawny dog with large ears, which sniffs it warily. Tansy, a sprite no taller than a hand: a tiny slender fey girl with nut-brown skin, bright green eyes and short tufty white hair, wearing an acorn-cup cap and a tunic of stitched oak leaves, with four clear dragonfly wings and a bow no longer than a finger hovers at Mara's shoulder. Soft golden light. No gore, no blood.

### `media/stills/c3a.webp`

[STYLE] Scene: a forest glade around an old broken maypole hung with faded ribbons. satyrs: men with the curling horns and shaggy legs and hooves of goats, in ragged sleeveless tunics of green and brown cloth, playing reed panpipes, dancing in a ring, weary and dazed, as if they cannot stop. A big papery wasp nest hangs from the top of the maypole. Late afternoon light, a light-hearted fairy-tale mood. No gore, no blood.

### `media/stills/c3b.webp`

The attached images are character reference sheets (Guy, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: in the maypole glade, giant wasps as big as a dog, yellow and black, with glassy wings and long stingers burst out of a big papery nest and dive. satyrs: men with the curling horns and shaggy legs and hooves of goats, bare-chested, playing reed panpipes point their pipes at three adventurers who stand back to back: Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim. No gore, no blood.

### `media/stills/c3c.webp`

The attached images are character reference sheets (Elion, Tansy, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: dusk in the maypole glade: satyrs lie asleep in the grass among broken panpipes. Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back lays a cloak over one of them. Tansy, a sprite no taller than a hand: a tiny slender fey girl with nut-brown skin, bright green eyes and short tufty white hair, wearing an acorn-cup cap and a tunic of stitched oak leaves, with four clear dragonfly wings and a bow no longer than a finger sits on top of the broken maypole. Fireflies. No gore, no blood.

### `media/stills/c4a.webp`

The attached images are character reference sheets (Guy, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: deep forest: a great gate formed by two enormous oaks grown together into one arch. Faces of women are forming in the bark of the trunks, eyes opening. Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim stand small before it, looking up. No gore, no blood.

### `media/stills/c4b.webp`

The attached images are character reference sheets (Guy, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: at the Bark Gate, dryads: tall slender women whose skin is smooth grey-brown bark and whose hair is living green leaves, stepping half out of the trunks of great oaks; roots tear out of the ground and vines whip towards Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim. A blink dog flickers into view beside a dryad in a shimmer of light. No gore, no blood.

### `media/stills/c4c.webp`

The attached images are character reference sheets (Elion, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: at the foot of a great oak, a dryad, a tall woman whose skin is grey-brown bark and whose hair is living green leaves, kneels and speaks to Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, pointing away into the dark forest. Calm green light. No gore, no blood.

### `media/stills/c5a.webp`

The attached images are character reference sheets (Chruna, Elion, Mara, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: a dense thicket of undergrowth, ferns and tangled hazel in grey morning light. Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield push through the brush. Half hidden in the ferns nearby, yellow eyes watch them: bugbears: big hulking hairy goblin-kin with long arms, flat noses and wild yellow eyes, in hides and scraps of leather armour, carrying heavy hammers crouching, and a satyr among them. No gore, no blood.

### `media/stills/c5b.webp`

The attached images are character reference sheets (Chruna, Mara, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: in a thicket, bugbears: big hulking hairy goblin-kin with long arms, flat noses and wild yellow eyes, in hides and scraps of leather armour, carrying heavy hammers leap out of the ferns swinging hammers. Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield takes a hammer blow on her round teal shield; Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade swings her polearm in a wide arc. No gore, no blood.

### `media/stills/c5c.webp`

The attached images are character reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: close view: Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade holds open a torn leather pouch; bright gold coins spill from it into her gauntleted hand. Thicket in the background, morning light. No gore, no blood.

### `media/stills/c6a.webp`

[STYLE] Scene: where the forest drowns into a misty fen: dead grey trees standing in water, hot pools steaming between reeds. harpies: big vulture-like birds with dark brown feathers covering their whole bodies, great ragged wings, taloned legs and the wild-haired, hook-nosed face of an old woman perch on the dead branches, singing with open mouths. steam mephits: small impish winged figures made of white steam and scalding water, hissing and dripping rise from the steaming pools. No gore, no blood.

### `media/stills/c6b.webp`

The attached images are character reference sheets (Guy, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: on a narrow plank walkway over a steaming fen, Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim fight: harpies: creatures with the head and body of a wild-haired woman and the wings, tail and taloned legs of a vulture dive at them with talons; steam mephits: small impish winged figures made of white steam and scalding water, hissing and dripping hiss up out of the water; a giant wasp circles. No gore, no blood.

### `media/stills/c6c.webp`

The attached images are character reference sheets (Guy, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: dusk on a plank walkway in the fen, seen from behind: Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim look out over the dark marsh, where many small pale lights hang above the reeds. No gore, no blood.

### `media/stills/c7a.webp`

[STYLE] Scene: night in a black mire of reeds and twisted roots: will-o'-wisps: floating balls of pale cold blue-white light, each with a faint flickering glow around it float in a winding line over the water, leading deeper in. Far off, in the gloom, a tall woman of bark and leaves is bound to a tree with chains of black thorn. No gore, no blood.

### `media/stills/c7b.webp`

The attached images are character reference sheets (Guy, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: night in the mire: will-o'-wisps: floating balls of pale cold blue-white light, each with a faint flickering glow around it flare bright and dart at Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim; bugbears: big hulking hairy goblin-kin with long arms, flat noses and wild yellow eyes, in hides and scraps of leather armour, carrying heavy hammers wade in through the reeds behind them with raised hammers. No gore, no blood.

### `media/stills/c7c.webp`

The attached images are character reference sheets (Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: at night in the mire, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim holds a flame in her hand to chains of black thorn that bind a dryad, a tall woman of bark with leafy hair, to a twisted tree. No gore, no blood.

### `media/stills/c8a.webp`

The attached images are character reference sheets (the green hag, a sea hag, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: the heart of the fen at night: one enormous ancient oak stands in black water, its roots full of small green fires. Over them hangs a cage woven of reeds with a trapped bird-shaped light of silver inside. Around the fires stand three crones: the green hag, a tall gaunt crone with mossy green skin, long tangled black hair, burning yellow eyes, long dark claws and a ragged shawl of grey lichen, and two of them like this: a sea hag, a hunched crone with grey-green scaly skin, a dripping tangle of black weed for hair, milky dead-white eyes and webbed clawed hands, in rags of rotten fishing net. No gore, no blood.

### `media/stills/c8b.webp`

The attached images are character reference sheets (Chruna, Elion, Curogana, the green hag, a sea hag, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: at the roots of the great oak in the fen, Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim charge through the shallows. Facing them: the green hag, a tall gaunt crone with mossy green skin, long tangled black hair, burning yellow eyes, long dark claws and a ragged shawl of grey lichen, raising her claws, and two sea hags (a sea hag, a hunched crone with grey-green scaly skin, a dripping tangle of black weed for hair, milky dead-white eyes and webbed clawed hands, in rags of rotten fishing net) glaring; a will-o'-wisp, a harpy and a bugbear among the roots. No gore, no blood.

### `media/stills/c8c.webp`

The attached images are character reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: at the roots of the enormous oak at dawn, Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade breaks open a cage woven of reeds with the haft of her polearm; a bright silver light bursts out of it upward. No gore, no blood.

### `media/stills/e1.webp`

The attached images are character reference sheets (Tansy, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: the ancient forest at sunrise, bright and alive: tiny sprites the size of a hand, slender fey with dragonfly wings and needle-thin bows, in clothes of leaves and petals spiral in the light, a lean tawny blink dog leaps and plays, satyrs sleep in the grass, birds fly. Tansy, a sprite no taller than a hand: a tiny slender fey girl with nut-brown skin, bright green eyes and short tufty white hair, wearing an acorn-cup cap and a tunic of stitched oak leaves, with four clear dragonfly wings and a bow no longer than a finger hovers in the foreground, laughing. No gore, no blood.

### `media/stills/e2.webp`

The attached images are character reference sheets (Ada, Tansy, Guy, Elion, Curogana, Mara, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: late afternoon at the edge of the forest, by the village watermill, its wheel turning again. Ada, the miller of Thistlemere, a stout grey-haired woman in her sixties with ruddy cheeks, in a flour-dusted apron over a brown wool dress, sleeves rolled up waves from the mill door. At the last tree, Tansy, a sprite no taller than a hand: a tiny slender fey girl with nut-brown skin, bright green eyes and short tufty white hair, wearing an acorn-cup cap and a tunic of stitched oak leaves, with four clear dragonfly wings and a bow no longer than a finger waves goodbye to five adventurers walking out into the meadow: Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim, Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield, Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade. No gore, no blood.

### `media/stills/e3.webp`

[STYLE] Scene: evening, a wooden table by a window: an open handwritten journal (the writing only as illegible faint lines), a pressed oak leaf between its pages, a tiny acorn cup beside it, warm candlelight, the forest dark outside the window. No gore, no blood.

### `media/stills/p1.webp`

[STYLE] Scene: summer morning at the edge of an ancient forest: a small stone watermill with a big wooden wheel beside a stream, a few thatched cottages behind. The stream flows uphill away from the mill and into the dark trees, and the mill wheel stands still. Willow leaves drift on the water. Quiet, strange. No gore, no blood.

### `media/stills/p2.webp`

The attached images are character reference sheets (Ada, Guy, Elion, Curogana, Mara, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: inside the doorway of a small stone watermill, flour dust floating in the sunbeams. Ada, the miller of Thistlemere, a stout grey-haired woman in her sixties with ruddy cheeks, in a flour-dusted apron over a brown wool dress, sleeves rolled up talks earnestly to five adventurers and points out towards the forest: Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword, Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back, Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim, Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield, Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade. No gore, no blood.

### `media/stills/p3.webp`

The attached images are character reference sheets (Guy, Elion, Curogana, Mara, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character exactly as on their sheet (face, hair, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain background or poses. [STYLE] Scene: dawn at the edge of a vast ancient forest of huge oaks and beeches. Seen from behind, five adventurers walk along a stream into the trees: a man in a dark-blue tabard with a two-handed sword, a man in plate with a white tabard, a woman in a crimson coat with a copper braid, a woman with a teal shield, a tall woman with a torn blue cape and a polearm. Shafts of gold light, mist between the trunks. No gore, no blood.

### `media/voice/c1a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day one. The stream led us to a ring of violet mushrooms taller than a man. Sprites danced above it, and they were not glad to see us.

### `media/voice/c1b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: “No one crosses the ring without a gift,” they said. Guy offered bread, and Vesper a song. They answered with arrows. Guy, Vesper and I drew.

### `media/voice/c1c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: One sprite stayed when the others fled. Her name was Tansy. “They took the song,” she said, “and now we all dance to theirs.” She would not say who.

### `media/voice/c2a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day two. Tansy led us into a tunnel of brambles as old as the wood. Mara walked at the front with Guy and me, where the thorns were thickest.

### `media/voice/c2b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Then came the blink dogs, the old court's hounds, flickering from shadow to shadow like candle flames. Whatever held the sprites held them too.

### `media/voice/c2c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: The last hound did not run. It sniffed Mara's hand, looked at Tansy, and vanished. “It remembers,” Tansy said. “Under the tune, they all remember.”

### `media/voice/c3a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day four. In a glade with a broken maypole the satyrs were dancing, and had been, Tansy said, since midsummer. Their hooves were bleeding. They could not stop.

### `media/voice/c3b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: When they saw us they changed the tune, and the giant wasps woke in the maypole. Guy, Vesper and I stood back to back, Vesper playing against their tune.

### `media/voice/c3c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: When the pipes broke, the satyrs fell asleep where they stood. One woke long enough to whisper: “The fen. They sing it from the fen.”

### `media/voice/c4a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day seven. The way to the deep wood runs through the Bark Gate, two oaks grown into one. We had grown stronger on the road. So had the wood.

### `media/voice/c4b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: “You walk with a sprite who broke the dance,” the dryads said. “The wood is not yours to wake.” Then the roots began to move.

### `media/voice/c4c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Beaten, the eldest dryad spoke plainly. Three sisters live in the fen, she said, a green one and two from the sea. They stole the Elder Oak's song, and they sing the wood to sleep with it.

### `media/voice/c5a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day nine. Chruna and Mara walked with me through the thickets. Tansy smelled them first: bugbears, hired out of the hills and paid in the sisters' coin.

### `media/voice/c5b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: They are quiet, for such big creatures. The first we knew of them was a hammer on Mara's shield.

### `media/voice/c5c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Their pay spilled from a bugbear's pouch: bright gold coins that turned to dead leaves in Chruna's hand. Hags' money. It never lasts.

### `media/voice/c6a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day eleven. The fen begins where the trees drown. Over the hot pools, harpies perched in the dead trees, singing a song that was not theirs.

### `media/voice/c6b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: It was the Elder Oak's song, Tansy said, sung wrong. Hear it and you want to walk into the water. Guy and I stopped our ears; Vesper sang over it, loudly and badly, on purpose.

### `media/voice/c6c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Then the fen went quiet. Ahead of us, over the marsh, small pale lights came on one by one, as if someone were lighting lamps for guests.

### `media/voice/c7a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day thirteen. Every traveller who follows the lights of the mire is lost. We were warned, and we followed them anyway: they were the only way in.

### `media/voice/c7b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: The wisps feed on the dying. Tansy hid in my hood. I told Guy and Vesper to keep close to me and keep standing, whatever happened.

### `media/voice/c7c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Behind the lights they had chained a dryad in black thorn, to feed the sisters' fire. Vesper sang one high, ringing note, and the thorns shattered. The dryad showed us the last path.

### `media/voice/c8a.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Day fourteen. The Elder Oak stands in black water at the heart of the fen. The sisters had lit their fires in its roots, and the song hung above them in a cage of reeds.

### `media/voice/c8b.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: The green one smiled at us. The sea sisters only looked, and their look alone can stop a heart. Vesper laughed in their faces, and Chruna, Vesper and I went in together.

### `media/voice/c8c.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: When the last sister fell, Chruna broke the cage. The light went up into the branches, and the whole wood drew a breath.

### `media/voice/e1.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: The song came back through the trees like a wind. The satyrs slept for a week. The blink dogs went back to their old games.

### `media/voice/e2.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: The millstream turns the right way again. Tansy came with us as far as the last tree, and no further. Sprites do not leave the wood.

### `media/voice/p1.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: In Thistlemere they say the old wood sings: a hum in the leaves, a note in the stream. This summer the singing stopped, and the millstream began to run backwards, into the trees.

### `media/voice/p2.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: Ada the miller asked us to follow the water and see where it went. Five of us went. I am Elion, and this is my account.

### `media/voice/p3.mp3`

Style: calm, warm and unhurried: a grey-haired healer reading his own account of a strange journey aloud by candlelight, gentle, with quiet wonder and a little dry humour, never theatrical

Text: We walked into the Ellerwold at first light, beside a stream that flowed the wrong way, and the trees closed behind us without a sound.

## Cast reference sheets (used as image inputs, not shipped)

Stills that show the recurring cast were made with gpt-image-2 image edits, given the reference sheets of the characters they name. The sheets were generated like this, 1024x1536, quality medium:

### `ada` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Ada, the miller of Thistlemere, a stout grey-haired woman in her sixties with ruddy cheeks, in a flour-dusted apron over a brown wool dress, sleeves rolled up.

### `chruna` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Chruna, a tall, strong human woman warrior with long dark curly hair and olive skin, in a steel breastplate, red leather bracers and a torn blue cape, carrying a long-hafted polearm with an axe blade.

### `curogana` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Curogana, a slender young elven woman with a long copper-red braid and small dark-crimson scales on her cheekbones, in a crimson high-collared coat with gold trim.

### `elion` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Elion, a calm grey-haired middle-aged man in polished plate armour with a white tabard bearing a simple gold sunburst, a warhammer in his hand and a round shield on his back.

### `greenhag` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: the green hag, a tall gaunt crone with mossy green skin, long tangled black hair, burning yellow eyes, long dark claws and a ragged shawl of grey lichen.

### `guy` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Guy, a broad-shouldered young man with short chestnut hair and a short beard, in a chain-mail shirt and a dark-blue tabard, carrying a long two-handed sword.

### `mara` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Mara, a sturdy young woman with tanned skin and a short dark braid, in chain mail and a teal-green tabard, with a longsword and a round teal shield.

### `seahag` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: a sea hag, a hunched crone with grey-green scaly skin, a dripping tangle of black weed for hair, milky dead-white eyes and webbed clawed hands, in rags of rotten fishing net.

### `tansy` (2026-11-25)

[STYLE] Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Tansy, a sprite no taller than a hand: a tiny slender fey girl with nut-brown skin, bright green eyes and short tufty white hair, wearing an acorn-cup cap and a tunic of stitched oak leaves, with four clear dragonfly wings and a bow no longer than a finger. Shown large, filling the height of the sheet, so the tiny details are clear.

## Songs (added 2026-12-03)

Music and vocals were generated locally with ACE-Step 1.5 (MIT licence; repo commit ca1e85f; DiT acestep-v15-turbo with the 5 Hz LM acestep-5Hz-lm-1.7B; text2music, shift 3.0) on the maintainer's PC, at no cost. The lyrics are original, written by Claude (Anthropic) for this game from this story's own text; no line, melody or title is taken from an existing song. The maintainer picked one take per song. Each file was then loudness-normalised with FFmpeg (EBU R128, -16 LUFS, -1.5 dBTP) and re-encoded to MP3 (44.1 kHz stereo, 112 kbps, metadata stripped). The looping themes were cut on whole bars with a 0.5 s equal-power crossfade. Prompt hash: the first 12 hex digits of the SHA-256 of the exact generation request, as the generator recorded it. The caption text and the lyrics file follow the table.

| File | Service | Model | Settings | Date | Prompt hash | Cost (EUR) | SHA-256 (first 16) |
|---|---|---|---|---|---|---|---|
| `media/music/song-the-elder-oak-s-song-loop.mp3` | ACE-Step 1.5 (local, MIT) | acestep-v15-turbo + acestep-5Hz-lm-1.7B | text2music, seed 762077899, 69 s, loop of 24 bars from 9.714 s | 2026-12-03 | `6ea3c058c3a0` | 0.0000 | `16be7aa2391df343` |
| `media/music/song-as-far-as-the-last-tree.mp3` | ACE-Step 1.5 (local, MIT) | acestep-v15-turbo + acestep-5Hz-lm-1.7B | text2music, seed 3658115547, 200 s, English vocals | 2026-12-03 | `5c0e0d5782fc` | 0.0000 | `f36f1435019e155d` |

### `media/music/song-the-elder-oak-s-song-loop.mp3`: The Elder Oak's Song (menu loop)

instrumental, enchanted forest lullaby, celesta melody, celtic harp, soft wooden flute, warm string pad, wind in the leaves, wondering and uncanny, gentle, loopable, 84 bpm, G major

### `media/music/song-as-far-as-the-last-tree.mp3`: As Far as the Last Tree (ending song (Tansy's farewell))

tender fairy ballad, 6/8 lilt, solo celtic harp, soft alto flute, gentle string pad in the last chorus, soft breathy female vocal, clear lead vocal, intimate goodbye, glowing, 80 bpm, D major

Lyrics: `media/music/song-as-far-as-the-last-tree.lyrics.txt`.

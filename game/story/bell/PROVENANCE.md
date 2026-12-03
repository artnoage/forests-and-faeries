# The Unrung Bell (story `bell`): provenance of the generated media

Every image, voice, music and video file in `media/` was generated for this story by Claude (Anthropic) on the maintainer's accounts, on the dates below, and then re-encoded with FFmpeg (stills to WebP, narration and music to MP3 with loudness normalisation, clips to H.264 + AAC; metadata stripped). No stock or third-party assets. Prompts name no living artist, studio or existing franchise.

Pictures (stills and map): OpenAI Codex CLI with its built-in image generation tool, on the maintainer's ChatGPT subscription (its weekly allowance, then the account's prepaid Codex credits; no per-image API charge, so the cost column shows 0). Narration: Google Gemini API text-to-speech (prebuilt voice named below). Music beds: Google Gemini API, Lyria. Clips: Google Gemini API, image-to-video from the scene's own still.

Story, script and narration text: written by Claude for this game. It retells The Unrung Bell on the same eight levels (Alderreach Valley, its places and creatures); monsters are SRD 5.2.1 creatures, heroes are the game's own. The narrator is Vesper, the bell-ringer. Scene stills that show the cast were painted with reference images attached (listed at the end): watercolour sheets of the heroes (made for The Tall Country from the game's own hero figure art), the front views of the game's monster figures, and three new sheets made for this story (Hessa, Rattlecap, the bell).

Prompt hash: the first 12 hex digits of the SHA-256 of the exact prompt (or narration text) sent. Cost: from the response usage at list prices, USD counted 1:1 as EUR (the ledger is in the private repo).

## Files

| File | Service | Model | Settings | Date | Prompt hash | Cost (EUR) | SHA-256 (first 16) |
|---|---|---|---|---|---|---|---|
| `media/clips/e2.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still e2 | 2026-12-01 | `abc4d71685c0` | 0.5600 | `d28214cc90a8aaa2` |
| `media/clips/p3.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still p3 | 2026-12-01 | `1b25a42c0c54` | 0.5600 | `14766d57fc8bbabe` |
| `media/map.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024 (codex-cli 0.172.0) | 2026-12-01 | `4cf1e4de88d0` | 0.0000 | `bf3c858a28d861f2` |
| `media/music/dawn.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `20926436555f` | 0.0400 | `329b96363b67aa79` |
| `media/music/deep.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `bf270862c43d` | 0.0400 | `881144d86954eef2` |
| `media/music/dread.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `8d11f863401d` | 0.0400 | `491a0c47a463d58e` |
| `media/music/dusk.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `34103b35b921` | 0.0400 | `07d07b51d3d7f402` |
| `media/stills/c1a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `18ccb512394e` | 0.0000 | `540f5e110e0581e7` |
| `media/stills/c1b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1672x941 (codex-cli 0.172.0), references: elion, guy, chruna | 2026-12-01 | `59a627fafa57` | 0.0000 | `825b501130a39b67` |
| `media/stills/c1c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: ghast, skeleton | 2026-12-01 | `048bd4427b6b` | 0.0000 | `c43fa317a9bcb523` |
| `media/stills/c1d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: chruna | 2026-12-01 | `1e35bdf2c29e` | 0.0000 | `2ccf133887d1b7ff` |
| `media/stills/c1e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: guy, elion | 2026-12-01 | `2846d9025d54` | 0.0000 | `242d7e8fcd575ceb` |
| `media/stills/c2a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: elion, guy | 2026-12-01 | `eb62fa9d3b09` | 0.0000 | `8b008a56194a83af` |
| `media/stills/c2b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: goblin_boss, goblin, kobold | 2026-12-01 | `a1a0a41d272c` | 0.0000 | `f34404a371c33762` |
| `media/stills/c2c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: guy, elion, goblin_boss | 2026-12-01 | `a2408e292ed7` | 0.0000 | `20c2bdc7168e5967` |
| `media/stills/c2d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: elion | 2026-12-01 | `cd54b9df42dd` | 0.0000 | `c52d43f2a1f55fd1` |
| `media/stills/c2e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: guy, elion | 2026-12-01 | `415ea1b72db5` | 0.0000 | `e406671465b199d0` |
| `media/stills/c3a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: bell | 2026-12-01 | `dcb9cb2c2fb3` | 0.0000 | `bd1e165121b5dc40` |
| `media/stills/c3b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: curogana, vesper | 2026-12-01 | `2bab0cc8c50f` | 0.0000 | `2c96400ad6b40b52` |
| `media/stills/c3c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: chruna, elion, goblin | 2026-12-01 | `44c95b0eaf78` | 0.0000 | `4e4cef441edd871f` |
| `media/stills/c3d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `7506effcbed9` | 0.0000 | `c493bbad9aa6aa03` |
| `media/stills/c3e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: curogana, chruna, elion | 2026-12-01 | `8b083377a43d` | 0.0000 | `676c2a0497835f06` |
| `media/stills/c4a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: mara, curogana, chruna | 2026-12-01 | `40384135908d` | 0.0000 | `32b3471df197c2c5` |
| `media/stills/c4b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `389dd4b8de3f` | 0.0000 | `5c606759b21cc01e` |
| `media/stills/c4c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: armour, chruna, mara, curogana | 2026-12-01 | `2843f30b0502` | 0.0000 | `4c70c83b85c7bbf3` |
| `media/stills/c4d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: mara | 2026-12-01 | `96bfb010b675` | 0.0000 | `041b6b8450a64bea` |
| `media/stills/c4e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `aa8ce0249a91` | 0.0000 | `b43c462d51d2d5a4` |
| `media/stills/c5a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `ff5c450dcc4f` | 0.0000 | `d9619b7154018c5a` |
| `media/stills/c5b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: ilyra, mara | 2026-12-01 | `5b1fa13b7269` | 0.0000 | `dd05391cd4da2b61` |
| `media/stills/c5c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: rattlecap, skeleton, goblin | 2026-12-01 | `db91c5146ca4` | 0.0000 | `68415282252a371e` |
| `media/stills/c5d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: mara, rattlecap, ilyra | 2026-12-01 | `919ff77d2ac1` | 0.0000 | `5fba41cd54fcf134` |
| `media/stills/c5e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: ilyra, mara, rattlecap | 2026-12-01 | `b5e6d93eccf5` | 0.0000 | `23baff9afbdf7908` |
| `media/stills/c5f.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `c62f716a8192` | 0.0000 | `184ea656c939eb13` |
| `media/stills/c6a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `20ab6529f286` | 0.0000 | `3a88a5f55ab3624e` |
| `media/stills/c6b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: ilyra, elion, curogana | 2026-12-01 | `f8a8ddbbd3b9` | 0.0000 | `1d561e989b28484d` |
| `media/stills/c6c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: ghoul, ghast | 2026-12-01 | `32ace83f7188` | 0.0000 | `8693e2af8522fe52` |
| `media/stills/c6d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: elion, curogana, ilyra | 2026-12-01 | `d667e497a1c5` | 0.0000 | `43d33ceeaf819a34` |
| `media/stills/c6e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: hessa, vesper, bell | 2026-12-01 | `3b8da69df2c1` | 0.0000 | `c6d6dcea8fe69ec4` |
| `media/stills/c7a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `c90f57e19e68` | 0.0000 | `c044e5a1ce089b3d` |
| `media/stills/c7b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: armour, specter | 2026-12-01 | `b48d7c089b70` | 0.0000 | `0c6da5340015b8e7` |
| `media/stills/c7c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: mara, elion, ilyra | 2026-12-01 | `fbe8a9b887a8` | 0.0000 | `c125f20160b7865f` |
| `media/stills/c7d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: mara, elion, ilyra | 2026-12-01 | `8177d69533d2` | 0.0000 | `b743989b26c432fa` |
| `media/stills/c7e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: guy, chruna, curogana, elion | 2026-12-01 | `f415ed2acbcb` | 0.0000 | `490bac1bd874ac9a` |
| `media/stills/c8a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: mummy | 2026-12-01 | `394b6e7cce49` | 0.0000 | `5b4cadaed4a2154f` |
| `media/stills/c8b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: wight, ghast, zombie, mummy | 2026-12-01 | `5a4180b33615` | 0.0000 | `8b85f247b64d729b` |
| `media/stills/c8c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: guy, elion, chruna, curogana | 2026-12-01 | `defa0852a256` | 0.0000 | `198c008855574615` |
| `media/stills/c8d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: chruna, guy, elion, curogana | 2026-12-01 | `06be09e0af2f` | 0.0000 | `c1cebadaddbd6fdb` |
| `media/stills/c8e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: vesper, guy, chruna, elion | 2026-12-01 | `0a0752059e3b` | 0.0000 | `eb1f41a375f1d1de` |
| `media/stills/e1.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: vesper, chruna, guy, curogana | 2026-12-01 | `e41b8dc10ca5` | 0.0000 | `5f5bb7449c7b004a` |
| `media/stills/e2.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: bell, vesper | 2026-12-01 | `ee6867536e6f` | 0.0000 | `ee05214553608f4c` |
| `media/stills/e3.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: elion, hessa | 2026-12-01 | `7013516ec6fc` | 0.0000 | `22b9757d4c085685` |
| `media/stills/e4.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: rattlecap, mara | 2026-12-01 | `e1aa4db8fd1b` | 0.0000 | `cd2d996a5e311b69` |
| `media/stills/e5.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `18d1e17a016a` | 0.0000 | `9281c2383adc6ef7` |
| `media/stills/p1.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: bell | 2026-12-01 | `63e40220d951` | 0.0000 | `e227baa41b1734a2` |
| `media/stills/p2.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: hessa | 2026-12-01 | `524292be3440` | 0.0000 | `5c8fc429d0b2d3f0` |
| `media/stills/p3.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: vesper, bell | 2026-12-01 | `692326c3601c` | 0.0000 | `aa34d6ddf5fddcc2` |
| `media/stills/p4.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0) | 2026-12-01 | `6953ca3a8a63` | 0.0000 | `6df05b777c3a8119` |
| `media/stills/p5.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: vesper, hessa, bell | 2026-12-01 | `625602caaef9` | 0.0000 | `65fb2f805776be20` |
| `media/stills/p6.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1600x900 (codex-cli 0.172.0), references: vesper | 2026-12-01 | `470e101616e0` | 0.0000 | `d9869059d14c6052` |
| `media/voice/c1a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `58b430a99fa9` | 0.0023 | `98b2e65ff4c7a51b` |
| `media/voice/c1b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `41832c4ce111` | 0.0028 | `854f8b429c8a3cff` |
| `media/voice/c1c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `93572d1f0010` | 0.0034 | `7cf6a31f8d831493` |
| `media/voice/c1d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `254e3fa244e2` | 0.0035 | `f5790f62046474fa` |
| `media/voice/c1e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `91b61438a4cc` | 0.0043 | `3c5d6e270746df93` |
| `media/voice/c2a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `85fb7f726f73` | 0.0029 | `59f5d7fc17e7762e` |
| `media/voice/c2b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `8e0df283d5db` | 0.0029 | `0ef504e21cf238e4` |
| `media/voice/c2c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `2d1f3e2c5aa5` | 0.0034 | `bdde4b43ca122361` |
| `media/voice/c2d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `585701dea1d9` | 0.0037 | `0645b58378779d22` |
| `media/voice/c2e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `e7e30fa51313` | 0.0028 | `55ac828f8faa1b87` |
| `media/voice/c3a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `d4159bffb8bd` | 0.0015 | `a9fa805b8789e636` |
| `media/voice/c3b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `00a05ea2036e` | 0.0040 | `d0cdb54ed4c9bb9d` |
| `media/voice/c3c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `29621f3bf13c` | 0.0035 | `af85bf143b0cb33a` |
| `media/voice/c3d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `cd35e3ff8e3f` | 0.0031 | `fef9e9e544df2b88` |
| `media/voice/c3e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `d0cbde7b1d32` | 0.0028 | `28d4461d7479fdf4` |
| `media/voice/c4a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `33d24dc2113c` | 0.0035 | `99bd291021ebb599` |
| `media/voice/c4b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `762c16a084d1` | 0.0028 | `ae259bb9e61ad3a1` |
| `media/voice/c4c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `dd490566a0f4` | 0.0027 | `7c4025ca45bce358` |
| `media/voice/c4d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `59ce408db06d` | 0.0046 | `d6418d1559024557` |
| `media/voice/c4e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `25db90b29e40` | 0.0033 | `509ad77f85042ccb` |
| `media/voice/c5a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `ac03275410b9` | 0.0029 | `4a5099f23bfcf018` |
| `media/voice/c5b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `15844a6e46a2` | 0.0032 | `7060f4c1c9912c91` |
| `media/voice/c5c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `df6a1b2eb596` | 0.0032 | `e07de3ac1a6a08e2` |
| `media/voice/c5d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `7eaafc4a5c97` | 0.0036 | `77ad36b644a04dfa` |
| `media/voice/c5e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `42c5e1a98fbc` | 0.0033 | `ad6316d5bff9db59` |
| `media/voice/c5f.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `caf1d4c713c1` | 0.0043 | `60d0075328f60e82` |
| `media/voice/c6a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `a30c6ac7a137` | 0.0036 | `836b22e43db9aa32` |
| `media/voice/c6b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `60631152ab3c` | 0.0030 | `f05d787cfebb451a` |
| `media/voice/c6c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `27aaa8115c27` | 0.0034 | `8ed0cc0f7847149d` |
| `media/voice/c6d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `08ad2078bc5a` | 0.0037 | `eaf464168f65a62d` |
| `media/voice/c6e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `e497889bf802` | 0.0036 | `b06f20253abd3227` |
| `media/voice/c7a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `a008f523402d` | 0.0034 | `740d74198a541e77` |
| `media/voice/c7b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `93257b8ef706` | 0.0029 | `3c1a355400d1f18c` |
| `media/voice/c7c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `80a006bc2d56` | 0.0038 | `4dc21eac2ad2d05c` |
| `media/voice/c7d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `1d2fff93089a` | 0.0031 | `5032d5a7101b2f64` |
| `media/voice/c7e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `e7035da2f1f4` | 0.0033 | `7067d56aec2a9e47` |
| `media/voice/c8a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `570777543697` | 0.0036 | `263476710c06314c` |
| `media/voice/c8b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `4fe2e7299b1b` | 0.0020 | `aff32f78b718ca42` |
| `media/voice/c8c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `53737beffce5` | 0.0040 | `fd3a66f3c0f64f15` |
| `media/voice/c8d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `86b5089a6a1f` | 0.0033 | `97e523ef33c3d5a8` |
| `media/voice/c8e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `aa34fe06b7ab` | 0.0044 | `4d21c9350ec6565a` |
| `media/voice/e1.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `3c0273294911` | 0.0034 | `0381879e6488f1e8` |
| `media/voice/e2.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `1ec0e6304867` | 0.0034 | `4ed5dfd73044d24c` |
| `media/voice/e3.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `4481fc29a12d` | 0.0042 | `245c1b28b06ad1ca` |
| `media/voice/e4.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `d97b5e752e40` | 0.0023 | `8d2496e907aaff81` |
| `media/voice/p1.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `0ffe38957060` | 0.0024 | `ffce36fcd38374cb` |
| `media/voice/p2.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `4b71f8880af5` | 0.0032 | `74f153e14366c0fe` |
| `media/voice/p3.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `9d8da5d98058` | 0.0039 | `f71f41a5601bae7d` |
| `media/voice/p4.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `65e54743f867` | 0.0027 | `3a76374f3b3c00af` |
| `media/voice/p5.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `e9b89bbe1b5c` | 0.0035 | `73e06275e5666646` |
| `media/voice/p6.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Sadachbia | 2026-12-01 | `40b4b77b6584` | 0.0031 | `031d876401cca5fd` |

Shipped files: 1.45 EUR. The ledger also counts calls whose output was not used (voice auditions, listening checks, retakes).

## Prompts

Image prompts below begin with this shared style text, written as `[STYLE]` (the map's without the sentence "Wide cinematic composition."):

> Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a river-valley palette of slate blue, dusk violet, wet stone grey, lamp amber, brick red and reed green, soft low light, the gentle grain of textured paper. Wide cinematic composition. Grounded, quiet, a little wry. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border.

### `media/clips/e2.mp4`

Slow pull-back from the belfry at sunset, beginning exactly from this painted frame and keeping its watercolour look. The great bell swings and its silver clapper strikes; with each stroke a faint ring of golden light spreads out over the valley, and rooks rise from the trees. Natural, restrained motion, no cuts, no morphing, no new figures, no text. Sound: one deep, clear, resonant bell toll every few seconds, wind; no music, no voices.

### `media/clips/p3.mp4`

Slow, steady push-in on the belfry at sunset, beginning exactly from this painted frame and keeping its watercolour look. The great bronze bell swings slowly back and forth on its headstock as Vesper pulls the rope; its empty mouth turns toward the camera and the cut leather strap sways inside. Dust drifts in the low light; swifts circle outside. Natural, restrained motion, no cuts, no morphing, no new figures, no text. Ambient sound only: wind, creaking timber, the rope; the bell makes no sound at all; no music, no voices.

### `media/map.webp`

[STYLE] A hand-drawn storybook map of a river valley seen from directly above, drawn on old cream parchment in brown and grey ink with soft watercolour washes. Along the bottom a slow river with a straight stone-banked canal beside it. Eight small pictorial landmarks spread well apart across the sheet: lower left, a stone canal lock with sluice gates and a lock-house; lower middle, a cracked brickworks with tall bottle kilns and chimneys; in the middle left, on a round hill above a small village of grey roofs, a walled court with an open stone bell tower; in the middle right, a mine entrance with timber head-frames and tiny lamps on the hillside; upper middle, a gatehouse with an iron door cut into a cliff; lower right of centre, a weir where a narrow old canal leaves the river and runs into a tunnel in the hill; on the right, the deep workings of the mine shown as a cut-away of tunnels under a black boulder; upper right, at the head of the valley, a low dark stone doorway into the hill among old standing stones. Wooded slopes, fields and hatched hills between, large plain areas of parchment. Absolutely no text, no letters, no words, no labels, no numbers, no compass lettering, no legend, no cartouche. Landscape 3:2 format.

### `media/music/dawn.mp3`

Warm, hopeful folk instrumental at sunrise: fiddle and guitar bring back a gentle evening melody, brighter now, joined at last by soft deep tolling bell tones and a slow string swell; unhurried, with space for a narrator's voice. Instrumental only, no vocals, no drums.

### `media/music/deep.mp3`

Dark underground ambient instrumental: deep cello drones, distant plucked notes like dripping water, a slow low pulse, cavernous reverb, with space for a narrator's voice. Instrumental only, no vocals, no bells or chimes.

### `media/music/dread.mp3`

Slow, sparse, uneasy instrumental: low bowed strings, a muted frame-drum heartbeat, long silences and a cold breathy flute; tension without melodrama, with space for a narrator's voice. Instrumental only, no vocals, no bells or chimes.

### `media/music/dusk.mp3`

Quiet river-valley folk instrumental at evening: a solo fiddle melody over soft fingerpicked guitar and a low bowed drone, slow and a little wistful, with space for a narrator's voice. Instrumental only, no vocals, no drums, no bells or chimes.

### `media/stills/c1a.webp`

[STYLE] Reed Lock at deep dusk: a long stone canal lock with heavy timber sluice gates and two narrow plank crossings, a stone lock-house with one lit window, a wide wooden barge moored against the wall, tall reeds on the far bank. Pale fog lies on the black water. Far away up the valley, on a hill, the dark silhouette of a bell tower against the last light. Landscape 16:9 format.

### `media/stills/c1b.webp`

[STYLE] The attached images are reference sheets (Elion, Guy, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. On a wet stone towpath beside the lock at night, three figures stand together by the light of a lantern hung on a post: Elion in the middle with his warhammer and shield, calm; Guy beside him with his greatsword resting on his shoulder, half a smile; Chruna a step ahead with her two halberds, leaning forward. They are all looking across the dark lock toward the fog on the far side.

### `media/stills/c1c.webp`

[STYLE] The attached images are reference sheets (a ghast, a skeleton, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Two skeletons and a ghast climb dripping up the stone steps of a canal lock out of black water and fog, at night. None of them looks at the viewer: all three have their heads raised, staring up and away at a tiny dark bell tower on a distant hill. Reeds, mist, a cold moon behind cloud. Landscape 16:9 format.

### `media/stills/c1d.webp`

[STYLE] The attached images are reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Grey early dawn at the canal lock. Chruna stands on the lock wall holding up the end of a thick hemp mooring rope: it has been cut cleanly through, not frayed. Behind her a wide wooden barge has drifted crooked across the lock chamber. Scattered old bones lie on the steps behind. Her face is set and angry. Landscape 16:9 format.

### `media/stills/c1e.webp`

[STYLE] The attached images are reference sheets (Guy, Elion, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Close view of the wet planks of a barge deck at dawn: a trail of small bare clawed footprints printed in red brick dust, and a long scraped groove where something heavy was dragged. Guy crouches with a lantern, looking at the prints; Elion kneels beside him, rubbing red dust between finger and thumb. Landscape 16:9 format.

### `media/stills/c2a.webp`

[STYLE] The attached images are reference sheets (Elion, Guy, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. An old brickworks on a slope above a canal in pale morning mist: a long building of red brick with a great crack running down its middle from roof to ground, three tall bottle kilns and two chimneys, heaps of broken brick and red dust. Two small figures, seen from behind, walk up the track toward it: Elion in his steel plate and white tabard with his round white shield, and Guy with his greatsword on his shoulder. Landscape 16:9 format.

### `media/stills/c2b.webp`

[STYLE] The attached images are reference sheets (a goblin boss, a goblin, a kobold, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Inside the brickworks, between rows of raised brick kilns: a goblin boss and a smaller goblin lever shining brass plates off an iron kiln door with long iron bars, a sack of brass fittings at their feet. On top of a stack of bricks a kobold lookout sits with its spear across its knees, looking the wrong way, yawning. Red dust in shafts of light. Landscape 16:9 format.

### `media/stills/c2c.webp`

[STYLE] The attached images are reference sheets (Guy, Elion, a goblin boss, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A brick aisle between kilns. Guy stands at ease in the middle of it, greatsword point-down, one hand raised in a polite gesture as if asking directions; Elion stands behind him, shield up, sighing. Ahead of them the goblin boss turns with an iron bar in its hand and a wide insolent grin; the kobold scrambles off the bricks. Landscape 16:9 format.

### `media/stills/c2d.webp`

[STYLE] The attached images are reference sheets (Elion, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Close-up of an armoured hand in a steel gauntlet with brass edging, palm up, holding three worn, dull gold coins, each stamped with two small alder leaves side by side; a little dry grave earth still on them. Behind, out of focus, red brick and the white of a tabard with a gold sunburst. Landscape 16:9 format.

### `media/stills/c2e.webp`

[STYLE] The attached images are reference sheets (Guy, Elion, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Sunset on a track above the brickworks. Guy and Elion, seen from behind, stop and look up across the valley: on the opposite hill, a line of small torch flames winds up a road toward a walled court and a dark bell tower. Violet sky, a few stars, red brick dust on their boots. Landscape 16:9 format.

### `media/stills/c3a.webp`

[STYLE] The attached images are reference sheets (the great bronze bell and its silver clapper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. View from high in an open stone belfry at night, looking down past the rim of a great bronze bell whose mouth is empty (no clapper inside it, only a cut leather strap): below, a paved court with stone bell piers and a wall with a small side gate, and beyond it a hill road with exactly seven torches climbing toward the gate. A wooden mallet rests on the belfry floor in the foreground. Landscape 16:9 format.

### `media/stills/c3b.webp`

[STYLE] The attached images are reference sheets (Curogana, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A paved court at night between stone bell piers. Curogana stands in the middle, small flames and sparks curling around the fingers of one hand, the other hand pointing sternly up at the bell tower above. High in the lit belfry arch, tiny, Vesper leans out with a mallet. Torchlight glows over the wall behind her. Landscape 16:9 format.

### `media/stills/c3c.webp`

[STYLE] The attached images are reference sheets (Chruna, Elion, a goblin, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A narrow stone side gate in a court wall at night. Chruna stands braced in the gateway with both halberds, facing outward; through the gate, goblins with torches, a saw and coils of rope rush up the road toward her. Behind her Elion runs across the paving with his warhammer, out of breath. Torchlight and deep shadows. Landscape 16:9 format.

### `media/stills/c3d.webp`

[STYLE] Still life on the paving stones of a court at night: a big two-man bow-saw, coils of rope, grappling hooks and a guttering torch, dropped where goblins fell. Up behind, the bell tower with the great bell dark in its arch. Curogana's crimson coat and Chruna's boots at the edge of the frame. Landscape 16:9 format.

### `media/stills/c3e.webp`

[STYLE] The attached images are reference sheets (Curogana, Chruna, Elion, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Curogana crouches in the court by lantern light holding up a small goblin boot crusted with white chalk, rubbing the powder between finger and thumb. She looks off toward the dark hills where a few mine lamps glow. Chruna stands behind her leaning on a halberd, and Elion bandages his own arm. Landscape 16:9 format.

### `media/stills/c4a.webp`

[STYLE] The attached images are reference sheets (Mara, Curogana, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A steep mine road on a hillside under a grey sky, timber head-frames and a mine entrance with hanging lamps above. A crowd of miners with picks and lamps hurries downhill. Against the flow, walking uphill toward the mine, Mara with her shield and longsword; Curogana and Chruna, coming up the road, turn to look at her. Landscape 16:9 format.

### `media/stills/c4b.webp`

[STYLE] A small shrine cut into the rock of a mine gallery, lit by oil lamps on iron hooks: a row of empty wooden armour stands, two of them knocked over, and a stone niche with old offerings. In the dust of the floor, the prints of heavy iron feet lead away into the dark gallery. Landscape 16:9 format.

### `media/stills/c4c.webp`

[STYLE] The attached images are reference sheets (an animated suit of armour, Chruna, Mara, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A lamp-lit mine gallery with a seam of uncut rock down its middle. Two empty suits of animated armour march toward the viewer, a plain walking skeleton following behind them; the faint cold glow inside their visors. In the near foreground, seen from behind, Chruna lifts her halberds, Mara raises her shield and Curogana's hand fills with fire. Landscape 16:9 format.

### `media/stills/c4d.webp`

[STYLE] The attached images are reference sheets (Mara, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Close view of a dented dark iron breastplate lying on a mine gallery floor among other armour pieces, its etched chest sigil clearly two alder leaves side by side. Mara crouches beside it with one hand on the metal, lamp light on her face, thoughtful. Landscape 16:9 format.

### `media/stills/c4e.webp`

[STYLE] Looking down a deep timbered mine shaft with a ladder, lamp light fading into darkness. Far below at the bottom, an ancient dressed-stone wall with a ragged dark breach in it, and fresh red bricks that once filled the breach lying scattered on the floor, pushed outward from the other side. No people and no animals in the picture. Landscape 16:9 format.

### `media/stills/c5a.webp`

[STYLE] A great door made entirely of dark riveted iron plates, no wood, set in a stone gatehouse carved into the face of a grey cliff, reached by a narrow path with a sheer drop. The door is barred from inside; a goblin peers out of an arrow slit above it. Overcast afternoon, ravens on the ledges. Landscape 16:9 format.

### `media/stills/c5b.webp`

[STYLE] The attached images are reference sheets (Ilyra, Mara, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. On the narrow cliff path to the iron door, Ilyra strides ahead with her quarterstaff in one hand and her spellbook open in the other, reading as she walks, quietly furious. Mara walks beside her with her shield, one eyebrow raised, looking at her sideways. The iron door ahead. Landscape 16:9 format.

### `media/stills/c5c.webp`

[STYLE] The attached images are reference sheets (Rattlecap, a skeleton, a goblin, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Inside a forged stone hall with iron pillars and shelves of ledgers: a barricade of heavy chests and overturned tables. Rattlecap crouches behind it with two goblin warriors, shouting, terrified, his necklace of bottle-caps swinging. Behind him, much calmer, a skeleton stands with an arrow on its bow, and it is plainly the goblins it is watching. Landscape 16:9 format.

### `media/stills/c5d.webp`

[STYLE] The attached images are reference sheets (Mara, Rattlecap, Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. In the vault hall, Mara sits calmly on top of Rattlecap, who lies flat on his stomach on the floor, talking fast and waving his hands; his iron helm has rolled away. Ilyra stands over them taking notes in her spellbook. Scattered goblin gear and old bones around them. Landscape 16:9 format.

### `media/stills/c5e.webp`

[STYLE] The attached images are reference sheets (Ilyra, Mara, Rattlecap, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Lamplight in the vault archive. Ilyra sits at a long table reading from a large old parchment charter with a heavy wax seal of two alder leaves hanging from it on a cord. Mara leans on a shelf listening; Rattlecap, tied up on a stool, listens too, ears drooping. Landscape 16:9 format.

### `media/stills/c5f.webp`

[STYLE] Painted like a faded old chronicle, in sepia and pale gold washes: long ago, villagers in old-fashioned clothes pour molten silver from a crucible into a long mould by a forge; behind them a great bronze bell is hauled up into a new stone tower; and in the background, under the hill, two tall wrapped figures in bronze collars lie down on stone beds with their arms crossed. Landscape 16:9 format.

### `media/stills/c6a.webp`

[STYLE] Night at a stone weir where a narrow old canal leaves a river: the canal runs straight into a dark arched tunnel mouth in a wooded hillside. A big timber weir gate with an iron winding wheel stands open. Fog on the black water, and under the surface, faintly, pale shapes moving toward the tunnel. Landscape 16:9 format.

### `media/stills/c6b.webp`

[STYLE] The attached images are reference sheets (Ilyra, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. On the stone walkway of the weir at night, Ilyra points with her quarterstaff at the big iron winding wheel of the weir gate, explaining; Elion listens with his shield on his arm; Curogana holds a small flame in her palm for light, looking past them at the dark towpath. Landscape 16:9 format.

### `media/stills/c6c.webp`

[STYLE] The attached images are reference sheets (a ghoul, a ghast, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A wet stone towpath along the canal at night. Three ghouls crouch along it on all fours, heads low, like dogs waiting at a door, and a ghast squats among them; all their pale eyes turned toward the viewer. Fog, reeds, the weir wheel behind them. Landscape 16:9 format.

### `media/stills/c6d.webp`

[STYLE] The attached images are reference sheets (Elion, Curogana, Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Grey dawn. The old ore canal has drained: a straight stone channel of glistening black mud running into the dark tunnel mouth in the hill. Down the middle of the mud, a single long smooth drag groove and many bare footprints. The weir gate stands shut. At the edge, small and seen from behind, Elion in his white tabard with his shield, Curogana in her crimson coat and Ilyra in her blue-teal robe with her staff look down into it. No other people or creatures. Landscape 16:9 format.

### `media/stills/c6e.webp`

[STYLE] The attached images are reference sheets (Hessa, Vesper, the great bronze bell and its silver clapper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Inside the belfry by lantern light. Hessa, sitting on an upturned bucket, winds a linen bandage around Vesper's raw, blistered hands while he leans against the bell, exhausted; the wooden mallet lies on the floor, its handle cracked. The bell's open mouth is empty: no clapper hangs inside it, only a cut leather strap. Through the arch, on the dark roads of the valley below, small pale figures all walking the same way, uphill. Landscape 16:9 format.

### `media/stills/c7a.webp`

[STYLE] A great cavern deep in a mine where a muddy channel ends: overhead hangs a huge glossy black boulder, and small iron things, nails, a buckle, a lamp hook, have been pulled up against its underside. Across the far side runs an ancient dressed-stone wall with a ragged breach; through it, old stone steps lead down into green-grey darkness. No people and no animals: the cavern is empty. Landscape 16:9 format.

### `media/stills/c7b.webp`

[STYLE] The attached images are reference sheets (an animated suit of armour, a specter, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Five empty suits of animated armour stand shoulder to shoulder in a line across the breach in an ancient wall, cold light in their visors, two alder leaves etched on each breastplate. Among them hangs the specter of Arn Pike, a young miner: a pale icy-blue ghostly figure in a tattered hooded shroud, the face under the hood still young, hollow-cheeked and furious. Deep cavern darkness, lamp light from the left. Landscape 16:9 format.

### `media/stills/c7c.webp`

[STYLE] The attached images are reference sheets (Mara, Elion, Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Deep underground in a dark mine cavern, rough rock walls and old timbers, no sky. Close view of Mara in lamp light, shield raised and longsword ready, her face hard and grieving, eyes fixed ahead on something pale in the dark. On either side of her, half in shadow, Elion with his warhammer and Ilyra with her staff step up to stand with her. Landscape 16:9 format.

### `media/stills/c7d.webp`

[STYLE] The attached images are reference sheets (Mara, Elion, Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. In the dark cavern, among scattered pieces of fallen armour, Mara stands with her head bowed and her sword lowered; Elion beside her with one hand raised in a quiet blessing. A little apart, by the breach in the old wall, Ilyra holds up a lamp and waits. Stillness, soft warm light in a great dark. Landscape 16:9 format.

### `media/stills/c7e.webp`

[STYLE] The attached images are reference sheets (Guy, Chruna, Curogana, Elion, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Old worn stone steps lead down through a breach into green-grey darkness. Four figures go down them with lamps: Guy with his greatsword, Chruna with her halberds, Curogana with fire in her hand, Elion with his shield. At the top, framed in the breach, Mara and Ilyra stand guard with their backs to the dark. Landscape 16:9 format.

### `media/stills/c8a.webp`

[STYLE] The attached images are reference sheets (a mummy, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A long low crypt hall of pale stone with rows of stone burial beds under green-grey light. On the two largest beds at the far end, the two Alders, founders of the valley, as two tall mummies in layered ivory grave linen with broad tarnished bronze funerary collars and small cold green lights in their eye sockets; the brother taller, the sister wearing a thin bronze circlet, are sitting up, slowly, as if woken. Between them on a stone altar lies a long silver rod with a pear-shaped end, wrapped in grave linen like a swaddled baby. Landscape 16:9 format.

### `media/stills/c8b.webp`

[STYLE] The attached images are reference sheets (a wight, a ghast, a zombie, a mummy, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. In the crypt hall, by the altar with the linen-wrapped clapper, stands their steward, a wight: a tall gaunt corpse with grey-brown skin, long thin white hair and cold blue-green eyes, in dark studded leather and a tattered grey cloak, a tarnished chain of office on his chest, a longsword in his hand, one hand raised as he speaks with cold courtesy. Behind him in the gloom, a ghast crouches and a zombie shuffles forward. The two wrapped founders loom on their beds behind. Deep underground: no windows, no daylight, no sky. Landscape 16:9 format.

### `media/stills/c8c.webp`

[STYLE] The attached images are reference sheets (Guy, Elion, Chruna, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. At the near end of the crypt hall four heroes stand side by side facing the far end: Guy with his greatsword and a cheerful, steady look; Elion with his shield raised; Chruna silent with both halberds lowered to strike; Curogana with both hands blazing with fire that lights the green gloom orange. Landscape 16:9 format.

### `media/stills/c8d.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Chruna climbs old stone steps out of a crypt, bent under the weight of a huge pale-silver bell clapper strapped across her back, jaw set. Behind her Guy reaches out a hand to help and she ignores it; Elion and Curogana follow with lamps, exchanging a look. Below them, in the crypt, two wrapped figures lie still on their stone beds. Landscape 16:9 format.

### `media/stills/c8e.webp`

[STYLE] The attached images are reference sheets (Vesper, Guy, Chruna, Elion, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Sunrise over a paved court with stone bell piers. Through the gate come six tired, muddy heroes, Guy and Chruna carrying a long barge-pole on their shoulders with a great silver clapper slung beneath it; beside them Elion in steel plate and white tabard, Curogana (an elf with a thick copper-red braid) in her crimson coat, Mara (dark brown hair in a short braid) in mail with her teal tabard and round teal shield, and Ilyra, young, black hair in a bun, in her blue-teal robe with her staff. On the steps of the bell tower Vesper stands with bandaged hands, speechless. Exactly these seven people, nobody else. Landscape 16:9 format.

### `media/stills/e1.webp`

[STYLE] The attached images are reference sheets (Vesper, Chruna, Guy, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Morning inside the stone belfry. Vesper stands on a ladder fastening a new thick leather strap to hang the silver clapper back inside the great bronze bell; Chruna holds the ladder steady; Guy stands nearby holding Chruna's two halberds awkwardly; Curogana stands directly underneath the bell, looking straight up into it, delighted. Landscape 16:9 format.

### `media/stills/e2.webp`

[STYLE] The attached images are reference sheets (the great bronze bell and its silver clapper, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. The great bronze bell swinging in its open stone belfry at sunset, its silver clapper back in place and striking; Vesper pulls the rope below, eyes closed. Beyond the arches the whole valley glows gold, rooks lift from the trees, and faint rings of golden light spread through the evening air from the tower. Landscape 16:9 format.

### `media/stills/e3.webp`

[STYLE] The attached images are reference sheets (Elion, Hessa, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A quiet country road at the end of the day, long shadows: here and there along the verge, still shapes lie peacefully in the grass as if asleep, covered with cloaks. Elion walks slowly along the road with a spade over his shoulder, and Hessa beside him on her stick, stopping at each one. Soft gold and violet light. Landscape 16:9 format.

### `media/stills/e4.webp`

[STYLE] The attached images are reference sheets (Rattlecap, Mara, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A spiral stone stair inside a bell tower, warm evening light. Rattlecap sweeps the steps with a broom much too big for him, tufts of wool stuffed in both his long ears, wincing as the bell rings above. On a step higher up Mara sits with her arms folded, keeping an eye on him. Landscape 16:9 format.

### `media/stills/e5.webp`

[STYLE] The bell tower on its hill seen from far off at dusk, small against a wide violet sky with the first stars; the village below with warm lit windows; the canal a thin silver line; peace. Landscape 16:9 format.

### `media/stills/p1.webp`

[STYLE] The attached images are reference sheets (the great bronze bell and its silver clapper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. View from high inside an open stone belfry at sunset, looking out between two stone pillars over a long green river valley: a slow river and a straight canal with a stone lock far below, a cluster of grey village roofs, the chimneys of a brickworks with thin smoke, wooded hills and, on the far hillside, the tiny lamps of a mine coming on. In the left foreground, the dark green-bronze curve of a great bell's shoulder with a band of small raised alder leaves; the bell hangs whole and still, its clapper inside it and out of sight. Nothing lies on the ledge or the floor. Warm amber sky, violet shadows. Landscape 16:9 format.

### `media/stills/p2.webp`

[STYLE] The attached images are reference sheets (Hessa, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Dusk on the worn stone steps at the foot of a bell tower. Hessa (a little younger than on her sheet, but already old) sits on the steps holding a small swaddled baby wrapped in a grey blanket; the baby has dusky reddish-grey skin and two tiny curling black horn-buds, and grips her finger. She looks down at it with a dry, amused half-smile. Her blackthorn stick leans on the step. Above them the tower and the evening sky. Landscape 16:9 format.

### `media/stills/p3.webp`

[STYLE] The attached images are reference sheets (Vesper, the great bronze bell and its silver clapper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Inside the open stone belfry at sunset. Vesper hauls down on a thick bell rope with both hands, looking up, puzzled. Above him the great bronze bell is tipped up on its headstock, swinging, and its open mouth is empty: no clapper, only a cleanly cut thick leather strap hanging inside. Dust in the low orange light, swifts circling outside the arches. His lute hangs on a peg on the wall. Landscape 16:9 format.

### `media/stills/p4.webp`

[STYLE] A steep cobbled village street at the last light of dusk, grey stone houses with lit windows. Villagers stand in their doorways and in the street, an old man, a woman with a child, a baker with flour on his apron, all looking up toward a bell tower on the hill above. Below, at the bottom of the street, pale fog rises off a canal and creeps uphill between the houses while the chimney smoke above blows the other way. Landscape 16:9 format.

### `media/stills/p5.webp`

[STYLE] The attached images are reference sheets (Vesper, Hessa, the great bronze bell and its silver clapper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Night inside the belfry, lit by one lantern on the floor. Vesper, coat off and sleeves rolled, swings a heavy wooden mallet against the rim of the great bronze bell, wincing at the shock in his hands; the bell's mouth is empty, no clapper inside it. Hessa sits on the top step of the spiral stair with her stick across her knees, watching him, unimpressed but approving. Through the arches, darkness and a few fog-blurred lights in the valley. Landscape 16:9 format.

### `media/stills/p6.webp`

[STYLE] The attached images are reference sheets (Vesper, in that order). Paint the scene below as a new wide illustration; draw each named character or creature exactly as on its sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. A narrow spiral stone stair inside a bell tower at night, lit by a lantern in a niche. Vesper sits on a step with his lute across his knees and a cup of tea beside him, leaning forward to listen. Below him, coming up the stair, the shadows of several armed people, only their silhouettes and the glint of a halberd blade and a sword. Warm lamplight above, cold blue dark below. Landscape 16:9 format.

### `media/voice/c1a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The first of the dead came up out of the canal at Reed Lock, by the lower crossing, an hour after the toll that never came.

### `media/voice/c1b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Elion, our priest, had come down because the lockkeeper sent for one. Guy and Chruna were at the lock-house waiting for the morning barge. Nobody sent for them. They came anyway.

### `media/voice/c1c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: There were three: two that were mostly bones, and one that was worse. Elion said afterwards that they weren't looking at the lock at all. They were looking uphill, at the tower.

### `media/voice/c1d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: When it was done, Chruna found the barge she'd paid passage on drifting loose in the lock. The mooring rope hadn't snapped. Someone had cut it, clean, the same as the strap in my bell.

### `media/voice/c1e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: On the deck were small bare footprints and red brick dust. Guy said goblins. Elion said Split Kiln. Chruna came up the hill to sit on my stairs with her halberds, in case anyone else wanted my bell.

### `media/voice/c2a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: In the morning Guy and Elion followed the brick dust to Split Kiln, the old brickworks above the canal, cracked down the middle by a frost before anyone's grandmother was born.

### `media/voice/c2b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Goblins were at work there, prying the brass off the kiln doors with iron bars: whatever shines, whatever sells. A kobold kept watch, badly.

### `media/voice/c2c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Guy asked them, politely, where my clapper was. The big one laughed: Rattlecap had it, and Rattlecap paid better. Guy said he hadn't made an offer yet. Then it stopped being polite.

### `media/voice/c2d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The goblins had been paid in gold. Old gold, stamped with two alder leaves. Elion went pale. That is the coin we put on the eyes of the dead, and only the oldest graves have it.

### `media/voice/c2e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Someone was paying goblins out of graves. And from the kiln road, as the sun went down, they could see torches going up the hill toward Bell Court.

### `media/voice/c3a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Seven torches came up the hill that evening. I counted them from the belfry between strokes of the hammer.

### `media/voice/c3b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Curogana had come over the mountains in summer just to hear our bell; she said it was the truest note she'd ever heard. She took my hammering as an insult, but said that if I stopped to look over the wall, she'd set fire to me too.

### `media/voice/c3c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Chruna held the side gate. Elion came up the hill at a run and got there just in time; Guy had gone down to the village to see the doors barred. I kept hitting the bell. It was what I was for.

### `media/voice/c3d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The goblins hadn't come for the court. They had brought a saw and ropes. They meant to cut the bell down, so that nobody could ring it at all, not even badly.

### `media/voice/c3e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Their boots were white with chalk. Curogana said there is only one place in the valley with chalk like that: the upper galleries of Lantern Mine.

### `media/voice/c4a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Lantern Mine keeps a watch, and Mara is its captain. When Curogana and Chruna came up the mine road the next day, the miners were coming down it fast, and Mara was the only one going the other way.

### `media/voice/c4b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The miners hadn't run from goblins. “The old armour in the shrine,” Mara said. “It got down off its stands this morning and started walking. Since your bell stopped.”

### `media/voice/c4c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Curogana asked whose armour it was. Nobody knew; it had stood there since the mine was dug. “Then it's nobody's,” said Chruna, “and nobody will miss it.”

### `media/voice/c4d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Every plate of it was stamped with two alder leaves, the same as the gold. Mara said that is the founders' mark: the Alders, a brother and a sister, who dug the mine, cut the lock and built the kilns, and are buried somewhere under all three.

### `media/voice/c4e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Then she told them what the miners had told nobody. In spring, on the deep shift, they had broken through into an old wall. They bricked it up again. It did not stay bricked.

### `media/voice/c5a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: It took two more days to find Rattlecap. He had barricaded himself in the Forged Vault, the founders' old strongroom in the cliff, behind the only iron door in Alderreach.

### `media/voice/c5b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Ilyra keeps the valley's records in that vault, and she did not want goblins among her ledgers. Mara asked her whether she could fight. Ilyra said she had read a great deal about it.

### `media/voice/c5c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Rattlecap shouted through the bars that he didn't have the clapper, he'd only carried it, and nothing they could do to him was worse than what stood behind him. Behind him stood a skeleton with a bow.

### `media/voice/c5d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Mara knocked Rattlecap flat with the side of her blade and sat on him until he talked. He had handed the clapper over at Reed Lock's upper weir, to things that came up out of the old ore canal and carried it away under the water.

### `media/voice/c5e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Then Ilyra fetched the founders' charter down from her own shelves, and read it aloud by lamplight. The Alders had not wanted to stop ruling just because they were dead.

### `media/voice/c5f.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: So the valley melted the Alders' silver into a clapper, hung it in a bell, and rang it every evening to tell them their day was over. That is what the toll is for. Not for us. For everyone whose day is done.

### `media/voice/c6a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Above Reed Lock, an old ore canal runs into the hill, all the way to the deep workings of the mine. The dead had carried my clapper into it, under the water, where nobody living could follow.

### `media/voice/c6b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Ilyra said that if they shut the upper weir, the ore canal would drain by morning and leave a road into the hill. The dead had thought of that too, and left the weir guarded.

### `media/voice/c6c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Ghouls crouched along the towpaths like dogs at a door, with a ghast among them. Elion said a short prayer. Curogana said a longer one, mostly about what she meant to do to them.

### `media/voice/c6d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: They shut the weir at midnight. By dawn the ore canal was a ditch of black mud running into the dark under the hill, and in the mud was a long drag mark, the width of a clapper.

### `media/voice/c6e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: In the tower my hands had split. Hessa climbed all the stairs with bandages, which she should not have done, and told me the note was going thin. Every night more of the dead turned off the roads toward us.

### `media/voice/c7a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The drained canal comes out on the deep shift, under the black loadstone that tugs at every buckle. There was the wall the miners broke in spring, and through the gap, steps going down.

### `media/voice/c7b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The founders' guard stood across the gap: five suits of armour with alder leaves on their breasts. With them was a pale, cold shape that had been a man.

### `media/voice/c7c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Mara knew him. Arn Pike, one of her miners, lost the week they broke the wall. “He was on my watch,” she said. That was all she said. Elion and Ilyra went in beside her.

### `media/voice/c7d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: When it was over, Mara said his name once, to the dark. Elion said the rest of the words. Ilyra waited by the breach with the lamp and did not hurry them.

### `media/voice/c7e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Guy and Chruna had spent the week guarding my stairs. Curogana fetched them, and they came up the dry canal at a run. Mara and Ilyra stayed to hold the breach; the other four went down into the Reliquary.

### `media/voice/c8a.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The Reliquary is a long hall of stone beds, and on the two biggest the Alders were sitting up. Between them, on the altar, lay my clapper, wrapped in grave linen like a baby.

### `media/voice/c8b.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Their steward did the talking; it was he who had paid the goblins. “They built this valley,” he said. “Nobody tells them when the day is over.”

### `media/voice/c8c.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Guy said he'd been told when the day was over every evening of his life, and had never once minded. Elion raised his shield. Chruna said nothing. Curogana lit both hands. Up in my tower, the sky was going grey.

### `media/voice/c8d.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: When it was over, the Alders lay back down on their stone beds, as if they had only sat up to see who was coming. Chruna carried the clapper out on her back. It weighs more than she does. She would not let anyone help.

### `media/voice/c8e.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: They came up the hill to Bell Court at sunrise, all six of them, with the clapper slung from a barge-pole. I came down the stairs to meet them and could not think of a single thing to say. For me, that is a first.

### `media/voice/e1.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: We hung it back that same morning. Chruna held the ladder, Guy held Chruna's halberds, and Curogana insisted on standing right underneath the bell, and nobody could talk her out of it.

### `media/voice/e2.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: At sunset I pulled the rope. I had heard that note every evening of my life, and it was the first time I really listened. Curogana was right. It is true all the way through.

### `media/voice/e3.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Out on the roads, the dead who had walked toward us all week lay down where they stood, like people who had waited up too long. Elion buried every one. Hessa went with him and said their names. She knew them all.

### `media/voice/e4.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Rattlecap sweeps the belfry stairs now. It was that or Mara. He says he doesn't mind the bell. He says you get used to it.

### `media/voice/p1.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: In Alderreach the evening bell rings at sunset, and has done for as long as there has been an Alderreach. People here call it the vesper.

### `media/voice/p2.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Old Hessa the ringer found me on the belfry steps one evening, about the size of a loaf, horns and all. She named me after the bell. She thought that was funny. She was right.

### `media/voice/p3.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: This autumn Hessa's knees gave out and the rope came to me. On my ninth evening as ringer I pulled it, and the bell swung, and made no sound at all. Someone had cut the clapper out.

### `media/voice/p4.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: The sun went down in silence. People came out of their doors and stood looking up at the tower. Down on the canal, the fog began to climb the hill against the wind.

### `media/voice/p5.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: Hessa said a bell struck with a hammer is not the toll. But it is a note, and a note is better than nothing. So every night after that I sat up there and hit it.

### `media/voice/p6.mp3`

Style: warm, wry and unhurried: a young musician telling a story he has told before, amused at himself and quietly moved in the right places; he shifts his tone only lightly for other people's quoted words, never a caricature, never theatrical

Text: I am Vesper. I'm a musician, not a fighter, which is why I was up a tower. I wasn't at most of what follows. The others told me the rest on the belfry stairs, when they came back.

## Reference images (image inputs, not shipped)

| Reference | What it is | Made with | Date |
|---|---|---|---|
| `armour` | front view of the game's own figure (`monsters/animated_armor`) | the game's figure art | - |
| `bell` | new watercolour sheet for this story | OpenAI Codex CLI (ChatGPT subscription), built-in image_gen tool (prompt hash `4ad791240f0e`) | 2026-12-01 |
| `chruna` | hero watercolour sheet from The Tall Country (redrawn from the game's hero figure art; prompt and cost under "Cast reference sheets" in `game/story/claude-tall-country/PROVENANCE.md`) | OpenAI API, gpt-image-2 | 2026-11-27 |
| `curogana` | hero watercolour sheet from The Tall Country (redrawn from the game's hero figure art; prompt and cost under "Cast reference sheets" in `game/story/claude-tall-country/PROVENANCE.md`) | OpenAI API, gpt-image-2 | 2026-11-27 |
| `elion` | hero watercolour sheet from The Tall Country (redrawn from the game's hero figure art; prompt and cost under "Cast reference sheets" in `game/story/claude-tall-country/PROVENANCE.md`) | OpenAI API, gpt-image-2 | 2026-11-27 |
| `ghast` | front view of the game's own figure (`undead/ghast`) | the game's figure art | - |
| `ghoul` | front view of the game's own figure (`undead/ghoul`) | the game's figure art | - |
| `goblin` | front view of the game's own figure (`goblins/goblin`) | the game's figure art | - |
| `goblin_boss` | front view of the game's own figure (`goblins/goblin_boss`) | the game's figure art | - |
| `guy` | hero watercolour sheet from The Tall Country (redrawn from the game's hero figure art; prompt and cost under "Cast reference sheets" in `game/story/claude-tall-country/PROVENANCE.md`) | OpenAI API, gpt-image-2 | 2026-11-27 |
| `hessa` | new watercolour sheet for this story | OpenAI Codex CLI (ChatGPT subscription), built-in image_gen tool (prompt hash `dc69adeaada2`) | 2026-12-01 |
| `ilyra` | hero watercolour sheet from The Tall Country (redrawn from the game's hero figure art; prompt and cost under "Cast reference sheets" in `game/story/claude-tall-country/PROVENANCE.md`) | OpenAI API, gpt-image-2 | 2026-11-27 |
| `kobold` | front view of the game's own figure (`monsters/kobold_warrior`) | the game's figure art | - |
| `mara` | hero watercolour sheet from The Tall Country (redrawn from the game's hero figure art; prompt and cost under "Cast reference sheets" in `game/story/claude-tall-country/PROVENANCE.md`) | OpenAI API, gpt-image-2 | 2026-11-27 |
| `mummy` | front view of the game's own figure (`undead/mummy`) | the game's figure art | - |
| `rattlecap` | new watercolour sheet for this story | OpenAI Codex CLI (ChatGPT subscription), built-in image_gen tool (prompt hash `ad3111c73f67`) | 2026-12-01 |
| `skeleton` | front view of the game's own figure (`undead/skeleton`) | the game's figure art | - |
| `specter` | front view of the game's own figure (`undead/specter`) | the game's figure art | - |
| `vesper` | hero watercolour sheet from The Tall Country (redrawn from the game's hero figure art; prompt and cost under "Cast reference sheets" in `game/story/claude-tall-country/PROVENANCE.md`) | OpenAI API, gpt-image-2 | 2026-11-27 |
| `wight` | front view of the game's own figure (`undead/wight`) | the game's figure art | - |
| `zombie` | front view of the game's own figure (`undead/zombie`) | the game's figure art | - |

### sheet `hessa`

[STYLE] Grounded, quiet, a little wry. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Hessa, the old bell-ringer: a small, very old woman with a deeply lined brown face, short white hair, bright black eyes and a dry half-smile, in a patched oxblood wool shawl over a long grey dress, leaning on a blackthorn stick, a ring of big iron keys at her belt. Tall portrait format.

### sheet `rattlecap` (with the goblin boss figure's front view attached)

[STYLE] Grounded, quiet, a little wry. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Rattlecap, a goblin boss: small but broad and stocky, mottled olive-green skin, long notched ears with brass rings, narrow yellow eyes, a wide nervous grin of small sharp teeth, a battered iron half-helm with a ragged red plume, a grey wolf-fur mantle over a chain shirt and a dark-red tunic, a red round shield on his back, bare clawed feet, and around his neck a long string of brass bottle-caps, buttons and bits of tin that rattle when he moves. The attached image is the game figure of this goblin boss: keep its build, face, armour and colours, and add the string of bottle-caps. Tall portrait format.

### sheet `bell`

[STYLE] Grounded, quiet, a little wry. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Object reference sheet on a plain warm-grey paper background, evenly lit: the vesper, the great evening bell of Alderreach: a bronze bell taller than a tall man, dark with green patina, a band of small raised alder leaves around its shoulder, hanging from a heavy oak headstock with a big rope wheel in an open stone belfry; its clapper is a long heavy rod of pale silver with a pear-shaped ball at the end, as long as a man's leg, hung from a thick leather strap. Show the bell alone, hanging from its headstock, seen from the front and slightly below, and beside it on the ground the silver clapper on its strap, so both are clearly visible.

## Songs (added 2026-12-03)

Music and vocals were generated locally with ACE-Step 1.5 (MIT licence; repo commit ca1e85f; DiT acestep-v15-turbo with the 5 Hz LM acestep-5Hz-lm-1.7B; text2music, shift 3.0) on the maintainer's PC, at no cost. The lyrics are original, written by Claude (Anthropic) for this game from this story's own text; no line, melody or title is taken from an existing song. The maintainer picked one take per song. Each file was then loudness-normalised with FFmpeg (EBU R128, -16 LUFS, -1.5 dBTP) and re-encoded to MP3 (44.1 kHz stereo, 112 kbps, metadata stripped). The looping themes were cut on whole bars with a 0.5 s equal-power crossfade. Prompt hash: the first 12 hex digits of the SHA-256 of the exact generation request, as the generator recorded it. The caption text and the lyrics file follow the table.

| File | Service | Model | Settings | Date | Prompt hash | Cost (EUR) | SHA-256 (first 16) |
|---|---|---|---|---|---|---|---|
| `media/music/song-a-note-is-better-than-nothing.mp3` | ACE-Step 1.5 (local, MIT) | acestep-v15-turbo + acestep-5Hz-lm-1.7B | text2music, seed 3890734740, 235 s, English vocals | 2026-12-03 | `6821a150f6c3` | 0.0000 | `7cb9fd40bd1ef6ee` |
| `media/music/song-rattlecap-s-broom.mp3` | ACE-Step 1.5 (local, MIT) | acestep-v15-turbo + acestep-5Hz-lm-1.7B | text2music, seed 3199606740, 160 s, English vocals | 2026-12-03 | `49f09013018c` | 0.0000 | `faafa76506b7076c` |

### `media/music/song-a-note-is-better-than-nothing.mp3`: A Note Is Better Than Nothing (ending / credits song)

warm folk song, strummed acoustic guitar, fiddle, accordion, soft frame drum, wry male tenor vocal, clear lead vocal, storytelling, hopeful and stubborn, church bells and choir in the final chorus, 96 bpm, A minor

Lyrics: `media/music/song-a-note-is-better-than-nothing.lyrics.txt`.

### `media/music/song-rattlecap-s-broom.mp3`: Rattlecap's Broom (in-world comic song (credits sting or bonus))

comic folk stomp, 6/8, heavy stomping frame drum, fiddle, banjo, tin whistle, plucked bass, gruff grumbling male vocal, clear lead vocal, half-spoken verses, pub crowd singing the chorus, cheeky, deep bell bong at the end, 104 bpm, D major

Lyrics: `media/music/song-rattlecap-s-broom.lyrics.txt`.

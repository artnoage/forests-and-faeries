# Her Own Colours: provenance of the generated media

Every image, voice, music and video file in `media/` was generated for this story by Claude (Anthropic) on the maintainer's accounts, on the dates below, and then re-encoded with FFmpeg (stills to WebP, narration and music to MP3, clips to H.264 + AAC; metadata stripped). No stock or third-party assets. Prompts name no living artist, studio or existing franchise.

Pictures (the map and the scene stills) were made with the image tool of the OpenAI Codex CLI on the maintainer's ChatGPT subscription (no per-image charge, so their cost below is 0). Narration (Gemini TTS), music (Lyria) and the two clips (image-to-video from the scene's own still) came through the paid Google Gemini API.

Story, script and narration text: written by Claude for this game (original setting; monsters are SRD 5.2.1 creatures, heroes are the game's own). The narrator is Chruna, in the voice her battle lines use. Scene stills that show people were painted with watercolour reference sheets attached: the seven heroes' sheets are The Tall Country's (redrawn from the game's own hero figure art; listed in that story's PROVENANCE.md), and Chruna's mother Hild and brother Brin were drawn from text for this story (listed at the end).

Prompt hash: the first 12 hex digits of the SHA-256 of the exact prompt (or narration text) sent. Cost: from the response usage at list prices, USD counted 1:1 as EUR (the ledger is in the private repo).

## Files

| File | Service | Model | Settings | Date | Prompt hash | Cost (EUR) | SHA-256 (first 16) |
|---|---|---|---|---|---|---|---|
| `media/clips/c3e.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c3e | 2026-12-01 | `5a67725f2208` | 0.5600 | `dc211f4e8e117d2c` |
| `media/clips/c7e.mp4` | Google Gemini API | gemini-omni-1.2-flash | 8 s, 720p, image-to-video from still c7e | 2026-12-01 | `1db3cef37dab` | 0.5600 | `6a1a6e06a05c7240` |
| `media/map.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024 | 2026-12-01 | `c98a69952d82` | 0.0000 | `8497e4614d47d0e3` |
| `media/music/dread.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `0e03493595bd` | 0.0400 | `a948620706ce6f29` |
| `media/music/fells.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `ebda2f6eeca1` | 0.0400 | `3b6b971feb83f7ff` |
| `media/music/hearth.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `bdb3113348d3` | 0.0400 | `a7b04a6a6db48b5a` |
| `media/music/road.mp3` | Google Gemini API | lyria-3-clip-preview | 30 s clip, MP3 source | 2026-12-01 | `9243015d552a` | 0.0400 | `31b86c54126a0f0c` |
| `media/stills/c1a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, hild, brin | 2026-12-01 | `dea70e7e9b8e` | 0.0000 | `67cec4a3ac9243fd` |
| `media/stills/c1b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna | 2026-12-01 | `786e4325db29` | 0.0000 | `3eb7b6e3bcd14820` |
| `media/stills/c1c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1752x897 | 2026-12-01 | `3ddb8a18249f` | 0.0000 | `cc188b8b1cabdc38` |
| `media/stills/c1d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna | 2026-12-01 | `31be99b0fe8a` | 0.0000 | `8dc29b7289a71b39` |
| `media/stills/c1e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna | 2026-12-01 | `40320b36e80e` | 0.0000 | `4ff20ab028d4fc7d` |
| `media/stills/c2a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887, reference sheets: guy | 2026-12-01 | `73dd34cee505` | 0.0000 | `d21416b2c1001e4a` |
| `media/stills/c2b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, guy | 2026-12-01 | `743551b5cf85` | 0.0000 | `d90baa51d73b9b30` |
| `media/stills/c2c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887, reference sheets: guy, chruna | 2026-12-01 | `98e0cee93ef0` | 0.0000 | `a2c9ff3b56f163f9` |
| `media/stills/c2d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, guy | 2026-12-01 | `51c7f91fefc3` | 0.0000 | `82c2e75f29887665` |
| `media/stills/c2e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, guy | 2026-12-01 | `29728251a731` | 0.0000 | `071b392296295b94` |
| `media/stills/c3a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887, reference sheets: vesper | 2026-12-01 | `ceefc54562e7` | 0.0000 | `e237dea37e53d879` |
| `media/stills/c3b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1672x941, reference sheets: vesper, chruna, guy | 2026-12-01 | `45877b09de59` | 0.0000 | `4699ad160d45446d` |
| `media/stills/c3c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887 | 2026-12-01 | `375c0450022c` | 0.0000 | `758e40d7df439c54` |
| `media/stills/c3d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: vesper, chruna, guy | 2026-12-01 | `5b95dde765e0` | 0.0000 | `cdb7b636aaa17c23` |
| `media/stills/c3e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1672x941, reference sheets: chruna, vesper, guy | 2026-12-01 | `0b6dc5b5219d` | 0.0000 | `b31ef99705d9853b` |
| `media/stills/c4a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: curogana | 2026-12-01 | `64ce6cdb9460` | 0.0000 | `4efa6102d7f793a6` |
| `media/stills/c4b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1672x941, reference sheets: chruna, curogana, guy | 2026-12-01 | `c2d7043e4ec0` | 0.0000 | `518e134bd9e11572` |
| `media/stills/c4c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1672x941 | 2026-12-01 | `3f4ac6428ab0` | 0.0000 | `e40a0efc15dc365c` |
| `media/stills/c4d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1672x941, reference sheets: curogana | 2026-12-01 | `4f24475d77e3` | 0.0000 | `07f43c08be4506c6` |
| `media/stills/c4e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: curogana, chruna, vesper, guy | 2026-12-01 | `d73984be59a2` | 0.0000 | `e7f7f05dc129ca3d` |
| `media/stills/c5a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: ilyra | 2026-12-01 | `da5baa250e25` | 0.0000 | `6b27b165a6fad291` |
| `media/stills/c5b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna | 2026-12-01 | `0ba6af12b757` | 0.0000 | `73ee927fb6cec08d` |
| `media/stills/c5c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1755x896, reference sheets: chruna, guy, vesper, curogana, ilyra | 2026-12-01 | `c53aa5ff1c7c` | 0.0000 | `887f4389df8b2901` |
| `media/stills/c5d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: ilyra, chruna | 2026-12-01 | `da6d04ef69d0` | 0.0000 | `98beca93dfc58a83` |
| `media/stills/c5e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887, reference sheets: chruna, guy, vesper, curogana, ilyra | 2026-12-01 | `3eb7e75d5541` | 0.0000 | `5d1f1b3b3e667aca` |
| `media/stills/c6a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: elion | 2026-12-01 | `8e6c52f9f1c1` | 0.0000 | `23779a10b62f88ac` |
| `media/stills/c6b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: elion, chruna | 2026-12-01 | `a3fa0e6c7856` | 0.0000 | `f93bbd156090b785` |
| `media/stills/c6c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887 | 2026-12-01 | `7f04386ad4c3` | 0.0000 | `dd169b4149c07f53` |
| `media/stills/c6d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: mara | 2026-12-01 | `03e01ae5011d` | 0.0000 | `b72c8ef55d53bcec` |
| `media/stills/c6e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna | 2026-12-01 | `e6a3a5a334a7` | 0.0000 | `236e3a85ab138a64` |
| `media/stills/c7a.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887, reference sheets: chruna, guy, vesper, curogana, ilyra, elion, mara | 2026-12-01 | `a1480578ef18` | 0.0000 | `7d6006062b12abc9` |
| `media/stills/c7b.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: hild, chruna | 2026-12-01 | `c13aa0555a32` | 0.0000 | `6a25bd6bf89f4618` |
| `media/stills/c7c.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, mara, guy | 2026-12-01 | `85abc6a45efb` | 0.0000 | `73fc9c80d8eab035` |
| `media/stills/c7d.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, guy, mara | 2026-12-01 | `836d708c2db8` | 0.0000 | `605b54055125307d` |
| `media/stills/c7e.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: hild, brin, chruna | 2026-12-01 | `f71cc185c325` | 0.0000 | `855f89386afdb25e` |
| `media/stills/e1.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887, reference sheets: chruna, guy, vesper, curogana, ilyra, elion, mara | 2026-12-01 | `8c3ab140b856` | 0.0000 | `fd39a92b95220655` |
| `media/stills/e2.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887, reference sheets: hild, chruna | 2026-12-01 | `2b06f36a8e9c` | 0.0000 | `8708691e179cdcc2` |
| `media/stills/e3.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, guy, vesper, curogana, ilyra, elion, mara | 2026-12-01 | `d79445babf49` | 0.0000 | `0cf0a34c4a4fa84b` |
| `media/stills/e4.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024 | 2026-12-01 | `01e3669950e1` | 0.0000 | `a58fcdf7c7ab959c` |
| `media/stills/p1.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024 | 2026-12-01 | `f4a9fb00314c` | 0.0000 | `22b96d508aae6860` |
| `media/stills/p2.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1774x887 | 2026-12-01 | `1efebf7313e4` | 0.0000 | `f61d7a7c380e7cc1` |
| `media/stills/p3.webp` | OpenAI Codex CLI (ChatGPT subscription) | built-in image_gen tool | 1536x1024, reference sheets: chruna, hild | 2026-12-01 | `3512809821b9` | 0.0000 | `2503c2e067adadfe` |
| `media/voice/c1a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `a11f90c0c5d0` | 0.0028 | `79fcece6d35d5bc9` |
| `media/voice/c1b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `ff1a460215ec` | 0.0029 | `a3c4e6c7ff3c1228` |
| `media/voice/c1c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `490721067368` | 0.0021 | `3678e29e48bcdfc7` |
| `media/voice/c1d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `0e83ef0c7043` | 0.0029 | `5240006ce8d6a8e9` |
| `media/voice/c1e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `7b502bda8c70` | 0.0026 | `7d72daf483e0ab7d` |
| `media/voice/c2a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `554d3bd29815` | 0.0028 | `d375d05f5d42b8a9` |
| `media/voice/c2b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `37183bb66ad9` | 0.0025 | `5efd1e7c1c43c8d3` |
| `media/voice/c2c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `212ab4b00e24` | 0.0017 | `2ae13c3ec95c6964` |
| `media/voice/c2d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `70caab1d20ec` | 0.0024 | `9e05dfcd45abe9e0` |
| `media/voice/c2e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `c4394ec3676f` | 0.0022 | `0e77b460be88deda` |
| `media/voice/c3a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `b0be78271ca1` | 0.0024 | `289832a8f63edd57` |
| `media/voice/c3b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `a8f74c8a9639` | 0.0031 | `c53d15aa19927811` |
| `media/voice/c3c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `e2bda7725442` | 0.0022 | `b980f6c9aba1ca67` |
| `media/voice/c3d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `2f6d40f13aee` | 0.0027 | `18904571dce92599` |
| `media/voice/c3e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `5aa62ff26349` | 0.0022 | `373df0c53df196ad` |
| `media/voice/c4a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `d85bce05b634` | 0.0035 | `15f8b57c000dd595` |
| `media/voice/c4b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `470770da1ef2` | 0.0041 | `502b9ef9639111b8` |
| `media/voice/c4c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `79debf90a953` | 0.0024 | `230a26695be9c1ee` |
| `media/voice/c4d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `b008d21793c5` | 0.0034 | `0b65aa22434e1889` |
| `media/voice/c4e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `9b7ad73ae330` | 0.0011 | `e337e5aeeff9b154` |
| `media/voice/c5a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `839edf4148f1` | 0.0031 | `ee9928b0bcd2e314` |
| `media/voice/c5b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `8f1345ad5f7b` | 0.0025 | `d8342aab82374edf` |
| `media/voice/c5c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `cda58dc5f267` | 0.0021 | `dfa98b91bd2b895d` |
| `media/voice/c5d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `c7df9679b710` | 0.0026 | `4c5cbb56a074837f` |
| `media/voice/c5e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `e865a20b04fb` | 0.0014 | `d05c258b1b70aa14` |
| `media/voice/c6a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `f706fe81a4fa` | 0.0033 | `3b683a0dfebbc1f6` |
| `media/voice/c6b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `b78d32380cc6` | 0.0030 | `48c4551460d78b62` |
| `media/voice/c6c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `81f8e763fba5` | 0.0022 | `4979ba2e758eecdc` |
| `media/voice/c6d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `84e966834a91` | 0.0040 | `ed685e02bd63ece7` |
| `media/voice/c6e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `5965d0bc653c` | 0.0031 | `64127a739c727d90` |
| `media/voice/c7a.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `5b2c5e7b78a4` | 0.0022 | `e99b1e5ab1fe316c` |
| `media/voice/c7b.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `5cffeb111773` | 0.0027 | `0043080be50dde3c` |
| `media/voice/c7c.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `d826e4d0e015` | 0.0026 | `f726a8ba8f6c9979` |
| `media/voice/c7d.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `0818fee62dc7` | 0.0030 | `03bd39b73ce3df84` |
| `media/voice/c7e.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `efb443f2fe82` | 0.0032 | `b0b07a6516ca898e` |
| `media/voice/e1.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `5a7e3ec30a72` | 0.0020 | `d3e0b40627f045ea` |
| `media/voice/e2.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `67c72d7e3b68` | 0.0031 | `920bb69fcc4a71c8` |
| `media/voice/e3.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-02 | `4ea614a5e9cb` | 0.0024 | `b34ab12b6fdab16d` |
| `media/voice/p1.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `a802c50268bb` | 0.0028 | `1798e44b2f5927f9` |
| `media/voice/p2.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `c590c3799889` | 0.0021 | `13aebe5bc1b8811b` |
| `media/voice/p3.mp3` | Google Gemini API | gemini-3.8-flash-tts | voice Kore | 2026-12-01 | `1f1221e62570` | 0.0033 | `8573c9e73a703a19` |

Shipped files: 1.39 EUR. The ledger also counts calls whose output was not used (retakes, lost responses).

## Prompts

### `media/clips/c3e.mp4`

Chruna walks forward along the road and the wind lifts the pale sky-blue cape out behind her; Guy and Vesper walk beside her; grass and her braids move in the wind; slow steady camera tracking with them. Painted storybook watercolour style, the same look as the image. Keep every face, costume and colour exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/clips/c7e.mp4`

By the hearth the mother draws the needle and red thread slowly through the pale-blue cape and pulls the stitch tight; the firelight flickers; the boy watches and leans closer; slow gentle push in. Painted storybook watercolour style, the same look as the image. Keep every face, costume and colour exactly as in the image; no new characters appear. Natural ambient sound only. No music, no speech, no text.

### `media/map.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. A wide landscape-format (3:2, wider than tall) hand-drawn storybook map of wild high fell country and the lower land to the south, seen from directly above, drawn on old cream parchment in brown and grey ink with soft watercolour washes. Near the top edge, in snowy high fells, a long turf-roofed longhouse with tiny red banners and a thread of hearth smoke, and a line of small stone cairns on the ridge beside it. From there a faint dotted drove road winds down and south across the sheet past six small pictorial landmarks spread well apart: a stone bridge over a narrow gorge; a small walled town with a gate beside a stone canal lock; a potters' yard with round brick kilns and chimneys; a misty reedy fen with pools; and a small hill shrine with a bell on a timber frame. The road then curves back up north to the longhouse. Heather and peat moors, scree and hatched hills between, a few streams, large plain areas of parchment. Absolutely no text, no letters, no words, no labels, no numbers, no compass lettering, no legend, no cartouche.

### `media/music/dread.mp3`

Tense, cold ambient instrumental: low bowed strings, wind, a distant cracked bell, restrained suspense meant to sit under a narrator's voice. Instrumental only, no vocals.

### `media/music/fells.mp3`

Spare highland folk instrumental: a low wooden flute over a soft bowed drone and a slow frame-drum heartbeat, lonely but warm, with space for a narrator's voice. Instrumental only, no vocals.

### `media/music/hearth.mp3`

Warm resolving instrumental for the end of a winter tale: solo cello and a low flute over soft harp, like a fire in a long hall in snow, tender and settled. Instrumental only, no vocals, no percussion.

### `media/music/road.mp3`

Gentle travelling folk instrumental: plucked strings and a fiddle in a walking rhythm, hopeful and a little wry, quiet enough for a narrator. Instrumental only, no vocals, no drums.

Scene prompts below begin with this shared style text, written as `[STYLE]`:

> Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, with one clear pale sky-blue for Chruna's cape, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border.

### `media/stills/c1a.webp`

[STYLE] The attached images are reference sheets (Chruna, Hild, Brin, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Mother and daughter both holding the blue cape, which tears between them. The clan looks away. A small boy (Brin) watches from the doorway. Brin has no thread on his wrist yet. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Hild, Chruna's mother, a tall weathered highland woman in her fifties with pale skin, iron-grey hair in long braids and the same strong jaw as Chruna, in a heavy dark-red wool mantle over black clothes with red bands, a plain bronze brooch, a stern face that is tired rather than cruel; Brin, Chruna's younger brother, a pale skinny boy of about ten with untidy black hair, in black clothes with red bands and a too-big red scarf, a thin pale-blue thread tied round one wrist. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c1b.webp`

[STYLE] The attached images are reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Night, a small room by candlelight. Chruna packs: oatcakes laid out in a counted row, two halberds against the wall, the torn cape folded on top. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c1c.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Scene: The cairn path in a hollow under a cold moon. Grey figures shamble up out of the cairns. No living people anywhere in this picture: only the creatures and the place. Creatures: shambling grey corpses in rotten burial wrappings, slow and clumsy, more eerie than gruesome. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c1d.webp`

[STYLE] The attached images are reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna alone in the hollow, breathing hard, halberd lowered, looking back at the distant warm light of the longhouse. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c1e.webp`

[STYLE] The attached images are reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Dawn. Chruna walks south on a long empty road, the cape rolled tight and tied to her pack. The cape is rolled up on her pack, not worn, in this shot. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c2a.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. The attached images are reference sheets (Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: A stone bridge over a gorge on a drove road. A young man with a greatsword stands alone on it, a small herd of cattle behind him and goblins coming. Creatures: goblins: small wiry grey-green creatures with long pointed ears, in scraps of leather, with short blades. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c2b.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna arriving, pointing with her halberd and showing Guy where to stand. Guy is amused. Her cape is rolled on her pack, not worn. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c2c.webp`

[STYLE] The attached images are reference sheets (Guy, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Guy grinning over his shoulder at her, both of them ready, the goblins rushing the bridge. Her cape is rolled on her pack, not worn. Creatures: goblins: small wiry grey-green creatures with long pointed ears, in scraps of leather, with short blades. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c2d.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Night by the bridge. A small campfire; Chruna asleep sitting up against her pack, halberd across her knees; Guy keeps watch and stirs a pot. Her blue cape is rolled up tight and tied to her pack, not worn; she wears no cape. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c2e.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Morning mist. Chruna sits up with a start; Guy holds out a steaming cup; the cattle graze. Her blue cape is rolled up tight and tied to her pack, not worn; she wears no cape. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c3a.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. The attached images are reference sheets (Vesper, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: A walled town at dusk with its gate swinging shut. A horned tiefling with a lute sits outside on the wall of a stone lock. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c3b.webp`

[STYLE] The attached images are reference sheets (Vesper, Chruna, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: A lantern on the lock wall. Vesper plays; Chruna has her hand on the bar of a sluice gate, checking it; Guy dozes against a post. Her blue cape is rolled up tight and tied to her pack, not worn; she wears no cape. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c3c.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Scene: Grey long-handed shapes climb out of the black water of the lock. Deep night near midnight, dark sky, one lantern on the lock wall. No living people anywhere in this picture: only the creatures and the place. Creatures: gaunt grey ghouls with long clawed hands and hollow eyes, climbing out of dark water. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c3d.webp`

[STYLE] The attached images are reference sheets (Vesper, Chruna, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Morning. Vesper has untied the rolled cape from Chruna's pack and holds it up, shaking it out; Guy smiles. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c3e.webp`

[STYLE] The attached images are reference sheets (Chruna, Vesper, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna on the road wearing the torn pale-blue cape for the first time, the wind in it, walking with Guy and Vesper. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c4a.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. The attached images are reference sheets (Curogana, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: A potters' yard with banks of brick kilns. A young elven woman with a copper-red braid works the big kiln, her cheeks thickly dusted with pale clay. Her cheeks are thickly dusted with pale clay that hides her scales. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c4b.webp`

[STYLE] The attached images are reference sheets (Chruna, Curogana, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna loaded with four packs; Curogana lifts one off her shoulder, and Guy takes his own back, laughing. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c4c.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Scene: Night. A cracked kiln boils over: creatures made of steam pour out of it, with kobolds carrying pokers behind them. No living people anywhere in this picture: only the creatures and the place. Creatures: small hissing imps made of white steam and boiling water, and kobolds (small scaly dog-like reptile-folk) with pokers. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c4d.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. The attached images are reference sheets (Curogana, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Curogana in the kiln glow. The clay has flaked off her face, and small dark-crimson scales shine on her cheekbones. She touches them. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c4e.webp`

[STYLE] The attached images are reference sheets (Curogana, Chruna, Vesper, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Sunrise. The four walk out of Ashby together: Curogana's scales bare, Chruna's blue cape, Vesper's lute. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c5a.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. The attached images are reference sheets (Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: A misty fen at dawn. A slender scholar with a staff crouches by the reeds, writing in a small book. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Ilyra, a slender young woman with fair skin and black hair in a low bun, in a long deep blue-teal scholar's robe with cream trim and a rope belt with a small spellbook, holding a plain wooden quarterstaff. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c5b.webp`

[STYLE] The attached images are reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna alone at the edge of the reeds in thick mist, listening; a faint pale glow among the stems. Creatures: a faint pale glow and drifting balls of cold light among the reeds; the hag herself unseen. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c5c.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, Vesper, Curogana, Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna turns her back on the reeds, halberd up; her friends close in behind her; lights move in the mist. Creatures: a faint pale glow and drifting balls of cold light among the reeds; the hag herself unseen. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword; Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots; Ilyra, a slender young woman with fair skin and black hair in a low bun, in a long deep blue-teal scholar's robe with cream trim and a rope belt with a small spellbook, holding a plain wooden quarterstaff. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c5d.webp`

[STYLE] The attached images are reference sheets (Ilyra, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Evening fire. Ilyra and Chruna kneel over a map spread on the ground, Ilyra holding one side and Chruna the other. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Ilyra, a slender young woman with fair skin and black hair in a low bun, in a long deep blue-teal scholar's robe with cream trim and a rope belt with a small spellbook, holding a plain wooden quarterstaff; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c5e.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, Vesper, Curogana, Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: The five walk out of the fen in morning light. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword; Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots; Ilyra, a slender young woman with fair skin and black hair in a low bun, in a long deep blue-teal scholar's robe with cream trim and a rope belt with a small spellbook, holding a plain wooden quarterstaff. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c6a.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. The attached images are reference sheets (Elion, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: A small hill shrine with a big bronze bell on a timber frame, cracked down one side. A silver-haired priest in plate and a white tabard shows it to the party. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Elion, a calm middle-aged man with short silver-grey hair and a clean-shaven kind face, in polished steel plate armour with brass edging and a long white tabard with a gold border and a golden sunburst, a warhammer in his hand and a round white shield on his back. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c6b.webp`

[STYLE] The attached images are reference sheets (Elion, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Elion and Chruna sit on the shrine steps. She counts on her fingers; he listens with his hands folded. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Elion, a calm middle-aged man with short silver-grey hair and a clean-shaven kind face, in polished steel plate armour with brass edging and a long white tabard with a gold border and a golden sunburst, a warhammer in his hand and a round white shield on his back; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c6c.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Scene: Night. Shadows pour over the shrine wall; behind them come pale floating specters, gaunt ghasts and two tall barrow-wights in rusted mail. No living people anywhere in this picture: only the creatures and the place. Creatures: dark shadow-figures flowing over a wall, pale floating hooded specters, gaunt grey ghasts, and two tall barrow-wights in rusted ancient mail with pale burning eyes. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c6d.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. The attached images are reference sheets (Mara, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Dawn. A woman soldier in a teal tabard reins in a tired horse at the shrine gate. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Mara, a fit young woman with tanned skin and dark brown hair in a short braid, in a chain-mail hauberk with a sleeveless teal-green tabard with brass trim, brown leather bracers and boots, a longsword and a round teal-green shield with a steel boss. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c6e.webp`

[STYLE] The attached images are reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Close on Chruna's hands holding a strip of pale-blue thread. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c7a.webp`

[STYLE] The attached image is one lineup reference sheet of 7 people, left to right: Chruna, Guy, Vesper, Curogana, Ilyra, Elion, Mara. Paint the scene below as a new wide illustration; draw each named person exactly as in their panel of the lineup (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the lineup's plain background or poses. Scene: Seven travellers climb a snowy fell path at dusk towards a longhouse with red banners and smoke. Far behind them on the ridge, the barrows stand open and pale lights move among them. The seven are seen from behind and at a distance, small against the snow. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword; Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots; Ilyra, a slender young woman with fair skin and black hair in a low bun, in a long deep blue-teal scholar's robe with cream trim and a rope belt with a small spellbook, holding a plain wooden quarterstaff; Elion, a calm middle-aged man with short silver-grey hair and a clean-shaven kind face, in polished steel plate armour with brass edging and a long white tabard with a gold border and a golden sunburst, a warhammer in his hand and a round white shield on his back; Mara, a fit young woman with tanned skin and dark brown hair in a short braid, in a chain-mail hauberk with a sleeveless teal-green tabard with brass trim, brown leather bracers and boots, a longsword and a round teal-green shield with a steel boss. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c7b.webp`

[STYLE] The attached images are reference sheets (Hild, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Inside the longhouse. The clan stands along the walls; Hild stands by the great hearth. Mother and daughter face each other; Hild looks at the blue cape. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Hild, Chruna's mother, a tall weathered highland woman in her fifties with pale skin, iron-grey hair in long braids and the same strong jaw as Chruna, in a heavy dark-red wool mantle over black clothes with red bands, a plain bronze brooch, a stern face that is tired rather than cruel; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c7c.webp`

[STYLE] The attached images are reference sheets (Chruna, Mara, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna draws a plan in the hearth ash with a stick; the six bend over it; Mara reaches in and moves a mark. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Mara, a fit young woman with tanned skin and dark brown hair in a short braid, in a chain-mail hauberk with a sleeveless teal-green tabard with brass trim, brown leather bracers and boots, a longsword and a round teal-green shield with a steel boss; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c7d.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, Mara, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Dawn in the longhouse: the doors broken, the hearth still burning. Chruna sits by the fire at last; Guy puts a blanket round her shoulders; Mara stands at the door on watch. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword; Mara, a fit young woman with tanned skin and dark brown hair in a short braid, in a chain-mail hauberk with a sleeveless teal-green tabard with brass trim, brown leather bracers and boots, a longsword and a round teal-green shield with a steel boss. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/c7e.webp`

[STYLE] The attached images are reference sheets (Hild, Brin, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: By the hearth, Hild sews the torn piece back into the pale-blue cape with red thread. Brin, with a blue thread on his wrist, watches. Chruna sits close by in her armour with no cape on: the only blue cape in the picture is the torn one in Hild's lap. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Hild, Chruna's mother, a tall weathered highland woman in her fifties with pale skin, iron-grey hair in long braids and the same strong jaw as Chruna, in a heavy dark-red wool mantle over black clothes with red bands, a plain bronze brooch, a stern face that is tired rather than cruel; Brin, Chruna's younger brother, a pale skinny boy of about ten with untidy black hair, in black clothes with red bands and a too-big red scarf, a thin pale-blue thread tied round one wrist; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/e1.webp`

[STYLE] The attached image is one lineup reference sheet of 7 people, left to right: Chruna, Guy, Vesper, Curogana, Ilyra, Elion, Mara. Paint the scene below as a new wide illustration; draw each named person exactly as in their panel of the lineup (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the lineup's plain background or poses. Scene: The longhouse at a midwinter feast: the clan at long tables, and the seven companions among them. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword; Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots; Ilyra, a slender young woman with fair skin and black hair in a low bun, in a long deep blue-teal scholar's robe with cream trim and a rope belt with a small spellbook, holding a plain wooden quarterstaff; Elion, a calm middle-aged man with short silver-grey hair and a clean-shaven kind face, in polished steel plate armour with brass edging and a long white tabard with a gold border and a golden sunburst, a warhammer in his hand and a round white shield on his back; Mara, a fit young woman with tanned skin and dark brown hair in a short braid, in a chain-mail hauberk with a sleeveless teal-green tabard with brass trim, brown leather bracers and boots, a longsword and a round teal-green shield with a steel boss. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/e2.webp`

[STYLE] The attached images are reference sheets (Hild, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: The next autumn's Kindling: a young boy at the hearth keeps back a green ribbon. Everyone looks at Hild; Chruna is in the crowd. Hild appears once only, at the hearth beside the boy; Chruna stands among the crowd. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Hild, Chruna's mother, a tall weathered highland woman in her fifties with pale skin, iron-grey hair in long braids and the same strong jaw as Chruna, in a heavy dark-red wool mantle over black clothes with red bands, a plain bronze brooch, a stern face that is tired rather than cruel; Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/e3.webp`

[STYLE] The attached image is one lineup reference sheet of 7 people, left to right: Chruna, Guy, Vesper, Curogana, Ilyra, Elion, Mara. Paint the scene below as a new wide illustration; draw each named person exactly as in their panel of the lineup (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the lineup's plain background or poses. Scene: Sunrise on the ridge above the longhouse: the seven look out over the fells, the blue cape mended with red. Chruna's pale-blue cape is whole again, its mended seam stitched in red. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, in a chain-mail hauberk over a dark-blue gambeson with a dark-blue tabard, brown leather bracers and boots, a long two-handed greatsword; Vesper, a slender young tiefling man with dusky reddish-grey skin, short dark hair, curling ram-like black horns and pointed ears, a thin tail, in a long navy-blue coat with gold trim over a brown leather vest and belts, high brown boots, carrying a lute; Curogana, a slender young elven woman with long copper-red hair in a thick braid, amber eyes and small dark-crimson dragon scales on her cheekbones, neck and forearms, in a crimson high-collared coat with gold trim over a charcoal waistcoat, dark trousers and brown boots; Ilyra, a slender young woman with fair skin and black hair in a low bun, in a long deep blue-teal scholar's robe with cream trim and a rope belt with a small spellbook, holding a plain wooden quarterstaff; Elion, a calm middle-aged man with short silver-grey hair and a clean-shaven kind face, in polished steel plate armour with brass edging and a long white tabard with a gold border and a golden sunburst, a warhammer in his hand and a round white shield on his back; Mara, a fit young woman with tanned skin and dark brown hair in a short braid, in a chain-mail hauberk with a sleeveless teal-green tabard with brass trim, brown leather bracers and boots, a longsword and a round teal-green shield with a steel boss. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/e4.webp`

[STYLE] Scene: End card: on a wooden table, the mended cape folded beside a spool of red thread and a spool of blue, and a candle. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/p1.webp`

[STYLE] Scene: The high fells at dusk in late autumn. A long turf-roofed longhouse with red banners and a column of hearth smoke. Old stone cairns run along the ridge above it. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/p2.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Wide cinematic composition. Warm, quiet, hopeful. Original designs only. Nobody in this picture wears blue. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Scene: Inside the longhouse at night: young people at a great hearth giving childhood things to the fire (a wooden horse, a sling, a rag doll) while the clan watches with red cloth on their shoulders. Every cloak, cape and sash in the hall is red or black; there is no blue cloth anywhere. No gore, no blood. Gentle, suitable for all ages.

### `media/stills/p3.webp`

[STYLE] The attached images are reference sheets (Chruna, Hild, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours, equipment), at the scale the scene needs; do not copy the sheets' plain backgrounds or poses. Scene: Chruna, young, without war paint, at the hearth, holding a woven pale sky-blue cape against her chest. Her mother's hand reaches into the frame for it. The great hearth of the longhouse at the Kindling, other clan members dim in the background. Chruna is unsmiling and set, holding the cape tight; Hild is stern and worried, not smiling. The people, matching the attached reference sheets exactly (faces, hair, skin, costume, colours, equipment): Chruna, a strong pale-skinned human woman warrior with a wild crest of spiky black hair and long black braids, war paint across her eyes, a steel cuirass, black clothes with red bands and red bracers, a torn pale sky-blue cape, carrying a long-hafted halberd with a broad axe blade; Hild, Chruna's mother, a tall weathered highland woman in her fifties with pale skin, iron-grey hair in long braids and the same strong jaw as Chruna, in a heavy dark-red wool mantle over black clothes with red bands, a plain bronze brooch, a stern face that is tired rather than cruel. No gore, no blood. Gentle, suitable for all ages.

### `media/voice/c1a.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: She took hold of it. I did not let go, and it tore. My mother was not angry. She was afraid. I did not know the difference then.

### `media/voice/c1b.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I packed that night. Then I unpacked everything and packed it again. Eleven oatcakes, two halberds, one cape with a hole in it. I counted twice.

### `media/voice/c1c.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: The road out of the fells goes past the cairns where we bury our dead. That night the dead were not in them.

### `media/voice/c1d.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: When it was over I stood in the hollow a long time, in case there were more. There weren't. I did not look back. I looked back twice.

### `media/voice/c1e.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I rolled the cape up tight and tied it to my pack, where no one would see it. I don't know who I was hiding it from. There was nobody on the road.

### `media/voice/c2a.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Three days south, at the drovers' bridge, one man was holding off a band of goblins on his own, with a herd of cattle behind him that was not even his.

### `media/voice/c2b.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I told him where to stand, where the goblins would come from, and what to do if I fell. He said, fine by me, I'm terrible at plans.

### `media/voice/c2c.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: He asked my name. I told him. Nobody had asked me anything in three days.

### `media/voice/c2d.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I took the first watch, and the second, and the third. Somewhere in the third I fell asleep. Guy did not wake me.

### `media/voice/c2e.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Nothing had happened in the night. He handed me tea. I did not know what to do with that, so I drank it.

### `media/voice/c3a.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Lockford shuts its gate at dusk. They would let us in. They would not let in the bard with the horns, so we stayed outside with him.

### `media/voice/c3b.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: His name was Vesper. I checked the sluice bars four times. The fourth time he said, barred, I counted too. Then he played me something to count to.

### `media/voice/c3c.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Near midnight things climbed out of the lock: grey things with long hands. The town gate stayed shut.

### `media/voice/c3d.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: In the morning Vesper untied the cape from my pack and shook it out. It's cold, he said. And it's a good colour. Wear it.

### `media/voice/c3e.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I put it on. It was cold; he was right about that. People looked. They were looking at his horns anyway.

### `media/voice/c4a.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: At Ashby the potters fire their kilns all winter. The young woman who kept the big kiln wore clay dust on her cheeks, thick, like powder. Her name was Curogana.

### `media/voice/c4b.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I was carrying everyone's packs by then. Curogana took one off my shoulder and said, that one's mine, I like it. Guy took his back too. I let them. It felt like putting something down.

### `media/voice/c4c.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: That night the cracked kiln boiled over. Things made of steam came out of it, and the kobolds who had been feeding it came behind them.

### `media/voice/c4d.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Her fire had burned the clay off her face. Under it were scales, dark red, like coals. She touched them, and she did not put the clay back on.

### `media/voice/c4e.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Nobody said anything about it. Nobody had to.

### `media/voice/c5a.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: In Hushwater Fen we met Ilyra, who had followed a hag there with a notebook. Hags borrow voices, she said. Don't answer anything in the reeds.

### `media/voice/c5b.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Then the reeds spoke in my mother's voice. Come home, please, it said. I'll take care of everything. You won't have to watch the road any more.

### `media/voice/c5c.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: It was the kindest thing I had heard in a month. That was how I knew. My mother has never said please in her life.

### `media/voice/c5d.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Afterwards Ilyra and I made the plan for the next road together. She held one side of the map. I held the other. It stayed flat.

### `media/voice/c5e.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Five of us now. I counted them every morning. Most mornings I only counted once.

### `media/voice/c6a.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: On the hill road there is a shrine with a bell that keeps the dead away. Its priest, Elion, showed us the crack in it. The winter had done it, he said, and the wind from the north.

### `media/voice/c6b.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: He asked what I was afraid of. I told him eight things, in order. He listened to all of them, and then he said he would take numbers four and six, if I didn't mind.

### `media/voice/c6c.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: That night the shadows came over the wall, and the dead walked behind them as if the bell had never rung at all.

### `media/voice/c6d.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: At dawn a rider came up the road from the north: Mara, who keeps the lower fells. She had been looking for me for a week. The barrows are open, she said. The dead are walking to the Redhearth, for its fire.

### `media/voice/c6e.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: Your mother asked for you, she said. She said to bring your friends. Then she gave me a blue thread from my brother. He has worn one like it on his wrist since the night I left.

### `media/voice/c7a.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I did not ask the others to come. When I turned round they were already packing. Seven of us went up into the fells.

### `media/voice/c7b.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: My mother was at the hearth. She looked at my cape for a long time. Then she said, the doors face the barrows. We'll need everyone.

### `media/voice/c7c.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I drew in the ash where everyone would stand. Mara moved two of the marks, and Guy moved one. I let them. It was a better plan.

### `media/voice/c7d.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: The fire never went out. When it was over I sat down by it. Somebody put a blanket round me, and somebody else took the watch. I didn't check who. I slept.

### `media/voice/c7e.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: When I woke, my mother was mending my cape. She had kept the torn piece all this time. She sewed it back with red thread. A cape should have both, she said.

### `media/voice/e1.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: That winter there were seven more places at the Redhearth's fire. Nobody asked why. They just set them.

### `media/voice/e2.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: At the next Kindling a boy kept back a green ribbon. Everyone looked at my mother. She looked at it for a long time. Then she said it was a good colour.

### `media/voice/e3.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: There are still nights I check the doors twice, and I still count my friends in the mornings. They let me. They count me too.

### `media/voice/p1.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I am Chruna, of the Redhearth. Up in the fells everyone wears the red: on the banners, on our bracers, in bands on our sleeves.

### `media/voice/p2.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: At sixteen you stand at the hearth for the Kindling. You give the fire what you were as a child, and you take the red.

### `media/voice/p3.mp3`

Style: low, plain and steady: a strong woman of few words reading her own account aloud, unhurried, quiet feeling under the words, a dry edge of humour, never theatrical, never sentimental

Text: I gave it everything but one thing: a cape I had woven myself, the colour the sky goes before sunrise. My mother said, all of it. I said, not this.

## New reference sheets (used as image inputs, not shipped)

Codex CLI image tool, portrait, drawn from text only.

| Sheet | Size | Date | Prompt hash | Cost (EUR) |
|---|---|---|---|---|
| `brin` | 1024x1536 | 2026-12-01 | `1fad84232aff` | 0.0000 |
| `hild` | 1024x1536 | 2026-12-01 | `e511e1f15d94` | 0.0000 |

### `brin`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Warm, quiet, hopeful. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Brin, Chruna's younger brother, a pale skinny boy of about ten with untidy black hair, in black clothes with red bands and a too-big red scarf, a thin pale-blue thread tied round one wrist. No gore, no blood. Gentle, suitable for all ages. Tall portrait format.

### `hild`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a high-fell palette of peat brown, heather purple, grey stone, snow white and deep hearth red, soft natural light or warm firelight, the gentle grain of textured paper. Warm, quiet, hopeful. Original designs only. No text, no letters, no writing, no captions, no logos, no watermark, no signature, no frame or border. Character reference sheet on a plain warm-grey paper background: one full-length figure seen from the front, standing in a relaxed neutral pose, the whole body visible from head to feet, evenly lit. The figure: Hild, Chruna's mother, a tall weathered highland woman in her fifties with pale skin, iron-grey hair in long braids and the same strong jaw as Chruna, in a heavy dark-red wool mantle over black clothes with red bands, a plain bronze brooch, a stern face that is tired rather than cruel. No gore, no blood. Gentle, suitable for all ages. Tall portrait format.

## Songs (added 2026-12-03)

Music and vocals were generated locally with ACE-Step 1.5 (MIT licence; repo commit ca1e85f; DiT acestep-v15-turbo with the 5 Hz LM acestep-5Hz-lm-1.7B; text2music, shift 3.0) on the maintainer's PC, at no cost. The lyrics are original, written by Claude (Anthropic) for this game from this story's own text; no line, melody or title is taken from an existing song. The maintainer picked one take per song. Each file was then loudness-normalised with FFmpeg (EBU R128, -16 LUFS, -1.5 dBTP) and re-encoded to MP3 (44.1 kHz stereo, 112 kbps, metadata stripped). The looping themes were cut on whole bars with a 0.5 s equal-power crossfade. Prompt hash: the first 12 hex digits of the SHA-256 of the exact generation request, as the generator recorded it. The caption text and the lyrics file follow the table.

| File | Service | Model | Settings | Date | Prompt hash | Cost (EUR) | SHA-256 (first 16) |
|---|---|---|---|---|---|---|---|
| `media/music/song-a-cape-should-have-both.mp3` | ACE-Step 1.5 (local, MIT) | acestep-v15-turbo + acestep-5Hz-lm-1.7B | text2music, seed 1564315331, 240 s, English vocals | 2026-12-03 | `d8ded2db2035` | 0.0000 | `766a7e68f06835eb` |

### `media/music/song-a-cape-should-have-both.mp3`: A Cape Should Have Both (ending / credits song)

folk ballad, fingerpicked acoustic guitar, solo cello, soft harp, plain low female alto vocal, clear lead vocal, steady, few words, never sentimental, warm hearth fire, a few voices joining in the last chorus, 72 bpm, D minor

Lyrics: `media/music/song-a-cape-should-have-both.lyrics.txt`.

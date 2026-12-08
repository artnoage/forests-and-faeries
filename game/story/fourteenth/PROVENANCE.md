# The Fourteenth Chair (story `fourteenth`): provenance of the generated media

Every picture, voice and music file in `media/` was generated for this story by Claude (Anthropic) on the dates below, and then re-encoded with FFmpeg (stills to WebP, sound to MP3 with loudness normalisation; metadata stripped). No stock or third-party assets. Prompts name no living artist, studio or existing franchise.

Pictures (stills, map, cover): OpenAI API, gpt-image-2 at medium quality, with reference images of the game's own heroes. Narration: OpenAI API, gpt-4o-mini-tts (prebuilt, synthetic voices named below). Music beds and the song "Somebody Carried the Lantern": ACE-Step 1.5 (open weights, MIT licence), run locally; lyrics written by Claude.

Story, script and lyrics: written by Claude for this game (original setting: the Harrow Pass and the Halfway House). Monsters are SRD 5.2.1 creatures (Ghoul, Skeleton, Zombie, Kobold Warrior, Harpy, Animated Armor, Animated Flying Sword, Owlbear, Shadow, Will-o'-Wisp, Wight, Specter, Ogre, Green Hag, Mummy) with their published stat blocks; the heroes are the game's own. Chruna and Kahiko are after pictures painted by the maintainer's wife.

Prompt hash: the first 12 hex digits of the SHA-256 of the exact prompt (or narration text) sent. Cost: from the response usage at list prices, USD counted 1:1 as EUR.

## Files

| File | Service | Model | Settings | Date | Prompt hash | Cost (EUR) | SHA-256 (first 16) |
|---|---|---|---|---|---|---|---|
| `media/map.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `3c6c4f55a918` | 0.0426 | `28ca7ed83f7fd859` |
| `media/music/dread.mp3` | local | ACE-Step 1.5 turbo | seed 8122, 60 bpm, C minor | 2026-12-08 | `24e8ab62a4c4` | 0.0000 | `69d4642ba101f804` |
| `media/music/hearth.mp3` | local | ACE-Step 1.5 turbo | seed 8101, 84 bpm, G major | 2026-12-08 | `682da14e7bbb` | 0.0000 | `3bb9ef8ea2bf6077` |
| `media/music/home.mp3` | local | ACE-Step 1.5 turbo | seed 8131, 72 bpm, D major | 2026-12-08 | `732c7f515c09` | 0.0000 | `cc2862fcfc81c415` |
| `media/music/snow.mp3` | local | ACE-Step 1.5 turbo | seed 8111, 66 bpm, D minor | 2026-12-08 | `30a496a55755` | 0.0000 | `79654236903c9d4b` |
| `media/music/somebody-carried-the-lantern-loop.mp3` | local | ACE-Step 1.5 turbo | seed 7101, 80 bpm, D major | 2026-12-08 | `811b02288fdc` | 0.0000 | `85a2bd82f8b3ea31` |
| `media/music/somebody-carried-the-lantern.mp3` | local | ACE-Step 1.5 turbo | seed 7101, 80 bpm, D major | 2026-12-08 | `4a74af15949c` | 0.0000 | `e728fa95fa68b7ca` |
| `media/stills/c10a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `db6f96cf99a2` | 0.0425 | `12bd4b4b799a4b5a` |
| `media/stills/c10b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `0569f68f6fe1` | 0.0423 | `76039b50770625ec` |
| `media/stills/c10c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: elion, rowan, ilyra, iak, vesper | 2026-12-08 | `ae480b462a0a` | 0.0792 | `6752f37f76ee6604` |
| `media/stills/c10d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: elion | 2026-12-08 | `24f8d0c278e8` | 0.0499 | `dd166ee991f828d8` |
| `media/stills/c10e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: LINEUP1, LINEUP2 | 2026-12-08 | `e1957bcf2a06` | 0.0583 | `a463d4a5e82e5721` |
| `media/stills/c11a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `17b05f9dd247` | 0.0425 | `b1b01c0373fb67a1` |
| `media/stills/c11b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `1eaebf19aa56` | 0.0424 | `7d675030b081ea13` |
| `media/stills/c11c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, mara, chruna, ilyra, iak, rowan | 2026-12-08 | `bf4caeec1ed2` | 0.0866 | `bd94f493512daef7` |
| `media/stills/c11d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: chruna, cassian, sera, kahiko, vesper | 2026-12-08 | `37a49efa937f` | 0.0793 | `37cd20d6277bbd66` |
| `media/stills/c11e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: mara | 2026-12-08 | `c4c4c5f23ba6` | 0.0498 | `29900a9b4799a94d` |
| `media/stills/c11f.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, mara, chruna, ilyra, iak, rowan | 2026-12-08 | `eceded554f08` | 0.0864 | `c38a7fc67378bf09` |
| `media/stills/c12a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: ninepence | 2026-12-08 | `d03d747ef540` | 0.0501 | `415e9aa4dd644f61` |
| `media/stills/c12b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera | 2026-12-08 | `59c40a6e8e20` | 0.0501 | `9ec2734dd78f0ae3` |
| `media/stills/c12c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `c0b1b22c6d56` | 0.0422 | `029116c944b72540` |
| `media/stills/c12d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: vesper, curogana, naniya, kahiko | 2026-12-08 | `0776edb0b000` | 0.0718 | `d253081dbf3dd8c7` |
| `media/stills/c12e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: cassian, kahiko | 2026-12-08 | `c93777ed1078` | 0.0576 | `b6240e07d6632aa2` |
| `media/stills/c12f.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera | 2026-12-08 | `1619e8654b7c` | 0.0501 | `141a03842a57dbe0` |
| `media/stills/c12g.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera, cassian, kahiko, naniya | 2026-12-08 | `7e710de6efd1` | 0.0719 | `5cf39c872cab2138` |
| `media/stills/c12h.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera | 2026-12-08 | `07367432f041` | 0.0496 | `b6ec582f715cd71b` |
| `media/stills/c12i.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `6f171d5993f0` | 0.0421 | `e68d669d0d313cb8` |
| `media/stills/c12j.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera, cassian, kahiko, naniya, vesper, elion | 2026-12-08 | `5d580fd9049c` | 0.0869 | `7afe259b5e34a267` |
| `media/stills/c1a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, sera | 2026-12-08 | `95e8c8b2ae8d` | 0.0572 | `42ed6d760cb4c047` |
| `media/stills/c1b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, sera | 2026-12-08 | `9a91fde40ce5` | 0.0575 | `41a3d20d41f28057` |
| `media/stills/c1c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, sera | 2026-12-08 | `e20a3663168c` | 0.0573 | `141c77c23fef2850` |
| `media/stills/c1d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, sera | 2026-12-08 | `295daffdd48e` | 0.0571 | `1b9208c6a5a49c0d` |
| `media/stills/c2a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, mara, elion | 2026-12-08 | `2a8d386874e5` | 0.0644 | `5f567cb72f806788` |
| `media/stills/c2b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: vesper, naniya, iak, curogana, cassian, kahiko | 2026-12-08 | `8f6267221861` | 0.0868 | `cd54b30151a09e57` |
| `media/stills/c2c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: cassian, chruna | 2026-12-08 | `9079026617cd` | 0.0573 | `ab3ab64a26c3b87a` |
| `media/stills/c2d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy | 2026-12-08 | `f2395c3c4903` | 0.0500 | `dc2141b1a7f221cd` |
| `media/stills/c2e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy | 2026-12-08 | `59d632c155d6` | 0.0498 | `4b225ab65fce81e0` |
| `media/stills/c3a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: naniya, iak, kahiko | 2026-12-08 | `4d4fd25f1053` | 0.0647 | `9ebb8e5dd4b8e239` |
| `media/stills/c3b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `221e5dce0a23` | 0.0424 | `86465c1b56e5ee9b` |
| `media/stills/c3c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: naniya, iak | 2026-12-08 | `007c1560a0c8` | 0.0572 | `05bf21c132148fdd` |
| `media/stills/c3d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: naniya, iak | 2026-12-08 | `8b5a85a1c524` | 0.0572 | `029e67c79eef2e7f` |
| `media/stills/c4a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: curogana | 2026-12-08 | `ce7413a0bada` | 0.0498 | `6badb9960248d5c2` |
| `media/stills/c4b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: vesper, mara, guy, elion | 2026-12-08 | `dbad90424479` | 0.0716 | `d0c7e4738310849e` |
| `media/stills/c4c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: elion | 2026-12-08 | `703e7901bf7d` | 0.0498 | `2c007a5df202ae59` |
| `media/stills/c4d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, mara | 2026-12-08 | `416e75e2423f` | 0.0572 | `2d499684d5a8c854` |
| `media/stills/c4e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: vesper, elion, curogana | 2026-12-08 | `50662fc47486` | 0.0644 | `edd54933aafe2082` |
| `media/stills/c4f.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: chruna, guy, naniya, vesper | 2026-12-08 | `fcda71af5122` | 0.0718 | `1403ea2c49952156` |
| `media/stills/c5a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: ilyra, mara | 2026-12-08 | `306849d0bf3a` | 0.0572 | `15e6830f8ee6dda4` |
| `media/stills/c5b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: mara, cassian | 2026-12-08 | `3c49f94c73fb` | 0.0574 | `4132f7d905e6659c` |
| `media/stills/c5c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `9252f145b535` | 0.0423 | `6f742c55cc426cf2` |
| `media/stills/c5d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: ilyra | 2026-12-08 | `572451839363` | 0.0499 | `067557ac432e915d` |
| `media/stills/c5e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: mara, cassian | 2026-12-08 | `246c477c9b50` | 0.0572 | `e3095c30b3e16a52` |
| `media/stills/c6a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan | 2026-12-08 | `0a72956d52d1` | 0.0499 | `c5e6d2bdc1a26d07` |
| `media/stills/c6b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, chruna, iak | 2026-12-08 | `469a40ee58ca` | 0.0646 | `bdec9869ef4a9ea0` |
| `media/stills/c6c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan | 2026-12-08 | `fa89c32268bc` | 0.0498 | `366005d1b8e3398f` |
| `media/stills/c6d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, chruna, iak | 2026-12-08 | `5cc7adb98996` | 0.0651 | `134e09793fd595af` |
| `media/stills/c6e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, chruna, iak | 2026-12-08 | `1fe4ee895a5a` | 0.0650 | `41a3bf767c2b032d` |
| `media/stills/c6f.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, chruna, iak | 2026-12-08 | `4a937358a0c2` | 0.0645 | `7c47de04b0270e88` |
| `media/stills/c6g.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `577b3cd4dae2` | 0.0425 | `91b39d6719cb1b62` |
| `media/stills/c7a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `b089be22bc2f` | 0.0426 | `8604eb0352db98a3` |
| `media/stills/c7b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: elion, sera, ilyra, mara | 2026-12-08 | `b3948e5aeffb` | 0.0715 | `55370d8c35ff3fc9` |
| `media/stills/c7c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: chruna, cassian | 2026-12-08 | `61e7052bfe25` | 0.0573 | `e0770198d4e8b83a` |
| `media/stills/c7d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: cassian, chruna | 2026-12-08 | `06a6789f028a` | 0.0574 | `576aa2ccdda8e767` |
| `media/stills/c7e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: kahiko | 2026-12-08 | `0c5247790415` | 0.0500 | `cc141ccc536a73af` |
| `media/stills/c7f.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: kahiko | 2026-12-08 | `644d0f5f6ee6` | 0.0500 | `41a0d64d3616b98a` |
| `media/stills/c7g.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: cassian, kahiko | 2026-12-08 | `913e58bb6afe` | 0.0575 | `9c1ab5fc95f54bfe` |
| `media/stills/c7h.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: kahiko, cassian | 2026-12-08 | `6c6f71d0809f` | 0.0574 | `1125adaebeeb4f12` |
| `media/stills/c7i.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: cassian, kahiko | 2026-12-08 | `9fd764bee609` | 0.0573 | `aad1af660ebe8aea` |
| `media/stills/c8a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera, naniya, vesper | 2026-12-08 | `de549476bba8` | 0.0645 | `e47b98bffe7e06a1` |
| `media/stills/c8b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: vesper, sera, naniya | 2026-12-08 | `9c08e81ce419` | 0.0647 | `b5147ebd518de2d3` |
| `media/stills/c8c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `682aff398754` | 0.0423 | `b605ec24e4588ae3` |
| `media/stills/c8d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: naniya, sera, vesper | 2026-12-08 | `9ee6b3620b77` | 0.0647 | `fa07bfc8dcf45255` |
| `media/stills/c8e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: naniya | 2026-12-08 | `1000b7a4cf84` | 0.0500 | `5a9cb4b552eb1e7f` |
| `media/stills/c8f.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `9c6d924b627b` | 0.0423 | `f4f7882add5f4964` |
| `media/stills/c8g.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `7dbe7328dd8c` | 0.0426 | `c3ac7d81ef343479` |
| `media/stills/c9a.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: chruna, cassian, kahiko, ilyra, guy | 2026-12-08 | `f49c81bd6a8f` | 0.0795 | `7acde314406c6c2a` |
| `media/stills/c9b.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, mara, elion, chruna, sera | 2026-12-08 | `0165f4fe49ee` | 0.0792 | `085b44e58a89b697` |
| `media/stills/c9c.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, mara, elion, chruna, sera | 2026-12-08 | `7552d1de2d75` | 0.0795 | `8604e3cf45ed18ab` |
| `media/stills/c9d.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, elion, mara, chruna | 2026-12-08 | `7e29717918c6` | 0.0719 | `baf37c20f5536404` |
| `media/stills/c9e.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, mara, elion, chruna, sera | 2026-12-08 | `565e3f7d8e7e` | 0.0791 | `ed77d3405b852c4c` |
| `media/stills/c9f.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: ninepence | 2026-12-08 | `a0d82abc39d9` | 0.0503 | `c9736916bad1deab` |
| `media/stills/c9g.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: LINEUP1, LINEUP2 | 2026-12-08 | `e4880296e2ff` | 0.0583 | `0afff3797b87f664` |
| `media/stills/c9h.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera, cassian | 2026-12-08 | `452370fcd3ac` | 0.0574 | `f41857bb66ddd8c3` |
| `media/stills/e1.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: sera, linnet, guy, chruna | 2026-12-08 | `99706cd503de` | 0.0717 | `69e47a07ae484555` |
| `media/stills/e2.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: rowan, guy, mara, iak, naniya, vesper | 2026-12-08 | `009f76968450` | 0.0862 | `93fda01d83ce91db` |
| `media/stills/e3.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: guy, elion, curogana, iak, rowan | 2026-12-08 | `4f362f863711` | 0.0789 | `972a729a281a81bf` |
| `media/stills/e4.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: cassian, chruna, kahiko, naniya, elion | 2026-12-08 | `054247eda542` | 0.0792 | `d99aaba152ef07cd` |
| `media/stills/e5.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: linnet, vesper, chruna | 2026-12-08 | `a2912191c3ff` | 0.0645 | `99504118c2810e09` |
| `media/stills/e6.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: linnet, guy, sera, kahiko, ilyra, mara | 2026-12-08 | `c750d1419e6d` | 0.0862 | `13e2a9c854e9c212` |
| `media/stills/e7.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: chruna | 2026-12-08 | `67195c495e4a` | 0.0498 | `368132826f1cfc6a` |
| `media/stills/e8.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `bef4fe7bbff4` | 0.0421 | `f4906c9d0c537c22` |
| `media/stills/p1.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `942b943e5219` | 0.0424 | `9877169eba0567f1` |
| `media/stills/p2.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium, references: ilyra, guy | 2026-12-08 | `b916fbdda6bf` | 0.0573 | `b169e77abcf2273a` |
| `media/stills/p3.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `8b62785fff8f` | 0.0422 | `760ae134c9bded01` |
| `media/stills/p4.webp` | OpenAI API | gpt-image-2 | 1536x1024 medium | 2026-12-08 | `6428c4aa258b` | 0.0422 | `1f813d751ed259cb` |
| `media/voice/c10a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `3f6c8db310c5` | 0.0039 | `1342133b0036d7ac` |
| `media/voice/c10b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `4e9ce65f957a` | 0.0025 | `dc9b7d5a136283c6` |
| `media/voice/c10c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `1e6ca7adc889` | 0.0029 | `69fa99e4da5427d5` |
| `media/voice/c10d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `c80b165f702f` | 0.0043 | `4e37091e9469688a` |
| `media/voice/c10e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `b309fdc24787` | 0.0048 | `1d90a38c4504bd34` |
| `media/voice/c11a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `a9fc8efbf2f7` | 0.0024 | `b314e63d94038ab3` |
| `media/voice/c11b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `68418dd015dd` | 0.0028 | `d24132cdc759c89b` |
| `media/voice/c11c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `0c295999409f` | 0.0029 | `886cf3b82082fb8d` |
| `media/voice/c11d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `9a05182df433` | 0.0041 | `5c95684fabfe4a22` |
| `media/voice/c11e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `79f11a184488` | 0.0036 | `32f7ad4bc50a2b88` |
| `media/voice/c11f.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `df19bbf5c47c` | 0.0019 | `16891b01a61b3a6a` |
| `media/voice/c12a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `bd0f27ce4df8` | 0.0038 | `44b8a1c367916e2a` |
| `media/voice/c12b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `358c9ab8a699` | 0.0034 | `7addaa94805031e3` |
| `media/voice/c12c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `2826e284c0b0` | 0.0042 | `41ca937aef36b05b` |
| `media/voice/c12d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `d962d3f4d04b` | 0.0043 | `31083478fb134001` |
| `media/voice/c12e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `941fd867498c` | 0.0036 | `b71b06ed5842393f` |
| `media/voice/c12f.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `4cf4f658a62b` | 0.0041 | `d337cc149603c439` |
| `media/voice/c12g.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `94e319efdc27` | 0.0027 | `77b120d2724f30f8` |
| `media/voice/c12h.mp3` | OpenAI API | gpt-4o-mini-tts | voice nova | 2026-12-08 | `1e6ba05359e5` | 0.0006 | `de9f2f4e34846655` |
| `media/voice/c12i.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `b4376cbe22b5` | 0.0026 | `88845a92008017fc` |
| `media/voice/c12j.mp3` | OpenAI API | gpt-4o-mini-tts | voice nova | 2026-12-08 | `68b96b23f71c` | 0.0003 | `42f2f380c01dba00` |
| `media/voice/c1a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `9cccc1f516b9` | 0.0028 | `c5f34f440842e944` |
| `media/voice/c1b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `d155990d4f87` | 0.0035 | `54e0dbe89d4bec14` |
| `media/voice/c1c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `9b4d8a3e6f80` | 0.0024 | `4f86ba246c5b5f0b` |
| `media/voice/c1d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `1de51b3a5ef3` | 0.0031 | `5488ddd891fffea7` |
| `media/voice/c2a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `5e8d614b7c62` | 0.0043 | `629668dd959504be` |
| `media/voice/c2b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `c1fea065185c` | 0.0034 | `fcbabc809dd10aea` |
| `media/voice/c2c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `0d4a6a40fe6b` | 0.0031 | `cd56a1e9a72093db` |
| `media/voice/c2d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `61e9e0ddc698` | 0.0034 | `ea76086efa0c6f93` |
| `media/voice/c2e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `b20eef952272` | 0.0032 | `dec61f519fcb0ceb` |
| `media/voice/c3a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `195176b7d63f` | 0.0042 | `3e9d4bec3d8bcef2` |
| `media/voice/c3b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `c1d3dae059a6` | 0.0025 | `5d04907f7db2172b` |
| `media/voice/c3c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `60a37de0e4db` | 0.0035 | `3a79bfc7b9a32683` |
| `media/voice/c3d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `8243811aae7b` | 0.0034 | `5d19dcdc5f165c19` |
| `media/voice/c4a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `e5e82822220c` | 0.0020 | `71a79ddc4a9b43bd` |
| `media/voice/c4b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `8ac339612d98` | 0.0037 | `3fb0389da12f5221` |
| `media/voice/c4c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `cb41ea57f584` | 0.0027 | `b3488b7755a02c48` |
| `media/voice/c4d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `9c1abe304965` | 0.0041 | `33ea757779549672` |
| `media/voice/c4e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `07d471ba3e2e` | 0.0031 | `d36ebe7fe2a9ce8c` |
| `media/voice/c4f.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `ac8c595458c5` | 0.0029 | `d4e32ab534446ba3` |
| `media/voice/c5a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `22291d78733c` | 0.0037 | `25a92842fdb222d7` |
| `media/voice/c5b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `7798c0933482` | 0.0044 | `a71cfdeb4b208202` |
| `media/voice/c5c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `4ae13fc21844` | 0.0019 | `7f35117fa10164d6` |
| `media/voice/c5d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `cca6457b7b7d` | 0.0037 | `a6d54f41ee8f4120` |
| `media/voice/c5e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `faa3be36491a` | 0.0032 | `362687d602f81036` |
| `media/voice/c6a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `3400405896fb` | 0.0026 | `d1284d638764041f` |
| `media/voice/c6b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `301911094c75` | 0.0026 | `50b377a768238ea0` |
| `media/voice/c6c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `73c3ac30721a` | 0.0026 | `42f3231d55421eb7` |
| `media/voice/c6d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `0518e1945d74` | 0.0033 | `9cc34053d697bf5f` |
| `media/voice/c6e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `69cd6d08830b` | 0.0018 | `f0cc47e0fce5e546` |
| `media/voice/c6f.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `5a05aa09702a` | 0.0032 | `65801ebb5b4b9896` |
| `media/voice/c6g.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `3a4f31148a48` | 0.0026 | `6c55089dd06da54b` |
| `media/voice/c7a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `8d0fb024f9f3` | 0.0034 | `93f12d5076a37c18` |
| `media/voice/c7b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `50085ea3dcea` | 0.0037 | `e59d1e5a46df9943` |
| `media/voice/c7c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `90b8fdb851aa` | 0.0038 | `6df9e399b43bf456` |
| `media/voice/c7d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `e2ff57a99f87` | 0.0032 | `723b8ff5870a4f36` |
| `media/voice/c7e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `f9a8f6b43458` | 0.0028 | `aa0bfa45ee314698` |
| `media/voice/c7f.mp3` | OpenAI API | gpt-4o-mini-tts | voice sage | 2026-12-08 | `2da434be6390` | 0.0003 | `a6b318ec44c6a5cf` |
| `media/voice/c7g.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `3c9fbc542603` | 0.0025 | `e7294b9c2c879f26` |
| `media/voice/c7h.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `cf2d96d9cb86` | 0.0045 | `a3b1199ce68fec8d` |
| `media/voice/c7i.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `b5d6ae3c0851` | 0.0026 | `617e6707130717b4` |
| `media/voice/c8a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `3d45ee8c743a` | 0.0034 | `076a3fbc20212d85` |
| `media/voice/c8b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `cf3b476bc62f` | 0.0037 | `2ca70478282827c1` |
| `media/voice/c8c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `36e1de1ca5d4` | 0.0033 | `9440642dc9739c6e` |
| `media/voice/c8d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `b4577e95f745` | 0.0030 | `dbbdb8ec52a2ab28` |
| `media/voice/c8e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `a7e0a20a0cec` | 0.0028 | `8ac1cfd3cf568934` |
| `media/voice/c8f.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `f794df82ef78` | 0.0032 | `7d3c939455f158cc` |
| `media/voice/c8g.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `bb89ab92b2b6` | 0.0034 | `8b70ede6eaaf1b8d` |
| `media/voice/c9a.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `44e010cd012f` | 0.0036 | `860e8356c40cbdcc` |
| `media/voice/c9b.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `137ffa2d794a` | 0.0024 | `ac82987e25797717` |
| `media/voice/c9c.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `2f816182a0c6` | 0.0024 | `193f7bcef837f04c` |
| `media/voice/c9d.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `9c7138e14185` | 0.0034 | `4cfb486553873d44` |
| `media/voice/c9e.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `a4fcf2fb56ab` | 0.0025 | `ba211676e31df64c` |
| `media/voice/c9f.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `72c1fa9c8fc7` | 0.0036 | `65749ebf47c06e2e` |
| `media/voice/c9g.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `af737896cadb` | 0.0035 | `0af95a6629fb1167` |
| `media/voice/c9h.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `0915496ae5bd` | 0.0044 | `10c551a575ef45e2` |
| `media/voice/e1.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `6465b2de1e16` | 0.0019 | `72a96ee95477f68e` |
| `media/voice/e2.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `b2318ac4ea99` | 0.0019 | `0ac91f6016be433b` |
| `media/voice/e3.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `e0bdc018c918` | 0.0048 | `f449331caa3de865` |
| `media/voice/e4.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `ebb1b4ecf5de` | 0.0038 | `1900efa4771da747` |
| `media/voice/e5.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `00b3b40633c2` | 0.0031 | `91494ada2a09c94c` |
| `media/voice/e6.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `015b7aa67e8f` | 0.0017 | `6c5f3a9c5d7d4a56` |
| `media/voice/e7.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `6cce75fbef88` | 0.0018 | `6e6b4a8f128a1318` |
| `media/voice/p1.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `297ac01bdcde` | 0.0028 | `60aba95cc0afb297` |
| `media/voice/p2.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `262b68c1c266` | 0.0031 | `3d6f9beaea4c185a` |
| `media/voice/p3.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `f0d10a453ec6` | 0.0026 | `a3baca483a17906b` |
| `media/voice/p4.mp3` | OpenAI API | gpt-4o-mini-tts | voice marin | 2026-12-08 | `65ab00774c41` | 0.0042 | `be2278270dd2978e` |
| `static/ui/cover-fourteenth-chair.webp` (the Campaigns card) | OpenAI API | gpt-image-2 | 1536x1024 medium, references: LINEUP1, LINEUP2 | 2026-12-08 | `b0973e5615a3` | 0.0594 | - |
| `media/music/somebody-carried-the-lantern.vtt` | - | - | lyrics, timed by hand from a transcript | 2026-12-08 | - | 0 | `059f097aa03c4c9a` |

Shipped files: 5.50 EUR (retakes, reference sheets and listening checks not counted).

## Prompts

Shared texts:

> [STYLE] Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a winter palette of blue-grey snow, slate, pine green and dark oak, lit by warm amber lantern and hearth light, the gentle grain of textured paper. Wide cinematic composition. Quiet, warm, a little eerie, with dry humour. Original designs only. No text, no letters, no numbers, no writing, no captions, no logos, no watermark, no signature, no frame or border.

> [NARRATOR] Voice: a woman of about thirty-five, British, warm, low and dry, close to the microphone, as if telling this to one friend by a fire late at night. Understated and conversational, never theatrical, never sugary. Unhurried, short natural pauses between sentences. Humour is deadpan; feeling stays under the surface. Speech reported inside the text gets only a slight change of tone, no character voices. Say exactly the words given and nothing else.

> [NAMES] Pronunciation: Mara is MAH-ruh; Chruna is KROO-nuh; Elion is EL-ee-on; Ilyra is ih-LEER-uh; Curogana is koo-roh-GAH-nuh; Naniya is nuh-NEE-yuh; "Yahk" is a name, one syllable, "yah" plus k; Kahiko is kah-HEE-koh; Cassian is KASS-ee-un; Rowan is ROH-un.

### `media/map.webp`

Painted storybook illustration for an original fantasy tale: confident ink linework with watercolour and gouache washes, a winter palette of blue-grey snow, slate, pine green and dark oak, lit by warm amber lantern and hearth light, the gentle grain of textured paper. Quiet, warm, a little eerie, with dry humour. Original designs only. No text, no letters, no numbers, no writing, no captions, no logos, no watermark, no signature, no frame or border. A hand-drawn story map on old cream paper, seen from a high angle, deep winter, quiet and uncluttered, with landmarks well apart and no people. From the bottom left to the top right: a grey river with a small ferry landing (bottom left); a road climbing from it past an old milestone into a snowy pine wood; in the centre, on a hill, a big stone inn with one golden window; a ridge of bare rocks just above the inn; a small stone toll-house beside the road to the right of the inn; a large dense snowy pine wood with a round clearing at the upper left; a frozen lake at the lower right; and at the upper right a deep black gorge crossed by one long high stone bridge, with a tiny round green door, lit gold, in the rock under its last arch. White mountains along the top. Faint dotted paths.

### `media/music/dread.mp3`

instrumental, restrained suspense, low bowed strings, deep slow pulse on double bass, cold metallic bowed tones, harmonium drone, night and snow, fear held back, space for a narrator, no drums

[Instrumental]

### `media/music/hearth.mp3`

instrumental, warm quiet folk, harmonium, plucked viola and nylon guitar, soft clarinet, an inn by the fire in winter, dry and friendly, a little mischievous, gentle, space for a narrator, no drums

[Instrumental]

### `media/music/home.mp3`

instrumental, tender, felt piano and warm solo cello over harmonium, slow simple folk melody, hopeful, grateful, morning after a long night, space for a narrator, no drums

[Instrumental]

### `media/music/snow.mp3`

instrumental, sparse winter mystery, solo harmonium drone, soft high violin harmonics, celesta drops like snow, low cello, curious and hushed, slow, space for a narrator, no drums

[Instrumental]

### `media/music/somebody-carried-the-lantern-loop.mp3`

traditional-style folk ballad, solo female voice, clear close lead vocal, warm alto, harmonium drone, low cello and viola, simple memorable strophic melody, quiet, wintry, tender, acoustic, intimate room, slow waltz; the last verse repainted as humming, no words

### `media/music/somebody-carried-the-lantern.mp3`

traditional-style folk ballad, solo female voice, clear close lead vocal, warm alto, harmonium drone, low cello and viola, simple memorable strophic melody, quiet, wintry, tender, acoustic, intimate room, slow waltz

[Intro]

[Verse 1]
The snow came down on the Harrow road,
the road was white and long,
and over we went, the old and the young,
with nothing to eat but a song.

[Verse 2]
The wind put out the evening star,
the wind put out the moon,
and still there was a bit of light
to hum a bit of tune.

[Verse 3]
The bridge was long, and the dark was deep,
and the cold on either side,
and nobody knows how we came across,
and nobody knows who tried.

[Instrumental break]

[Verse 4]
But Linnet carried the lantern,
and Linnet went before,
so leave a light in the window, love,
and a chair beside the door.

[Outro verse]
Somebody carried the lantern,
somebody knew the way.
Linnet, come in, come in from the snow,
the night has turned to day.

[Outro]

### `media/stills/c10a.webp`

[STYLE] Scene: Under the last arch of the bridge, a little round green door stands open in the stone. Through it: an impossibly tall, dim house of shelves going up into the dark, all filled with small glass jars, each with a faint glimmer inside. The golden lantern hangs on the threshold. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. No people. Jars have no labels. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c10b.webp`

[STYLE] Scene: Between the tall shelves drift pale, see-through, sad people in clothes of many centuries, running their fingers along the jars, searching, not looking at each other. A warm light shines at the end of the aisle. the forgotten: pale, see-through, grey-white people in old-fashioned clothes of many centuries, faces blurred and sad. Jars have no labels. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c10c.webp`

[STYLE] The attached images are reference sheets (Elion, Rowan, Ilyra, IAK, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Elion stands in the aisle with his arms open, speaking gently. Around him many of the pale forgotten people sit down on the floor like tired children, listening. Behind them others come on with hollow eyes and reaching hands. Rowan, Ilyra, IAK and Vesper stand ready beside him. the forgotten: pale, see-through, grey-white people in old-fashioned clothes of many centuries, faces blurred and sad. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute. Indoors, in a tall dim aisle between wooden shelves full of glass jars. No houses, no snow, no sky. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c10d.webp`

[STYLE] The attached images are reference sheets (Elion, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: An old, see-through woman in an old-fashioned bonnet sits on the floor by the shelves, talking to Elion, who kneels to listen. She points to a drawing in the dust of a pair of scales. the forgotten: pale, see-through, grey-white people in old-fashioned clothes of many centuries, faces blurred and sad (one only: the old woman in the bonnet). The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c10e.webp`

[STYLE] The two attached images are line-ups of the thirteen companions, left to right: first Guy, Mara, Chruna, Elion, Ilyra, Curogana, Vesper; then Naniya, Iak, Sera, Kahiko, Cassian, Rowan. Paint the scene below as a new wide illustration with each of the thirteen exactly once, recognisable by hair, skin and costume; do not copy the plain backgrounds or poses. Scene: All the companions sit on the floor and steps among the shelves of jars, each writing on the back of an old folded letter, some smiling, some wiping their eyes. Kahiko writes with great care. The golden lantern swings wildly above them. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The letters show no writing. A wide group scene. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c11a.webp`

[STYLE] Scene: A high window in the rock under the bridge, shutters open, golden inside. An old woman's silhouette leans out, calling sweetly with one hand beside her mouth, like somebody calling hens. Far below, the snowy gorge is full of moving shapes. The old woman is only a dark silhouette with a lace cap. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The distant shapes are two huge ogres, a tall armoured figure and a pack of gaunt pale long-armed people climbing the gorge path. No animals, no hens, no hares. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c11b.webp`

[STYLE] Scene: The gorge path in blowing snow, seen from the door: two huge ogres side by side in front, a tall dead knight in a rusted crown-helm and mail, and lean grey ghouls loping at his heels. One small warm light in the foreground. two huge ogres, one tall wight in rusted mail and a crown-helm, and a pack of gaunt grey ghouls. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c11c.webp`

[STYLE] The attached images are reference sheets (Guy, Mara, Chruna, Ilyra, IAK, Rowan, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: In front of the little green door in the snow: Guy cuts a loaf of bread and hands it round to Mara, Chruna, Ilyra, IAK and Rowan. He holds the last slice out, with a shy smile, to the golden lantern hanging in the air. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff; Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c11d.webp`

[STYLE] The attached images are reference sheets (Chruna, Cassian, Sera, Kahiko, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The little green door, half open, golden light inside. Chruna, outside in the snow, puts a folded letter into Cassian's hand and holds on to it, looking him in the eye. Behind Cassian, inside, wait Sera, Kahiko and Vesper. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c11e.webp`

[STYLE] The attached images are reference sheets (Mara, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: After the fight, the snow churned and dark: Mara sits in front of the little door with a leather strap still buckled on her arm, and only a splinter of teal shield hanging from it. She looks at the strap and smiles. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c11f.webp`

[STYLE] The attached images are reference sheets (Guy, Mara, Chruna, Ilyra, IAK, Rowan, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The six sit in a row in the snow, backs against the little green door, battered, wrapped in one another's cloaks, looking up at the falling snow. A line of gold light shows under the door. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff; Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver. There are no shields at all in the picture; Mara has only a leather strap buckled round her forearm. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12a.webp`

[STYLE] The attached images are reference sheets (Mother Ninepence, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A cosy, over-stuffed parlour with a fire, crochet and cushions, its walls all jars. Mother Ninepence, a small plump old woman with greenish skin, a lace cap and too many teeth in her smile, sits knitting. Around her in armchairs sit her husbands: mummies in old bandages, with tartan rugs over their knees. mummies: tall bandaged dead men, comically respectable, one with a pipe, one with a top hat, one with slippers (four of them, seated). Jars have no labels. The people: Mother Ninepence, a hag: a small, plump, cosy old woman with mossy grey-green skin, a white lace cap, a long nose, a crocheted shawl, long dark nails and a sweet smile with far too many small teeth. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12b.webp`

[STYLE] The attached images are reference sheets (Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A big brass pair of scales on a lace tablecloth. In one pan stands a small glass jar, with something tiny and bright fluttering inside it. Sera's hand lays the first folded letter in the other pan. The golden lantern hangs close by. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. The jar stands alone in the left pan, which hangs low. Sera's hand lays a folded letter in the right pan, which hangs high. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12c.webp`

[STYLE] Scene: The pan of the scales with six letters in it. Out of them, like steam, rise small soft painted pictures: a bowl of soup, a brown foal, a hearth, an open book, a shiny beetle and a path through a wood. No people. In the pan lie six folded paper letters, nothing else. A glass jar with a glimmer stands in the other pan. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12d.webp`

[STYLE] The attached images are reference sheets (Vesper, Curogana, Naniya, Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: More letters on the scale, and the small painted pictures rising from them: a goose, a burning hat, a laughing old man with horns, a buried box, a ferry at dusk. Vesper, Curogana, Naniya and Kahiko watch them go. The people: Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute; Curogana, a slender young elven woman with a thick copper-red plait, pointed ears, amber eyes and small dark-crimson scales on her cheekbones and forearms, a crimson high-collared coat with gold trim; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12e.webp`

[STYLE] The attached images are reference sheets (Cassian, Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Cassian, alone in the firelight, lays the last folded letter in the pan with two fingers. Out of it rises a small painted picture of an open door full of golden light. Kahiko's hand is on his shoulder. The people: Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. One ordinary pair of brass scales with exactly two pans stands on a lace tablecloth. In the left pan a heap of folded paper letters, on which Cassian lays the last folded letter; in the right pan a small glass jar with a bright glimmer. Above the last letter a wisp of golden steam forms the tiny hazy image of an open door. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12f.webp`

[STYLE] The attached images are reference sheets (Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Close on the brass scales, with an old greenish thumb with a long nail pressing slyly on the edge of one pan. Behind it Sera's face, perfectly polite and very dangerous. In the background a bandaged figure is pushing off its rug. mummies: tall bandaged dead men, comically respectable, one with a pipe, one with a top hat, one with slippers (one, behind her, out of focus). The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. In the left pan stands one small glass jar with a bright glimmer fluttering inside it, and the thumb presses on the edge of that pan; in the right pan lies a small heap of folded letters. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12g.webp`

[STYLE] The attached images are reference sheets (Sera, Cassian, Kahiko, Naniya, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The wrecked parlour, feathers in the air, the fire low. Sera kneels on the hearthrug and lifts the small unbroken glass jar in both hands. Her companions stand round her, breathless. An old clock on the wall, its face plain and blank, glows in the firelight. The clock has no numerals. The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12h.webp`

[STYLE] The attached images are reference sheets (Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Sera, close, the open jar in her hands, golden light streaming up out of it on to her face. The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12i.webp`

[STYLE] Scene: The golden lantern in the dim parlour, and now, for the first time, the faint gold outline of a small hand holding it. The old brass lantern in a dim room. Only a faint golden outline of one small left hand holds its ring. No face, no body. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c12j.webp`

[STYLE] The attached images are reference sheets (Sera, Cassian, Kahiko, Naniya, Vesper, Elion, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Seen from behind: a small woman with a brown plait, in a plain wool coat burnt at the left cuff, the lantern in her left hand. She is solid and real, with a shadow of her own. Facing her are Sera, Cassian, Kahiko, Naniya, Vesper, Curogana and Elion, all looking at her, laughing and crying. The small woman in brown stands in the foreground with her back to us, only once, and her face is not visible. The six named people stand facing her and us. Nobody else. The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun. Indoors, in the old woman's firelit parlour, with shelves of glass jars behind, an overturned armchair and feathers on the rug. No snow. The lantern hangs from her left hand, on the left side of her body as we look at her back. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c1a.webp`

[STYLE] The attached images are reference sheets (Rowan, Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Dusk on a mountain road at an old milestone, the first snow falling. Rowan comes up one road and Sera up the other; both have stopped, wary, each with one hand near a weapon. On the snow between them lies a soft round pool of warm amber light with nothing to cast it. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c1b.webp`

[STYLE] The attached images are reference sheets (Rowan, Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Rowan and Sera walk away up the snowy road together, seen from behind. Rowan looks back over his shoulder at the road. In the fresh snow behind them run three clear lines of footprints. Seen from behind at some distance. Three separate parallel lines of boot prints in the snow behind the two of them. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. Both walk away from us in the middle distance and we see a lot of empty snow in the foreground. Each walker leaves one narrow chain of prints, single file; a third narrow chain of smaller prints runs alongside, to the right of Sera, and ends level with the two of them, where nobody walks. Three chains in all. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c1c.webp`

[STYLE] The attached images are reference sheets (Rowan, Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Night and falling snow on the forest road. A pack of grey wolves races past Rowan and Sera on both sides without looking at them, ears flat, terrified. Behind the wolves, small in the dark between the trees, pale hunched shapes with very long hands are coming. ghouls: gaunt grey hairless undead with long clawed hands, two of them, small and far off. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c1d.webp`

[STYLE] The attached images are reference sheets (Rowan, Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A big old stone inn on a snowy hill at night, shuttered and dark, snow deep at its door, except for one window where a lamp burns gold. Rowan and Sera stand small at the gate, looking up at it. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c2a.webp`

[STYLE] The attached images are reference sheets (Guy, Mara, Elion, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The great hall of an old inn: dark beams, a blazing hearth, a long table neatly laid with plates and candles. Guy leans over a big steaming pot and tastes the soup from a ladle, thoughtful. Behind him Mara and Elion shake the snow off their cloaks in the doorway. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c2b.webp`

[STYLE] The attached images are reference sheets (Vesper, Naniya, IAK, Curogana, Cassian, Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The long table by candlelight, seen from one end: Vesper, Naniya, IAK, Curogana, Cassian and Kahiko seated along it, meeting one another; Naniya is mid-introduction, Cassian makes a small formal bow from his seat, Kahiko draws in some spilt salt with one finger. The chair nearest to us is empty. Exactly six people. The chair nearest to us is empty, with a plate of soup in front of it. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff; Curogana, a slender young elven woman with a thick copper-red plait, pointed ears, amber eyes and small dark-crimson scales on her cheekbones and forearms, a crimson high-collared coat with gold trim; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c2c.webp`

[STYLE] The attached images are reference sheets (Cassian, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Cassian stands at the table in his blue cloak, very still and pale, one hand on the back of an empty chair, looking down the long row of white plates. Behind him Chruna points along the plates, counting. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c2d.webp`

[STYLE] The attached images are reference sheets (Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The inn's great door stands open on the night. Outside, in a neat line in the falling snow, like guests arriving for a party, stand skeletons and grey zombies in ragged winter clothes. Guy, seen from behind, stands in the doorway with his greatsword over his shoulder. skeletons and zombies of old travellers in ragged winter clothes, more sad than horrible. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c2e.webp`

[STYLE] The attached images are reference sheets (Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Guy, hair tousled, ladles soup into a last bowl beside the hearth, a row of full bowls on the table behind him. He looks at the extra bowl in his hand, puzzled and fond. Warm light falls on the empty stool beside the fire. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c3a.webp`

[STYLE] The attached images are reference sheets (Naniya, IAK, Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A steep stone cellar stair going down into the dark. Naniya leads, grinning, IAK behind her with an empty log basket, ducking under a beam, and Kahiko last, silent, running a long pale knotted cord through her fingers. Warm amber light goes ahead of them down the steps, though none of them carries a lamp. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c3b.webp`

[STYLE] Scene: A vaulted cellar full of huge cider barrels, mostly in darkness. Small reddish dog-faced scaly kobolds with little spears sit on the barrels and peer round them, several with mugs, all staring at the viewer, outraged. A warm light reaches only the nearest barrels. kobolds: small reddish-brown scaly dog-snouted lizard folk with little horns, about the height of a child's waist. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c3c.webp`

[STYLE] The attached images are reference sheets (Naniya, IAK, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A row of wooden pegs on a cellar wall, all empty but the last. On it hangs a small, plain brown wool coat with fresh snow melting on the shoulders and a scorched left cuff, dripping on the stone floor. Naniya and IAK look at it. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c3d.webp`

[STYLE] The attached images are reference sheets (Naniya, IAK, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Naniya holds up a small brass key on her palm and stares at it, unusually serious. Beside her IAK crouches to greet a tiny mouse sitting up on a barrel. The mouse is looking past him, over his shoulder, at a patch of warm light on the wall. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c4a.webp`

[STYLE] The attached images are reference sheets (Curogana, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Curogana kneels at a second, smaller stone hearth in the inn, one hand held over the grey ashes, her eyebrows raised. A thread of smoke and a faint glow already rise from the ashes. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Curogana, a slender young elven woman with a thick copper-red plait, pointed ears, amber eyes and small dark-crimson scales on her cheekbones and forearms, a crimson high-collared coat with gold trim. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c4b.webp`

[STYLE] The attached images are reference sheets (Vesper, Mara, Guy, Elion, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Vesper stands by the great fire with his lute, his mouth a little open, his fingers stopped on the strings, staring at nothing. The others sit round him on benches and floor, listening. One place on the bench is empty. Exactly four people. There is one empty place on the bench between two of the listeners. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c4c.webp`

[STYLE] The attached images are reference sheets (Elion, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Close on an old prayer book open on Elion's lap, its pages covered with soft plain lines, and a small round hole worn right through the paper. Elion's thumb rests beside it, and warm light shines up through the hole. The pages show only faint wavy lines, no legible writing. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c4d.webp`

[STYLE] The attached images are reference sheets (Guy, Mara, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The inn at night. Guy walks dreamily towards the open door in his socks, smiling, while Mara hangs on to his belt with both hands. Outside, on the moonlit snowy rocks above, sit winged women with feathered arms, harpies, singing. harpies: women with feathered bodies, broad brown wings for arms and bird's talons, decently feathered. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c4e.webp`

[STYLE] The attached images are reference sheets (Vesper, Elion, Curogana, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The top of the moonlit rocks above the inn, a few dark feathers on the snow. Vesper stands with his lute on his back, looking up at the empty sky. Elion and Curogana look at one set of small old footprints half filled with snow, in a soft warm light. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Curogana, a slender young elven woman with a thick copper-red plait, pointed ears, amber eyes and small dark-crimson scales on her cheekbones and forearms, a crimson high-collared coat with gold trim. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c4f.webp`

[STYLE] The attached images are reference sheets (Chruna, Guy, Naniya, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The great hall late at night: the thirteen companions asleep in blankets round the dying fire. Chruna sits up among them, pointing at the sleepers one by one, frowning. One more blanket lies spread and empty in the firelight. The sleepers are mostly shapes under blankets. One blanket lies flat and empty in the firelight. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c5a.webp`

[STYLE] The attached images are reference sheets (Ilyra, Mara, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Morning at the inn table. Ilyra holds her notebook open at arm's length, indignant, showing a small, clumsy ink drawing of a sheep in the margin. Mara, pulling on her gloves beside her, is trying not to laugh. The notebook shows only the sheep-like goat drawing and faint wavy lines. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c5b.webp`

[STYLE] The attached images are reference sheets (Mara, Cassian, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Inside an old stone toll-house full of tall shelves of big ledgers. At a high desk an empty suit of old plate armour sits writing in a huge book with a goose quill. In front of the shelves Mara, arms folded, watches Cassian, who keeps his back firmly turned to one shelf, where a warm light falls on one ledger. animated armour: empty suits of old steel plate armour moving by themselves, nothing inside the helmets (one only, at the desk). Books have blank spines. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c5c.webp`

[STYLE] Scene: The empty suit of armour rises from its high desk, laying its quill down neatly. Behind it two more empty suits of armour step out of the corners, and old swords lift off the wall by themselves and hang in the air. animated armour: empty suits of old steel plate armour moving by themselves, nothing inside the helmets: exactly three suits; three old swords hang in the air. No people. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c5d.webp`

[STYLE] The attached images are reference sheets (Ilyra, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Ilyra kneels on the toll-house floor with the huge ledger open in her lap, its pages turned away from us, one finger on a line, her eyes wide. A warm light leans in over her shoulder from nobody. We see the back of the open ledger. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c5e.webp`

[STYLE] The attached images are reference sheets (Mara, Cassian, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Mara, buckling her round teal shield to her arm, has stopped and stares at the neat row of small slanted stitches on its leather strap. Beyond her, out of focus, Cassian stands at the door with his back to the book. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c6a.webp`

[STYLE] The attached images are reference sheets (Rowan, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The inn yard at noon, bright new snow. Rowan crouches at the gate, studying the ground. Four clear lines of footprints lead in through the gate, and one of them, of small boots, turns round and leads away again up the white hill to the woods. Rowan is the only person. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c6b.webp`

[STYLE] The attached images are reference sheets (Rowan, Chruna, IAK, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Rowan, Chruna and IAK climb in single file through a deep snowy pine wood in late-afternoon light, following one line of small footprints. Robins and small birds sit on every branch, all looking at an empty patch of lit snow just ahead of IAK. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c6c.webp`

[STYLE] The attached images are reference sheets (Rowan, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Dusk, blue snow between black pines. Close on Rowan kneeling, his glove off, his bare hand laid flat inside one small boot print. His breath smokes. A warm light lies on his hand. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c6d.webp`

[STYLE] The attached images are reference sheets (Rowan, Chruna, IAK, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The same dusk clearing from above: one line of small footprints comes past Chruna, past IAK, and stops right beside the kneeling Rowan, two prints side by side, with nobody standing in them. Rowan has gone quite still. A faint extra shadow lies on the snow from the last two prints. Seen from high above. The single line of small boot prints ends in two prints side by side next to Rowan; nobody stands in them. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff. Rowan kneels in the middle of the picture. One single trail of small boot prints comes from the top of the picture, passes between Chruna and IAK, and stops dead right beside Rowan's knee with two small prints side by side, toes towards him, lit by a small pool of amber light. Beyond those two prints the snow is perfectly smooth and untouched. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c6e.webp`

[STYLE] The attached images are reference sheets (Rowan, Chruna, IAK, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Looking past the three still companions into the black trees behind them: two pairs of huge round yellow eyes, very high up, and the dim feathered shapes of two enormous owlbears, snow sliding off their shoulders. In front of them, on the snow, a tiny warm light. owlbears: enormous bear-bodied beasts with the feathered head, hooked beak and round yellow eyes of an owl: two pairs of eyes, two shapes, half hidden in the dark. The three companions are seen small, from behind. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff. Two separate owlbears stand side by side in the gap between the trees, one on the left and one on the right, each with its own feathered owl face and two round eyes. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c6f.webp`

[STYLE] The attached images are reference sheets (Rowan, Chruna, IAK, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The trampled clearing by torchlight. Rowan holds the torch low over the snow, showing something to Chruna, who leans on her halberd, tired, one eyebrow up. IAK sits on a log, his spectacles crooked. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c6g.webp`

[STYLE] Scene: Very quiet night snow under the pines: one red apple sitting in the snow between two small boot prints, in a pool of warm amber light. Far behind, the three companions walk away downhill. Very simple and still. Two small boot prints side by side, the red apple between them. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The two boot prints are close together, side by side like the feet of one standing person, with the apple between their toes. The three people far behind are ordinary human figures: a man with a bow, a tall woman with a halberd, a lanky man with a staff. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7a.webp`

[STYLE] Scene: The inn table at night, seen from above: white plates, a big closed ledger, a small brown coat, a brass key, and a long knotted cord laid out in a curve, with many hands round them in the candlelight. One stretch of the table edge has no hands. Seen from straight above; only hands and sleeves at the table edges. The ledger is closed and blank. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The coat is a grown woman's plain dark-brown wool coat, folded, with a scorched cuff, no fur. White plates stand all along every side of the table, fourteen of them. The cord has many knots. One side of the table has a gap with a plate but no hands. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7b.webp`

[STYLE] The attached images are reference sheets (Elion, Sera, Ilyra, Mara, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The companions round the table, shocked and grieving, not looking at one another. Elion has closed his eyes; Sera grips the back of the empty chair. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7c.webp`

[STYLE] The attached images are reference sheets (Chruna, Cassian, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Chruna leans across the table on both fists, fierce, at Cassian, who stands alone on the other side with his mouth half open. Frost is creeping over the candle and the wine cup next to him. The empty chair stands between them. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7d.webp`

[STYLE] The attached images are reference sheets (Cassian, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The inn door open on a black night full of snow. Cassian walks out into it in his shirt and waistcoat, without his cloak, upright, not looking back. Chruna holds the door, her face hard. His blue cloak hangs on a peg beside her in warm light. Cassian wears only a white shirt and a dark waistcoat here: his blue cloak hangs on the peg. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7e.webp`

[STYLE] The attached images are reference sheets (Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Kahiko stands at the row of pegs with Cassian's blue cloak over her arm, looking back over her shoulder at the silent table with calm red-brown eyes. She carries a folded royal-blue cloak over her arm. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7f.webp`

[STYLE] The attached images are reference sheets (Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Kahiko in the open doorway, close, seen from the front, snow blowing behind her, the blue cloak over her arm. Stern and kind. Warm light on one side of her face. She carries a folded royal-blue cloak over her arm. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7g.webp`

[STYLE] The attached images are reference sheets (Cassian, Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A moonlit snowy road with an old milestone. Cassian, pulling his cloak round his shoulders, and Kahiko beside him with her fists raised, stand back to back in a small pool of warm light. Around them tall black human shadows are rising up off the snow, with no one to cast them. living shadows: flat black human silhouettes standing up from the ground, with faint pale eyes. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7h.webp`

[STYLE] The attached images are reference sheets (Kahiko, Cassian, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Cassian and Kahiko sit against the milestone in the snow, out of breath, sharing the blue cloak. Kahiko holds up both hands, all her fingers spread. Cassian, his eyes shut, is nodding, deeply relieved. Kahiko wears her green cape; the blue cloak is round both their shoulders. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c7i.webp`

[STYLE] The attached images are reference sheets (Cassian, Kahiko, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The same two from behind, looking back along the dark road at the far-off golden window of the inn on its hill. Seen from behind. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c8a.webp`

[STYLE] The attached images are reference sheets (Sera, Naniya, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Night, the inn gate in the snow. Sera strides out, pulling on a glove, Naniya and Vesper hurrying after her. None of them carries a light, yet a warm golden light falls all round them on the snow. Vesper has just noticed it and is looking down at his own feet. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c8b.webp`

[STYLE] The attached images are reference sheets (Vesper, Sera, Naniya, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A wide frozen lake, a mere, under black sky and falling snow. Far out on the ice small pale blue-white lights bob about, like people searching with lanterns. The three companions are small on the ice, Vesper calling with his hands round his mouth. will-o'-wisps: small hovering balls of pale blue-white light. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers. The three are out in the middle of the wide frozen lake, small, walking on ice, worried, seen from behind. No fire, no orange glow, no trees near them. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c8c.webp`

[STYLE] Scene: Close over dark cracking ice: pale blue will-o'-wisps dancing, and among them one light that is different, warm and golden and quite steady, at the height of a person's hand, in front of a stretch of open black water. will-o'-wisps: small hovering balls of pale blue-white light. No people. The one golden light is only a steady glow, no object visible yet. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c8d.webp`

[STYLE] The attached images are reference sheets (Naniya, Sera, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The dark ice, quiet now. An old brass lantern with a little locked door hangs in the air by itself, at the height of a hand, glowing gold. Naniya, on tiptoe with wonder, fits a small brass key to it. Sera and Vesper stand behind her, lit by it. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c8e.webp`

[STYLE] The attached images are reference sheets (Naniya, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Close on Naniya's open hand, holding the little brass key out towards empty air beside the bright floating lantern. Her eyes are wet and she is smiling a little. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c8f.webp`

[STYLE] Scene: The inn's great hall, empty and tidy: the long table laid with fourteen plates, steam rising from the soup pot, the fire bright, the lamp in the window lit. Nobody is there. One chair is a little pulled out, and the golden lantern stands on the table in front of it. No people at all. Fourteen places are laid. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c8g.webp`

[STYLE] Scene: The golden lantern alone in the dark above the ice, seen from the front, with snow falling through its light. Beneath it, on the snow, the soft shadow of a small person in a coat, and nobody to cast it. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. No people: only a small shadow on the snow. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The shadow on the snow is the long, clear, upright shadow of a small standing woman in a long coat, with one arm raised as if holding the lantern. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9a.webp`

[STYLE] The attached images are reference sheets (Chruna, Cassian, Kahiko, Ilyra, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The inn hall by day. The golden lantern hangs in the air over the fourteenth chair, and all the companions crowd round it, talking at once. On the bench Chruna is moving up to make room for Cassian, looking the other way. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape; Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9b.webp`

[STYLE] The attached images are reference sheets (Guy, Mara, Elion, Chruna, Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Dusk in the snow: the golden lantern floats ahead along a mountain path towards a high, old stone bridge over a black gorge. A long file of companions follows it, with Guy, Mara, Elion, Chruna and Sera in front. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The people are small in the landscape. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9c.webp`

[STYLE] The attached images are reference sheets (Guy, Mara, Elion, Chruna, Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The middle of the stone bridge in driving snow at night. Guy, Mara, Elion, Chruna and Sera stand back to back round the floating lantern. Ranks of the dead, skeletons and tall pale wights in rusted mail, close in from the far end of the bridge and from the near end. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. wights: tall pale dead warriors in rusted mail and horned helms with cold blue eyes; skeletons with old swords. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. The lantern hangs in the air above their heads, well away from every hand. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9d.webp`

[STYLE] The attached images are reference sheets (Guy, Elion, Mara, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A memory, in greys and blues with one gold light: the same bridge a year ago. Villagers and children huddle in the middle round a small light. Guy is down on one knee, Elion is fallen, Mara's shield is low. The dead are everywhere. A memory: painted in washed-out greys and blues, with the lantern's gold as the only warm colour. wights: tall pale dead warriors in rusted mail and horned helms with cold blue eyes; skeletons with old swords. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9e.webp`

[STYLE] The attached images are reference sheets (Guy, Mara, Elion, Chruna, Sera, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The bridge after the fight, strangely still, snow falling on fallen rusty helmets. The five stand apart, breathing hard, looking at one another. The lantern hangs between them. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9f.webp`

[STYLE] The attached images are reference sheets (Mother Ninepence, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A memory, in greys and blues with one gold light: under the arch of the bridge, out of the snow, an old woman with a shawl and a basket, her face in shadow, holds out an empty glass jar. Facing her is only the golden light of a lantern. A memory: painted in washed-out greys and blues, with the lantern's gold as the only warm colour. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. Her face is in shadow. Nobody else is visible. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Mother Ninepence, a hag: a small, plump, cosy old woman with mossy grey-green skin, a white lace cap, a long nose, a crocheted shawl, long dark nails and a sweet smile with far too many small teeth. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9g.webp`

[STYLE] The two attached images are line-ups of the thirteen companions, left to right: first Guy, Mara, Chruna, Elion, Ilyra, Curogana, Vesper; then Naniya, Iak, Sera, Kahiko, Cassian, Rowan. Paint the scene below as a new wide illustration with each of the thirteen exactly once, recognisable by hair, skin and costume; do not copy the plain backgrounds or poses. Scene: A memory, in greys and blues with one gold light: the thirteen companions kneel in the snow on the bridge, exhausted, all writing on scraps of paper on their knees, on shields, on each other's backs, in the circle of light of a lantern held up by someone out of the picture. A memory: painted in washed-out greys and blues, with the lantern's gold as the only warm colour. A wide group seen from a little distance; the light falls from just outside the picture, and no lantern-bearer is visible. Papers show no writing. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/c9h.webp`

[STYLE] The attached images are reference sheets (Sera, Cassian, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Back on the bridge tonight: Sera kneels with one hand flat on the snowy stone, looking up straight at the floating lantern, tears on her face. Behind her Cassian leans forward urgently. The lantern is an old round-shouldered brass lantern with a ring handle and one small glass door with a tiny keyhole; it hangs in the air by itself with no hand, hook, rope or chain. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e1.webp`

[STYLE] The attached images are reference sheets (Sera, Linnet, Guy, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Dawn on the snowy road down from the bridge to the inn. Sera walks hand in hand with the small woman in the brown coat, seen from behind. The others straggle along behind and in front. The lantern has been put out; the sun is coming up. All seen from behind; no faces of the small woman. The people: Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Linnet, a small, slight, ordinary woman of about thirty with a brown plait, freckles, a slightly crooked nose and tired, kind, amused eyes, a plain brown wool coat with a scorched left cuff; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e2.webp`

[STYLE] The attached images are reference sheets (Rowan, Guy, Mara, IAK, Naniya, Vesper, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The inn hall, morning: a bright fire in the hearth. Rowan stands on the stairs in his socks, hair on end. All the others, at breakfast, have turned to him with their mouths open, answering at once. Linnet is not in the picture. The people: Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e3.webp`

[STYLE] The attached images are reference sheets (Guy, Elion, Curogana, IAK, Rowan, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Guy sits at the table, delighted, behind a row of very different bowls of soup, spoon in hand. Chruna, Elion and Curogana each wait anxiously beside their own bowl. On the floor IAK looks tenderly at a beetle through a lens, and Rowan stands in the doorway covered in snow, thrilled. The people: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun; Curogana, a slender young elven woman with a thick copper-red plait, pointed ears, amber eyes and small dark-crimson scales on her cheekbones and forearms, a crimson high-collared coat with gold trim; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig in it, square tortoiseshell spectacles, a long moss-green coat covered in mismatched pockets, a tall notched wooden staff; Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, dark brown leather armour, a forest-green hooded cloak with a plain twig-shaped brooch, a longbow and a quiver. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e4.webp`

[STYLE] The attached images are reference sheets (Cassian, Chruna, Kahiko, Naniya, Elion, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The inn doorway: Cassian comes in from the snow with an armful of logs, his blue cloak neatly mended with red thread at the shoulder, and stops, astonished. The whole table has turned to him with warm, delighted faces. Chruna looks at her plate, smiling slightly. The people: Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean-shaven face, a deep royal-blue hooded cloak with a plain gold edge (no runes, no symbols) over dark leathers, a wooden staff that holds a blue crystal; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb stuck in it and a gap-toothed grin, a cream shirt, a wine-red velvet waistcoat, a short charcoal cloak, two daggers; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour edged with gold and a white tabard with a golden sun. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e5.webp`

[STYLE] The attached images are reference sheets (Linnet, Vesper, Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: First sight of her face: Linnet, a small woman of about thirty with a brown plait, freckles, a crooked nose, tired kind eyes and a wry, embarrassed smile, sits in the fourteenth chair at the candlelit table, both hands round a bowl of soup, the brass lantern beside her. Linnet is the centre of the picture, facing us. Vesper plays beside her, a little out of focus. The people: Linnet, a small, slight, ordinary woman of about thirty with a brown plait, freckles, a slightly crooked nose and tired, kind, amused eyes, a plain brown wool coat with a scorched left cuff; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and a thin tail, a long dark-blue coat, a dark lute; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e6.webp`

[STYLE] The attached images are reference sheets (Linnet, Guy, Sera, Kahiko, Ilyra, Mara, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: Night in the hall: the companions in their blankets round the fire, all lifting their heads to say something to Linnet, who is lying down among them, her eyes shining. The people: Linnet, a small, slight, ordinary woman of about thirty with a brown plait, freckles, a slightly crooked nose and tired, kind, amused eyes, a plain brown wool coat with a scorched left cuff; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied low, chain mail under a worn blue sleeveless coat with a copper reed clasp, brown leather belt and bracers; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms, a great cloud of dark brown hair with a pale band, gold tassel earrings, an emerald-green draped tunic with a black and gold belt, dark green wrapped forearms and leggings, and (for the winter) a long dark green hooded wool cape; Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a teal-green tabard with gold trim, a round teal shield and a sword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e7.webp`

[STYLE] The attached images are reference sheets (Chruna, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: The same hall, the fire low. Chruna sits up with her blanket round her shoulders, pointing at the last sleeper with a small, satisfied smile. Fourteen sleepers' blankets lie round the fire. The sleepers are soft shapes under blankets. The people: Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band of grey war paint across one eye, a steel breastplate, red leather bracers and belt, a torn sky-blue cape mended with red, and halberds. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/e8.webp`

[STYLE] Scene: End card: on the inn table in morning light, the brass lantern, unlit, with the little brass key in its door, beside an apple core, a bowl and a spoon. A small brown bird, a linnet, sits on the lantern's ring. No people. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/p1.webp`

[STYLE] Scene: A worn wooden table by a window, grey early light. Thirteen folded letters with plain broken wax seals lie spread across it. At the far edge of the table, warm amber lantern light falls across the wood from something just out of the picture. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No people and no animals at all. The thirteen letters lie in one loose overlapping heap, fanned out, so that they cannot be counted exactly; plain paper with broken red wax seals. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/p2.webp`

[STYLE] The attached images are reference sheets (Ilyra, Guy, in that order). Paint the scene below as a new wide illustration; draw each named person exactly as on their sheet (face, hair, skin, costume, colours), each only once; do not copy the sheets' plain backgrounds or poses. Weapons stay sheathed or put aside unless the scene needs them. Scene: A cosy, cluttered breakfast room. Ilyra bends over a letter with a magnifying glass, comparing it with her open notebook, frowning. Guy stands behind her reading a letter of his own, scratching his head, half smiling. A third chair at the table is empty, pulled out, with a warm light on it. Letters and notebook show only faint wavy lines, no legible writing. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. The people: Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal scholar's robe with cream trim and a rope belt with a small book, a plain wooden quarterstaff; Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mail under a dark-blue tabard, brown leather bracers, a long two-handed greatsword. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/p3.webp`

[STYLE] Scene: An old, weather-beaten ferryman with a white beard stands in his flat ferry boat on a misty grey river at dusk, holding a small oilcloth packet to his chest. A lit lantern stands by itself on the bow. The packet is plain brown oilcloth. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/stills/p4.webp`

[STYLE] Scene: A high stone bridge in a mountain pass in heavy snow at night, seen from far off. A long line of tiny people with bundles and goats is crossing it, and at the very front of the line is one tiny warm light. Very wide and small-scale. The warm amber light in this picture comes from no visible person: nobody holds it. No extra people: only those named. No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

### `media/voice/c10a.mp3`

Style: [NARRATOR] For this passage: Hushed, fascinated. [NAMES]

Text sent: There was a door. It's a small one, and the house behind it is much too big for the bridge. It's all shelves, and the shelves are all jars, and in every jar there's a name. If you stand still you can hear them, like moths.

### `media/voice/c10b.mp3`

Style: [NARRATOR] For this passage: Pity; the last sentence light, which makes it worse. [NAMES]

Text sent: The people who sold them were there too. They had come to get their names back, and then they had forgotten what they came for. I'd have been one of them by morning.

### `media/voice/c10c.mp3`

Style: [NARRATOR] For this passage: Gentle, then wary. [NAMES]

Text sent: Elion talked to them. He has a good voice for it. Most of them stopped, and listened, and sat down on the floor like tired children. The rest couldn't hear him any more.

### `media/voice/c10d.mp3`

Style: [NARRATOR] For this passage: Matter-of-fact. Delight hidden in the last sentence. [NAMES]

Text sent: One of the quiet ones told him the price. A name weighs what the person weighs, she said. You pay in memories, dear ones, and one person never has enough. Does it have to be one person? said Elion. She had to think. No one had ever come with friends.

### `media/voice/c10e.mp3`

Style: [NARRATOR] For this passage: Alarmed, almost angry; Mara is kind and immovable. [NAMES]

Text sent: So they got out their letters, and turned them over. Something small, said Ilyra. Something you'd hate to lose. I said no. I said it thirteen times. I swung that lantern till it nearly went out. Yes, said Mara, we can see you. And she went on writing.

### `media/voice/c11a.mp3`

Style: [NARRATOR] For this passage: Pleasant, and frightening for it. [NAMES]

Text sent: An hour before midnight, Mother Ninepence opened a window and called, the way you'd call hens. And everything that had ever owed her came up the gorge.

### `media/voice/c11b.mp3`

Style: [NARRATOR] For this passage: Pity and dread; "and got it, and got it, and got it" slows down each time. [NAMES]

Text sent: There were two brothers who had been tired of being small. There was a knight who'd asked for one more year, and got it, and got it, and got it. And the grey ones had only asked to be able to eat anything.

### `media/voice/c11c.mp3`

Style: [NARRATOR] For this passage: Simple. Pause before the last sentence; nearly undone by it. [NAMES]

Text sent: Somebody had to keep them out till it was done. Guy had brought a loaf. He cut it, and handed it round, and cut one too many. Then he looked at it. And then he held it out to me.

### `media/voice/c11d.mp3`

Style: [NARRATOR] For this passage: Tense and dry. Chruna is flat as iron. [NAMES]

Text sent: The six who were staying gave us their letters to take in. Chruna gave hers to Cassian, and looked at the lantern. Bring her back, she said. He said he'd try. I didn't say try, said Chruna. And she shut the door, with herself on the outside of it.

### `media/voice/c11e.mp3`

Style: [NARRATOR] For this passage: Proud and quiet. Pause before "The strap held." [NAMES]

Text sent: They told me afterwards. They gave ground twice, and then there wasn't any more to give. Near the end Mara's shield went, all to pieces, except the strap. The strap held.

### `media/voice/c11f.mp3`

Style: [NARRATOR] For this passage: Exhausted peace. Guy is shy. [NAMES]

Text sent: Then it was quiet, and they sat down in the snow with their backs against the door. Guy said, I hope she's nice.

### `media/voice/c12a.mp3`

Style: [NARRATOR] For this passage: Poisonously cosy. [NAMES]

Text sent: It was the same hour, inside. Mother Ninepence was knitting. She looked like somebody's favourite grandmother, if you didn't look for long. Her husbands sat round the fire in their bandages and their stitches. She never lets one go.

### `media/voice/c12b.mp3`

Style: [NARRATOR] For this passage: Held breath. [NAMES]

Text sent: She put my jar on the scales. It's a small jar, with something in it that went round and round, like a bird in a chimney. The pan went down with a thump. And Sera laid the letters on the other side, one at a time.

### `media/voice/c12c.mp3`

Style: [NARRATOR] For this passage: Laying down small precious things one at a time, with space between them. [NAMES]

Text sent: How Guy's mother's soup tasted. The name of Mara's first horse. How many steps it is, at Chruna's house, from the door to the fire. The last page of the first book Ilyra ever loved. One beetle. Rowan's short way home.

### `media/voice/c12d.mp3`

Style: [NARRATOR] For this passage: The same, one at a time; a smile at the goose, an ache at the joke and the supper. [NAMES]

Text sent: A prayer Elion made up when he was five, about a goose. The first thing Curogana ever set fire to. The only joke of Vesper's that made his father laugh. Where Naniya hid the best thing she ever stole. What Sera's father used to shout across the river, to call her in to supper.

### `media/voice/c12e.mp3`

Style: [NARRATOR] For this passage: Very gentle. [NAMES]

Text sent: Kahiko gave a word. She hasn't many. And Cassian gave the last time anybody was glad to see him come in. He put it down as if it weighed nothing. And the scales came level.

### `media/voice/c12f.mp3`

Style: [NARRATOR] For this passage: Stillness. Sera is icily polite. Ninepence sighs like a tired hostess. [NAMES]

Text sent: Thirteen bits of paper, and me. They hung there, dead level. Then my side dipped, only a little. Madam, said Sera, take your thumb off that. Mother Ninepence sighed. Boys, she said. And her husbands got up.

### `media/voice/c12g.mp3`

Style: [NARRATOR] For this passage: Breathless, hushed. [NAMES]

Text sent: The jar had rolled under a chair. It was a minute to midnight. Sera took off the lid, and put it to her ear, and listened. And then she said it, out loud.

### `media/voice/c12h.mp3`

Style: Voice: a weathered British woman of forty, a ferry guard, plain-spoken and steady, close to tears and smiling. Quiet, almost under her breath. [NAMES]

Text sent: Linnet.

### `media/voice/c12i.mp3`

Style: [NARRATOR] For this passage: Small and unsure; hope she does not trust yet. [NAMES]

Text sent: Yes? I said. It was only habit. I always answer them. It has never made any difference. But Sera turned round. And she didn't look at the lantern.

### `media/voice/c12j.mp3`

Style: Voice: a weathered British woman of forty, a ferry guard, plain-spoken and steady, close to tears and smiling. Quiet, almost under her breath. [NAMES]

Text sent: There you are.

### `media/voice/c1a.mp3`

Style: [NARRATOR] For this passage: Storytelling, unhurried. [NAMES]

Text sent: Rowan came up the Harrow road from the forest, and Sera came up it from the river. They met at the milestone, at dusk, in the first snow, each with one hand near a weapon.

### `media/voice/c1b.mp3`

Style: [NARRATOR] For this passage: Plain, a little wistful. [NAMES]

Text sent: They had crossed a mountain together, and neither could have told you the other's name. Sera had even sworn an oath that night, and couldn't remember who to. Then she got out her letter, and he got out his, and after that we went on together.

### `media/voice/c1c.mp3`

Style: [NARRATOR] For this passage: Tightening, low. [NAMES]

Text sent: Then nine wolves came straight down the road, and ran past us on both sides as if we were a tree. Sera turned round to see what does that to a wolf.

### `media/voice/c1d.mp3`

Style: [NARRATOR] For this passage: Relieved, dry. Rowan says "Nobody" with a shrug. [NAMES]

Text sent: The Halfway House has been shut since the pass closed. But there was a lamp in the window. Who lit that? said Sera. Nobody, said Rowan. There's been nobody here for a year.

### `media/voice/c2a.mp3`

Style: [NARRATOR] For this passage: Cosy and dry. "It did not need salt" is quietly offended. [NAMES]

Text sent: By dark we were all in, stamping the snow off. There was no landlord. There was a fire, and a pot of soup, and a long table, laid. Nobody had cooked it. Guy tried a spoonful. Needs salt, he said. It did not need salt.

### `media/voice/c2b.mp3`

Style: [NARRATOR] For this passage: Introducing people at a party. [NAMES]

Text sent: Nine of them were old friends. Four were strangers: Rowan, Sera, a warlock called Cassian with very good manners, and Kahiko, who didn't speak. She wrote her name in the spilt salt.

### `media/voice/c2c.mp3`

Style: [NARRATOR] For this passage: Lightly; slower on "wished he hadn't". [NAMES]

Text sent: Cassian counted the plates before he sat down. Then he looked as if he wished he hadn't. Fourteen, said Chruna, who counts everything. And there are thirteen of us. Cassian passed the bread.

### `media/voice/c2d.mp3`

Style: [NARRATOR] For this passage: Hushed, then Guy is perfectly casual. [NAMES]

Text sent: Then there was a knock at the door, slow and polite. The dead of the Harrow were standing in the snow, in a line, like people who'd been invited. Guy put down his spoon. I'll get it, he said.

### `media/voice/c2e.mp3`

Style: [NARRATOR] For this passage: Fond. [NAMES]

Text sent: Afterwards Guy served the soup. He always fills one bowl too many, wherever he is, and he has never known why. He leaves it by the fire. Some mornings it's empty. He blames foxes.

### `media/voice/c3a.mp3`

Style: [NARRATOR] For this passage: Light, gossiping; gentler for Kahiko. [NAMES]

Text sent: Naniya offered to fetch more wood. That's kind, said Yahk. It wasn't. She wanted to see the cellar. Kahiko came too, without a sound. She carries a cord with a knot in it for every friend she's ever made, and she kept counting it, and starting again.

### `media/voice/c3b.mp3`

Style: [NARRATOR] For this passage: Comic, deadpan. [NAMES]

Text sent: There was a cellar. There was cider in the cellar, and there were kobolds in the cider. They'd been down there since September, and had come to think of it as theirs.

### `media/voice/c3c.mp3`

Style: [NARRATOR] For this passage: Slowing down. "And it was wet" lands quietly. [NAMES]

Text sent: Behind the last barrel was a row of pegs, and on the last peg hung a coat. It was small, and plain, and burnt at one cuff. And it was wet. There was still snow on the shoulders.

### `media/voice/c3d.mp3`

Style: [NARRATOR] For this passage: Thoughtful. [NAMES]

Text sent: Nobody had been down there, said Yahk. Naniya looked in the coat's pockets, and then in her own, and found a little brass key. She takes things, but she always gives them back. She had no idea whose it was.

### `media/voice/c4a.mp3`

Style: [NARRATOR] For this passage: Dry. [NAMES]

Text sent: Curogana went to light the other hearth. It was already warm. It often is, she said. I thought I was getting better at it.

### `media/voice/c4b.mp3`

Style: [NARRATOR] For this passage: Soft; he is baffled, not dramatic. [NAMES]

Text sent: Then Vesper sang us his song about the crossing. The snow, the bridge, the long dark: three verses. Then the tune went on, and he didn't. There's a fourth, he said. I've got every note of it, and not one word.

### `media/voice/c4c.mp3`

Style: [NARRATOR] For this passage: Tender, very simple. [NAMES]

Text sent: Elion looked down at his prayer book. He prays for his friends every night, one to a line, with his thumb on the name. One line is a hole. He has worn it right through.

### `media/voice/c4d.mp3`

Style: [NARRATOR] For this passage: Eerie, then comic. Vesper is outraged. [NAMES]

Text sent: And then, up on the rocks outside, something went on with the tune. It had a beautiful voice. Guy got up, smiling, and walked out in his socks, until Mara sat on him. Harpies, said Vesper, quite offended. On my song!

### `media/voice/c4e.mp3`

Style: [NARRATOR] For this passage: Curious. Curogana is brisk. [NAMES]

Text sent: Harpies only sing what they've heard. So somebody had stood out there and sung the fourth verse right through. Who'd do that? said Elion. Nobody, said Curogana. Look at the weather.

### `media/voice/c4f.mp3`

Style: [NARRATOR] For this passage: Bedtime quiet. "I said goodnight" is light and plain. [NAMES]

Text sent: That was the first night. Chruna counts her people before she sleeps. It came out wrong, and she counted again, and went to bed cross. I said goodnight.

### `media/voice/c5a.mp3`

Style: [NARRATOR] For this passage: Teasing, secretly pleased. [NAMES]

Text sent: In the morning Ilyra wanted facts. She has a notebook for them, and last winter somebody wrote in it, in a hand she doesn't know. Next to her best drawing of a goat it says, nice sheep. What annoys her is that she laughed.

### `media/voice/c5b.mp3`

Style: [NARRATOR] For this passage: Dry, informative. [NAMES]

Text sent: If you cross the Harrow Bridge, you go in the tollbook. The tollman died sixty years ago, but his armour never noticed, and it still writes everyone down. Ilyra and Mara went to look. Cassian came to help. He helped with every shelf but one.

### `media/voice/c5c.mp3`

Style: [NARRATOR] For this passage: Deadpan, with menace under it. [NAMES]

Text sent: That was when the armour got up. It blotted the page, and put down its pen, and called the rest of the office.

### `media/voice/c5d.mp3`

Style: [NARRATOR] For this passage: Careful on the list; "fourteen" quite plain. [NAMES]

Text sent: Ilyra found the page for last year's first snow. A village. Sixty goats. And at the bottom, armed escort, with lantern: fourteen. She read it out twice. Armour can't lie. It hasn't the imagination.

### `media/voice/c5e.mp3`

Style: [NARRATOR] For this passage: Slowly suspicious. [NAMES]

Text sent: Mara was strapping on her shield, and stopped. Somebody had mended the strap, very neatly, with their left hand. Not her. Then she looked at Cassian. He hadn't asked what the book said.

### `media/voice/c6a.mp3`

Style: [NARRATOR] For this passage: Quiet, puzzled. [NAMES]

Text sent: When we got back, Rowan was standing in the yard. Three of you went out this morning, he said. Four of you came back. The fourth had turned round at the gate and gone off up the hill.

### `media/voice/c6b.mp3`

Style: [NARRATOR] For this passage: Hushed wonder. [NAMES]

Text sent: He followed those prints all afternoon, with Chruna and Yahk behind him. Yahk talks to birds. The whole wood's saying hello to somebody, he said. It isn't me.

### `media/voice/c6c.mp3`

Style: [NARRATOR] For this passage: Very quiet, slow. The last five words almost whispered. [NAMES]

Text sent: At dusk he knelt, and took his glove off, and put his hand in one of them. He stayed like that for a bit. Then he said, this is a minute old.

### `media/voice/c6d.mp3`

Style: [NARRATOR] For this passage: Hardly above a whisper; longing under the last sentence. [NAMES]

Text sent: He looked for the next one. There wasn't a next one. They came past Chruna, and past Yahk, and they stopped right beside him, with the heels together. The way you'd stand if you were waiting for somebody.

### `media/voice/c6e.mp3`

Style: [NARRATOR] For this passage: Whispered. A long pause after "breathed." [NAMES]

Text sent: Nobody breathed. Then, in the trees behind us, two very large things did.

### `media/voice/c6f.mp3`

Style: [NARRATOR] For this passage: Breath coming back; Chruna is gruff and kind. [NAMES]

Text sent: Afterwards he went over the ground with a torch. Two owlbears, he said, and whoever it was didn't run. They stood behind Chruna the whole time. Well, said Chruna. That's the best place.

### `media/voice/c6g.mp3`

Style: [NARRATOR] For this passage: Soft. "It was a very good apple" is moved and trying not to show it. [NAMES]

Text sent: Before we went down, Rowan took an apple out of his pocket and set it in the snow, where the last two prints had been. In case, he said. It was a very good apple.

### `media/voice/c7a.mp3`

Style: [NARRATOR] For this passage: Grave, one thing after another. [NAMES]

Text sent: That night it all went on the table. Fourteen plates. Fourteen in the book. The coat, the key, the tracks. Then Kahiko laid down her cord, and Chruna counted the knots. She only had to do it once.

### `media/voice/c7b.mp3`

Style: [NARRATOR] For this passage: Sad and quiet; Ilyra is hard. [NAMES]

Text sent: So there was one more, said Elion. Somebody we ate with, and crossed a mountain with. And we can't even miss them. But people don't forget like that by themselves, said Ilyra. Somebody gets paid.

### `media/voice/c7c.mp3`

Style: [NARRATOR] For this passage: Tense. Chruna is dangerous and low. [NAMES]

Text sent: You counted the plates, said Mara to Cassian, before you sat down. A warlock is a man who has made a bargain. What did you get for them? said Chruna. He opened his mouth, and the candle beside him froze. He shut it again.

### `media/voice/c7d.mp3`

Style: [NARRATOR] For this passage: Frustrated, then helpless. [NAMES]

Text sent: I said it wasn't him. I said it three times. Nobody was listening to anybody by then. Chruna opened the door, and he walked out into the snow. His cloak was still on its peg.

### `media/voice/c7e.mp3`

Style: [NARRATOR] For this passage: Very quiet, expectant. [NAMES]

Text sent: It went very quiet. Then Kahiko got up, and took down his cloak. She looked at every one of us, and she said the first word she had said since she came.

### `media/voice/c7f.mp3`

Style: Voice: a calm young woman with a low, soft Polynesian-tinged English accent. One single word, quiet, firm, with reproach and kindness in it. Not shouted. [NAMES]

Text sent: Cold.

### `media/voice/c7g.mp3`

Style: [NARRATOR] For this passage: Low; the last sentence very slow. [NAMES]

Text sent: She caught up with him at the milestone. There was just enough light to see by, and neither of them had brought any. Then the shadows on the road stood up.

### `media/voice/c7h.mp3`

Style: [NARRATOR] For this passage: Tired, gentle, then wry. [NAMES]

Text sent: My patron writes everything down, said Cassian, when he had his breath. I've seen the page. I'm not allowed to say what's on it. Kahiko held up ten fingers, and then four. He shut his eyes, and nodded. He looked like a man putting down a piano.

### `media/voice/c7i.mp3`

Style: [NARRATOR] For this passage: He is calm and a little sad. [NAMES]

Text sent: I never sold anyone, he said. But let them think it. If they're sad, they'll go to bed. If they're angry, they'll keep looking.

### `media/voice/c8a.mp3`

Style: [NARRATOR] For this passage: Brisk, then curious. [NAMES]

Text sent: Up at the house, Naniya said, what if it wasn't him? Sera already had her boots on. She and Naniya and Vesper went out to fetch them. They were past the gate before they noticed that they had no light with them, and could see.

### `media/voice/c8b.mp3`

Style: [NARRATOR] For this passage: Uneasy. [NAMES]

Text sent: There were lights out on the mere, bobbing about, like people searching. Cassian! Vesper shouted. They went a little further off. So did we. We were a long way out when the ice began to talk.

### `media/voice/c8c.mp3`

Style: [NARRATOR] For this passage: Holding breath. [NAMES]

Text sent: They all danced, except one. Look at that one, said Sera. It was standing quite still, between us and the black water. It was standing where a person would. Then the others stopped pretending.

### `media/voice/c8d.mp3`

Style: [NARRATOR] For this passage: Wonder, very simple. [NAMES]

Text sent: When the last of them went out, there was one light left. It was an old brass lantern, with a little door, and it was hanging in the air. Naniya got out her key. It fitted.

### `media/voice/c8e.mp3`

Style: [NARRATOR] For this passage: Tender. A clear pause before "And nobody took it." [NAMES]

Text sent: The flame stood right up. I think this is yours, said Naniya. I'm sorry I was so long. And she held out the key to nobody. And nobody took it.

### `media/voice/c8f.mp3`

Style: [NARRATOR] For this passage: Straight to the listener at last, friendly, a smile in the voice. "Hello" is shy. [NAMES]

Text sent: You may have noticed that nobody has been very busy in this story. Nobody lit the lamp. Nobody laid the table. Nobody made that soup, and it did not need salt. That's me. Hello.

### `media/voice/c8g.mp3`

Style: [NARRATOR] For this passage: Plain and light, no self-pity at all. [NAMES]

Text sent: I was never one of the heroes. I carried the lantern. I've walked beside them all year, first one and then another, and told every one of them my name. My name is [pause]. There. That was it.

### `media/voice/c9a.mp3`

Style: [NARRATOR] For this passage: Warm, flustered at the attention. [NAMES]

Text sent: They brought Cassian and Kahiko home. Chruna didn't say anything. She moved up on the bench. Then they asked me things, all at once, one swing for yes and two for no, until Ilyra said, just show us.

### `media/voice/c9b.mp3`

Style: [NARRATOR] For this passage: Quietly, the way one nears a bad place. [NAMES]

Text sent: So on the third night I took them up to the Harrow Bridge. It was snowing, the way it was then. Five of them walked out on it, to see if their feet remembered.

### `media/voice/c9c.mp3`

Style: [NARRATOR] For this passage: Cold and even. Guy says it slowly. [NAMES]

Text sent: The dead remembered first. They came from the far end. Then they came from the near end. Guy had stopped smiling. We've done this, he said.

### `media/voice/c9d.mp3`

Style: [NARRATOR] For this passage: Remembering something terrible, flat and quiet. "We lost" without any drama. [NAMES]

Text sent: And it all came back. The children in the middle. Elion down. Chruna swinging at things she couldn't see any more. There were too many. There had always been too many. We lost, said Mara.

### `media/voice/c9e.mp3`

Style: [NARRATOR] For this passage: Still. Guy asks it like a child. [NAMES]

Text sent: This time they didn't. It went quiet, and the snow came down, and nobody cheered. Then Guy said, if we lost, why are we alive?

### `media/voice/c9f.mp3`

Style: [NARRATOR] For this passage: Simple; the old woman is sweet. The last sentence is quick and dry. [NAMES]

Text sent: Because there was an old woman under the bridge, keeping out of the snow. No one up there dies tonight, she said. And I'll have your name, and nobody who knows you will know you. I'd like to say I thought about it. I'd said yes before she finished.

### `media/voice/c9g.mp3`

Style: [NARRATOR] For this passage: Slow. "I held the light" very plain. [NAMES]

Text sent: The forgetting came up the bridge like sleep. They had as long as it takes to write four lines. So they wrote them, all thirteen, to themselves, on their knees in the snow. I held the light.

### `media/voice/c9h.mp3`

Style: [NARRATOR] For this passage: Moved, then Cassian is exquisitely careful. [NAMES]

Text sent: Sera put her hand on the stone, and remembered who she'd sworn to. I said I'd see her home, she said. Then Cassian, who may not tell but may nod, said, very carefully, would somebody please ask me if there's a door under this bridge?

### `media/voice/e1.mp3`

Style: [NARRATOR] For this passage: Happy and quiet. [NAMES]

Text sent: Sera saw me home. It's only down the hill, but she'd sworn to. She had hold of my sleeve the whole way.

### `media/voice/e2.mp3`

Style: [NARRATOR] For this passage: Light; pleased as anything at the end. [NAMES]

Text sent: In the morning the fire was lit. Who did that? said Rowan, coming down in his socks. And twelve people told him.

### `media/voice/e3.mp3`

Style: [NARRATOR] For this passage: Laughing. [NAMES]

Text sent: We were snowed in for nine days. Guy can't remember how his mother's soup tasted, so everyone made him one, all wrong. Yahk looked at every beetle in the house and said, was it you? Rowan went out for logs and got lost, for the first time in his life. He came back thrilled.

### `media/voice/e4.mp3`

Style: [NARRATOR] For this passage: Fond; pause before "So we sent him out". [NAMES]

Text sent: Chruna never said sorry. She mended his cloak. Then one evening Cassian came in with the logs, and everybody looked up, and was glad. He just stood there. So we sent him out, and made him come in again.

### `media/voice/e5.mp3`

Style: [NARRATOR] For this passage: Embarrassed and glowing; the last sentence straight to the listener. [NAMES]

Text sent: And the fourth verse has its words again. They sang it at me, all of them, and I didn't know where to look. That's me, in the fourteenth chair. I know. You'd pictured somebody taller.

### `media/voice/e6.mp3`

Style: [NARRATOR] For this passage: Quiet and full. [NAMES]

Text sent: At bedtime I said goodnight, the way I always have. It took ages. There are thirteen of them.

### `media/voice/e7.mp3`

Style: [NARRATOR] For this passage: Slow. "Fourteen" very soft, content. [NAMES]

Text sent: Then Chruna counted us. And then she counted us again, just for the pleasure of it. Fourteen.

### `media/voice/p1.mp3`

Style: [NARRATOR] For this passage: Matter-of-fact and inviting. A tiny pause before "You did." [NAMES]

Text sent: We had thirteen letters between us, and they all said the same thing. Come to the Halfway House by the first snow. You will have three nights. Don't ask who wrote this. You did.

### `media/voice/p2.mp3`

Style: [NARRATOR] For this passage: Amused. [NAMES]

Text sent: And it was true. Thirteen people sat over thirteen breakfasts and looked at their own handwriting. Ilyra checked hers with a glass. Guy just said, that's me, that's how I do my Gs.

### `media/voice/p3.mp3`

Style: [NARRATOR] For this passage: Dry; the ferryman is deadpan. [NAMES]

Text sent: An old ferryman had brought them. He'd been given them a year ago and told to wait. Who by? they said. You, he said. You were in a bit of a state.

### `media/voice/p4.mp3`

Style: [NARRATOR] For this passage: Quieter. A beat after "a hole". Then simply. [NAMES]

Text sent: A year ago, in the snow, all thirteen had crossed the Harrow Pass with a whole village behind them. They remembered the bridge. They remembered the next morning. In between there was a hole. So we went. You'd have gone too.

### `static/ui/cover-fourteenth-chair.webp`

[STYLE] Scene: the great hall of an old inn on a snowy night, seen from the end of a long oak table laid with white plates, steaming bowls and candles. Along both sides sit the thirteen companions of the attached line-up sheets, talking, laughing, passing bread. The chair at the near end of the table, closest to us, is empty and a little pulled out, and an old brass lantern stands lit on the table in front of it. Snow falls outside the windows. Keep the empty chair clearly in the centre. The thirteen people match the line-ups: Guy, a broad-shouldered young man with tousled chestnut-brown hair and a short beard, chain mai; Mara, a lean young woman soldier with brown hair in a plait and a level gaze, chain mail under a; Chruna, a tall, strong woman with a wild crest of black hair and black plaits, pale skin, a band o; Elion, a calm man of about fifty with short silver hair and a kind lined face, full plate armour ; Ilyra, a slender young woman with fair skin and black hair in a low bun, a long deep blue-teal sc; Curogana, a slender young elven woman with a thick copper-red plait, pointed ears, amber eyes and sm; Vesper, a young tiefling man with plum-purple skin, curling dark ram's horns, short black hair and; Naniya, a small, quick young woman with freckles, short choppy chestnut hair with a silver comb st; IAK, a tall, lanky young man with olive-brown skin, curly dark hair tied back with a fern sprig; Sera, a sturdy woman of about forty with a weathered, determined face and dark russet hair tied ; Kahiko, a young woman with brown skin, red-brown eyes, white painted lines on her cheeks and arms,; Cassian, a lean, grave, courteous man of about thirty-five with close-cropped dark hair and a clean; Rowan, a man of about thirty with curly black hair and a full, neat black beard, warm dark eyes, . No gore, no blood. Suitable for all ages. Anatomically correct hands with five fingers.

## Reference images (image inputs, not shipped)

| Reference | What it is |
|---|---|
| `LINEUP1` | line-up of the hero sheets below (montage) |
| `LINEUP2` | line-up of the hero sheets below (montage) |
| `cassian` | watercolour sheet redrawn from the game's own hero figure art (gpt-image-2, 2026-12-08) |
| `chruna` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `curogana` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `elion` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `guy` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `iak` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `ilyra` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `kahiko` | watercolour sheet redrawn from the game's own hero figure art (gpt-image-2, 2026-12-08) |
| `linnet` | new character sheet, drawn from text (gpt-image-2, 2026-12-08) |
| `mara` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `naniya` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |
| `ninepence` | new character sheet, drawn from text (gpt-image-2, 2026-12-08) |
| `rowan` | watercolour sheet redrawn from the game's own hero figure art (gpt-image-2, 2026-12-08) |
| `sera` | watercolour sheet redrawn from the game's own hero figure art (gpt-image-2, 2026-12-08) |
| `vesper` | hero sheet from an earlier story (listed in that story's PROVENANCE.md) |

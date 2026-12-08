"""Story mode shell (docs/STORY_MODE.md): story file serving, release, manifest checks, page wiring."""
import json
from pathlib import Path

import pytest

from game import assets, stories
from game.release import make_ff_release as release
from game.server import CSP, create_app

STATIC = Path(assets.STATIC)
EXAMPLE_LEVEL = ('lantern_mine', 'l2_the_long_haul_v3')


def write(path, data=b'x'):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data if isinstance(data, bytes) else data.encode('utf-8'))
    return path


def example_manifest(story_id='demo'):
    """The minimal manifest of docs/STORY_MODE.md (eight chapters on one level)."""
    encounter, preset = EXAMPLE_LEVEL
    return {
        'version': 1, 'id': story_id, 'title': 'A Demo Story',
        'map': {'image': 'media/map.webp', 'width': 1600, 'height': 1000},
        'prologue': 'intro',
        'chapters': [{'id': f'c{i + 1}', 'title': f'Chapter {i + 1}', 'encounter': encounter, 'preset': preset,
                      'node': [0.1 + i * 0.1, 0.5], 'before': 'intro', 'after': 'outro'} for i in range(8)],
        'scenes': {
            'intro': {'music': 'media/bed.m4a', 'shots': [
                {'image': 'media/one.webp', 'text': 'It began with rain.', 'audio': 'media/one.m4a', 'motion': 'pan-left'},
                {'title': 'Chapter One'}]},
            'outro': {'shots': [{'video': 'media/clip.mp4', 'poster': 'media/one.webp', 'text': 'And then it stopped.'}]},
        },
    }


@pytest.fixture
def story_root(tmp_path, monkeypatch):
    root = tmp_path / 'story'
    for module in (assets, stories, release):
        monkeypatch.setattr(module, 'STORY_ROOT', root)
    demo = root / 'demo'
    for name in ('media/map.webp', 'media/one.webp', 'media/bed.m4a', 'media/one.m4a', 'PROVENANCE.md', '.hidden.json'):
        write(demo / name)
    write(demo / 'media/clip.mp4', bytes(range(256)) * 8)
    write(demo / 'manifest.json', json.dumps(example_manifest()))
    return root


@pytest.fixture
def ff_app(monkeypatch):
    monkeypatch.setenv('EMBER_UI', 'ff')
    monkeypatch.delenv('FF_PRIVATE_ENCOUNTERS', raising=False)
    return create_app()


def test_story_paths_are_safe(story_root):
    assert assets.story_path('demo/manifest.json') == (story_root / 'demo/manifest.json').resolve()
    assert assets.story_path('demo/media/clip.mp4') is not None
    for bad in ('demo/PROVENANCE.md', 'demo/.hidden.json', 'demo/../demo/manifest.json', '../story/demo/manifest.json',
                'demo//manifest.json', 'Demo/manifest.json', 'demo/media/MAP.WEBP', 'demo/missing.json', 'demo',
                'demo/media/../manifest.json', 'demo/manifest.json/', '/etc/passwd.json'):
        assert assets.story_path(bad) is None, bad
    outside = write(story_root.parent / 'secret.json', '{}')
    (story_root / 'demo' / 'link.json').symlink_to(outside)
    assert assets.story_path('demo/link.json') is None
    files = assets.story_files()
    assert 'story/demo/manifest.json' in files and 'story/demo/media/clip.mp4' in files
    assert not any(n.endswith(('.md', '.hidden.json', 'link.json')) for n in files)


def test_story_files_are_served_with_types_ranges_and_media_csp(story_root, ff_app):
    client = ff_app.test_client()
    response = client.get('/story/demo/manifest.json')
    assert response.status_code == 200 and response.mimetype == 'application/json'
    assert response.headers['Content-Security-Policy'] == CSP
    assert "media-src 'self' blob:" in CSP and "default-src 'none'" in CSP and 'unsafe' not in CSP
    clip = client.get('/story/demo/media/clip.mp4', headers={'Range': 'bytes=0-99'})
    assert clip.status_code == 206 and clip.mimetype == 'video/mp4' and len(clip.data) == 100
    assert clip.headers['Content-Range'].startswith('bytes 0-99/')
    assert client.get('/story/demo/media/bed.m4a').mimetype == 'audio/mp4'
    for bad in ('/story/demo/PROVENANCE.md', '/story/demo/.hidden.json', '/story/demo/../../server.py',
                '/story/demo/%2e%2e/demo/manifest.json', '/story/nope/manifest.json', '/story/demo/'):
        assert client.get(bad).status_code == 404, bad


def test_the_release_carries_every_public_story_file(story_root, tmp_path):
    dest = release.build(tmp_path / 'release')
    built = sorted(str(p.relative_to(dest)) for p in dest.rglob('*') if p.is_file() and 'story' in p.parts)
    assert built == sorted(assets.story_files())
    assert 'story/demo/PROVENANCE.md' not in built
    page = (dest / 'index.html').read_text(encoding='utf-8')
    assert f'./story.js?v={release.sha256(dest / "story.js")[:12]}' in page


def test_the_release_checks_story_text(story_root):
    write(story_root / 'demo' / 'story.js', 'el.setAttribute("style", "color:red");')
    word = 'be' + 'holder'
    write(story_root / 'demo' / 'notes.json', f'{{"x": "a {word}"}}')
    problems = ' | '.join(release.check())
    assert 'story/demo/story.js builds inline style attributes' in problems
    assert 'story/demo/notes.json mentions' in problems


def test_the_example_manifest_passes_and_mistakes_are_named(story_root):
    assert stories.check('demo') == []
    assert stories.check('nothing-here') == []
    broken = example_manifest()
    broken['chapters'] = broken['chapters'][:2]
    broken['scenes']['intro']['shots'][0]['image'] = 'media/absent.webp'
    broken['scenes']['intro']['shots'][0]['text'] = ''
    broken['scenes']['outro']['shots'][0]['motion'] = 'spin'
    broken['prologue'] = 'nope'
    broken['chapters'][0]['preset'] = 'no_such_level'
    broken['chapters'][1]['node'] = [1.5, 0]
    write(story_root / 'demo' / 'manifest.json', json.dumps(broken))
    problems = ' | '.join(stories.check('demo'))
    for needle in ('3 to 12 chapters are required', 'media/absent.webp is missing', 'carry their text', 'motion must be',
                   'prologue names an unknown scene', 'not a public catalogue level', 'node must be'):
        assert needle in problems, needle


def test_a_story_may_have_five_chapters(story_root):
    five = example_manifest()
    five['chapters'] = five['chapters'][:5]
    write(story_root / 'demo' / 'manifest.json', json.dumps(five))
    assert stories.check('demo') == []
    five['chapters'] = five['chapters'] * 3
    for n, chapter in enumerate(five['chapters']):
        chapter['id'] = f'c{n + 1}'
    write(story_root / 'demo' / 'manifest.json', json.dumps(five))
    assert any('3 to 12 chapters' in p for p in stories.check('demo'))


def test_the_tall_country_is_five_story_only_chapters():
    from game import catalogue
    manifest = stories.load('claude-tall-country')
    assert manifest is not None and manifest['title'] == 'The Tall Country' and len(manifest['chapters']) == 5
    levels = catalogue.load(include_private=False)
    for chapter in manifest['chapters']:
        level = levels[(chapter['encounter'], chapter['preset'])]
        assert level.preset['story'] == 'claude-tall-country'
        assert level.preset['balance']['story_measure']['games'] == 200
        assert level.preset['balance']['story_measure']['no_winner_at_round_cap'] == 0
    practice = {(g['id'], p['id']) for g in catalogue.catalogue_view() for p in g['presets']}
    assert not any(c['preset'] == p for c in manifest['chapters'] for _, p in practice)


def test_her_own_colours_is_seven_story_only_chapters():
    from game import catalogue
    manifest = stories.load('colours')
    assert manifest is not None and manifest['title'] == 'Her Own Colours' and len(manifest['chapters']) == 7
    levels = catalogue.load(include_private=False)
    for chapter in manifest['chapters']:
        level = levels[(chapter['encounter'], chapter['preset'])]
        assert level.preset['story'] == 'colours'
        assert level.preset['balance']['story_measure']['games'] == 200
        assert level.preset['balance']['story_measure']['no_winner_at_round_cap'] == 0
    finale = levels[(manifest['chapters'][-1]['encounter'], manifest['chapters'][-1]['preset'])]
    assert finale.preset['party'][0] == 'chruna_l5' and len(finale.preset['party']) == 7
    practice = {(g['id'], p['id']) for g in catalogue.catalogue_view() for p in g['presets']}
    assert not any(c['preset'] == p for c in manifest['chapters'] for _, p in practice)
    html = (STATIC / 'index.html').read_text(encoding='utf-8')
    assert 'data-story="colours"' in html
    assert "{ id: 'colours', label: 'Hearth tale' }" in (STATIC / 'story.js').read_text(encoding='utf-8')
    shown = ' '.join(str(manifest.get(k, '')) for k in ('title', 'subtitle', 'tagline', 'ending_note'))
    assert 'claude' not in shown.lower() and 'gemini' not in shown.lower()


def test_twenty_five_words_is_ten_story_only_chapters():
    from game import catalogue
    manifest = stories.load('twentyfive')
    assert manifest is not None and manifest['title'] == 'Twenty-Five Words' and len(manifest['chapters']) == 10
    levels = catalogue.load(include_private=False)
    for chapter in manifest['chapters']:
        level = levels[(chapter['encounter'], chapter['preset'])]
        assert level.preset['story'] == 'twentyfive'
        assert level.preset['balance']['story_measure']['games'] == 200
        assert level.preset['balance']['story_measure']['no_winner_at_round_cap'] == 0
    first = levels[(manifest['chapters'][0]['encounter'], manifest['chapters'][0]['preset'])]
    assert first.preset['party'] == ['rogue_l1']
    finale = levels[(manifest['chapters'][-1]['encounter'], manifest['chapters'][-1]['preset'])]
    assert finale.preset['party'][:2] == ['rogue_l5', 'druid_l5'] and 'orrin_valecourt' in finale.preset['roster']
    # monster-side character sheets are roster content, never Practice heroes
    assert {'orc_fighter_l2', 'orrin_valecourt'} <= catalogue.monster_ids()
    assert not {h['default_content'] for h in catalogue.practice_heroes()} & set(catalogue.MONSTER_SIDE_SHEETS)
    practice = {(g['id'], p['id']) for g in catalogue.catalogue_view() for p in g['presets']}
    assert not any(c['preset'] == p for c in manifest['chapters'] for _, p in practice)
    html = (STATIC / 'index.html').read_text(encoding='utf-8')
    assert 'data-story="twentyfive"' in html
    assert "{ id: 'twentyfive', label: 'Love story' }" in (STATIC / 'story.js').read_text(encoding='utf-8')
    shown = ' '.join(str(manifest.get(k, '')) for k in ('title', 'subtitle', 'tagline', 'ending_note'))
    assert 'claude' not in shown.lower() and 'gemini' not in shown.lower()


def test_the_fourteenth_chair_is_twelve_story_only_chapters_for_all_thirteen_heroes():
    from game import catalogue
    manifest = stories.load('fourteenth')
    assert manifest is not None and manifest['title'] == 'The Fourteenth Chair' and len(manifest['chapters']) == 12
    levels = catalogue.load(include_private=False)
    chapters = [levels[(c['encounter'], c['preset'])].preset for c in manifest['chapters']]
    for preset in chapters:
        assert preset['story'] == 'fourteenth'
        measure = preset['balance']['story_measure']
        assert measure['games'] == 700 and measure['errors'] == 0
        assert min(measure['monster_ai_hero_win_rate'].values()) >= 0.35
    heroes = [{{'rogue': 'naniya', 'druid': 'iak'}.get(h.split('_l')[0], h.split('_l')[0]) for h in p['party']} for p in chapters]
    everyone = set().union(*heroes)
    assert len(everyone) == 13 and heroes[10] | heroes[11] == everyone
    assert all(sum(h in party for party in heroes) >= 2 for h in everyone)
    practice = {p['id'] for g in catalogue.catalogue_view() for p in g['presets']}
    assert not any(c['preset'] in practice for c in manifest['chapters'])
    # her name is the last thing the story gives away: not before the last chapter is won, and not in the map song
    order = ['prologue'] + [c[k] for c in manifest['chapters'] for k in ('before', 'after')]
    for scene in order[:-1]:
        assert 'linnet' not in str(manifest['scenes'][scene]).lower(), scene
    assert 'lyrics' not in manifest['songs']['map']


def test_every_committed_story_manifest_passes():
    assert stories.check_all() == []


def test_the_page_offers_practice_and_the_stories():
    html = (STATIC / 'index.html').read_text(encoding='utf-8')
    for marker in ('id="mode-step"', 'data-mode="practice"', 'data-story="claude"', 'data-story="bell"', 'data-story="claude-faery"',
                   'data-story="claude-tall-country"',
                   'id="story-layer"', 'id="story-result-actions"', 'id="practice-result-actions"', 'src="./story.js?v='):
        assert marker in html, marker
    assert 'data-story="gemini"' not in html
    assert html.index('src="./app.js') < html.index('src="./story.js')
    shell = (STATIC / 'story.js').read_text(encoding='utf-8')
    assert "{ id: 'claude', label: 'Story' }" in shell and "{ id: 'bell', label: 'Bell tale' }" in shell
    assert "{ id: 'claude-faery', label: 'Faery tale' }" in shell
    assert "{ id: 'claude-tall-country', label: 'Giant tale' }" in shell
    assert "id: 'gemini'" not in shell
    assert 'localStorage' in shell and 'try {' in shell
    assert 'story.js' in assets.PAGE_FILES


def test_no_card_or_label_names_who_made_a_story():
    """Cards and labels show each story's title and kind of tale, never its maker."""
    import re
    html = (STATIC / 'index.html').read_text(encoding='utf-8')
    grid = html[html.index('id="mode-grid"'):html.index('id="difficulty-step"')]
    shell = (STATIC / 'story.js').read_text(encoding='utf-8')
    labels = ' '.join(re.findall(r"label: '([^']*)'", shell))
    visible = re.sub(r'<[^>]+>', ' ', grid) + ' ' + labels
    for maker in ('claude', 'gemini', 'codex', 'anthropic', 'google', 'openai'):
        assert maker not in visible.lower(), maker
    for story_id in ('claude', 'claude-faery', 'claude-tall-country'):
        manifest = stories.load(story_id)
        shown = ' '.join(str(manifest.get(k, '')) for k in ('title', 'subtitle', 'tagline', 'ending_note'))
        assert 'claude' not in shown.lower() and 'gemini' not in shown.lower(), story_id


def test_a_retired_story_stays_in_the_repository_but_off_the_site(ff_app, tmp_path):
    assert 'gemini' in assets.RETIRED_STORIES
    assert (assets.STORY_ROOT / 'gemini' / 'manifest.json').is_file()        # kept for experiments
    assert assets.story_path('gemini/manifest.json') is None
    assert not any(n.startswith('story/gemini/') for n in assets.story_files())
    assert 'gemini' not in stories.story_ids()
    assert ff_app.test_client().get('/story/gemini/manifest.json').status_code == 404
    shell = (STATIC / 'story.js').read_text(encoding='utf-8')
    # An old fight or saved progress naming an unlisted story goes back to the mode picker.
    assert "if (!listed(storyId)) { closeLayer(); return; }" in shell


def test_the_bell_story_is_wired_in():
    assert 'bell' in stories.story_ids() and 'bell' not in assets.RETIRED_STORIES
    assert stories.check('bell') == []
    manifest = stories.load('bell')
    assert manifest['id'] == 'bell' and manifest['title'] == 'The Unrung Bell' and len(manifest['chapters']) == 8
    assert [c['hero_level'] for c in manifest['chapters']] == [1, 1, 1, 1, 2, 2, 3, 3]
    assert assets.story_path('bell/manifest.json') is not None
    assert assets.story_path('bell/PROVENANCE.md') is None


def test_campaign_songs_are_valid_served_and_documented(ff_app):
    expected_maps = {'claude', 'claude-faery', 'claude-tall-country'}
    expected_all = ('claude', 'claude-faery', 'claude-tall-country', 'bell', 'colours')
    client = ff_app.test_client()
    for sid in expected_all:
        m = stories.load(sid)
        assert 'songs' in m and isinstance(m['songs'], dict), sid
        songs = m['songs']
        if sid in expected_maps:
            assert songs['map']['loop'] is True
            r = client.get(f"/story/{sid}/{songs['map']['file']}")
            assert r.status_code == 200 and r.mimetype == 'audio/mpeg'
        else:
            assert 'map' not in songs
        ending = songs['ending']
        assert ending['title'] and ending['file'].endswith('.mp3') and ending['lyrics'].endswith('.vtt')
        r_mp3 = client.get(f"/story/{sid}/{ending['file']}")
        assert r_mp3.status_code == 200 and r_mp3.mimetype == 'audio/mpeg'
        r_vtt = client.get(f"/story/{sid}/{ending['lyrics']}")
        assert r_vtt.status_code == 200 and r_vtt.mimetype == 'text/vtt'
        assert r_vtt.data.decode('utf-8').startswith('WEBVTT')
        # Plain .lyrics.txt stays unserved source/provenance alongside PROVENANCE.md
        raw_txt = ending['lyrics'].replace('.vtt', '.lyrics.txt')
        assert client.get(f'/story/{sid}/{raw_txt}').status_code == 404
        assert assets.story_path(f'{sid}/{raw_txt}') is None
        prov = (assets.STORY_ROOT / sid / 'PROVENANCE.md').read_text(encoding='utf-8')
        assert '## Songs (added 2026-12-03)' in prov
    bell_extra = stories.load('bell')['songs']['extra']
    assert len(bell_extra) == 1 and bell_extra[0]['title'] == "Rattlecap's Broom"
    assert bell_extra[0]['unlock_after'] == 'c2'
    assert client.get(f"/story/bell/{bell_extra[0]['file']}").status_code == 200
    assert client.get(f"/story/bell/{bell_extra[0]['lyrics']}").mimetype == 'text/vtt'
    lic = (STATIC / 'licenses.html').read_text(encoding='utf-8')
    assert 'ACE-Step 1.5 (MIT)' in lic and 'lyrics written for this game' in lic
    assert release.check() == []


def test_songs_manifest_validator_rejects_mistakes(story_root):
    m = example_manifest()
    write(story_root / 'demo/media/theme.mp3', b'ID3dummy')
    write(story_root / 'demo/media/end.mp3', b'ID3dummy')
    write(story_root / 'demo/media/end.vtt', 'WEBVTT\n\n1\n00:00:01.000 --> 00:00:04.000\nFirst line.\n')
    m['songs'] = {
        'map': {'file': 'media/theme.mp3', 'title': 'Demo Theme', 'loop': True},
        'ending': {'file': 'media/end.mp3', 'lyrics': 'media/end.vtt', 'title': 'Demo Ending'},
        'extra': [{'file': 'media/end.mp3', 'lyrics': 'media/end.vtt', 'title': 'Demo Bonus', 'unlock_after': 'c2'}],
    }
    write(story_root / 'demo/manifest.json', json.dumps(m))
    assert stories.check('demo') == []

    bad = json.loads(json.dumps(m))
    bad['songs']['map']['loop'] = 'yes'
    bad['songs']['map']['loop_start'] = 10
    bad['songs']['map']['loop_end'] = 5
    bad['songs']['ending']['title'] = ''
    bad['songs']['extra'][0]['unlock_after'] = 'c99'
    write(story_root / 'demo/media/bad.vtt', 'not a webvtt file')
    bad['songs']['ending']['lyrics'] = 'media/bad.vtt'
    write(story_root / 'demo/manifest.json', json.dumps(bad))
    problems = ' | '.join(stories.check('demo'))
    for needle in ('loop must be a boolean', 'loop_end must be greater than loop_start',
                   'title is required', 'unlock_after must name a chapter id', 'WebVTT file'):
        assert needle in problems, problems


def test_fourteenth_chair_uses_public_winter_themes_and_never_private_mausoleum():
    from game import catalogue
    manifest = stories.load('fourteenth')
    levels = catalogue.load(include_private=False)
    outdoor_expected = {
        'fth_road': 'winter',
        'fth_tracks': 'winter',
        'fth_milestone': 'winter',
        'fth_ridge': 'frost',
        'fth_mere': 'frost',
        'fth_bridge': 'frost',
        'fth_gorge': 'frost',
    }
    for ch in manifest['chapters']:
        lv = levels[(ch['encounter'], ch['preset'])]
        assert not lv.theme.startswith('mausoleum'), (ch['id'], lv.theme)
        assert not str(lv.scene.get('theme') or '').startswith('mausoleum'), (ch['id'], lv.scene)
        if ch['encounter'] in outdoor_expected:
            assert lv.theme == outdoor_expected[ch['encounter']], (ch['id'], ch['encounter'], lv.theme)
    mere = levels[('fth_mere', 'f8_somebody_carried_the_lantern')]
    assert mere.scene.get('surface') == 'ice'

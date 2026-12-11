"""Export the requested game maps and paired panels for a future Rule 39 run.

Run from the public repository root with its Rule 39 engine bindings available:
    python -m scripts.export_live_training_catalog --rosters ROSTER_JSONL \
        --legacy-dev DEV_JSONL --legacy-eval EVAL_JSONL --out DIR
"""

import argparse
from collections import defaultdict
from itertools import combinations
import random
from pathlib import Path

from game import catalogue, journey, stories
from scripts.build_level_catalog import read_rows, write_rows


FOURTEENTH_MAPS = {
    'fth_bridge', 'fth_cellar', 'fth_gorge', 'fth_hall',
    'fth_milestone', 'fth_ninepence', 'fth_snow_wood',
}
ROAD_MAPS = {'barrow_steps', 'chasm_bridge', 'chasm_ledges', 'sunken_weir', 'thornspire_crown'}
PANEL_CASES = {'live-fourteenth': 51, 'live-green-road': 26, 'live-studio': 51}


def fixed_row(family, key, level, *, split='train'):
    return dict(
        id=f'{family}-{key}', family=family, split=split, name=level.preset['name'],
        hero_level=level.preset['hero_level'], party=level.preset['party'],
        roster=level.preset['roster'], map=dict(name=level.encounter['map'], rows=level.rows),
        layout=dict(rule='fixed', placements=level.suggested_placements()), max_rounds=30,
    )


def chapter_rows():
    levels = catalogue.load()
    rows = []
    for chapter in stories.load('fourteenth')['chapters']:
        level = levels[chapter['encounter'], chapter['preset']]
        if level.encounter['map'] in FOURTEENTH_MAPS:
            rows.append(fixed_row('live-fourteenth', chapter['id'], level))
    if {r['map']['name'] for r in rows} != FOURTEENTH_MAPS:
        raise ValueError('The Fourteenth Chair chapters do not cover the expected maps')
    return rows


def sample_roster_cells(path, rng):
    cells = defaultdict(list)
    for row in read_rows(path):
        if row['split'] in ('train', 'dev'):
            cells[row['split'], row['hero_level'], len(row['party'])].append(row)
    chosen = {}
    for split, count in (('train', 3), ('dev', 2)):
        for level in range(1, 6):
            for size in range(1, 5):
                group = sorted(cells[split, level, size], key=lambda row: row['id'])
                if len(group) < count:
                    raise ValueError(f'Need {count} roster rows for {split}, level {level}, party size {size}')
                chosen[split, level, size] = rng.sample(group, count)
    return chosen


def road_rows(rng):
    available = [base for base, _, _ in journey.JOURNEY_HERO_SPECS]
    parties = rng.sample(list(combinations(available, journey.PARTY_SIZE)), 5)
    rows = []
    for place, variant, shrines in journey.list_all_fight_variants():
        spec = journey.resolve_place_spec(place, shrines)
        if spec['place']['map'] not in ROAD_MAPS:
            continue
        level = spec['place']['level']
        for index, party in enumerate(parties):
            heroes = rng.sample(party, len(party))
            fight = journey.build_journey_level(place=place, heroes=heroes, level=level, shrines=shrines)
            split = 'train' if index < 3 else 'dev'
            rows.append(fixed_row('live-green-road', f'{place}-{variant}-{index}', fight, split=split))
    if {r['map']['name'] for r in rows if r['split'] == 'train'} != ROAD_MAPS:
        raise ValueError('The Green Road encounters do not cover the expected maps')
    return rows


def studio_rows(roster_cells):
    bundle = catalogue._read(catalogue.ROOT / 'static' / 'ui' / 'maps.json')
    for studio in bundle['maps']:
        board = studio['map']
        catalogue.validate_rows(board['rows'], studio['id'])
        for (split, level, _), sources in roster_cells.items():
            for source in sources:
                # The roster stays intact. Balance measured on its old board does not carry over.
                yield dict(
                    id=f"live-{studio['id']}-{source['id']}", family='live-studio', split=split,
                    name=board['name'], hero_level=level, party=source['party'], roster=source['roster'],
                    map=dict(name=studio['id'], rows=board['rows']),
                    layout=dict(rule='zone', require_sight=False, tries=200), max_rounds=source.get('max_rounds', 30),
                )


def paired_panel(rows, legacy_path, seed):
    rng = random.Random(seed)
    legacy = read_rows(legacy_path)
    if len(legacy) != 512:
        raise ValueError(f'{legacy_path} must contain the 512-case reference panel')
    keep = 512 - sum(PANEL_CASES.values())
    specs = [legacy[i] for i in sorted(rng.sample(range(len(legacy)), keep))]
    for family, count in PANEL_CASES.items():
        by_map = defaultdict(list)
        for row in rows:
            split = 'train' if family == 'live-fourteenth' else 'dev'
            if row['family'] == family and row['split'] == split:
                by_map[row['map']['name']].append(row['id'])
        maps = sorted(by_map)
        if not maps:
            raise ValueError(f'No evaluation maps for {family}')
        for index in range(count):
            encounter = rng.choice(by_map[maps[index % len(maps)]])
            specs.append(dict(encounter=encounter, map_seed=rng.randrange(2**31),
                              layout_seed=rng.randrange(2**31), dice_seed=rng.randrange(2**31),
                              offset_x=-1, offset_y=-1))
    return specs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--rosters', type=Path, required=True, help='The existing Rule 39 all-level roster catalog')
    parser.add_argument('--legacy-dev', type=Path, required=True)
    parser.add_argument('--legacy-eval', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()

    rosters = sample_roster_cells(args.rosters, random.Random(391211))
    rows = chapter_rows() + road_rows(random.Random(391212)) + list(studio_rows(rosters))
    if len({r['map']['name'] for r in rows if r['split'] == 'train'}) != 20:
        raise ValueError('Expected 20 live maps in the training catalog')
    dev = paired_panel(rows, args.legacy_dev, seed=39121101)
    evaluation = paired_panel(rows, args.legacy_eval, seed=39121102)
    args.out.mkdir(parents=True, exist_ok=True)
    write_rows(args.out / 'rule39-live-maps-v1.jsonl', rows)
    write_rows(args.out / 'dev-specs.jsonl', dev)
    write_rows(args.out / 'eval-specs.jsonl', evaluation)


if __name__ == '__main__':
    main()

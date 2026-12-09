"""Pin a Natural20 commit: pin_rule39.py SHA NATURAL20_TREE TAPES_DIR

Run it after `record_rule39.py --commit SHA` (Natural20 `oracle/validation/`) wrote
every set-up of `rule39-setups.jsonl` to TAPES_DIR. It replaces `fixtures/r39/`,
writes `reference/NATURAL20_COMMIT` and updates the provenance of the content files
exported at the old pin. Then run `cargo test --release --test rule39_fixtures`.
The rule 37 and 38 tapes keep their own pins (`batch::NATURAL20_COMMIT_RULE_37`, `_RULE_38`).
"""
import hashlib
import json
import sys
from pathlib import Path

sha, tree, tapes = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
engine = Path(__file__).resolve().parents[1]
new = {f"{json.loads(line)['name']}.jsonl" for line in (engine / 'validation/rule39-setups.jsonl').open()}
missing = [name for name in sorted(new) if not (tapes / name).is_file()]
wrong = [name for name in sorted(new - set(missing))
         if json.loads((tapes / name).open().readline())['n20_commit'] != sha]
if missing or wrong:
    raise SystemExit(f'missing tapes: {missing}; recorded at another commit: {wrong}')
fixtures = engine / 'fixtures/r39'
fixtures.mkdir(exist_ok=True)
for old in fixtures.glob('*.jsonl'):
    old.unlink()
for name in new:
    (fixtures / name).write_bytes((tapes / name).read_bytes())
pin = engine / 'reference/NATURAL20_COMMIT'
before = pin.read_text().strip()
pin.write_text(sha + '\n')
for path in sorted((engine / 'content/srd').glob('*.json')):
    text = path.read_text()
    if before in text:
        for name, digest in json.loads(text)['provenance']['files'].items():
            text = text.replace(digest, hashlib.sha256((tree / name).read_bytes()).hexdigest())
        path.write_text(text.replace(before, sha))
        print('content', path.name)
print(len(new), 'tapes pinned to', sha)

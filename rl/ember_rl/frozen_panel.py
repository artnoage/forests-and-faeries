"""Evaluate exported team policies on one ordered, fixed panel without a trainer."""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path

import numpy as np
import torch

from ember_rl.duel import OTHER, Trainer
from ember_rl.general_duel import load_general, make_batch_env
from ember_rl.general_env import info_row, load_specs
from ember_rl.general_model import act_in_chunks


def digest(path):
    with open(path, 'rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


@torch.no_grad()
def play(env, model, device, specs, team, opponent, batch_size):
    """Preserve each case index even for battles that end during reset."""
    rows = []
    for start in range(0, len(specs), batch_size):
        cases = specs[start:start + batch_size]
        live = list(range(len(cases)))
        controls = {team: 'external', OTHER[team]: opponent}
        info = env.reset(live, cases, [controls] * len(live))
        finished = [None] * len(live)
        banks = [{} for _ in live]
        while live:
            waiting = []
            for i, slot in enumerate(live):
                state = info_row(info, i)
                if state['done']:
                    finished[slot] = Trainer.eval_outcome(team, state)[0]
                elif state['team'] == team:
                    waiting.append(slot)
                else:
                    raise RuntimeError('evaluation requested a decision from the wrong seat')
            if not waiting:
                break
            live = waiting
            obs = env.observe(live)
            if getattr(model, 'observation_window', 1) == 3:
                from ember_rl.observation_window import advance
                advance(obs, [banks[g] for g in live], [team] * len(live))
            picks, _, _ = act_in_chunks(model, obs, device, greedy=True)
            info = env.step(live, picks.cpu().numpy().astype(np.int32))
        if None in finished:
            raise RuntimeError('incomplete evaluation')
        rows.extend(finished)
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--heroes', type=Path)
    parser.add_argument('--monsters', type=Path)
    parser.add_argument('--eval-specs', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--catalog', nargs='+', required=True)
    parser.add_argument('--content', nargs='+', required=True)
    parser.add_argument('--slots', type=int, default=128)
    parser.add_argument('--env-threads', type=int, default=4)
    parser.add_argument('--device', choices=['cpu', 'cuda'], default='cpu')
    parser.add_argument('--rule-version', type=int, required=True)
    parser.add_argument('--feature-version', required=True)
    parser.set_defaults(ember_env='ember_rs', moves='dest', max_rounds=30,
                        max_steps=4096, objective='health_score', standing_weight=.5)
    args = parser.parse_args()
    if not (args.heroes or args.monsters) or args.slots < 1:
        parser.error('select a policy and a positive slot count')
    specs = load_specs(args.eval_specs)
    if not specs or len(set(map(tuple, specs))) != len(specs):
        parser.error('the evaluation panel must contain distinct cases')
    device = torch.device(args.device)
    env = make_batch_env(args, scores=False)
    report = dict(panel=digest(args.eval_specs), n=len(specs), policies={}, outcomes={},
                  rule=args.rule_version, feature=args.feature_version, device=str(device))
    for team in ('heroes', 'monsters'):
        path = getattr(args, team)
        if path is None:
            continue
        model = load_general(path, device, args.feature_version, team)
        report['policies'][team] = dict(sha256=digest(path), mode=model.policy_mode)
        for opponent in ('native', 'tactical_preview'):
            key = f'{team}-vs-{opponent}'
            results = play(env, model, device, specs, team, opponent, args.slots)
            report['outcomes'][key] = results
            print(key, dict(Counter(results)), flush=True)
        del model
    tmp = args.output.with_suffix('.partial')
    tmp.write_text(json.dumps(report, allow_nan=False) + '\n')
    tmp.replace(args.output)


if __name__ == '__main__':
    main()

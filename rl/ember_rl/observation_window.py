"""Last two state observations for each seat, newest first. Only current actions are legal."""
import numpy as np

from ember_rl.general_env import DEFAULT_DIMS, VALUE_INPUTS

FIELDS = (*VALUE_INPUTS, 'actor')
HISTORY_INPUTS = tuple('history_' + k for k in FIELDS)


def advance(obs, banks, teams):
    """Attach the preceding states, then remember the current one for each decision.

    Each bank belongs to a single episode. Branches copy the bank, sharing immutable
    frames. Each frame owns its arrays, independent of Rust's reusable batch storage.
    Pad the old creature axes separately from the current ones (summons can disappear).
    """
    size = len(banks)
    if size != len(teams) or size != len(obs['global']):
        raise ValueError('history and observation row counts differ')
    width = DEFAULT_DIMS['N']
    if obs['creature_mask'].shape[1] > width:
        raise ValueError('history creature capacity exceeded')
    previous = [bank.get(team, ()) for bank, team in zip(banks, teams)]
    frames = [{} for _ in banks]
    for key in FIELDS:
        if key == 'creature_rel' and key not in obs:
            continue
        src = obs[key]
        axes = 2 if key == 'creature_rel' else int(key.startswith('creature'))
        shape = (size, 2) + (width,) * axes + src.shape[1 + axes:]
        history = np.zeros(shape, dtype=src.dtype)
        for i, past in enumerate(previous):
            for age, frame in enumerate(past):
                x = frame[key]
                if axes == 2:
                    history[i, age, :len(x), :len(x)] = x
                elif axes == 1:
                    history[i, age, :len(x)] = x
                else:
                    history[i, age] = x
            frames[i][key] = src[i].copy()
        obs['history_' + key] = history
    for bank, team, frame, past in zip(banks, teams, frames, previous):
        bank[team] = (frame, *past[:1])
    return obs

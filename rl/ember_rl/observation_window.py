"""Last two state observations for each seat, newest first. Only current actions are legal."""
import numpy as np

from ember_rl.general_env import DEFAULT_DIMS, VALUE_INPUTS

FIELDS = (*VALUE_INPUTS, 'actor')
HISTORY_INPUTS = tuple('history_' + k for k in FIELDS)
INFERENCE_HISTORY_INPUTS = HISTORY_INPUTS + ('history_index',)


def remember(obs, banks, teams):
    """Return preceding states and remember the current one for each decision.

    Each bank belongs to a single episode. Branches copy the bank, sharing immutable
    frames. Each frame owns its arrays, independent of Rust's reusable batch storage.
    """
    size = len(banks)
    if size != len(teams) or size != len(obs['global']):
        raise ValueError('history and observation row counts differ')
    if obs['creature_mask'].shape[1] > DEFAULT_DIMS['N']:
        raise ValueError('history creature capacity exceeded')
    previous = [bank.get(team, ()) for bank, team in zip(banks, teams)]
    fields = [k for k in FIELDS if k != 'creature_rel' or k in obs]
    for i, (bank, team, past) in enumerate(zip(banks, teams, previous)):
        frame = {key: obs[key][i].copy() for key in fields}
        bank[team] = (frame, *past[:1])
    return previous


def _attach(obs, previous, steps):
    # Pad the old creature axes separately from the current ones (summons can disappear).
    width = DEFAULT_DIMS['N']
    for key in FIELDS:
        if key == 'creature_rel' and key not in obs:
            continue
        src = obs[key]
        axes = 2 if key == 'creature_rel' else int(key.startswith('creature'))
        shape = (len(previous), steps) + (width,) * axes + src.shape[1 + axes:]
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
        obs['history_' + key] = history
    return obs


def advance(obs, banks, teams):
    """Attach two preceding states per row for normal play and replay."""
    return _attach(obs, remember(obs, banks, teams), 2)


def attach_search_history(obs, previous, rows):
    """Pack shared ancestors once per search forward, after grouping by policy.

    The references in previous stay alive throughout this call. Identity is enough
    to detect shared forks, without hashing observations or caching model outputs
    across calls. A missing lag indexes a final zero vector in the model.
    """
    index = np.full((len(rows), 2), -1, dtype=np.int64)
    positions = {}
    unique = []
    for i, row in enumerate(rows):
        for age, frame in enumerate(previous[row]):
            pos = positions.setdefault(id(frame), len(unique))
            if pos == len(unique):
                unique.append((frame,))
            index[i, age] = pos
    obs['history_index'] = index
    return _attach(obs, unique, 1)

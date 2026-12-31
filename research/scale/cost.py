"""Compare one expansion at equal utility. Run python3 research/scale/cost.py -h."""
import argparse
import json
from math import ceil, isfinite


def count(raw):
    n = int(raw)
    if n < 0:
        raise argparse.ArgumentTypeError("expected a nonnegative count")
    return n


def seconds(raw):
    n = float(raw)
    if not isfinite(n) or n < 0:
        raise argparse.ArgumentTypeError("expected finite, nonnegative seconds")
    return n


def estimate(useful, setup, editing, decisions, review, baseline):
    """All time inputs here model human labor. Report compute independently."""
    recurring = editing + decisions * review
    rate = recurring / useful if useful else None
    result = {
        'assumed_seconds_per_review': review,
        'recurring_seconds': recurring,
        'recurring_minutes_per_100': rate * 100 / 60 if useful else None,
        'first_batch_minutes_per_100': (setup + recurring) * 100 / (60 * useful) if useful else None,
    }
    if baseline is not None and useful:
        saved = baseline - rate
        result['recurring_saving_pct'] = saved * 100 / baseline
        result['break_even_useful_outputs'] = ceil(setup / saved) if saved > 0 else None
    return result


def main():
    cli = argparse.ArgumentParser(description=__doc__.split('.')[0])
    cli.add_argument('--useful', type=count, required=True, help='distinct usable outcomes in this batch')
    cli.add_argument('--setup', type=seconds, required=True, help='extra one-time setup labor in seconds')
    cli.add_argument('--editing', type=seconds, required=True, help='other recurring labor in seconds, including repairs')
    cli.add_argument('--decisions', type=count, required=True, help='review decisions, including rejected and repeated work')
    cli.add_argument('--review', type=seconds, nargs='+', default=[5, 20, 60], help='seconds per decision in each scenario')
    cli.add_argument('--baseline', type=seconds, help='total baseline recurring labor seconds per equivalent useful output')
    args = cli.parse_args()
    if args.baseline == 0:
        cli.error('baseline must be positive when provided')
    print(json.dumps({'assumptions': vars(args), 'estimates': [
        estimate(args.useful, args.setup, args.editing, args.decisions, sec, args.baseline)
        for sec in args.review]}, indent=2, allow_nan=False))


if __name__ == '__main__':
    main()

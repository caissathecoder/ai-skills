import argparse
import csv
import hashlib
import os
import sys
import tempfile

from .filters import Filter


def row_key(row):
    # Short fingerprint used only to spot duplicate rows.
    return hashlib.sha1(repr(sorted(row.items())).encode(), usedforsecurity=False).hexdigest()


def tidy(rows, condition=None):
    seen = set()
    for row in rows:
        row = {k: (v or "").strip() for k, v in row.items() if k is not None}
        if not any(row.values()) or (condition and not condition.eval(row)):
            continue
        key = row_key(row)
        if key not in seen:
            seen.add(key)
            yield row


def main(argv=None):
    parser = argparse.ArgumentParser(prog="csvtidy")
    parser.add_argument("input")
    parser.add_argument("output")
    parser.add_argument("--where", help='for example "age>=18"')
    args = parser.parse_args(argv)
    try:
        condition = Filter(args.where) if args.where else None
    except ValueError as exc:
        sys.exit(str(exc))

    folder = os.path.dirname(os.path.abspath(args.output))
    with open(args.input, newline="", encoding="utf-8") as src:
        reader = csv.DictReader(src)
        fd, tmp = tempfile.mkstemp(dir=folder)
        try:
            with os.fdopen(fd, "w", newline="", encoding="utf-8") as dst:
                writer = csv.DictWriter(dst, fieldnames=reader.fieldnames or [])
                writer.writeheader()
                writer.writerows(tidy(reader, condition))
            os.replace(tmp, args.output)
        except BaseException:
            os.unlink(tmp)
            raise


if __name__ == "__main__":
    main()

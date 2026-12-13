"""Renders py/tests/cases.json with the Python helpers and prints the markup as JSON, one string per case.

tests/static-build.test.mjs runs it and compares each string with dist/ud-static.js's for the same case.
    python py/tests/render_cases.py
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import udstatic  # noqa: E402


def snake(name):
    return re.sub(r'(?<!^)([A-Z])', lambda m: '_' + m.group(1).lower(), name)


def render(case):
    options = {snake(key): value for key, value in case['options'].items()}
    return getattr(udstatic, case['py'])(**options)


def main():
    with open(os.path.join(HERE, 'cases.json'), encoding='utf-8') as handle:
        cases = json.load(handle)['cases']
    sys.stdout.write(json.dumps([render(case) for case in cases]))


if __name__ == '__main__':
    main()

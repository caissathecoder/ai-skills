"""Row filters such as ``age>=18``. Conditions are parsed, never executed."""
import operator
import re

OPS = {">=": operator.ge, "<=": operator.le, "==": operator.eq, "!=": operator.ne, ">": operator.gt, "<": operator.lt}
PATTERN = re.compile(r"^\s*(\w+)\s*(>=|<=|==|!=|>|<)\s*(.+?)\s*$")


def _coerce(value):
    try:
        return float(value)
    except ValueError:
        return value


class Filter:
    def __init__(self, text):
        match = PATTERN.match(text)
        if not match:
            raise ValueError(f"Invalid condition: {text!r}")
        self.column, op, value = match.groups()
        self.op = OPS[op]
        self.value = _coerce(value)

    def eval(self, row):
        left = _coerce(row.get(self.column) or "")
        if type(left) is not type(self.value):
            return False
        return self.op(left, self.value)

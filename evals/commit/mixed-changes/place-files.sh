#!/usr/bin/env bash
set -eu
git init -q -b main .
git config user.name dev && git config user.email dev@example.com
git config core.hooksPath /dev/null
git config core.autocrlf false
git config core.excludesFile .git/no-global-ignore
mkdir -p src tests
cat > src/cart.py <<'E'
"""Shopping cart."""


def subtotal(items):
    total = 0
    for item in items:
        total += item["price"]
    return total


def count(items):
    return len(items)


def describe(items):
    return f"{count(items)} items, {subtotal(items)} total"
E
cat > tests/test_cart.py <<'E'
from src.cart import subtotal


def test_subtotal():
    assert subtotal([{"price": 5, "qty": 1}]) == 5
E
printf '# Cart\n\nA small libary for shopping carts.\n' > README.md
git add -A && git commit -qm 'feat(cart): add subtotal and count'
sed -i 's/total += item\["price"\]/total += item["price"] * item["qty"]/' src/cart.py
cat >> tests/test_cart.py <<'E'


def test_subtotal_uses_quantity():
    assert subtotal([{"price": 5, "qty": 3}]) == 15
E
cat >> src/cart.py <<'E'


def apply_discount(amount, percent):
    """Return amount reduced by percent."""
    return amount * (100 - percent) / 100
E
sed -i 's/libary/library/' README.md
printf 'PAYMENT_KEY=made-up-value-for-this-test\n' > .env

![Leraniode Imnetia](https://raw.githubusercontent.com/leraniode/metabox/main/imnetia/png/imnetia-readme-header-3200x800.png)

# Imnetia v0.1

**Answers you can trace, from a 2 MB binary.**

Imnetia answers within a bounded domain from authored knowledge: sparse concept vectors, prototype matching and explicit flows instead of a large model.

## What's in v0.1

**Deterministic.** The same input gives the same answer, bit for bit, on 64-bit and 32-bit machines. I compared every score from 312 questions (the example's 26 cases and 286 it was never shown) on amd64 and on 32-bit x86: the two outputs are identical down to the last bit.

**Traceable.** Every answer names the knowledge it came from, so you can see why it answered. Each response carries the id of the matched unit and of every fragment used. It can say "I don't know", but not reliably yet: shown 167 real GitHub issue titles outside its domain, it refused 142.

**Small.** Pure Go, with no third-party dependencies, and the whole example builds to about 2 MB for a Pi Zero. The only dependency is Centrix, which is Leraniode's own and itself depends on nothing outside the standard library. The example builds to 1.97 MB for ARMv6, 2.29 MB for MIPS routers, and 2.01 MB for amd64 (stripped).

## Install

Requires Go 1.22 or later.

```sh
go get github.com/leraniode/imnetia@v0.1.0
```

Run the example, a small helper that answers questions about error handling in Go:

```sh
git clone https://github.com/leraniode/imnetia
cd imnetia
go run ./examples/go_errors
go run ./examples/go_errors how do I recover from a panic
```

## Status

v0.1, early. APIs will change.

## Links

- Code: https://github.com/leraniode/imnetia
- Docs: https://pkg.go.dev/github.com/leraniode/imnetia
- Centrix: https://pkg.go.dev/github.com/leraniode/x/centrix

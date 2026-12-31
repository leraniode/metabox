![Imnetia v0.1](https://raw.githubusercontent.com/leraniode/metabox/main/imnetia/releases/v0.1.png)

# Imnetia v0.1

**Build intelligence you can trace, in a 2 MB binary.**

Imnetia is what you build with. What you build is called an ingence: a small intelligence that answers within a bounded domain, from knowledge you write. It works with sparse concept vectors, prototype matching and explicit flows instead of a large model.

## What's in v0.1

These are true of an ingence built with v0.1, and were measured on the example.

**Deterministic.** The same input gives the same answer, bit for bit, on 64-bit and 32-bit machines. Every score from 312 questions is identical on amd64 and 32-bit x86.

**Traceable.** Every answer names the knowledge it came from: the matched unit and every fragment used. It can say "I don't know", but not reliably yet: it refuses 142 of 167 real GitHub issue titles outside its domain.

**Small.** Pure Go with no third-party dependencies. Its one dependency, Centrix, is Leraniode's own and uses only the standard library. The example builds to 1.97 MB for ARMv6 (a Pi Zero), 2.29 MB for MIPS routers and 2.01 MB for amd64, stripped.

## Install

Requires Go 1.22 or later.

```sh
go get github.com/leraniode/imnetia@v0.1.0
```

Run the example, a small ingence that answers questions about error handling in Go:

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

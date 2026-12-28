# Imnetia v0.1 — copy from DominionDev (one sentence per line)

Fact 2 and the measurements were corrected on 2026-12-28 against measured results: v0.1 does not reliably say "I don't know".

## Headline

Answers you can trace, from a 2 MB binary.

## Alternatives

Small, deterministic intelligence in pure Go.
It shows where every answer came from.

## Facts true of v0.1

### 1
The same input gives the same answer, bit for bit, on 64-bit and 32-bit machines.
I compared every score from 312 questions (the example's 26 cases and 286 it was never shown) on amd64 and on 32-bit x86: the two outputs are identical down to the last bit.

### 2
Every answer names the knowledge it came from, so you can see why it answered.
Each response carries the id of the matched unit and of every fragment used.
It can say "I don't know", but not reliably yet: shown 167 real GitHub issue titles outside its domain, it refused 142.

### 3
Pure Go, with no third-party dependencies, and the whole example builds to about 2 MB for a Pi Zero.
The only dependency is Centrix, which is Leraniode's own and itself depends on nothing outside the standard library.
The example builds to 1.97 MB for ARMv6, 2.29 MB for MIPS routers, and 2.01 MB for amd64 (stripped).

# Imnetia v0.1 — copy from DominionDev (verbatim; one sentence per line)

## Headline

Answers you can trace, from a 2 MB binary.

## Alternatives

Small, deterministic intelligence in pure Go.
It shows its sources, and says "I don't know."

## Facts true of v0.1

### 1
The same input gives the same answer, bit for bit, on 64-bit and 32-bit machines.
I compared every score from all 26 example cases on amd64 and on 32-bit x86: the two outputs are identical down to the last bit.

### 2
Every answer names the knowledge it came from, and when there's no answer it says "I don't know."
Each response carries the id of the matched unit and of every fragment used.
11 of the example's 26 cases expect "I don't know", and all 11 pass.

### 3
Pure Go, with no third-party dependencies, and the whole example builds to about 2 MB for a Pi Zero.
The only dependency is Centrix, which is Leraniode's own and itself depends on nothing outside the standard library.
The example builds to 1.97 MB for ARMv6, 2.2 MB for MIPS routers, and 2.0 MB for amd64 (stripped).

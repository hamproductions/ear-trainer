# How the trainer picks questions and proves progress

Sources and their strength are in [research/ear-training.md](research/ear-training.md).

## One day
1. **Three lines** of four bars. In each you write four bass notes, four chords and the melody of two bars.
2. **Three checks,** one bass note, one chord, one melody note, without any correction. They run through every item in a shuffled round and never depend on the practice. Once a day.

## What comes next in practice
A line is chosen from many possible ones: the chords whose basses and qualities weigh most, then the melody whose notes weigh most. Each item gets a weight from four things:
- **Mistakes:** the share of wrong answers, older ones count less (half after 21 days).
- **Slowness:** right but slow counts as half learned. Response time is part of the best fitting published method (ARTS, Mettler and Kellman 2014).
- **Time since last heard:** the gap grows after a right answer and shrinks after a wrong one.
- **Rematch:** after a mix-up, one of the two sounds comes back within two to six questions. Either of them, so a mistake never gives the next answer away.

A controller keeps practice near 80 percent right by moving between easy and hard items. New items open only when all open ones are steady. What has opened stays open, also after a long break or a bad day.

## After an answer
Right: the next question. Wrong: "not that one" first, then both sounds next to each other, and a second try. The name and the one different note appear after the second try.

## Proof
- Only checks count, because practice stays near 80 percent by design and says nothing about progress.
- **Overall:** 96 checks make a closed block, about 32 days. **One kind alone:** 52 checks, about 52 days. The first block is the starting point; every later block is compared with it.
- "Better" appears only when the interval of the difference (Newcombe) lies above zero. It is stricter than 99 percent (z 2.92 overall, 2.76 for one kind), because the same start is compared many times a year.
- Simulated listeners guard this in the tests: an ear that never changes must not be told "better" or "worse" within a year in more than 5 of 100 cases, and a real gain from 45 to 80 percent must be seen in at least 95 of 100 cases overall and 75 of 100 for one kind.
- A first version with blocks of 24 failed both tests: 11.5 percent false claims a year, and only 55 percent of real gains seen.

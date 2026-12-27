# How to write a lesson

A lesson teaches **one idea**, in a conversation with the coach. He plays the
other side, and he says something after every move. The format is explained in
[`../talk.js`](../talk.js). Good examples to follow:

| File | Shows |
|---|---|
| `loose.js` | A tactics lesson, from tiny boards to real games |
| `knight.js` | Stars and pictures, for people new to chess |
| `queenmate.js` | A technique, played out against the engine at the end |
| `london.js` | An opening |

## The recipe

Between 12 and 16 boards (10 to 12 for people new to chess), in three parts:

1. **See it** (4 or 5 boards). Tiny boards, ten pieces at most. Say what the idea
   is in plain words, and let them play it at once, with a green arrow. Right
   after the move, say **why** it worked. Include a board where one small change
   makes the idea fail, so they learn what to look for.
2. **With help** (4 to 6). Ask instead of telling. Colour the squares to look at,
   and have a hint ready. Show the idea with other pieces, and once from the
   other side: the coach does it to them, and they have to stop it.
3. **On your own** (4 to 6). Only a question. Start easy and get harder. Use
   positions from real games, with both colours. The last board is the hardest,
   and its last words close the lesson.

Every board should teach something the one before didn't.

## The voice

- The coach is the opponent: **I** and **my** are his, **you** and **your** are
  theirs. "My knight guards it", never "the black knight guards it".
- 8 to 20 words each time, never more than 175 letters. Short sentences and
  simple English, for someone whose first language isn't English.
- Say why, not only what. "Take it" is not enough. "Take it, nobody guards it"
  is.
- Name squares ("on d5"), but don't write move codes like Nf3 or Rxd5. Many
  players can't read them. (`reading.js` is about those.)
- If a chess word is new, explain it the first time: "That's called a pin."
- Friendly and calm, sometimes a little funny. Don't praise every move, and don't
  use the same praise twice in a row. At most one exclamation mark each time.
- The king is "he", the queen is "she", every other piece is "it".
- British spelling (defence, centre, colour, to practise). Real quotes ’ “ ” and
  … , and no dashes in the middle of a sentence.

## Asking

- In "With help" and "On your own", the question must not give the answer away.
- A hint says where to look or what to ask yourself. It never names the move. The
  app shows the move itself if they ask a second time.
- Think of the one or two moves a beginner would really try, and answer them in
  `wrong`: what's the problem, and the reply that shows it. Four or more in each
  lesson.
- If another natural move is just as good, put it in `also`.
- `miss` is said after any other move that wasn't right. It should help to look
  in the right direction.

## True, always

Test every position **before** writing about it:

```
node mobile/scripts/try-board.mjs 'FEN' 'the moves'
```

It's easy to be wrong. A "loose" piece may be guarded by a tactic, a "threat" may
fail to a checkmate, and "the only move" may be one of three. Only say what the
engine agrees with. Positions have to be legal, and should look like a real game.

Then check the whole lesson, and read it as the player will hear it:

```
node mobile/scripts/check-lessons.mjs fork --all
node mobile/scripts/check-lessons.mjs fork --read
```

`--all` also lists other moves that are just as good. That's fine in openings
and when a win is easy. In a tactics board it means the position isn't clear
enough: change it, or add the move to `also`.

## The rest of the file

- `version: 2`, a `title` of at most 26 letters and an `about` of at most 42.
- `icon`: the piece on its picture, one of `k q r b n p`.
- `remember`: three short lines. The idea, how to spot it, and how not to fall
  for it yourself.
- `topic`: puzzles to go on with, one of the keys of `TOPICS` in `../puzzles.js`,
  if one fits.
- Our own words and positions only. Real games come from Lichess's free puzzles.

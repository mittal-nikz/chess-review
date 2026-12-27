import { after } from './setup'

export default {
  id: 'castling',
  version: 2,
  title: 'Castling',
  about: 'Hide your king, wake up your rook',
  icon: 'k',
  miss: 'That’s not it yet. How can your king get out of the middle?',
  remember: [
    'Move your king two squares towards a rook, and the rook jumps over him.',
    'King and rook can’t have moved before, and nothing may stand between them.',
    'Never castle out of a check, or over a square that I attack.',
  ],
  boards: [
    {
      part: 'see',
      fen: '6k1/5ppp/8/8/8/8/5PPP/4K2R w K - 0 1',
      turns: [
        {
          ask: 'There’s one move that brings your king into safety and wakes up your rook. Move your king two squares towards the rook.',
          draw: 'gold h1, green e1g1',
          move: 'O-O',
          say: 'Did you see it? The rook jumped over your king. That’s called castling, and it’s the only time you move two pieces at once.',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/8/8/8/8/PPP5/R3K3 w Q - 0 1',
      turns: [
        {
          ask: 'It works on the other side too. This rook stands further away, but your king still goes only two squares towards it.',
          draw: 'gold a1, green e1c1',
          move: 'O-O-O',
          say: 'That’s castling long, because the rook has a longer way. On the other side it’s called castling short.',
        },
      ],
    },
    {
      part: 'see',
      fen: '3rkr2/3p1p2/8/8/8/8/5PPP/5RK1 w - - 0 1',
      turns: [
        {
          ask: 'Why castle at all? Look: you did it, and your rook is awake. My king stayed in the middle. Slide your rook over to him.',
          draw: 'gold e8, green f1e1',
          move: 'Re1#',
          say: 'Your rook attacks my king, and he can’t get away. That’s checkmate, and you win! Kings in the middle are easy to catch.',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/8/2n5/8/8/5PPP/4KB1R w K - 0 1',
      turns: [
        {
          ask: 'Nothing may stand between your king and your rook. Here your bishop is in the way, so first bring it out.',
          draw: 'gold f1, green f1e2',
          move: 'Be2',
          say: 'Now the way is free.',
        },
        { move: 'Ne6', say: 'My knight comes a little closer.', sayDraw: 'green e1g1' },
        {
          ask: 'And you can castle.',
          move: 'O-O',
          say: 'That’s one reason why everybody brings out knights and bishops first. They make room for the king.',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/8/8/8/8/5PPP/4K2R w - - 0 1',
      open: 'This looks ready. But your king made a step earlier in the game, and came back. So he can’t castle any more. It’s the same if the rook has moved.',
      openDraw: 'gold e1, gold h1',
    },
    {
      part: 'help',
      fen: '3r2k1/1p3ppp/8/3n4/8/2P5/PP3PPP/R3K2R w Q - 0 1',
      turns: [
        {
          ask: 'Your rook on h1 took a walk earlier, and came back. So what about castling now?',
          draw: 'gold h1',
          hint: 'That rook can’t castle any more. But you have two of them, and the other one hasn’t moved yet.',
          hintDraw: 'gold a1, gold e1',
          move: 'O-O-O',
          say: 'Yes, long! Your king is safe behind his pawns, and your rook looks at my knight straight away.',
          sayDraw: 'green d1d5',
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: 'r4rk1/pppq1ppp/1bn2n2/8/8/2NP1N2/PPP2PPP/R2QKB1R b KQ - 0 1',
      turns: [
        {
          move: 'Rfe8+',
          say: 'My rook attacks your king. That’s called check, and you can’t castle out of a check. But maybe one move later! What do you do now?',
          sayDraw: 'red e8e1',
        },
        {
          hint: 'Put a piece between my rook and your king. Which one was in the way of castling anyway?',
          hintDraw: 'red e8e1, gold f1',
          move: 'Be2',
          say: 'Two good things in one move. The check is over, and the way to your rook is free.',
          wrong: {
            Qe2: ['That stops the check, but now my rook takes your queen.', 'Rxe2+'],
            Kd2: ['Your king is out of check. But now he has moved, so he can never castle in this game.'],
          },
          miss: 'That stops the check, but it costs you too much. Which other piece can step in between?',
        },
        { move: 'Nd4', say: 'Now my knight attacks your bishop as well. Your move.' },
        {
          hint: 'Your king isn’t in check any more. So what is he allowed to do again?',
          hintDraw: 'gold e1, gold h1',
          move: 'O-O',
          say: 'First stop the check, then castle. That works as long as your king himself doesn’t move.',
          miss: 'Your king is still standing in the line of my rook. What did you want to do with him?',
        },
      ],
    },
    {
      part: 'help',
      fen: '2r3k1/5ppp/bn2p3/8/8/2N1P3/PPP2PPP/R3K2R w KQ - 0 1',
      turns: [
        {
          ask: 'Your king and your rooks haven’t moved yet, and nothing is in the way. Still, you can castle on only one side. Which one?',
          hint: 'Your king can’t go over a square that I attack. Follow the line of my bishop on a6.',
          hintDraw: 'gold a6, red f1',
          move: 'O-O-O',
          say: 'Right. On the other side your king would have to go over f1, and my bishop is looking at that square.',
          sayDraw: 'red a6f1',
        },
      ],
    },
    {
      part: 'help',
      fen: after('e4 e5'),
      turns: [
        {
          ask: 'A real game has just begun. Two of your pieces are in the way of castling short. Start with the one that can attack my pawn.',
          draw: 'gold e5',
          hint: 'One of them can jump over your pawns.',
          hintDraw: 'gold g1, gold e5',
          move: 'Nf3',
          say: 'One of them is out, and it already looks at my pawn.',
        },
        { move: 'Nc6', say: 'I guard my pawn with a knight. What’s next?' },
        {
          hint: 'One piece is still standing between your king and your rook.',
          hintDraw: 'gold f1',
          move: 'Bc4',
          say: 'A good square for a bishop. And now the way is free.',
          also: {
            Bb5: 'A good square too. The way is free, so next you can castle.',
            Be2: 'A quiet square, but the way is free. Next you can castle.',
          },
          miss: 'You want to castle soon. Which piece is still in the way?',
        },
        { move: 'Bc5', say: 'My bishop comes out too. And you?' },
        {
          hint: 'Everything is ready. Two squares towards the rook!',
          hintDraw: 'gold e1, gold h1',
          move: 'O-O',
          say: 'Your king is safe after only four moves. Knight out, bishop out, castle: that’s how many good games begin.',
        },
      ],
    },
    {
      part: 'own',
      fen: 'r3k2r/pp3p1p/2p1b1p1/8/8/1P2P3/PB3PPP/R4RK1 b kq - 0 1',
      turns: [
        {
          ask: 'You have the black pieces now. My bishop on b2 looks down a very long diagonal. What’s your best answer?',
          hint: 'What’s standing at the end of that diagonal? Your king can help.',
          hintDraw: 'gold h8, red b2h8',
          move: 'O-O',
          say: 'Your rook got away, and your king is safe too. Yes, that’s allowed: your rook may be under attack, only your king may not.',
          wrong: { 'O-O-O': ['Your king is safe there, but my bishop was looking at your other rook.', 'Bxh8'] },
          miss: 'My bishop attacks your rook in the corner. Is there a move that saves it and helps your king too?',
        },
      ],
    },
    {
      part: 'own',
      fen: 'r4rk1/pp1n1ppp/2pb1n2/3p4/3P3q/2NBP3/PPPBQP1P/R3K2R w KQ - 0 1',
      turns: [
        {
          ask: 'This time you’re allowed to castle on both sides. But only one of them is a safe home. Which one?',
          hint: 'On one side three pawns stand together. On the other side one is missing, and my queen is close.',
          hintDraw: 'gold a2, gold b2, gold c2, red h4h2',
          move: 'O-O-O',
          say: 'Good choice! Three pawns make a warm little house. On the other side, my queen and my bishop were waiting for you.',
          wrong: { 'O-O': ['My queen and my bishop were both looking at h2. That’s checkmate!', 'Qxh2#'] },
          miss: 'Castle in this move. Look at your pawns on both sides first.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '5rk1/p1p2ppp/2nqp3/8/2BPn3/4PNP1/Pr3PP1/R2QK2R w KQ - 0 15',
      turns: [
        {
          ask: 'A real game. My knight and my rook both attack your pawn on f2, and only your king guards it. What’s your best move?',
          hint: 'One move can bring another guard to f2, and take your king out of the middle.',
          hintDraw: 'gold f2, red e4f2, red b2f2',
          move: 'O-O',
          say: 'One move for everything. Your king has left the middle, and now your rook guards f2 as well.',
          sayDraw: 'green f1f2',
          wrong: { Bd3: ['You attack my knight, but it just takes on f2. Now it attacks your queen, your rook and your bishop!', 'Nxf2'] },
          miss: 'f2 is still weak. Who else could guard it?',
        },
      ],
    },
    {
      part: 'own',
      fen: 'r2k4/2p2ppp/p1n2n2/8/8/2N1PN2/Pr3PPP/R3K2R w KQ - 0 1',
      turns: [
        {
          ask: 'The last one has a surprise in it. My rook came very close to your king, and my own king stands on d8. What do you play?',
          hint: 'There are two ways to castle. Where would your rook land, and what would your king stand next to?',
          hintDraw: 'gold d8, gold b2',
          move: 'O-O-O+',
          say: 'Your rook gives check, and at the same time your king attacks my rook!',
          sayDraw: 'green d1d8, green c1b2',
          wrong: { 'O-O': ['Your king is safe there, but you missed something much better.'] },
          miss: 'You can win something here. Look at my king and at my rook on b2.',
        },
        { move: 'Ke7', say: 'I have to save my king first. And now?' },
        {
          hint: 'My rook is still standing next to your king, and nobody guards it.',
          hintDraw: 'gold b2',
          move: 'Kxb2',
          say: 'A whole rook, won by castling! It hides your king and wakes up your rook. So don’t wait too long with it.',
        },
      ],
    },
  ],
}

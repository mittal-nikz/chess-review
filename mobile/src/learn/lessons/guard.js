// Taking away the piece that holds everything together.
export default {
  id: 'guard',
  version: 2,
  title: 'Remove the guard',
  about: 'Take away what holds it together',
  icon: 'r',
  topic: 'deflection',
  miss: 'Not that one. Ask yourself which of my pieces is doing an important job.',
  remember: [
    'A guarded piece is only as safe as its guard. Take it, chase it, or pull it away.',
    'Look for a guard with two jobs. It can’t do both.',
    'Check your own guards too: what happens if I take one of them?',
  ],
  boards: [
    {
      part: 'see',
      fen: '6k1/1p3ppp/2n5/1B6/3b4/8/5PPP/3R2K1 w - - 0 1',
      turns: [
        { move: 'Bxc6', ask: 'My knight on c6 guards my bishop. So the bishop is safe, but only because of the knight. Take the guard!', draw: 'green b5c6, gold c6d4', say: 'Now my bishop on d4 stands alone.' },
        { move: 'bxc6', say: 'I take back.' },
        { move: 'Rxd4', ask: 'And now the bishop.', draw: 'green d1d4', say: 'You traded one piece and won another. First the guard, then the prize.' },
      ],
    },
    {
      part: 'see',
      fen: '5rk1/ppp2ppp/5n2/8/6PQ/3B4/PPP2P2/2K5 w - - 0 1',
      turns: [
        { move: 'g5', ask: 'Your queen and your bishop look at h7. Only my knight on f6 guards it. Chase it away!', draw: 'green g4g5, gold f6h7', say: 'My knight is attacked, but it can’t leave.' },
        { move: 'Nd5', say: 'If I save it anyway…' },
        { move: 'Qxh7#', ask: '…nobody guards h7 any more.', draw: 'green h4h7', say: 'Checkmate. A guard that’s chased away guards nothing.' },
      ],
    },
    {
      part: 'see',
      fen: '3r2k1/5pp1/7p/3q4/8/7P/3Q1PP1/4R1K1 w - - 0 1',
      turns: [
        { move: 'Re8+', ask: 'My rook guards my queen. This time you pull the guard away with a check.', draw: 'green e1e8, gold d8d5', say: 'I have to take your rook.' },
        { move: 'Rxe8', say: 'And my rook has left the d-file.' },
        { move: 'Qxd5', ask: 'Who guards my queen now?', draw: 'green d2d5', say: 'Nobody. You gave a rook and got a queen. That’s called a deflection.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/1p2rppp/2n5/1B6/4b3/8/5PPP/4R1K1 w - - 0 1',
      open: 'Here I’m prepared. If you take my knight, my bishop takes back. And the rook guards the bishop. So always look who else is guarding.',
      openDraw: 'gold e7e4, gold e4c6',
    },
    {
      part: 'help',
      fen: '3r2k1/5ppp/8/3n4/8/8/5PPP/2RR2K1 w - - 0 1',
      turns: [
        {
          move: 'Rxd5',
          ask: 'My rook on d8 has two jobs. Can you see both of them?',
          draw: 'gold d8, gold d5',
          hint: 'It guards my knight. What else would happen if it left the last row?',
          hintDraw: 'gold d5, red c8',
          say: 'You take my knight, and my rook has to choose.',
        },
        { move: 'Rxd5', say: 'I take back. And my last row?' },
        { move: 'Rc8+', ask: 'Show me.', hint: 'My king has no way out behind his pawns.', say: 'Checkmate next move. One rook can’t do two jobs.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: '6k1/ppp2ppp/5b2/2P5/5P2/5R2/PP4PP/3Br1K1 w - - 1 25',
      turns: [
        { move: 'Rf1', say: 'Your rook checked me, so I put mine in between. My king guards it.' },
        { move: 'Bd4+', ask: 'My king is the only guard. How do you get rid of him?', draw: 'gold f1, gold g1', hint: 'You can’t take a king, but you can drive him away.', say: 'Check! He has to go, and he can’t stay next to my rook.' },
        { move: 'Kh1', say: 'The corner is all that’s left.' },
        { move: 'Rxf1#', ask: 'And now?', hint: 'Who guards my rook now?', say: 'Checkmate. You can drive away even a king.' },
      ],
    },
    {
      part: 'help',
      fen: '6k1/1p3ppp/2n5/1B6/3b4/8/5PPP/3R2K1 b - - 0 1',
      turns: [
        {
          move: 'Bf6',
          ask: 'The first board again, but now you’re Black and it’s your move. What do I want to do, and how do you stop it?',
          draw: 'red b5c6, red d1d4',
          hint: 'I want to take your knight, and then your bishop. Move the piece that would be left alone.',
          wrong: { Kf8: ['You didn’t see it coming. I take your guard, and then your bishop.', 'Bxc6'] },
          safe: 'That saves both pieces. You saw what I wanted.',
          say: 'Now your bishop doesn’t need a guard any more. You saw what I wanted.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '2r2k2/1p2Rppp/p1q5/8/1P6/P5P1/5P1P/4Q1K1 b - - 0 26',
      turns: [
        { move: 'Qc1', say: 'I offer you a trade of queens. Do you like it?' },
        {
          move: 'Re8+',
          ask: 'Can you do better?',
          hint: 'My rook on c8 guards my queen. Can you make it leave?',
          wrong: { 'Qxc1': ['A fair trade, but my rook still guarded the queen.', 'Rxc1+'] },
          say: 'Check! I must take, and only my rook can do it well.',
        },
        { move: 'Rxe8', say: 'My rook leaves the c-file.' },
        { move: 'Qxc1', ask: 'And now?', hint: 'What did my rook leave behind?', say: 'You got my queen for a rook. I should have looked at your checks first.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '5rk1/rpq3p1/2p1pb1p/4P3/1R6/2PB4/6PP/1Q3R1K b - - 0 28',
      turns: [
        { move: 'Bxe5', say: 'I take your pawn. My rook on f8 is guarded by my king, so I feel safe.' },
        { move: 'Bh7+', ask: 'Should I?', hint: 'Who guards my rook on f8, and can he be sent away?', say: 'Check, and my king can’t take, because your queen guards the bishop.' },
        { move: 'Kh8', say: 'So he leaves my rook.' },
        { move: 'Rxf8#', ask: 'And now?', hint: 'My rook has lost its only guard.', say: 'Checkmate. I counted guards, but I forgot that mine could be chased.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '2r4k/1pq3pp/p4p2/2n1r3/2PQ2P1/8/PP3PBP/2RR2K1 w - - 0 23',
      turns: [
        { move: 'Qd6', say: 'I attack your queen, and my rook on d1 guards mine.' },
        {
          move: 'Re1+',
          ask: 'What’s your answer?',
          hint: 'My queen has only one guard. Which check would pull it away?',
          hintDraw: 'gold d1, gold d6',
          say: 'My rook is needed in two places at once.',
        },
        { move: 'Rxe1', say: 'I have to take.' },
        { move: 'Qxd6', ask: 'Go on.', hint: 'My queen is alone.', say: 'And my queen is gone. Lovely.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '1r1k1b1r/QBpq2p1/3p1n2/4n1p1/6b1/2N1B3/PP3PPP/R4RK1 b - - 0 16',
      turns: [
        { move: 'Nc6', say: 'My knight attacks your queen and also guards my rook on b8. A strong move, isn’t it?' },
        {
          move: 'Bxc6',
          ask: 'What do you say to that?',
          hint: 'My knight does two things at once. What if it’s gone?',
          say: 'You take the piece that did all the work.',
        },
        { move: 'Qxc6', say: 'I take back.' },
        { move: 'Qxb8+', ask: 'And now?', hint: 'What did my knight guard?', say: 'My rook falls, with check. When one piece holds everything together, that’s the one to go for.' },
      ],
    },
  ],
}

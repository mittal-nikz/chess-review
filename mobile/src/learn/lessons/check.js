export default {
  id: 'check',
  version: 2,
  title: 'Check and checkmate',
  about: 'Attack the king, until he can’t escape',
  icon: 'k',
  topic: 'mate1',
  miss: 'There’s something better. Ask yourself: can the king run, can something step in between, can somebody take?',
  remember: [
    'Check means that the king is attacked. He has to get out of it at once.',
    'There are three ways out: run, step in between, or take the attacker.',
    'If none of the three works, it’s checkmate, and the game is over.',
  ],
  boards: [
    {
      part: 'see',
      fen: '6k1/5pp1/7p/8/8/8/5PPP/R5K1 w - - 0 1',
      turns: [
        {
          ask: 'When you attack my king, that’s called check. Go all the way up with your rook.',
          draw: 'gold g8, green a1a8',
          move: 'Ra8+',
          say: 'Check! Your rook looks at my king along the whole row. I have to do something about it right now, that’s a rule.',
          sayDraw: 'red a8g8',
        },
        { move: 'Kh7', say: 'So my king leaves that row. But running isn’t the only way out. There are three, and you’ll need all of them.' },
      ],
    },
    {
      part: 'see',
      me: 'w',
      fen: 'r5k1/3R1pp1/7p/8/8/8/5PP1/6K1 b - - 0 1',
      turns: [
        { move: 'Ra1+', say: 'Now I give you a check. The first way out is to run.', sayDraw: 'red a1g1, green g1h2' },
        {
          ask: 'Step off the row.',
          move: 'Kh2',
          say: 'On h2 none of my pieces can reach your king. When he runs, always look if the new square is safe.',
        },
      ],
    },
    {
      part: 'see',
      me: 'w',
      fen: 'r5k1/5pp1/7p/8/8/8/3N1PPP/6K1 b - - 0 1',
      turns: [
        { move: 'Ra1+', say: 'The same check, but here your own pawns are in your king’s way.', sayDraw: 'red a1g1, green d2f1' },
        {
          ask: 'So take the second way: put your knight in between.',
          move: 'Nf1',
          say: 'Your knight is a shield. And your king guards it, so my rook had better not take it.',
          sayDraw: 'green g1f1',
          wrong: { Nb1: ['That’s in between too, but nobody guards your knight there. Now it’s all over.', 'Rxb1#'] },
        },
      ],
    },
    {
      part: 'see',
      me: 'w',
      fen: 'r5k1/5pp1/7p/8/3B4/8/5PPP/6K1 b - - 0 1',
      turns: [
        { move: 'Ra1+', say: 'And here’s the third way, often the best one.', sayDraw: 'green d4a1' },
        {
          ask: 'Take the piece that gives check.',
          move: 'Bxa1',
          say: 'No attacker, no check. And you even won a rook!',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/8/8/8/8/5PP1/R5K1 w - - 0 1',
      turns: [
        {
          ask: 'Now it’s my king who stands behind his pawns. Give check, and let’s see which way out I have.',
          draw: 'green a1a8',
          move: 'Ra8#',
          say: 'I can’t run, I have nothing to put in between, and nobody can take your rook. That’s checkmate, and you win the game!',
          sayDraw: 'red f8, red h8',
        },
      ],
    },
    {
      part: 'see',
      fen: '5rk1/pp3ppp/8/7Q/8/8/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'A check from very close looks dangerous. Take my pawn with your queen, right next to my king. Just this once.',
          draw: 'gold g8, green h5h7',
          move: 'Qxh7+',
          any: true,
          say: 'Check! My king has no free square…',
        },
        { move: 'Kxh7', say: '…but he simply takes your queen, because nobody guards her. So this was only a check, and a very expensive one.' },
      ],
    },
    {
      part: 'help',
      fen: '5rk1/pp3ppp/8/7Q/8/3B4/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'The same position, but now you have a bishop on d3. What does it change?',
          draw: 'gold d3',
          hint: 'My king can’t take a piece that has a guard. Which square is your bishop looking at?',
          hintDraw: 'gold h7, green d3h7',
          move: 'Qxh7#',
          say: 'Checkmate! Your bishop guards your queen, so my king can’t take her. And he has nowhere to go.',
          sayDraw: 'green d3h7',
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: 'r5k1/5pp1/7p/8/3B4/7P/3N1PP1/6K1 b - - 0 1',
      turns: [
        { move: 'Ra1+', say: 'Check again. This time all three ways are open: run, step in between, or take. Which one is the best?' },
        {
          hint: 'Which of the three ways wins something for you?',
          hintDraw: 'gold a1',
          move: 'Bxa1',
          say: 'Of course! If you can take for free, that’s nearly always the best way out.',
          wrong: {
            Kh2: ['That gets you out of check, but my rook was free. Look who could take it.', 'Ra4'],
            Nf1: ['That gets you out of check, but my rook was free. Look who could take it.', 'Rd1'],
          },
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: 'r5k1/5pp1/7p/8/3n4/4P2P/3R1PP1/6K1 b - - 0 1',
      turns: [
        {
          move: 'Nf3+',
          say: 'A knight jumps over everything, so you can never step in between. That leaves two ways. Which one is better?',
          sayDraw: 'red f3g1, red f3d2',
        },
        {
          hint: 'Look at your pawns. Remember how they take.',
          hintDraw: 'gold f3, gold g2',
          move: 'gxf3',
          say: 'Good! Your king can stay at home, and my knight is gone.',
          wrong: {
            Kf1: ['Your king ran away, but my knight attacked your rook too.', 'Nxd2+'],
            Kh1: ['In the corner you’re stuck. My rook comes down, and you can’t escape checkmate any more.', 'Ra1+'],
          },
        },
      ],
    },
    {
      part: 'help',
      fen: '6k1/5pp1/7p/8/8/8/2B2PPP/4R1K1 w - - 0 1',
      turns: [
        {
          ask: 'You can give check in two ways. One of them is only a check, and the other one is checkmate. Which is which?',
          draw: 'gold g8',
          hint: 'My king has only one square to run to, h7. Who’s looking at it?',
          hintDraw: 'gold h7, gold c2',
          move: 'Re8#',
          say: 'Checkmate! Your rook covers my row, and your bishop quietly covers h7. The piece that doesn’t move is often the important one.',
          sayDraw: 'green c2h7',
          wrong: { 'Bh7+': ['That’s the one that is only a check. Nobody guards your bishop there, so my king takes it.', 'Kxh7'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '7r/1p3pk1/p1p3P1/2P5/1P2R3/q4r2/4R1Q1/6K1 b - - 2 37',
      turns: [
        { move: 'Qa1+', say: 'From here on, you’re on your own. In a real game, my queen gave this check. How do you get out of it?' },
        {
          hint: 'You can’t run, and you can’t take. Which piece can step in between and has a good guard there?',
          hintDraw: 'red a1g1, gold e1',
          move: 'Re1',
          say: 'The right shield! Your other rook guards it from e4.',
          sayDraw: 'green e4e1',
          wrong: { Qf1: ['Your queen steps in, but my queen and my rook both look at that square. Checkmate!', 'Qxf1#'] },
        },
        { move: 'Qxe1+', say: 'I take your rook, and it’s check again. And now?' },
        {
          hint: 'My queen came very close to your king. Which of your pieces can reach her?',
          hintDraw: 'gold e1',
          move: 'Rxe1',
          say: 'A queen for a rook! First you stepped in between, then you took. You need all three ways in real games.',
          wrong: { Qf1: ['You step in between, but I take again. Checkmate! My queen was there for the taking.', 'Qxf1#'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '6k1/5rpb/p1r1p2p/2p1N3/P4p2/1P6/5PPP/3RR1K1 b - - 5 33',
      turns: [
        { move: 'Rfc7', say: 'My rook runs away from your knight. You could take my other rook now. But is there something better?' },
        {
          hint: 'Which squares can my king go to? And which of them does your knight guard?',
          hintDraw: 'gold g8, gold e5',
          move: 'Rd8#',
          say: 'Checkmate! Your rook takes the whole last row, your knight guards f7, and my own bishop stands in my way.',
          sayDraw: 'green d8g8, green e5f7',
          wrong: { Nxc6: ['A rook for your knight, not bad! But you could have ended the game. Look at every check first.', 'Rxc6'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '1r4k1/p1p2Npp/Q1n2r2/8/3P2q1/2P1P3/P4P1K/R1B2R2 w - - 7 23',
      turns: [
        { move: 'Nh6+', say: 'You have the black pieces now. My knight gives check, and it attacks your queen too! What’s your answer?' },
        {
          hint: 'Two of your pieces can take my knight. What does each of them attack afterwards?',
          hintDraw: 'gold h6, gold h2',
          move: 'Rxh6#',
          say: 'You took my knight, and it’s checkmate! The best way out of a check is one that ends the game.',
          sayDraw: 'green h6h2',
          wrong: {
            gxh6: ['My knight is gone, that’s good. But there’s a much better way to take it.', 'Rg1'],
            Kh8: ['Your king is safe in the corner. But my knight takes your queen.', 'Nxg4'],
            Kf8: ['Your king is safe there. But my knight takes your queen.', 'Nxg4'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'R6k/7n/6K1/p6p/8/2b5/6PP/8 b - - 2 53',
      turns: [
        { move: 'Nf8+', say: 'Your rook gave me check, so I put my knight in between. And now it’s you who is in check! What do you do?', sayDraw: 'red f8g6' },
        {
          hint: 'Run, step in between, or take? Look at all three before you move your king.',
          hintDraw: 'gold f8',
          move: 'Rxf8#',
          say: 'You took my shield, and it’s checkmate! Run, step in between, take: now you know every way out, and what it means when there’s none.',
          wrong: { Kxh5: ['You run away with a pawn. But you had much more: who can take my knight?', 'Kg7'] },
          miss: 'Your king is out of check, but my knight is still there. Could somebody take it?',
        },
      ],
    },
  ],
}

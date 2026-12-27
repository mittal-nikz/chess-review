export default {
  id: 'values',
  version: 2,
  title: 'What pieces are worth',
  about: 'Know a good trade from a bad one',
  icon: 'q',
  topic: 'hanging',
  miss: 'There’s something better. Look at everything you can take, and count.',
  remember: [
    'Pawn 1, knight 3, bishop 3, rook 5, queen 9. The king can’t be counted.',
    'Before you take, count: what do you get, and what do I get back?',
    'If you can only save one piece, save the bigger one.',
  ],
  boards: [
    {
      part: 'see',
      fen: '8/8/8/8/1PNBRQK1/8/8/8 w - - 0 1',
      open: 'What’s a piece worth? A pawn is 1 point, a knight or a bishop 3, a rook 5 and a queen 9. The king has no number: if he’s caught, the game is over.',
    },
    {
      part: 'see',
      fen: '6k1/1p3pp1/3r3p/6b1/4N3/7P/PP3PP1/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Your knight can take my bishop or my rook. My bishop is worth 3, and my rook is worth 5. So take the bigger one!',
          draw: 'gold d6, gold g5, green e4d6',
          move: 'Nxd6',
          say: '5 points for you! And I couldn’t take back, because my rook had no guard.',
          wrong: { Nxg5: ['That’s only 3 points. And my pawn was guarding my bishop, so it takes your knight.', 'hxg5'] },
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/ppp2ppp/2n5/1B6/8/7P/PPP2PP1/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Now my pawn guards my knight, so I’ll take back. When we both take something, it’s called a trade. Take my knight and count.',
          draw: 'red b7c6, green b5c6',
          move: 'Bxc6',
          say: 'You got a knight. That’s 3 points…',
        },
        { move: 'bxc6', say: '…and I got a bishop. That’s 3 points too. Nobody won anything, so it was an even trade.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/pp1q1ppp/5n2/8/8/2N4P/PP3PP1/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'My knight guards my queen, so you’ll lose your rook if you take her. Do it anyway! Can you see why?',
          draw: 'red f6d7, green d1d7',
          move: 'Rxd7',
          say: 'My queen! That’s 9 points for you…',
        },
        { move: 'Nxd7', say: '…and only 5 for me. That’s a great trade. Points don’t win the game, but with more pieces it’s much easier.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5pp1/4p2p/3p4/8/7P/PP3PP1/3Q2K1 w - - 0 1',
      turns: [
        {
          ask: 'And now a terrible trade. Just this once, take my pawn with your queen. Another pawn of mine is guarding it.',
          draw: 'red e6d5, green d1d5',
          move: 'Qxd5',
          any: true,
          say: '1 point for you…',
        },
        { move: 'exd5', say: '…and 9 for me! So before your queen takes something, always look if it has a guard.' },
      ],
    },
    {
      part: 'help',
      fen: '6k1/1p3pp1/r3p2p/3n4/2B5/7P/5PP1/5RK1 w - - 0 1',
      turns: [
        {
          ask: 'Your bishop can take my rook or my knight. This time both of them have a guard, so I’ll take back. Which trade is good for you?',
          draw: 'gold a6, gold d5',
          hint: 'You’ll lose your bishop, that’s 3 points. What do you get for it each time?',
          hintDraw: 'gold a6, gold d5, red b7a6, red e6d5',
          move: 'Bxa6',
          say: 'Right! I take your bishop back, but you get 5 points and I only get 3.',
          sayDraw: 'red b7a6',
          wrong: { Bxd5: ['A bishop for a knight, 3 for 3. That’s only an even trade. You can do better.', 'exd5'] },
        },
      ],
    },
    {
      part: 'help',
      fen: 'r5k1/1p3pp1/2r4p/4b3/8/3N1Q1P/5PP1/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Your queen can take a rook, and your knight can take a bishop. A rook is worth more. But is it really the better choice?',
          draw: 'gold c6, gold e5',
          hint: 'Look who guards my two pieces. What would you lose each time?',
          hintDraw: 'gold c6, gold e5, red b7c6',
          move: 'Nxe5',
          say: 'Exactly. 3 points for nothing! For my rook, you would have paid with your queen.',
          wrong: { Qxc6: ['My pawn was guarding it. You got 5 points, and I get 9.', 'bxc6'] },
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: '5rk1/pp3ppp/8/8/1n6/1P2BP2/3N2PP/R5K1 b - - 0 1',
      turns: [
        { move: 'Nc2', say: 'Now I’m the one who attacks. My knight looks at your rook and at your bishop, and you can’t save both. What do you do?', sayDraw: 'red c2a1, red c2e3' },
        {
          hint: 'Save the bigger one. And maybe it can take something on its way.',
          hintDraw: 'gold a1',
          move: 'Rxa7',
          say: 'Your rook is safe, and it even took a pawn. I’ll get your bishop, but 3 points hurt less than 5.',
          safe: 'Good. A rook is worth more than a bishop, so you saved the right one. It could even have taken my pawn on a7.',
          wrong: { Bxa7: ['You saved your bishop, and you got a pawn. But now I take your rook, and that’s 5 points.', 'Nxa1'] },
        },
      ],
    },
    {
      part: 'help',
      fen: 'r5k1/ppp2ppp/2n5/4p3/8/5N1P/PPP2PP1/4R1K1 w - - 0 1',
      turns: [
        {
          ask: 'My knight guards my pawn on e5. If you take it, there’ll be a longer trade. Who can take there after your knight?',
          draw: 'gold e5, red c6e5',
          hint: 'Your rook is looking down the same line. So if I take your knight, you can take again.',
          hintDraw: 'gold e5, gold f3, gold e1',
          move: 'Nxe5',
          say: 'A pawn. 1 point for you.',
        },
        { move: 'Nxe5', say: 'I take your knight. 3 points for me. And now?' },
        {
          hint: 'Your rook was waiting for this.',
          hintDraw: 'gold e1, gold e5',
          move: 'Rxe5',
          say: 'And 3 more for you. That’s 4 points for you and 3 for me. Always count when all the taking is over.',
        },
      ],
    },
    {
      part: 'own',
      fen: '6k1/pp2qppp/2r5/2b5/8/1N1Q2P1/PP3PBP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'On your own now. You can take three different things here, and all of them have a guard. Only one of these trades is good. Which one?',
          hint: 'Look at my pawn on h7, my bishop on c5 and my rook on c6. What do you get, and what do you give?',
          hintDraw: 'gold h7, gold c5, gold c6',
          move: 'Bxc6',
          say: 'A bishop for a rook. When I take back, you’re 2 points ahead in this trade.',
          wrong: {
            'Qxh7+': ['1 point for you, and 9 for me. My king was guarding this pawn.', 'Kxh7'],
            Nxc5: ['3 for 3 is only an even trade. And now my rook has run away from your bishop.', 'Rxc5'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '3r4/3qP1k1/r4p1p/ppB1pPpP/1p2P1P1/8/P4K2/2RR4 b - - 0 33',
      turns: [
        { move: 'Qxe7', say: 'From a real game: my queen takes your pawn on e7. Now you can take something of mine. But what?' },
        {
          hint: 'You can take my queen or my rook. Which one is worth more?',
          hintDraw: 'gold e7, gold d8',
          move: 'Bxe7',
          say: 'My queen for one little pawn! She was greedy, and didn’t look who was guarding it.',
          wrong: { Rxd8: ['5 points for you, but my queen takes your rook. You could have had 9 points!', 'Qxd8'] },
        },
        { move: 'Rxd1', say: 'I take your rook. What now?' },
        {
          hint: 'Take back! Your other rook stands on the same row.',
          hintDraw: 'gold c1, gold d1',
          move: 'Rxd1',
          say: 'Rook for rook, that’s even. So in the end you won a whole queen for a pawn.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '2r4k/2r3p1/4Np1p/p5q1/3PQ3/P1p4P/1P4P1/5RK1 b - - 3 37',
      turns: [
        { move: 'Re7', say: 'Another real game. My rook attacks your knight, and your queen stands behind it. How do you answer?' },
        {
          hint: 'Your knight can jump. What’s the biggest thing it can take?',
          hintDraw: 'gold e6',
          move: 'Nxg5',
          say: 'Your knight takes my queen. But when it jumped away, it opened a line for my rook.',
          sayDraw: 'red e7e4',
          wrong: { Qg4: ['Your queen runs, but mine takes her. Your knight could have taken my queen first!', 'Qxg4'] },
        },
        { move: 'Rxe4', say: 'So I take your queen as well. 9 for 9, that’s even. Is it over?' },
        {
          hint: 'My rook is standing on e4 now. Who can reach it?',
          hintDraw: 'gold e4',
          move: 'Nxe4',
          say: 'Not yet! A queen and a rook for you, a queen for me. That’s 14 points against 9.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '2r3k1/pp1nbpp1/7p/4R3/3N4/1P1Q4/P4PPP/R1r3K1 w - - 1 21',
      turns: [
        { move: 'Rxc1', say: 'The last and longest one, with the black pieces. I’ve just taken your rook. You can take either of my rooks now. Which one?' },
        {
          hint: 'My rook on c1 attacks something too. What happens if you leave it there?',
          hintDraw: 'gold c1, red c1c8',
          move: 'Rxc1+',
          say: 'Rook for rook. And now your rook attacks my king, so I have to save him.',
          wrong: { Nxe5: ['You got a rook. But now I take your other rook too, and I attack your king.', 'Rxc8+'] },
        },
        { move: 'Qf1', say: 'My queen steps in between. She has a guard, my king. So what do you do?' },
        {
          hint: 'What’s my queen worth? And what’s your rook worth?',
          hintDraw: 'gold f1, gold c1',
          move: 'Rxf1+',
          say: 'Yes! I’ll take back, but a queen for a rook is a wonderful trade.',
          wrong: { Nxe5: ['You got a rook. But my queen takes yours, and you could have taken her!', 'Qxc1'] },
        },
        { move: 'Kxf1', say: 'I take your rook. Is there anything left for you?' },
        {
          hint: 'One of my rooks has been waiting there all the time.',
          hintDraw: 'gold e5',
          move: 'Nxe5',
          say: '19 points for you and 10 for me! Now you can count any trade: what do I get, and what do I give?',
        },
      ],
    },
  ],
}

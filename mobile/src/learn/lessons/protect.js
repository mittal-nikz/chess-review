export default {
  id: 'protect',
  version: 2,
  title: 'Guard your pieces',
  about: 'Under attack? Give it a friend',
  icon: 'r',
  topic: 'defence',
  miss: 'Your piece is still in danger. Who can guard it? Go back and look again.',
  remember: [
    'Attacked and alone? First look for a guard.',
    'The best guard does something else too, like a threat or castling.',
    'Against a smaller piece a guard doesn’t help. Then you have to run.',
  ],
  boards: [
    {
      part: 'see',
      fen: '3r2k1/5ppp/8/8/3N4/8/2P2PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'My rook attacks your knight, and nobody guards it. It could run away. But it can also stay, if it gets a friend. Push your pawn!',
          draw: 'red d8d4, green c2c3',
          move: 'c3',
          say: 'Now your pawn guards the knight. Does that really stop me? Let me take it and find out.',
        },
        { move: 'Rxd4', say: 'I have your knight…', sayDraw: 'green c3d4' },
        { ask: 'Take back!', move: 'cxd4', say: '…and you have my rook. That’s 5 points for 3. A guard is like a promise: if I take, you take back.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/1b3pp1/7p/8/4N3/8/6PP/R5K1 w - - 0 1',
      turns: [
        {
          ask: 'Now my bishop attacks your knight. A guard doesn’t have to stand close. Your rook can do the job from far away.',
          draw: 'red b7e4, green a1e1',
          move: 'Re1',
          say: 'Rooks, bishops and queens guard along their whole line. Just make sure that nothing stands in between.',
          sayDraw: 'green e1e4',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5p1p/6p1/3r4/3B4/7P/1P2KPP1/8 w - - 0 1',
      turns: [
        {
          ask: 'Only a few pieces are left, and your bishop is in danger. Who can guard it? Your king! Walk him over.',
          draw: 'red d5d4, green e2d3',
          move: 'Kd3',
          say: 'If my rook takes your bishop now, your king takes my rook. Late in the game, he’s a very good guard.',
          also: { Ke3: 'That works too. If my rook takes your bishop now, your king takes my rook.' },
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/pp4pp/5p2/4N3/8/8/PP3PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'This time a little pawn attacks your knight. Be careless for once: guard the knight with your own pawn, and watch.',
          draw: 'red f6e5, green f2f4',
          move: 'f4',
          any: true,
          say: 'So your knight has a guard. But do I care?',
        },
        { move: 'fxe5', say: 'Not at all. I take it.', sayDraw: 'green f4e5' },
        {
          ask: 'You take back.',
          move: 'fxe5',
          any: true,
          say: 'A pawn for you, a knight for me. Against a smaller piece a guard doesn’t help. Then you have to run.',
        },
      ],
    },
    {
      part: 'help',
      fen: '6k1/pp3ppp/8/3q4/2N1N3/8/PP1P1PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'My queen attacks both your knights, and you have only one move. Is there a piece that can guard them both?',
          draw: 'gold c4, gold e4',
          hint: 'Which of your pieces guards to the left and to the right at the same time? It’s a small one.',
          hintDraw: 'gold c4, gold e4, gold d2',
          move: 'd3',
          say: 'One small pawn, and two knights are safe. If my queen takes one of them, she’s gone.',
          sayDraw: 'green d3c4, green d3e4',
          wrong: {
            Nc3: ['You save one knight and attack my queen. But she takes the other one, and she’s safe.', 'Qxc4'],
            Ne3: ['You save one knight and attack my queen. But she takes the other one, and she’s safe.', 'Qxe4'],
          },
          miss: 'One of your knights is still in danger. Can one move guard both?',
        },
      ],
    },
    {
      part: 'help',
      fen: '3r1rk1/1p3ppp/p1p1bn2/8/2PB4/1P6/P4PPP/R3KB1R w KQ - 0 1',
      turns: [
        {
          ask: 'My rook attacks your bishop on d4. One single move guards it, and does two more good things. Which one?',
          draw: 'red d8d4',
          hint: 'Your king is still in the middle, and your rook is asleep in the corner.',
          hintDraw: 'gold e1, gold a1',
          move: 'O-O-O',
          say: 'Your rook is awake and guards the bishop, and your king has left the middle. The best guards do something else too.',
          sayDraw: 'green d1d4',
          also: { Rd1: 'Good, that guards it. Castling to the left does the same, and brings your king into safety too.' },
          safe: 'Good, your bishop is out of danger. But castling to the left would have guarded it, and hidden your king as well.',
          wrong: { Be2: ['A good move on another day. But nobody guards your bishop on d4.', 'Rxd4'] },
        },
      ],
    },
    {
      part: 'help',
      fen: '2bq1rk1/pp3ppp/8/6N1/8/5Q2/PP3PPP/4R1K1 w - - 0 1',
      turns: [
        {
          ask: 'Now my queen attacks your knight. Can your queen guard it, and threaten something big at the same time?',
          draw: 'red d8g5',
          hint: 'Your knight already looks at h7, next to my king. From where can your queen see both your knight and h7?',
          hintDraw: 'gold g5, gold h7',
          move: 'Qh5',
          say: 'Your knight has a guard, and you want checkmate on h7! I have to stop that first.',
          sayDraw: 'green h5h7, green g5h7',
          safe: 'Good, your knight is safe. With your queen on h5, you could have guarded it and threatened checkmate on h7.',
          wrong: {
            Nxh7: ['My king takes your knight. A whole knight for one pawn is a bad deal.', 'Kxh7'],
            Rd1: ['You attack my queen, but she takes your knight, and she’s safe again.', 'Qxg5'],
          },
        },
      ],
    },
    {
      part: 'help',
      fen: '5rk1/pp3ppp/1q6/8/3N4/1P6/P3QPPP/2B3K1 w - - 0 1',
      turns: [
        {
          ask: 'My queen attacks your knight. Your bishop can guard it from b2 or from e3. One of them is a little better. Which one?',
          draw: 'gold b2, gold e3',
          hint: 'Look past your knight. Who stands at the end of the line?',
          hintDraw: 'gold d4, gold b6',
          move: 'Be3',
          say: 'From here your bishop looks through your knight at my queen. As soon as the knight jumps away, she’s in danger.',
          sayDraw: 'green e3b6',
          also: { Bb2: 'That’s a good guard too. But from e3 your bishop would also look at my queen, right through your knight.' },
          safe: 'Good, your knight is safe. With your bishop on e3, you would also have looked at my queen, right through your knight.',
          wrong: { Ba3: ['You attack my rook, but I simply take your knight.', 'Qxd4'] },
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: '3r1k2/pp3ppp/8/6B1/8/7P/PP3PP1/6K1 b - - 0 1',
      open: 'Now it’s my turn to be in trouble. Your bishop attacks my rook. Watch what I do about it.',
      openDraw: 'gold g5, gold d8',
      turns: [
        { move: 'Ke8', say: 'My king steps next to my rook and guards it. So now it’s safe, isn’t it?' },
        {
          hint: 'What is your bishop worth, and what is my rook worth?',
          hintDraw: 'gold g5, gold d8',
          move: 'Bxd8',
          say: 'No, it isn’t! Your bishop is worth less than my rook, so you’re happy to trade.',
        },
        { move: 'Kxd8', say: 'I get 3 points, and you got 5. My rook should have run away. A guard only helps against pieces of the same size, or bigger ones.' },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r1bqk2r/p1pp1ppp/2p2n2/8/1b1QP3/2N5/PPP2PPP/R1B1KB1R b KQkq - 1 7',
      turns: [
        {
          ask: 'Real games now, and you’re on your own. You have the black pieces, and my queen attacks your bishop. What do you do?',
          hint: 'If your bishop runs to a5, my queen gives check on e5 and attacks it again. Who can guard it where it is?',
          hintDraw: 'gold b4, red e5',
          move: 'Qe7',
          say: 'Your queen guards the bishop, and she covers e5 too, where I wanted to give check. One move, two jobs.',
          also: {
            c5: 'Good! Your pawn guards the bishop, and it chases my queen away.',
            Rb8: 'Good. Your rook guards the bishop from behind, along the open line.',
          },
          safe: 'Good, your bishop is safe for now. Your queen on e7 would have guarded it, and stopped my check on e5 too.',
          wrong: {
            Ba5: ['That looks safe. But my queen gives check, and she attacks your bishop again.', 'Qe5+'],
            'O-O': ['Your king is safe now, but your bishop isn’t.', 'Qxb4'],
            Nxe4: ['You get a pawn, and I get your bishop.', 'Qxb4'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '8/5k2/8/p4r1p/PpP5/1P1p4/5R1P/5K2 b - - 0 59',
      turns: [
        {
          ask: 'You’re Black again. Our rooks look at each other, and nobody guards yours. You could trade them. Or is there something better?',
          hint: 'After a trade, my king takes back and walks to your pawn on d3. Who can guard your rook instead?',
          hintDraw: 'gold f5, gold f7',
          move: 'Ke6',
          say: 'Your king is the guard! If I take your rook now, he takes back, and he’s close to your pawn on d3.',
          also: {
            Kg6: 'Your king is the guard! If I take your rook now, he takes back, and he’s close to your pawn on d3.',
            Kf6: 'Your king is the guard! If I take your rook now, he takes back, and he’s close to your pawn on d3.',
          },
          wrong: {
            'Rxf2+': ['My king takes back, and then he eats your pawn on d3. That ending is lost for you.', 'Kxf2'],
            Kg7: ['Your king went the wrong way. Your rook is still alone.', 'Rxf5'],
            d2: ['A brave pawn, but I take your rook, and that’s check.', 'Rxf5+'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '3q1r1k/rpp3p1/p6p/4Q2b/2Np1nPn/1BPP1N1P/PP3P1K/3R1R2 w - - 1 24',
      turns: [
        {
          ask: 'You’re White now. My knight on h4 wants to take yours on f3. That would be check, and your queen would be next! How do you stop it?',
          hint: 'Nobody guards your knight on f3. Which piece can jump back and help?',
          hintDraw: 'gold f3, gold c4',
          move: 'Ncd2',
          say: 'One knight guards the other. If I take on f3 now, you simply take back.',
          sayDraw: 'green d2f3',
          wrong: {
            Nxh4: ['My queen takes back, and now she stands right in front of your king. You can’t stop all my pieces any more.', 'Qxh4'],
            gxh5: ['You get a bishop. But I take on f3 with check, and then I take your queen.', 'Nxf3+'],
          },
          miss: 'My knight still wants to take on f3. Who can guard that square?',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r1b1kb1r/ppppqppp/5n2/4N3/2Pn4/2N3P1/PP1PPP1P/R1BQKB1R w KQkq - 1 6',
      turns: [
        {
          ask: 'The last one, and it’s a dangerous one. My queen attacks your knight on e5. Does it run, or does it stay?',
          hint: 'My knight on d4 would love to jump to f3. Your king has no room to run! Which of your pieces is guarding f3?',
          hintDraw: 'gold d4, red f3',
          move: 'f4',
          say: 'It stays! Your knight was guarding f3, and if it leaves, I give checkmate there. So before you run, ask: who can guard it?',
          wrong: {
            Nf3: ['My knight takes it, and that’s checkmate! Your pawn on e2 can’t take back, because my queen looks at your king behind it.', 'Nxf3#'],
            Nd3: ['Now nobody guards f3, and that’s checkmate! Your king can’t move at all.', 'Nf3#'],
            d3: ['Your bishop can come out now, but your knight still has no guard.', 'Qxe5'],
            e3: ['You attack my knight, but I take yours first.', 'Qxe5'],
          },
        },
      ],
    },
  ],
}

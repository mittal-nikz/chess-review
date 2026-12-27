export default {
  id: 'escape',
  version: 2,
  title: 'Run to safety',
  about: 'Where is your piece really safe?',
  icon: 'n',
  topic: 'defence',
  miss: 'There’s a better square. Look at each one: what can I do after that?',
  remember: [
    'Look at every square: which of my pieces could take you there?',
    'The best square gives a check, takes something or makes a threat.',
    'Before your piece leaves, ask what it was guarding.',
  ],
  boards: [
    {
      part: 'see',
      fen: '2r3k1/6pp/4bp2/1p2N3/8/3P4/5PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'My pawn attacks your knight, so a guard won’t help. It has to run. But I’m watching all the red squares! Only one is left.',
          draw: 'red c4, red c6, red d7, red f7, red g4, red g6, green e5f3',
          move: 'Nf3',
          say: 'Safe! Looking at every square takes a few seconds, and it saves you a whole knight.',
        },
      ],
    },
    {
      part: 'see',
      fen: '4n1k1/1p3ppp/p7/1B6/8/8/PP3PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'My pawn attacks your bishop. If it has to go anyway, it can take something on its way. Who stands on e8, all alone?',
          draw: 'red a6b5, gold e8, green b5e8',
          move: 'Bxe8',
          say: 'Your bishop is safe, and you won a knight. So when you have to run, look for captures first.',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/pp4p1/2r2p1p/4p3/3R1B2/8/PP3PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'My pawn attacks your rook and your bishop. You can only move one of them. So run with a check!',
          draw: 'red e5d4, red e5f4, green d4d8',
          move: 'Rd8+',
          say: 'Your rook is safe, and I have no time to take your bishop.',
        },
        { move: 'Kf7', say: 'My king has to move first.', sayDraw: 'green f4e3' },
        { ask: 'So now you can save your bishop too.', move: 'Be3', say: 'Both are safe! I always have to answer a check first, so you won an extra move.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/p7/1pp5/2B5/8/PPP2PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'My pawn attacks your bishop. Be careless for once, and go back one step to b3. None of my pieces attacks that square, right?',
          draw: 'red b5c4, green c4b3',
          move: 'Bb3',
          any: true,
          say: 'Right, none of them does. But did you think about my next move?',
        },
        { move: 'c4', say: 'Now your bishop is stuck between my pawns and yours. A safe square also needs a way out!', sayDraw: 'red c4b3' },
      ],
    },
    {
      part: 'help',
      fen: '2b2rk1/ppq2ppp/8/4p3/3N4/8/PP2QPPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'My pawn attacks your knight. A few squares are safe. But from one of them, your knight attacks something big. Which one?',
          draw: 'red e5d4',
          hint: 'My queen stands on c7. From which safe square would your knight attack her?',
          hintDraw: 'gold c7, gold d4',
          move: 'Nb5',
          say: 'You run away and attack my queen, all in one move! Now I’m the one who has to run.',
          sayDraw: 'green b5c7',
          safe: 'Good, that square is safe. But from b5 your knight would have attacked my queen, and then I would have had to run.',
          wrong: {
            Nf5: ['My bishop looks along that diagonal, all the way from c8.', 'Bxf5'],
            Ne6: ['You attack my queen and my rook, but my bishop guards that square.', 'Bxe6'],
          },
          miss: 'Your knight can do more than just hide. Can it attack my queen from a safe square?',
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: 'r5k1/pp3ppp/8/3n4/2P5/6B1/PP3PPP/3R2K1 b - - 0 1',
      open: 'Now I’m the one who has to run. Your pawn attacks my knight. Watch where I go.',
      openDraw: 'gold d5, red c4d5',
      turns: [
        { move: 'Nc7', say: 'I go home to c7, far away from your pawn. Did I look at every line?' },
        {
          hint: 'One of your pieces looks at c7 from the other side of the board.',
          hintDraw: 'gold c7',
          move: 'Bxc7',
          say: 'I didn’t. Your bishop on g3 was watching c7 all the time. Pieces that stand far away are easy to forget.',
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: '8/7R/1r2p1k1/3n4/1p1N4/1P1K4/2P2P2/8 w - - 7 58',
      turns: [
        {
          ask: 'A real game. My king attacks your rook. It has many squares, but not all of them are good. Watch my knight!',
          draw: 'red g6h7, gold d5',
          hint: 'My knight can jump to f4 with check. What else would it attack from there?',
          hintDraw: 'gold d5, red f4',
          move: 'Rd7',
          say: 'A very good square. Your rook is safe there, and it attacks my knight.',
          sayDraw: 'green d7d5',
          also: { Rh4: 'Very good. Your rook is safe, and it covers f4, so my knight can’t give check there.' },
          safe: 'Good, your rook is safe, and my knight can’t attack it together with your king.',
          wrong: {
            Rh3: ['That looks far away and safe. But my knight gives check, and it attacks your rook too.', 'Nf4+'],
            Re7: ['My knight guards e7, so it takes your rook.', 'Nxe7'],
          },
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: '3r1bkr/pp4p1/7p/2p5/3Np1b1/2P5/PP3PPP/R1B1K2R w KQ - 0 16',
      turns: [
        {
          ask: 'My pawn attacks your knight. But your knight is also a wall, because my rook stands behind it. Where should it go?',
          draw: 'red c5d4, gold d8',
          hint: 'When your knight leaves, my rook can come to d1 with check, and my bishop guards it there. Can your knight stop that?',
          hintDraw: 'red d8d1, red g4d1',
          move: 'Ne2',
          say: 'Right. Your knight is safe, and it stands in my bishop’s way. So my rook has no guard on d1 any more.',
          sayDraw: 'gold d1',
          also: { h3: 'Good too! You attack my bishop in return. If I take your knight, you take my bishop.' },
          wrong: {
            Nc2: ['Your knight is safe, but your king isn’t. My bishop guards d1, so that’s checkmate.', 'Rd1#'],
            Nb3: ['Your knight got away, but your king didn’t. That’s checkmate.', 'Rd1#'],
            Nf5: ['Your knight is gone from the column, so my rook comes in. That’s checkmate.', 'Rd1#'],
          },
          miss: 'Your king is still in danger on d1. Can your knight run and help him too?',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'rnb1k1nr/1ppp1ppp/2q1p3/p3P3/1B1P4/1P3N2/P1P1QPPP/R3KB1R w KQkq - 0 13',
      turns: [
        {
          ask: 'From here on, you’re on your own. My pawn attacks your bishop on b4. Which square is really safe, even after my next move?',
          hint: 'My queen would love to jump to c3. What would she attack from there?',
          hintDraw: 'red c3',
          move: 'Bd2',
          say: 'Very good. Your bishop is safe, and it covers c3. So my queen can’t come in with check.',
          also: { d5: 'Strong! Your pawn attacks my queen, so I have no time to take your bishop.' },
          wrong: {
            Ba3: ['I can’t take it there. But now my queen gives check, and your rook in the corner is next.', 'Qc3+'],
            Bc3: ['My queen looks at c3. She takes your bishop, and it’s check.', 'Qxc3+'],
            Bxa5: ['You get a pawn, but my rook takes your bishop.', 'Rxa5'],
          },
          miss: 'Your bishop needs a better place. Watch the square c3, my queen wants to go there.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '8/p7/bp4pp/8/4kP1P/P2p2P1/1P1R1K2/3Br3 b - - 2 36',
      turns: [
        {
          ask: 'You have the black pieces. My king attacks your rook. Far away, or close by? Where is it really safe?',
          hint: 'My bishop would love to give check on f3 and attack something behind your king. And your king can be a guard.',
          hintDraw: 'gold e4, red d1f3',
          move: 'Re3',
          say: 'Close by, next to your king! He guards it there, and your rook guards your pawn on d3.',
          sayDraw: 'green e3d3',
          wrong: {
            Rh1: ['Far away isn’t always safe. My bishop gives check, and it attacks your rook behind your king.', 'Bf3+'],
            Rg1: ['My king is still right next to it, so he takes it.', 'Kxg1'],
            'Re2+': ['A check, but my bishop guards that square and takes your rook.', 'Bxe2'],
            Rxd1: ['You get a bishop, and I get your rook. Small takes big is good, but not the other way round.', 'Rxd1'],
          },
          miss: 'Your rook needs a safer place. Is there a square where your king guards it?',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '6k1/R4pp1/4p2p/3pP3/4nP2/2R5/1r4PP/6K1 w - - 6 37',
      turns: [
        {
          ask: 'You’re White. My knight attacks your rook on c3. Two rooks on the seventh row look like a dream. Do you go there?',
          hint: 'If both your rooks are far away, who watches your first row? Find a move that gives me no time.',
          hintDraw: 'gold c3, red b2b1',
          move: 'Rc8+',
          say: 'You run with a check! My king has to move, and now you have time to make a way out for yours.',
          wrong: {
            Rcc7: ['It’s a nice dream, but now nobody watches your first row. Checkmate is next.', 'Rb1+'],
            Rxf7: ['You take a pawn, and leave your first row alone. Checkmate is next.', 'Rb1+'],
            Rb3: ['You attack my rook, but it attacks yours too, and it’s my turn.', 'Rxb3'],
          },
          miss: 'You can do better. Think of your first row, and look for a check.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '3k3r/1R4p1/p1n5/3P4/7p/P6P/1P4P1/6K1 b - - 0 29',
      turns: [
        {
          ask: 'You’re Black again, and my pawn attacks your knight. Only one square is really good. Which one?',
          hint: 'My rook wants to give check on b8. And who stands at the other end of that row?',
          hintDraw: 'red b8, gold h8',
          move: 'Ne7',
          say: 'That’s the one! If my rook gives check on b8, your knight can step in between, and your rook in the corner is safe.',
          wrong: {
            Nd4: ['I give check, your king has to move, and then I take your rook in the corner.', 'Rb8+'],
            Ne5: ['Your knight is safe, but your rook isn’t. After this check, I take it.', 'Rb8+'],
            Na5: ['You attack my rook, but it runs with a check. And then it takes yours in the corner.', 'Rb8+'],
          },
          miss: 'Think about my check on b8. Your king and your rook stand in the same row.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r2qkb1r/ppp2ppp/3p4/4p3/2BnPPn1/3P4/PPP2QPP/RNB2RK1 w kq - 3 9',
      turns: [
        {
          ask: 'The last one, and the hardest. You’re White. My knight on g4 attacks your queen, and only one square is good for her. Which one?',
          hint: 'I have a second knight, on d4. Where could it give check?',
          hintDraw: 'gold d4',
          move: 'Qe1',
          say: 'You found it! From e1 she covers e2, so my other knight has no good check. First look at my next jump, and then run.',
          wrong: {
            Qg3: ['She looks strong there. But my other knight gives check, and attacks her too.', 'Ne2+'],
            Qxd4: ['You get a knight, but my pawn takes your queen.', 'exd4'],
            Qe2: ['My knight on d4 was watching that square. It takes her, and it’s check.', 'Nxe2+'],
          },
          miss: 'She’s not happy there. Think about both my knights, and about the square e2.',
        },
      ],
    },
  ],
}

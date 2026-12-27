// Finding the one move that ends the game, with every kind of piece.
export default {
  id: 'matein1',
  version: 2,
  title: 'Checkmate in one',
  about: 'One move, and it’s over',
  icon: 'q',
  topic: 'mate1',
  miss: 'That isn’t checkmate yet. Go through all your checks, one after the other.',
  remember: [
    'Look at every check you have, even the strange ones. It only takes a few seconds.',
    'For each check ask: can he run, can he block, can he take? Three times no is checkmate.',
    'Before your own move, look for my checks in the same way.',
  ],
  boards: [
    {
      part: 'see',
      fen: '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
      turns: [
        { move: 'Qd8#', ask: 'My king hides behind his three pawns. But they also lock him in. Give a check on the last row!', draw: 'green d1d8', say: 'Can I run? No. Can I block? No. Can I take your queen? No. That’s checkmate.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5pp1/7p/8/8/8/5PPP/3Q2K1 w - - 0 1',
      open: 'Here one pawn has moved. If you check me on d8 now, I just step to h7. So a check isn’t enough. Always look for the way out.',
      openDraw: 'gold h7, red d1d8',
    },
    {
      part: 'see',
      fen: '6k1/5p1p/5PpQ/8/8/8/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Qg7#', ask: 'Now go right next to my king. Your pawn on f6 guards that square.', draw: 'green h6g7, gold f6g7', say: 'Checkmate. A queen next to the king is deadly when somebody guards her.' },
      ],
    },
    {
      part: 'see',
      real: true,
      me: 'w',
      fen: '8/8/R5k1/6p1/8/6PK/8/1r6 b - - 17 65',
      turns: [
        { move: 'Kh5', say: 'Your rook checked me, and I came forward.' },
        { move: 'g4#', ask: 'Even a small pawn can end the game. Look where my king went.', draw: 'green g3g4', say: 'Checkmate with a pawn! Your rook takes the row behind me, and your king and pawn do the rest.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: '5r1k/1p2r1bp/p1p5/3p3Q/PP1PnP2/4P3/2B2P1P/5K2 b - - 0 40',
      turns: [
        { move: 'Nd6', say: 'My knight goes away from e4.' },
        { move: 'Qxh7#', ask: 'A line has just opened. For whom?', draw: 'gold c2, gold h5', hint: 'Your bishop on c2 now sees all the way to h7.', say: 'Checkmate. When I move a piece away, look at what it was hiding.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: 'r3r1k1/pp1q2pp/5p2/3p4/3n2Q1/3P4/PP3PPP/R1B1R1K1 w - - 2 18',
      turns: [
        { move: 'Qxd7', say: 'You have the black pieces now. I take your queen, and of course you take mine back. Or not?' },
        { move: 'Rxe1#', ask: 'What’s better than taking back?', draw: 'gold e8, gold e1', hint: 'My queen has left. Who still guards my first row?', say: 'Checkmate. Even when your queen is gone, look at your checks first.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: '2kr3r/Qpbn1ppp/3q1p2/5B2/8/4Bb1P/PP3PP1/R4RK1 w - - 0 18',
      turns: [
        { move: 'gxf3', say: 'I take your bishop. Now you’re Black, and it’s your move.' },
        { move: 'Qh2#', ask: 'What did I open with that?', draw: 'gold d6, gold c7', hint: 'Your queen and your bishop stand on the same diagonal.', say: 'Checkmate. I was busy counting pieces and forgot my king.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: '1r2r1k1/3R1p1p/1p3p2/p2p1P2/2n5/6RP/3B2P1/6K1 b - - 3 37',
      turns: [
        { move: 'Kf8', say: 'Your rook checked me on the g-file, so I step aside.' },
        { move: 'Bh6#', ask: 'Which squares can my king still go to? Close the last door.', draw: 'gold f8, gold g3', hint: 'Your two rooks take the g-file and the seventh row. Who gives the check?', say: 'Checkmate with a bishop. Your rooks held my king, and the bishop said goodnight.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '2k1r3/ppp2ppp/3r1p2/8/3P1B1N/3b3P/qP3PB1/2Q3KR b - - 1 19',
      turns: [
        { move: 'Rde6', say: 'I move my rook away from your bishop.' },
        { move: 'Qxc7#', ask: 'Your turn.', hint: 'Your queen looks down the c-file, and your bishop sees the same square.', say: 'Checkmate. My rook left the only square that mattered.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '8/8/1Q6/8/2p5/k1Pb4/3Kp3/8 w - - 13 78',
      turns: [
        { move: 'Kc1', say: 'My king stops your pawn. Or does he?' },
        { move: 'e1=Q#', ask: 'You’re Black. What do you see?', hint: 'A pawn can give checkmate too, on its last square.', say: 'Checkmate with a brand new queen! Your king and bishop took all my squares.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '3R4/2n3pk/ppp1P1b1/3p2K1/3P2PP/P1P5/8/8 w - - 1 39',
      turns: [
        { move: 'e7', say: 'My pawn wants to become a queen. You can’t stop it any more!' },
        { move: 'Ne6#', ask: 'Do you have to?', hint: 'My king went very far forward. Count his free squares.', say: 'Checkmate. While I was dreaming of a queen, your knight caught my king.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '2r5/pkpQNp2/1p1P3p/2r4q/2P1p2p/5nP1/PP3PK1/R4R2 b - - 1 29',
      turns: [
        { move: 'hxg3', say: 'I take your pawn and threaten checkmate on h2. I’m so close!' },
        { move: 'Qxc8#', ask: 'Are you closer?', hint: 'You have a check that takes something. Who guards your queen there?', say: 'Checkmate. You were one move faster. In chess that’s all you need.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'r3kbnr/pp3p2/4p1p1/2ppP1B1/3Qb1PP/NP5q/P3BK2/R4R2 b kq - 0 16',
      turns: [
        { move: 'cxd4', say: 'I take your queen! What can you still do?' },
        { move: 'Bb5#', ask: 'Well?', hint: 'My king never castled. Your bishop on g5 covers two of his squares. What about the other bishop?', say: 'Checkmate with two bishops, and without a queen. Never give up before you’ve looked at every check!' },
      ],
    },
  ],
}

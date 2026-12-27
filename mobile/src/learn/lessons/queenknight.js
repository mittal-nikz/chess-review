// Queen and knight together near the king.
export default {
  id: 'queenknight',
  version: 2,
  title: 'Queen and knight',
  about: 'The best pair in an attack',
  icon: 'q',
  topic: 'attack',
  miss: 'My king gets away. Where can your queen go so that your knight guards her?',
  remember: [
    'A knight on g5 looks at h7 and f7. A knight on f5 looks at g7. Your queen goes there.',
    'The knight can also take away the squares he would run to.',
    'Is an enemy knight near your king? Then watch your h2 or h7 very closely.',
  ],
  boards: [
    {
      part: 'see',
      fen: '5rk1/5ppp/8/6N1/8/3Q4/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Qxh7#', ask: 'A queen can do what a knight can’t, and a knight what a queen can’t. Together they see everything. Go to h7!', draw: 'green d3h7, gold g5h7', say: 'Checkmate. Your knight guards your queen, and my own rook takes the last way out.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/8/6N1/8/3Q4/5PPP/6K1 w - - 0 1',
      open: 'Without my rook on f8, my king could run that way. So before you take on h7, always look at f8.',
      openDraw: 'gold f8, red d3h7',
    },
    {
      part: 'see',
      fen: '6k1/5ppp/8/5N2/8/6Q1/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Qxg7#', ask: 'Another good home for a knight is f5. From there it looks at g7.', draw: 'green g3g7, gold f5g7', say: 'Checkmate. Two squares to remember for your knight: g5 and f5.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: 'r1b2rk1/4qppB/p1n2n1p/3pp1N1/3P4/P1P3P1/2QN1PP1/R3K2R b KQ - 1 17',
      turns: [
        { move: 'Nxh7', say: 'You put a bishop on h7, and I took it with my knight. A free piece!' },
        { move: 'Qxh7#', ask: 'Was it free? My knight has just left f6.', draw: 'gold g5, gold c2', hint: 'What did my knight guard on f6? It guards nothing on h7.', say: 'Checkmate. You gave the bishop to pull my best defender to a bad square.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: 'r3k3/ppp3p1/7p/4qp2/2Qp2n1/8/PPP3PP/RNB2RK1 w q - 0 17',
      turns: [
        { move: 'Bd2', say: 'I bring out my bishop. You have the black pieces.' },
        { move: 'Qxh2#', ask: 'Where does your knight want to help?', draw: 'gold g4, gold e5', hint: 'It’s the first board turned around. Which pawn next to my king do you both see?', say: 'Checkmate. A knight on g4 is just as dangerous for me as one on g5 is for you.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: 'r2q1rk1/pbp2ppp/1pn1p3/6N1/3PN3/2PQ4/PP3PPP/R3R1K1 b - - 0 14',
      turns: [
        { move: 'Ne5', say: 'My knight attacks your queen.' },
        {
          move: 'Nf6+',
          ask: 'Your knight on g5 and your queen look at h7. But your other knight is in the way.',
          draw: 'gold d3h7, gold e4',
          hint: 'Move it away with a check, so that I have no time to take your queen.',
          say: 'Check! I have to do something about that knight.',
        },
        { move: 'gxf6', say: 'I take it.' },
        { move: 'Qxh7#', ask: 'Now the road is open.', hint: 'The first board again.', say: 'Checkmate. You gave one knight, and the other one stayed to help.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '1r4k1/2q2ppp/8/p2pNp2/Q2Pn3/2b1P3/P3NPPP/5RK1 b - - 1 20',
      turns: [
        { move: 'Rb4', say: 'My rook attacks your queen. She has to run.' },
        { move: 'Qe8#', ask: 'Where to?', hint: 'My rook has just left the last row.', say: 'Checkmate. She ran to the best square on the board.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '6k1/1p3pb1/p5pp/2pq4/3r3n/8/PPB1QPPP/2BR2K1 w - - 2 26',
      turns: [
        { move: 'Rxd4', say: 'I take your rook.' },
        { move: 'Qxg2#', ask: 'You’re Black. What’s your answer?', hint: 'Which square near my king does your knight on h4 see?', say: 'Checkmate. Before I take something, I should look at your checks.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '5bk1/Q6p/3p2p1/3Pp1N1/8/2p1PqP1/1r3P1P/5RK1 b - - 1 32',
      turns: [
        { move: 'Qf6', say: 'My queen comes home and attacks your knight.' },
        { move: 'Qxh7#', ask: 'What do you do about it?', hint: 'Your queen is far away on a7. But look along her row, all the way to the end.', say: 'Checkmate. She came from the other side of the board, and your knight was already waiting for her.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: 'r6k/1pp3p1/2n5/p2P3p/P1Q2n1P/N1P2P1q/1P5N/4r1RK w - - 0 31',
      turns: [
        { move: 'Rxe1', say: 'I take your rook, and your queen can’t take on h2 because my king guards it.' },
        { move: 'Qg2#', ask: 'What else is there?', hint: 'Your knight on f4 guards another square next to my king.', say: 'Checkmate. My rook left g1, and with it went the guard of g2.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '2r2rk1/ppq1nppp/2n1p3/4P1N1/4N3/8/PPQ2PPP/R4RK1 b - - 6 18',
      turns: [
        { move: 'Nxe5', say: 'I take your pawn. Our queens look at each other, so be careful.' },
        { move: 'Nf6+', ask: 'The last one. How do you win?', hint: 'Your queen could reach h7. Which piece is in her way, and can it leave with check?', say: 'Check, and your queen’s road is open.' },
        { move: 'gxf6', say: 'I take your knight.' },
        { move: 'Qxh7#', ask: 'And now?', hint: 'Your other knight is ready.', say: 'Checkmate. Queen and knight, the best pair in chess.' },
      ],
    },
  ],
}

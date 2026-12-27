// Queen and bishop on one line, pointing at the king.
export default {
  id: 'queenbishop',
  version: 2,
  title: 'Queen and bishop',
  about: 'Together on one line',
  icon: 'q',
  topic: 'attack',
  miss: 'That lets my king breathe. Which line do your queen and your bishop share?',
  remember: [
    'Put your queen in front and your bishop behind her, looking at h7 or g7.',
    'Often a knight on f6 guards h7. Take it or chase it away first.',
    'Do his queen and bishop look at your king? Close the line with a pawn in time.',
  ],
  boards: [
    {
      part: 'see',
      fen: 'r4rk1/5ppp/8/8/8/3Q4/2B2PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Qxh7#', ask: 'Your queen and your bishop stand on one line, and h7 is at the end of it. The queen goes first.', draw: 'green d3h7, gold c2d3', say: 'Checkmate. The bishop guards your queen from far away.' },
      ],
    },
    {
      part: 'see',
      fen: 'r4rk1/5ppp/8/8/4B3/3Q4/5PPP/6K1 w - - 0 1',
      open: 'Here the bishop stands in front. If it takes on h7, that’s only a check: my king goes to the corner. So the queen should be in front.',
      openDraw: 'red e4h7, gold d3',
    },
    {
      part: 'see',
      fen: 'r4rk1/5ppp/8/8/3Q4/2B5/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Qxg7#', ask: 'There’s a second line, the long diagonal. It ends at g7.', draw: 'green d4g7, gold c3d4', say: 'Checkmate again. Two lines, two pawns: h7 and g7. Always look at both.' },
      ],
    },
    {
      part: 'see',
      fen: 'r4rk1/5ppp/5n2/6B1/8/3Q4/2B2PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Bxf6', ask: 'Now my knight guards h7. So take that guard away first.', draw: 'green g5f6, red f6h7', say: 'If I don’t take back, you mate me at once.' },
        { move: 'gxf6', say: 'And if I do…' },
        { move: 'Qxh7#', ask: '…nobody guards h7.', draw: 'green d3h7', say: 'Checkmate. You have two bishops here, and each one did its job.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: 'r2q1rk1/pp2bpp1/2n4p/3pP3/2nP2b1/P1NQ1N2/1PB3PP/R1B2RK1 b - - 2 15',
      turns: [
        { move: 'Bxf3', say: 'I take your knight. You’ll take back now, I guess.' },
        { move: 'Qh7#', ask: 'Look at your queen first. Who stands behind her?', draw: 'gold d3, gold c2', hint: 'Follow the line that she shares with your bishop. My knight isn’t on f6 to guard the end of it.', say: 'Checkmate. When my knight isn’t on f6, look at h7 before you do anything else.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: 'r3r1k1/1bpn1ppp/pp2p3/8/P1B1N3/3P2Pq/1PP1QP1P/R3R1K1 w - - 1 17',
      turns: [
        { move: 'Ng5', say: 'My knight attacks your queen. You have the black pieces.' },
        { move: 'Qg2#', ask: 'My knight left the middle. What was it hiding?', draw: 'gold b7, gold h3', hint: 'Your bishop on b7 looks across the whole board. Where does its line meet your queen?', say: 'Checkmate. A bishop in its corner can be the most dangerous piece of all.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: '1rq2r1k/3b1p1p/1p1p1n1B/p1p1p1Q1/P1P1P3/2PP1P2/4KP1P/R4B2 b - - 3 18',
      turns: [
        { move: 'Ng8', say: 'My knight goes back to protect my king and attacks your bishop.' },
        { move: 'Qg7#', ask: 'Does it protect him?', draw: 'gold h6, gold g5', hint: 'Your bishop on h6 guards a square right next to my king.', say: 'Checkmate. The bishop guards your queen, and my knight took my king’s last square.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'rnbqr1k1/1pp1bppp/p2p1n2/8/1PPQN3/4PN2/PB3PPP/R3KB1R b KQ - 4 9',
      turns: [
        { move: 'Nxe4', say: 'I take your knight. Now your queen is attacked too.' },
        { move: 'Qxg7#', ask: 'What do you play?', hint: 'My knight has left f6. Which line is open now?', say: 'Checkmate after ten moves. My knight was the lock on that door.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '6k1/1b4pp/p1q1p3/1pP1P3/6Q1/PBp3rP/5P2/2R2RK1 w - - 2 30',
      turns: [
        { move: 'Qxg3', say: 'You checked me with your rook, and I took it with my queen.' },
        { move: 'Qh1#', ask: 'Was that a mistake of yours?', hint: 'Your queen and your bishop share a long line. Where does it end?', say: 'Checkmate in the corner. You gave me the rook to keep my queen busy.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'r4rk1/2q2p1p/p1pb1BpQ/2ppR3/8/3P1b2/PPP2PPP/RN4K1 b - - 1 16',
      turns: [
        { move: 'Bxe5', say: 'I take your rook. Now my bishop looks at yours.' },
        { move: 'Qg7#', ask: 'Do you need the rook?', hint: 'Your queen and your bishop are already next to my king.', say: 'Checkmate. The rook made my bishop look away for one move.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '1k1rr3/1b5p/pP3pp1/P1pqp3/8/3B4/4QPPP/3RR1K1 w - - 0 30',
      turns: [
        { move: 'Bxa6', say: 'I take a pawn and attack your king’s house.' },
        { move: 'Qxg2#', ask: 'Who’s faster?', hint: 'Which line do your queen and your bishop share?', say: 'You are. Checkmate.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'rn1qk2r/pbp3p1/1p1pPbQ1/8/2PP1p2/5N2/PP1N1PPP/2KR3R b kq - 2 14',
      turns: [
        { move: 'Kf8', say: 'You checked me with your queen. My king goes to f8, and nobody can hurt him there.' },
        { move: 'Qf7#', ask: 'Nobody? This time it isn’t even a bishop.', hint: 'Any friend can guard your queen. Look at your pawn.', say: 'Checkmate. A bishop, a knight, even a pawn: your queen only needs one friend.' },
      ],
    },
  ],
}

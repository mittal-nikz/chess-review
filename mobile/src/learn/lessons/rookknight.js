// The knight takes the way out and guards, and the rook gives checkmate.
export default {
  id: 'rookknight',
  version: 2,
  title: 'Rook and knight',
  about: 'The knight guards, the rook strikes',
  icon: 'r',
  topic: 'mate2',
  miss: 'My king still has a way out. Which squares does your knight cover?',
  remember: [
    'A knight near the king does two jobs: it guards your rook and takes away a square.',
    'Look for the king in a corner or on the edge, with a knight two steps away.',
    'If the rook’s road is blocked, a check can open it.',
  ],
  boards: [
    {
      part: 'see',
      fen: '7k/R7/5N2/8/8/8/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Rh7#', ask: 'My king is in the corner. Your knight covers g8 and also h7. So your rook can go right next to him.', draw: 'green a7h7, gold f6g8, gold f6h7', say: 'Checkmate. The knight guards your rook and takes away my last square.' },
      ],
    },
    {
      part: 'see',
      fen: '7k/R7/8/8/8/8/5PPP/6K1 w - - 0 1',
      open: 'Without the knight, it’s nothing. If your rook goes to h7 now, my king simply takes it. The knight is the one who makes it work.',
      openDraw: 'red h8h7, gold a7',
    },
    {
      part: 'see',
      fen: '5r2/4N1pk/8/8/8/4R3/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Rh3#', ask: 'Now my king stands on the edge. Your knight covers g8 and g6. Close the last line.', draw: 'green e3h3, gold e7g8, gold e7g6', say: 'Checkmate. The rook takes the whole edge, and the knight takes the squares next to it.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: '3r1n1k/1p3p1Q/3q1N2/p1b2pP1/8/P3P3/R4PP1/4K2R b K - 0 28',
      turns: [
        { move: 'Nxh7', say: 'You gave me your queen on h7, and I took her with my knight.' },
        { move: 'Rxh7#', ask: 'Why did you do that?', draw: 'gold f6, gold h8', hint: 'Think of the first board. What does your knight on f6 cover?', say: 'Checkmate. You gave a queen to open the road for your rook.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: 'r2q1rk1/ppp1np2/5Np1/b2pP3/7R/2P1P1P1/PPbNBPP1/2KR4 b - - 1 16',
      turns: [
        { move: 'Kg7', say: 'You checked me with your knight. Now I’ll take it next.' },
        { move: 'Rh7#', ask: 'Will I?', draw: 'gold f6, gold g7', hint: 'Your knight guards a square next to my king. Can your rook get there?', say: 'Checkmate. Your knight wasn’t in danger, my king was.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: '6k1/5ppp/4p3/1P1p4/N7/5PP1/2rn3P/R4BK1 w - - 5 31',
      turns: [
        { move: 'Nb6', say: 'My knight goes for your pawns. Now you’re Black: what about my king?' },
        { move: 'Nxf3+', ask: 'Your rook is close already. Bring your knight closer too.', draw: 'gold c2h2, gold d2', hint: 'Your knight stands in your rook’s way. Can it jump away with check?', say: 'Check! And now your rook looks along the whole second row.' },
        { move: 'Kh1', say: 'I go into the corner.' },
        { move: 'Rxh2#', ask: 'And?', hint: 'Your knight guards this square.', say: 'Checkmate. In the corner, knight and rook are at their best.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'r4bk1/p1R4N/1p3p2/1q3P2/3P4/6PP/PP1QrR1K/8 b - - 2 31',
      turns: [
        { move: 'Rxd2', say: 'I take your queen! What will you do about it?' },
        { move: 'Nxf6+', ask: 'Well?', hint: 'Forget the queen. Where do your rook and your knight want to stand?', say: 'You don’t even look at my rook. Check!' },
        { move: 'Kh8', say: 'I have one square.' },
        { move: 'Rh7#', ask: 'Finish it.', hint: 'It’s the very first board of this lesson.', say: 'Checkmate. You lost a queen and won the game.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: 'r7/5p1p/p3pk2/1p2RN2/7q/P4n2/1PB2PrP/3R3K w - - 2 26',
      turns: [
        { move: 'Nxh4', say: 'I take your queen with my knight.' },
        { move: 'Rxh2#', ask: 'What’s your move?', hint: 'Your knight on f3 covers two squares near my king.', say: 'Checkmate. I was too happy about the queen to see it.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '8/1b2R2p/5N1k/4N1p1/6P1/5PK1/Pr2n2P/8 w - - 3 37',
      turns: [
        { move: 'Kh3', say: 'You gave check with your knight, and I step to the edge.' },
        { move: 'Nf4+', ask: 'Two moves are enough. Which check first?', hint: 'After your check, your rook needs a square that the knight guards.', say: 'Check again.' },
        { move: 'Kg3', say: 'Back to g3.' },
        { move: 'Rg2#', ask: 'And now?', hint: 'Go right next to my king. Who guards your rook there?', say: 'Checkmate. Your knight guards the rook, and my own pawns do the rest.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '8/3R2kp/6p1/pp4N1/3b1PP1/PP1qp3/6K1/8 b - - 3 45',
      turns: [
        { move: 'Kf6', say: 'My king attacks your knight, and my queen and pawns are far ahead. You must be worried.' },
        { move: 'Rf7#', ask: 'Are you?', hint: 'Your knight guards a square next to my king. And your pawns take two more.', say: 'Checkmate, in the middle of the board! With a knight close by, a rook is always dangerous.' },
      ],
    },
  ],
}

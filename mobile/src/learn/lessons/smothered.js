// A king with no air at all, and a knight who jumps over the wall.
const THREAT = 'He looks safe with so many friends around him. But can any of them move out of his way?'

export default {
  id: 'smothered',
  version: 2,
  title: 'Smothered mate',
  about: 'A king with too many friends',
  icon: 'n',
  topic: 'mate3',
  miss: 'That gives my king some air. Which squares next to him are taken by his own pieces?',
  remember: [
    'A king with his own pieces all around him can’t run. Then one knight check is enough.',
    'Remember the path: knight check, double check, queen into the corner, knight again.',
    'For your own king: keep one free square next to him.',
  ],
  boards: [
    {
      part: 'see',
      fen: '6rk/6pp/8/6N1/8/8/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Nf7#', ask: 'My king is well protected: a rook and two pawns, close around him. Too close! Jump in.', draw: 'green g5f7', say: 'Checkmate. A knight can’t be blocked, and my own pieces take all my squares. This is a smothered mate.' },
      ],
    },
    {
      part: 'see',
      fen: '6rk/6p1/7p/5N2/8/8/5PPP/6K1 w - - 0 1',
      open: 'One small pawn step, and it’s over. Now my king can go to h7, so a knight check does nothing. A king needs a little air.',
      openDraw: 'gold h7, gold h6',
    },
    {
      part: 'see',
      me: 'w',
      fen: 'r6k/5Npp/8/8/2Q5/8/5PPP/6K1 b - - 0 1',
      open: 'Often my king isn’t locked in yet. Then you can lock him in yourself. This is one of the most beautiful tricks in chess.',
      openDraw: 'gold h8, red c4g8',
      turns: [
        { move: 'Kg8', say: 'Your knight checked me, so I step to g8.' },
        { move: 'Nh6+', ask: 'Your knight steps away, and your queen gives check too. Two checks at once!', draw: 'green f7h6, gold c4g8', say: 'I can’t take two pieces with one move. My king has to go.' },
        { move: 'Kh8', say: 'Back into the corner. If I go to f8, your queen mates me on f7.' },
        { move: 'Qg8+', ask: 'And now something crazy. Give me your queen!', draw: 'green c4g8', say: 'My king can’t take her, because your knight guards her.' },
        { move: 'Rxg8', say: 'So my rook takes her, and locks my king in.' },
        { move: 'Nf7#', ask: 'Finish it.', draw: 'green h6f7', say: 'Checkmate. You gave me your queen to steal my king’s last square.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: 'r4rQk/ppp3pp/7N/8/3n4/2qP3P/P1P2PP1/R3R1K1 b - - 8 20',
      turns: [
        { move: 'Rxg8', say: 'You gave me your queen, and I took her with my rook.' },
        { move: 'Nf7#', ask: 'You know this picture. What’s the last move?', draw: 'gold h8, gold h6', hint: 'My rook, my two pawns… Which square is left for your knight?', say: 'Checkmate. The very same trick, in a real game.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: 'r1b1kb1r/ppppqppp/5n2/4N3/2Pn4/2N3P1/PP1PPP1P/R1BQKB1R w KQkq - 1 6',
      turns: [
        { move: 'Nf3', say: 'My knight goes back and offers you a trade.' },
        { move: 'Nxf3#', ask: THREAT, draw: 'gold e1, gold e7e2', hint: 'My pawn on e2 could take back. But your queen looks at my king behind it.', say: 'Checkmate after six moves! My pawn can’t leave the line, so it can’t take your knight.' },
      ],
    },
    {
      part: 'help',
      fen: 'r6k/pp4pp/8/6N1/8/1Q6/5PPP/6K1 w - - 0 1',
      turns: [
        { move: 'Nf7+', ask: 'Now the whole path, with a few hints. How does it begin?', draw: 'gold h8, red b3g8', hint: 'A knight check drives my king onto your queen’s diagonal.', say: 'The door closes behind me.' },
        { move: 'Kg8', say: 'My only square.' },
        { move: 'Nh6+', ask: 'What’s the strongest check now?', hint: 'Let your knight and your queen give check together.', say: 'Double check!' },
        { move: 'Kh8', say: 'Back I go.' },
        { move: 'Qg8+', ask: 'And now?', hint: 'Which of my pieces should stand on g8?', say: 'There it is.' },
        { move: 'Rxg8', say: 'I have to.' },
        { move: 'Nf7#', ask: 'And the end?', hint: 'The knight goes back to where it came from.', say: 'Checkmate. Knight, knight, queen, knight. Now you know it by heart.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'r1bqkbn1/1p1p1p2/p7/3Np2r/4P3/3Q4/PPPB1PPP/R3K2R b KQq - 1 13',
      turns: [
        { move: 'Ne7', say: 'I bring out my knight and attack yours.' },
        { move: 'Nf6#', ask: 'What do you play?', hint: 'My knight took a square away from my king. How many are left?', say: 'Checkmate. My own knight was the last stone in the wall.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: 'r2qk2r/ppp2ppp/8/3nn3/1b4b1/2N1P3/PP1BNPPP/R2QKB1R w KQkq - 4 10',
      turns: [
        { move: 'Nxd5', say: 'I take your knight. Will you take back?' },
        { move: 'Nd3#', ask: 'What do you play?', hint: 'My knight on e2 can’t move, and it stands next to my king.', say: 'Checkmate. You didn’t even look at my knight. Good for you!' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '5r1k/2p2Npp/8/p4p2/2Q2P1q/7P/PPP3P1/4rRK1 b - - 5 23',
      turns: [
        { move: 'Kg8', say: 'Your knight gave check, and I stepped aside.' },
        { move: 'Nh6+', ask: 'It’s your game now.', hint: 'Which move gives two checks at once?', say: 'Two checks.' },
        { move: 'Kh8', say: 'Into the corner.' },
        { move: 'Qg8+', ask: 'Go on.', hint: 'Be brave.', say: 'You really do it.' },
        { move: 'Rxg8', say: 'Thank you for the queen.' },
        { move: 'Nf7#', ask: 'And?', hint: 'Once more, the knight.', say: 'Checkmate. The other player saw this in a real game, and now you do too.' },
      ],
    },
    {
      part: 'own',
      fen: '6k1/5ppp/1q6/8/6n1/8/PP4PP/R6K b - - 0 1',
      turns: [
        { move: 'Nf2+', ask: 'The last one is yours alone, with the black pieces.', hint: 'It starts with a knight check, on the other side of the board.', say: 'Oh no. I know this one.' },
        { move: 'Kg1', say: 'I have only this square.' },
        { move: 'Nh3+', ask: 'Go on.', hint: 'Knight and queen together.', say: 'Double check.' },
        { move: 'Kh1', say: 'Into the corner.' },
        { move: 'Qg1+', ask: 'Go on.', hint: 'Lock me in.', say: 'My rook has to take her.' },
        { move: 'Rxg1', say: 'And now my king has no air.' },
        { move: 'Nf2#', ask: 'Finish it.', hint: 'You know where the knight goes.', say: 'Checkmate! Players dream of doing this once in their life. Now you’re ready for it.' },
      ],
    },
  ],
}

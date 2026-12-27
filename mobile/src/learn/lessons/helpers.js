export default {
  id: 'helpers',
  version: 2,
  title: 'The queen and a helper',
  about: 'She needs a friend near the king',
  icon: 'q',
  topic: 'mate1',
  miss: 'There’s something better. Look at the squares next to my king. Where does your queen have a friend?',
  remember: [
    'A queen next to my king needs a friend, or he just takes her.',
    'The friend can be a small pawn, a rook far away, or even your king.',
    'Is my queen near your king? Look for her friend, and take it away.',
  ],
  boards: [
    {
      part: 'see',
      fen: '6k1/5p1p/5PpQ/8/8/8/6PP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Your queen can go right next to my king. Normally he would take her. But on g7 she has a friend: your pawn on f6.',
          draw: 'gold f6, green h6g7',
          move: 'Qg7#',
          say: 'Checkmate! Your little pawn guards your big queen, so I can’t take her. And she covers every square around me.',
          sayDraw: 'green f6g7',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5p1p/6pQ/8/8/8/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'The same board without that pawn. Put your queen on g7 again, and see what happens.',
          draw: 'green h6g7',
          move: 'Qg7+',
          any: true,
          say: 'It’s a check. But who guards her now?',
        },
        { move: 'Kxg7', say: 'Nobody, so I take her. The queen is strong, but next to a king she needs a friend.' },
      ],
    },
    {
      part: 'see',
      fen: '5rk1/5pp1/8/8/8/3Q4/5PP1/6KR w - - 0 1',
      turns: [
        {
          ask: 'The friend can stand far away. My h-pawn is gone, so your rook looks up the whole h-line. Bring in your queen.',
          draw: 'gold h1, green d3h7',
          move: 'Qh7#',
          say: 'Checkmate. Your rook guards her from the other end of the board.',
          sayDraw: 'green h1h7',
        },
      ],
    },
    {
      part: 'see',
      fen: '5rk1/6p1/4p1K1/8/8/8/7Q/8 w - - 0 1',
      turns: [
        {
          ask: 'When there are only a few pieces left, even your king can be her friend. Look how close he is.',
          draw: 'gold g6, green h2h7',
          move: 'Qh7#',
          say: 'Checkmate. A king can’t give check, but he’s a very good guard.',
          sayDraw: 'green g6h7',
        },
      ],
    },
    {
      part: 'see',
      fen: '5rk1/5ppp/8/6NQ/8/8/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Bishops and knights can do it too. Your knight on g5 guards h7. So which pawn does your queen take?',
          draw: 'gold g5, green h5h7',
          move: 'Qxh7#',
          say: 'Checkmate. It doesn’t matter who the friend is. It only matters that she has one.',
          sayDraw: 'green g5h7',
        },
      ],
    },
    {
      part: 'help',
      fen: '5rk1/6p1/6P1/7Q/8/8/5PP1/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Your queen can go to h7 or to h8, right next to my king. On which square does she have a friend?',
          draw: 'gold h7, gold h8',
          hint: 'Your pawn stands on g6. Remember, pawns guard diagonally forward.',
          hintDraw: 'gold g6',
          move: 'Qh7#',
          say: 'Checkmate. The pawn on g6 guards h7 and f7, but not h8.',
          sayDraw: 'green g6h7',
          wrong: { 'Qh8+': ['Nobody guards her there, so my king takes her.', 'Kxh8'] },
        },
      ],
    },
    {
      part: 'help',
      fen: '5rk1/5p1p/6pQ/8/8/8/1B3PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'This time I don’t tell you who the friend is. Your queen can go to g7, or take on h7. What do you play?',
          draw: 'gold g7, gold h7',
          hint: 'Look at the other side of the board, and follow the line of your bishop.',
          hintDraw: 'gold b2',
          move: 'Qg7#',
          say: 'Checkmate. Your bishop looks through the whole board, from b2 to g7.',
          sayDraw: 'green b2g7',
          wrong: { 'Qxh7+': ['You get a pawn, but she has no friend there. My king takes her.', 'Kxh7'] },
        },
      ],
    },
    {
      part: 'help',
      fen: 'r4rk1/pp3ppp/8/8/8/5pPq/PP3P1P/R2Q1RK1 w - - 0 1',
      turns: [
        {
          ask: 'Now I do it to you. My queen wants to go to g2, and that would be checkmate. What do you do?',
          draw: 'red h3g2',
          hint: 'Without her friend, your king could just take her on g2. So who is her friend?',
          hintDraw: 'gold f3, gold g2',
          move: 'Qxf3',
          say: 'You took her friend away. Now my queen can’t do anything alone.',
          wrong: {
            Re1: ['You make room for your king, but my queen covers that square too. Checkmate!', 'Qg2#'],
            Kh1: ['Your king is still next to g2, and my pawn still guards my queen. Checkmate!', 'Qg2#'],
          },
        },
      ],
    },
    {
      part: 'help',
      fen: '5rk1/5p1p/p5pQ/1p3P2/8/1q6/5P1P/5RK1 w - - 0 1',
      turns: [
        {
          ask: 'Your queen is already close to my king, but she’s alone. Who can come and help her?',
          hint: 'She would love to go to g7. A small friend is enough to guard that square.',
          hintDraw: 'gold g7',
          move: 'f6',
          say: 'One small step, and now you threaten checkmate on g7.',
          sayDraw: 'red h6g7',
          wrong: { fxg6: ['You get a pawn, but now your helper is gone, and your queen is alone again.', 'hxg6'] },
        },
        { move: 'Qe6', say: 'My queen comes back and attacks your pawn. Am I in time?' },
        {
          hint: 'Your pawn stands on f6 now. It’s your move, not mine.',
          hintDraw: 'gold f6',
          move: 'Qg7#',
          say: 'Checkmate, I was too late. First the friend, and then the queen.',
        },
      ],
    },
    {
      part: 'help',
      fen: 'r4rk1/1p3pp1/p7/q6N/8/3Q4/5PP1/6KR w - - 0 1',
      turns: [
        {
          ask: 'Your queen wants to go to h7, and your rook would like to guard her there. But something is in the way.',
          draw: 'gold h1, gold h7',
          hint: 'Your knight blocks your own rook. Can it leave with a check, so that I have no time?',
          hintDraw: 'gold h5',
          move: 'Nf6+',
          say: 'Your knight jumps away with check, and the h-line is open.',
          wrong: {
            'Qh7+': ['Your knight stands between your rook and your queen. So nobody guards her, and I take her.', 'Kxh7'],
            Ng3: ['The line is open, but it’s not a check. So now it’s my turn, and I start with a check of my own.', 'Qa1+'],
          },
        },
        { move: 'gxf6', say: 'I have to take your knight. And now?' },
        {
          hint: 'Your rook looks all the way up the h-line now.',
          hintDraw: 'gold h1',
          move: 'Qh7#',
          say: 'Checkmate. If your own piece is in the way, let it leave with a check.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '3r1rk1/1p3ppp/p1p1p3/3nP2q/1P1P1P2/P6R/2Q3PP/R1B3K1 b - - 3 20',
      turns: [
        { move: 'Qg4', say: 'On your own now, and in real games. My queen steps to the side and still attacks your rook. What do you do?' },
        {
          hint: 'My queen was standing in the way of your rook. Which square does it guard now?',
          hintDraw: 'gold h3',
          move: 'Qxh7#',
          say: 'Checkmate! My queen left the h-line, and your rook became the perfect friend.',
          wrong: { Rg3: ['Your rook attacks my queen, but she just moves away. You had something much better.'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: 'r1b2rk1/pp3ppp/1q6/3n4/8/P1p2NQP/1PPR1PP1/1K3B1R w - - 0 18',
      turns: [
        { move: 'Rxd5', say: 'You have the black pieces, and I take your knight. What’s your answer?' },
        {
          hint: 'You have a small pawn deep in my camp. Which squares does it guard?',
          hintDraw: 'gold c3',
          move: 'Qxb2#',
          say: 'Checkmate. Your pawn on c3 guards b2, just like the pawn on f6 guarded g7.',
          wrong: { cxb2: ['Now the pawn stands where your queen wanted to go, and my king is safe for the moment.'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '5rk1/2Q3p1/4p1Kp/3PP3/1R3pP1/2P4r/8/4q3 b - - 1 36',
      turns: [
        { move: 'Qh4', say: 'My queen and my rook are hunting your king, and he’s all alone near mine. What do you do?' },
        {
          hint: 'He isn’t only in danger. He also guards some squares next to my king.',
          hintDraw: 'gold g6',
          move: 'Qxg7#',
          say: 'Checkmate. Your king walked right up to mine, and he was the friend she needed.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '3r2k1/p4p1p/1p3qp1/2p5/8/1B5P/PP1rQPP1/2R1R1K1 w - - 1 21',
      turns: [
        { move: 'Qe7', say: 'Black again. I offer you a trade of queens. Do you want it?' },
        {
          hint: 'Your rook on d2 looks along a whole row. Which of my pawns stand on it?',
          hintDraw: 'gold d2',
          move: 'Qxf2+',
          say: 'No trade! Your rook guards her from the side, so my king has to run.',
          wrong: { Qxe7: ['We trade queens, and then I’m a bishop ahead. You had something much better.', 'Rxe7'] },
        },
        { move: 'Kh2', say: 'I step away. And now?' },
        {
          hint: 'Your rook still looks along the same row.',
          hintDraw: 'gold d2',
          move: 'Qxg2#',
          say: 'Checkmate. A rook on this row is a friend on every square of it.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '2r2rkQ/pp4p1/4bP2/3p1p2/7R/2q4P/5PP1/5RK1 b - - 1 29',
      turns: [
        { move: 'Kf7', say: 'My king steps out of your check and runs to the middle. How do you catch him?' },
        {
          hint: 'Your pawn on f6 guards two squares. Which ones?',
          hintDraw: 'gold f6',
          move: 'Qxg7+',
          say: 'Your pawn guards her, so I can’t take. I have to run again.',
          wrong: { 'Qh5+': ['It’s a check, but now my king takes your pawn, and she has no friend left.', 'Kxf6'] },
        },
        { move: 'Ke8', say: 'One more step, and I’m gone.' },
        {
          hint: 'The pawn guards g7, and one more square on the same row.',
          hintDraw: 'gold f6',
          move: 'Qe7#',
          say: 'Checkmate. One little pawn, and it helped her twice.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '4rr2/1b1q4/pp5k/2pBBpp1/P1P5/3P1R2/1P2Q1PP/6K1 b - - 4 28',
      turns: [
        { move: 'Bxd5', say: 'The last one, and the hardest. I take your bishop. Do you take back, or is there more?' },
        {
          hint: 'My king has no pawns around him. Which piece can come and help your queen, and give check on the way?',
          hintDraw: 'gold h6, gold e2',
          move: 'Rh3+',
          say: 'Your rook comes with check, and it opens the way for your queen too.',
          wrong: { cxd5: ['You take back, and my king has time to hide. You had something much better.'] },
        },
        { move: 'Kg6', say: 'I have only this one square. And now?' },
        {
          hint: 'Your rook guards the h-line. Where can your queen meet it, right next to my king?',
          hintDraw: 'gold h3, gold e2',
          move: 'Qh5#',
          say: 'Checkmate! First bring the friend, then the queen. She never has to work alone.',
        },
      ],
    },
  ],
}

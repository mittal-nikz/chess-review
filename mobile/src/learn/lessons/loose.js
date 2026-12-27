// The first lesson in the talking style. See ../talk.js for how it's written.
export default {
  id: 'loose',
  // Written anew: having done the old one doesn't count.
  version: 2,
  title: 'Loose pieces',
  about: 'Take what nobody guards',
  icon: 'n',
  topic: 'hanging',
  miss: 'Nothing bad happens, but one of my pieces was free. Go back and look again.',
  remember: [
    'A loose piece has no guard, so you can take it for free.',
    'When I move a piece, look at what it was guarding.',
    'Before you move, check your own pieces too.',
  ],
  boards: [
    {
      part: 'see',
      fen: '6k1/5ppp/8/3n4/8/1B6/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Hi! You play the white pieces and I play the black ones. My knight on d5 is all alone: none of my pieces guards it. That’s a loose piece. Take it!',
          draw: 'gold d5, green b3d5',
          move: 'Bxd5',
          say: 'A free knight! I can’t take back, because nobody was guarding it.',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/4p3/3n4/8/1B6/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'The same knight, but now my pawn on e6 guards it. Take it again, and see what happens this time.',
          draw: 'gold d5, red e6d5, green b3d5',
          move: 'Bxd5',
          any: true,
          say: 'You have my knight…',
        },
        { move: 'exd5', say: '…and I have your bishop. That’s a trade, not a gift. So look for guards first, then take.' },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/3p4/1n2b3/8/8/4QPPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Your queen attacks two of my pieces. My pawn guards the bishop. And who guards the knight? Nobody. Take the loose one.',
          draw: 'gold b5, red d6e5, green e2b5',
          move: 'Qxb5',
          say: 'Right. If you had taken the bishop, my pawn would have taken your queen. The knight was free.',
          wrong: { Qxe5: ['My pawn was guarding the bishop, so it takes your queen.', 'dxe5'] },
        },
      ],
    },
    {
      part: 'see',
      fen: 'r5k1/5ppp/8/8/8/6P1/5PBP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Loose pieces can be far away. Follow the line of your bishop, all the way to the corner.',
          draw: 'gold a8, green g2a8',
          move: 'Bxa8',
          say: 'A whole rook! Bishops, rooks and queens see very far, so always follow their lines to the end.',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/1b3ppp/8/8/4N3/8/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Now the other side of it. Be careless for once, and just push your pawn to h3.',
          draw: 'green h2h3',
          move: 'h3',
          any: true,
          say: 'A quiet little move. But did you look at your own pieces first?',
        },
        {
          move: 'Bxe4',
          say: 'Your knight was loose too, so I took it. This is how most games are lost. Now let’s practise!',
          sayDraw: 'red b7e4',
        },
      ],
    },
    {
      part: 'help',
      fen: '4k3/3n1ppp/8/8/1b1R4/8/5PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Your rook attacks both yellow pieces. One of them has a guard, the other one doesn’t. Which one is loose?',
          draw: 'gold d7, gold b4',
          hint: 'Look who stands next to my knight. A king can be a guard too.',
          hintDraw: 'gold d7, gold b4, red e8d7',
          move: 'Rxb4',
          say: 'Yes! My king was guarding the knight, but nobody was near my bishop.',
          wrong: { Rxd7: ['My king was guarding the knight, so he takes your rook.', 'Kxd7'] },
        },
      ],
    },
    {
      part: 'help',
      fen: '6k1/5ppp/3p4/2pnp3/8/1B6/PP3PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'My knight stands between three pawns. It looks safe there. But is it? Remember how pawns take.',
          draw: 'gold d5',
          hint: 'Pawns take diagonally forward. So my pawns guard the red squares, not the knight.',
          hintDraw: 'gold d5, red b4, red d4, red f4',
          move: 'Bxd5',
          say: 'Well seen! A pawn next to a piece doesn’t guard it. It only guards the squares diagonally in front of it.',
          sayDraw: 'red b4, red d4, red f4',
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: '6k1/5ppp/5n2/3b4/8/8/5PPP/3R2K1 b - - 0 1',
      open: 'Every move leaves something behind. Watch my knight on f6.',
      openDraw: 'gold f6',
      turns: [
        { move: 'Ng4', say: 'I jump forward and attack your pawns. But my knight had a job on f6. What was it guarding?' },
        {
          hint: 'From f6, the knight guarded my bishop on d5. Now nobody does.',
          hintDraw: 'gold d5, red f6d5',
          move: 'Rxd5',
          say: 'Exactly. Each time I move, ask yourself: what did that piece guard before?',
        },
      ],
    },
    {
      part: 'help',
      fen: '2r3k1/5pp1/5n1p/8/2B5/7P/PP3PP1/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'Now it’s your turn to be careful. My rook attacks your bishop, and nobody guards it. What can you do?',
          draw: 'gold c4, red c8c4',
          hint: 'There are two ways: move the bishop to a safe square, or give it a guard.',
          move: 'b3',
          say: 'Perfect. If I take your bishop now, your pawn takes my rook. A pawn is the best guard there is.',
          sayDraw: 'green b3c4',
          also: {
            Rc1: 'Good. Now your rook guards the bishop, so I have to leave it alone.',
            Rd4: 'Good. Now your rook guards the bishop, so I have to leave it alone.',
          },
          safe: 'Good, your bishop is out of danger. You could also have given it a guard, with your pawn to b3.',
          wrong: { 'Bxf7+': ['My king takes your bishop. A whole bishop for one pawn is a bad deal.', 'Kxf7'] },
        },
      ],
    },
    {
      part: 'help',
      fen: '3r2k1/1p3p1p/p7/6p1/3B4/5N1P/PP3PP1/6K1 w - - 0 1',
      turns: [
        {
          ask: 'My pawn on g5 is loose, and your knight can take it. But wait! What is your knight guarding right now?',
          draw: 'gold g5',
          hint: 'If your knight leaves, my rook takes your bishop. So take care of the bishop first.',
          hintDraw: 'gold d4, red d8d4',
          move: 'Bc3',
          say: 'Great! Your bishop steps to a safe square, and now your knight is free to take my pawn.',
          sayDraw: 'green f3g5',
          safe: 'Good. Nothing of yours is loose now, and my pawn on g5 can wait.',
          wrong: { Nxg5: ['You got a pawn, but your knight was guarding the bishop. A bishop for a pawn!', 'Rxd4'] },
        },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: 'rn1q1rk1/ppp2ppp/3p4/3P4/2Bb4/4B3/PP2QPPP/R4RK1 b - - 1 12',
      turns: [
        { move: 'Qe7', say: 'Now a board from a real game. I put my queen in front of yours. Which of my pieces did I forget about?' },
        {
          hint: 'Go through my pieces one by one. Who guards the bishop on d4?',
          hintDraw: 'gold d4',
          move: 'Bxd4',
          say: 'Yes! My bishop stood in the middle of the board, and still nobody was guarding it.',
        },
        { move: 'Qxe2', say: 'I take your queen. Was she guarded?' },
        {
          hint: 'Look at your other bishop, the one on c4.',
          hintDraw: 'gold c4',
          move: 'Bxe2',
          say: 'She was. We traded queens, and you’re a whole bishop ahead. A full board works just like a small one.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '8/p1p3k1/3p1p2/2pP2pp/2P5/1P3r2/P2KQ3/3R2q1 b - - 1 46',
      turns: [
        { move: 'Rf2', say: 'From here on, you’re on your own. My rook attacks your queen. What do you do?' },
        {
          hint: 'Don’t only look at your own queen. How safe is mine?',
          hintDraw: 'gold g1',
          move: 'Rxg1',
          say: 'The best answer to an attack! I was so busy with your queen that I forgot about mine.',
          wrong: { Qxf2: ['You get a rook, but my queen takes yours. There’s something much better.', 'Qxf2+'] },
        },
        { move: 'Rxe2+', say: 'I still take your queen. But look at my rook now.' },
        {
          hint: 'My rook stands right next to your king, and nobody guards it.',
          hintDraw: 'gold e2',
          move: 'Kxe2',
          say: 'You gave one queen, and you got a queen and a rook for it. Good trade!',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '2k3rr/ppp2p2/3q4/4N1pp/5Bn1/P1QP4/1P3PPP/3R1RK1 w - - 0 19',
      turns: [
        { move: 'Nxf7', say: 'This time you play the black pieces. My knight attacks your queen and your rook at once! Or did I miss something?' },
        {
          hint: 'My knight was standing between your queen and my bishop. Now that line is open.',
          hintDraw: 'gold f4',
          move: 'Qxf4',
          say: 'I missed it. My own knight was hiding my loose bishop. And now you even threaten checkmate on h2!',
          sayDraw: 'green f4h2',
        },
        { move: 'g3', say: 'I stop the checkmate and chase your queen away. Where should she go?' },
        {
          hint: 'My knight is far from home, and nobody guards it.',
          hintDraw: 'gold f7',
          move: 'Qxf7',
          say: 'Two pieces for one pawn! When a piece moves, it also opens the lines behind it.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '8/6k1/4pb1p/4N3/2pP1BP1/2P5/5K2/5b2 b - - 7 69',
      turns: [
        { move: 'Bxe5', say: 'I take your knight. Now both my bishops are loose, and you want both. Which one do you take first?' },
        {
          hint: 'Take the one that gives check. Then I have no time to save the other.',
          hintDraw: 'gold e5',
          move: 'Bxe5+',
          say: 'Check! My king has to move, so my other bishop has to wait.',
          wrong: {
            Kxf1: ['You win this bishop, but now my other one takes yours.', 'Bxf4'],
            dxe5: ['You win this bishop, but now I have time to save the other one.', 'Bh3'],
          },
        },
        { move: 'Kg6', say: 'My king steps out of the check. And now?' },
        {
          hint: 'My second bishop is still standing next to your king.',
          hintDraw: 'gold f1',
          move: 'Kxf1',
          say: 'Both bishops for one knight! When two pieces are loose, start with the one you can take with check.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '5k2/5Ppp/2r1p3/r2p4/3N1R1P/8/5PPK/8 b - - 6 37',
      turns: [
        { move: 'e5', say: 'My little pawn attacks your knight and your rook together. You can’t save both. Or is there something better?' },
        {
          hint: 'If your knight has to leave anyway, let it take something on the way.',
          hintDraw: 'gold c6',
          move: 'Nxc6',
          say: 'Your knight doesn’t run away, it takes a loose rook! And it already attacks my other one.',
          sayDraw: 'green c6a5',
        },
        { move: 'exf4', say: 'I take your rook. Your move.' },
        {
          hint: 'Your knight still attacks my rook on a5. Who guards it?',
          hintDraw: 'gold a5',
          move: 'Nxa5',
          say: 'Two rooks for one. Whoever attacks often forgets about their own loose pieces.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: 'rn1qk2r/pb1p1pbp/1p1Pp1p1/2p1P3/2P2Bn1/2N2N2/PP3PPP/R2QKB1R b KQkq - 2 9',
      turns: [
        { move: 'Bxf3', say: 'The last one, and the hardest. I take your knight. You’ll take back, of course. But with what?' },
        {
          hint: 'Take with the piece that will then attack two loose pieces at once.',
          hintDraw: 'gold g4, gold a8',
          move: 'Qxf3',
          say: 'Now your queen looks both ways: at my knight on g4, and down the long line at my rook in the corner.',
          sayDraw: 'green f3g4, green f3a8',
          wrong: { gxf3: ['Your pawn attacks my knight, but the knight just takes a pawn and stays strong. Your queen can do more.', 'Nxe5'] },
        },
        { move: 'Nc6', say: 'I can only save one of them. My other knight blocks the line to my rook.' },
        {
          hint: 'My rook is safe now. What about my knight on g4?',
          hintDraw: 'gold g4',
          move: 'Qxg4',
          say: 'And there goes my knight. You did it! One loose piece is a risk, and two are a disaster.',
        },
      ],
    },
  ],
}

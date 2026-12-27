export default {
  id: 'shield',
  version: 2,
  title: 'Step in between',
  about: 'Stop an attack with a shield',
  icon: 'b',
  topic: 'defence',
  miss: 'Look at the line between my piece and yours. What can you put in between, and who guards it there?',
  remember: [
    'Attacked along a line? Look for something to put in between.',
    'A good shield is small, and it has a guard.',
    'Against knights and pawns there’s no shield. Take them, or run.',
  ],
  boards: [
    {
      part: 'see',
      fen: '4r1k1/5ppp/8/8/8/3B4/5PPP/4K3 w - - 0 1',
      turns: [
        {
          ask: 'Check! My rook looks down the whole column at your king. Put your bishop in between, like a shield.',
          draw: 'red e8e1, green d3e2',
          move: 'Be2',
          say: 'A good shield! I can’t take it, because your king stands right next to it and guards it.',
        },
      ],
    },
    {
      part: 'see',
      fen: '4r1k1/5ppp/8/8/8/3B4/5PPP/4K3 w - - 0 1',
      turns: [
        {
          ask: 'The same check. This time, put your bishop on e4, further away from your king. What’s the difference?',
          draw: 'red e8e1, green d3e4',
          move: 'Be4',
          any: true,
          say: 'This stops the check too…',
        },
        { move: 'Rxe4+', say: '…but nobody guards it there! I take your shield, and it’s check again. A good shield needs a guard.' },
      ],
    },
    {
      part: 'see',
      fen: '4r1k1/pp3pp1/8/7p/6b1/8/PP3PPP/3Q2K1 w - - 0 1',
      turns: [
        {
          ask: 'Shields help every piece, not only your king. My bishop attacks your queen. Close the line with your pawn.',
          draw: 'red g4d1, green f2f3',
          move: 'f3',
          say: 'Shut! Another pawn guards your shield, and it even attacks my bishop. Now I have to run.',
          sayDraw: 'green f3g4',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/8/8/8/5n2/5PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'Check from a knight! It jumps, so there’s nothing to step in between. Then you have to take it, or run.',
          draw: 'gold f3, green g2f3',
          move: 'gxf3',
          say: 'A shield only works against bishops, rooks and queens. And there has to be an empty square between us.',
        },
      ],
    },
    {
      part: 'help',
      fen: '6k1/pp3ppp/8/4R3/8/6P1/5PBP/3r2K1 w - - 0 1',
      turns: [
        {
          ask: 'Check! Your rook can step in on e1, or your bishop on f1. Which one is the better shield?',
          draw: 'red d1g1',
          hint: 'Where does your king guard it? And which of the two is worth less?',
          hintDraw: 'gold e1, gold f1',
          move: 'Bf1',
          say: 'Yes. Your king guards it there. And if I take it, I give a whole rook for a bishop.',
          wrong: { Re1: ['Nobody guards your rook there. I take it, and it’s check again.', 'Rxe1+'] },
        },
      ],
    },
    {
      part: 'help',
      fen: 'rnbqk1nr/ppp2ppp/4p3/3p4/1b1P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 1 4',
      turns: [
        {
          ask: 'You’ll see this check in many games. There are four ways to step in between. Which shield also attacks my bishop?',
          draw: 'red b4e1',
          hint: 'The best shield is often the smallest one.',
          hintDraw: 'gold b4, gold c2',
          move: 'c3',
          say: 'A pawn is cheap, another pawn guards it, and now my bishop has to run. A shield that attacks!',
          sayDraw: 'green c3b4',
          also: {
            Nd2: 'A fine shield, and your knight comes out. Your pawn on c3 would also have attacked my bishop.',
            Nc3: 'A fine shield, and your knight comes out. Your pawn on c3 would also have attacked my bishop.',
          },
          wrong: { Qd2: ['Your queen is much too expensive for a shield. I take her with my bishop.', 'Bxd2+'] },
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: 'r5k1/1b3pp1/7p/2q5/8/1P6/PB1Q1PPP/3R2K1 b - - 0 1',
      turns: [
        { move: 'Qc6', say: 'My queen and my bishop stand on one long diagonal. I want checkmate on g2! What’s your shield?', sayDraw: 'red c6g2' },
        {
          hint: 'Which small piece can step onto that diagonal, and has a guard there?',
          hintDraw: 'red c6g2, gold f3',
          move: 'f3',
          say: 'The door is shut! Your pawn on g2 guards this one, so my queen can’t break in.',
          also: { f4: 'That works too! Now your queen guards g2 along her row. A pawn on f3 would have shut the door completely.' },
          wrong: {
            g3: ['Your pawn steps out of the line, not into it. Now the way is open to the corner. Checkmate!', 'Qh1#'],
            Qd5: ['Your queen is an expensive shield, and two of my pieces are looking at her.', 'Qxd5'],
          },
          miss: 'My queen still gets to g2. Put something small on the diagonal between us.',
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: '3R2k1/5ppp/8/8/8/8/4rPPP/6K1 b - - 0 1',
      open: 'Now you give check. Your rook looks at my king along the last row, so I need a shield too.',
      openDraw: 'gold d8, gold g8',
      turns: [
        { move: 'Re8', say: 'My rook steps in between. Is that a good shield?' },
        {
          hint: 'Who guards my rook on e8?',
          hintDraw: 'gold e8',
          move: 'Rxe8#',
          say: 'Nobody guarded it, so it was no shield at all. And that’s checkmate!',
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: '3k3r/R4ppp/1N6/3pPb2/1b2nB2/1n3N2/1P2PPPP/4KB1R w K - 1 17',
      turns: [
        {
          ask: 'A real game, and your king is in check. He can step to d1, or something steps in between. What’s better?',
          draw: 'red b4e1',
          hint: 'Look at my knight on e4. What could it do if your king goes to d1?',
          hintDraw: 'gold e4, gold d1',
          move: 'Bd2',
          say: 'Good. Your knight and your king both guard this shield, and your king stays away from my knights.',
          also: { Nd2: 'Good. Your bishop and your king both guard this shield, and your king stays away from my knights.' },
          wrong: { Kd1: ['My knight jumps in, and that’s checkmate. Your king has no square left.', 'Nxf2#'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '1k2r3/1pp2pp1/p6p/8/2PQ4/1P1b4/P2N1PPP/R3r1K1 w - - 1 24',
      turns: [
        {
          ask: 'From here on, you’re on your own. My rook gives check. You can take it, or step in between. Look twice before you choose.',
          hint: 'If you take my rook, my other rook takes back. And where does my bishop look?',
          hintDraw: 'red e8e1, red d3f1',
          move: 'Nf1',
          say: 'Your shield holds, and now your rook attacks mine. Taking at once would have been a disaster.',
          sayDraw: 'green a1e1',
          wrong: {
            Rxe1: ['My other rook takes back. Now your knight is your only shield, and I take that too, with checkmate.', 'Rxe1+'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'rn2k2r/p4p2/8/1b1Q4/1q1P4/4P3/1P3PPP/R4RK1 b kq - 0 18',
      turns: [
        {
          ask: 'You have the black pieces. My queen attacks your rook in the corner. Your knight or your bishop can be a shield. Which one?',
          hint: 'On c6, your shield needs a guard. And think about my check on e5.',
          hintDraw: 'gold c6, red e5',
          move: 'Nc6',
          say: 'Exactly. Your bishop guards the knight, and the knight guards e5. So I don’t even have a check there.',
          wrong: {
            Bc6: ['Your bishop attacks my queen, but she leaves with check. And then I take your other rook.', 'Qe5+'],
            Nd7: ['Your knight jumps out of the line, not into it. I take your rook with check.', 'Qxa8+'],
            Bxf1: ['You get a rook, but I take back, and your own rook in the corner is still in danger.', 'Kxf1'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r5k1/p1R2p1p/1p4p1/3q2n1/8/6P1/PPQ1PPKP/2R5 w - - 4 24',
      turns: [
        {
          ask: 'You’re White again, and my queen gives check. Your queen can step in, or one of your pawns. Or does your king run?',
          hint: 'My queen and my knight both look at e4 and f3. Which shield is cheap, and has a guard?',
          hintDraw: 'gold e4, gold f3',
          move: 'f3',
          say: 'A cheap shield with a guard. If my knight takes it, your other pawn takes back.',
          also: { e4: 'Very good! Your queen guards this pawn, and it even attacks my queen.' },
          wrong: {
            Qe4: ['She’s a very expensive shield. I take her, and it’s check again.', 'Qxe4+'],
            Kg1: ['My knight gives check, your king has to go to f1, and then my queen gives checkmate in the corner.', 'Nh3+'],
            Kf1: ['Without a shield, my queen gets into the corner. That’s checkmate.', 'Qh1#'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '3Q4/8/1p6/pkp1q2p/7P/2P5/PPK5/8 b - - 8 47',
      turns: [
        { move: 'Qe4+', say: 'Only queens and pawns are left, and I give check. Can your shield do more than just stop me?' },
        {
          hint: 'A shield can give check too. Look at my king on b5.',
          hintDraw: 'gold b5',
          move: 'Qd3+',
          say: 'Check back! Your king guards her, so I have to trade.',
          sayDraw: 'green d3b5',
        },
        { move: 'Qxd3+', say: 'I take your queen.' },
        {
          hint: 'Who was guarding her?',
          hintDraw: 'gold d3',
          move: 'Kxd3',
          say: 'My checks are over, and your king stands nicely in the middle. Now you’re the one who’s a little better.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '3r4/pp5k/5p2/3p2R1/1P1B3q/P7/4r2P/1Q5K b - - 0 33',
      turns: [
        {
          ask: 'The last one, and you’re Black. My queen gives check from far away. Does your king hide in the corner, or is there something better?',
          hint: 'Your queen can step into my line. And what does she see from there?',
          hintDraw: 'red b1h7, gold h4',
          move: 'Qe4+',
          say: 'A shield that gives check! A pawn and a rook guard her, so I have to trade queens. That’s the best shield of all.',
          sayDraw: 'green e4h1',
          wrong: {
            Kh8: ['The corner looks safe, but my bishop takes your pawn. That’s checkmate!', 'Bxf6#'],
            Re4: ['That stops me too, and your rook has two guards. But another shield is even stronger: it gives check back.'],
            f5: ['This shield has no guard. My queen takes it, and it’s check again.', 'Qxf5+'],
          },
        },
      ],
    },
  ],
}

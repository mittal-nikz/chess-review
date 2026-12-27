// A knight alone against a pawn that wants to become a queen.
export default {
  id: 'knightpawn',
  version: 2,
  title: 'Knight against pawn',
  about: 'Can the horse stop it alone?',
  icon: 'n',
  topic: 'endgame',
  miss: 'My pawn gets through after that. Look for a jump with check, or one right in front of my pawn.',
  remember: [
    'The best place for the knight is right in front of the pawn.',
    'A check wins time, and a fork wins the new queen. So look at every jump.',
    'A pawn on the edge is the hardest to stop: there the knight has only half its squares.',
  ],
  boards: [
    {
      part: 'see',
      fen: '7K/8/6N1/8/8/7p/6k1/8 w - - 0 1',
      turns: [
        { move: 'Nf4+', ask: 'My last pawn is running, and your king is far away. But your knight is faster than you think.', draw: 'green g6f4', say: 'Check, and you attack my pawn as well. That’s a fork.' },
        { move: 'Kg3', say: 'I attack your knight.' },
        { move: 'Nxh3', ask: 'Take the pawn.', draw: 'green f4h3', say: 'It doesn’t matter that I take back.' },
        { move: 'Kxh3', say: 'With only two kings left, nobody can win. You gave a knight for my last pawn, and saved the game.' },
      ],
    },
    {
      part: 'see',
      fen: 'K7/8/8/1N6/8/8/kp6/8 w - - 0 1',
      turns: [
        { move: 'Nc3+', ask: 'My pawn needs one more step. Start with a check.', draw: 'green b5c3, red b1', say: 'I must answer the check, so my pawn has to wait.' },
        { move: 'Kb3', say: 'And I attack your knight.' },
        { move: 'Nb1', ask: 'Now jump right in front of my pawn.', draw: 'green c3b1', say: 'My pawn is blocked. I have to chase your knight away first.' },
        { move: 'Kc2', say: 'Off you go!' },
        { move: 'Na3+', ask: 'It leaves with a check.', draw: 'green b1a3', say: 'And again I have no time for my pawn. Next your knight goes back to b1. You can do that for ever.' },
      ],
    },
    {
      part: 'see',
      me: 'w',
      fen: '8/8/8/8/8/2N5/pk6/7K b - - 0 1',
      open: 'On the edge it’s different. It’s my move: I can take your knight or make a queen, and you can’t stop both. Knights hate pawns on the edge.',
      openDraw: 'red a2, red c3',
    },
    {
      part: 'help',
      fen: '7K/8/8/1N6/8/8/1pk5/8 w - - 0 1',
      turns: [
        {
          move: 'Na3+',
          ask: 'One step to go for my pawn. Which jump stops it?',
          draw: 'red b1, gold b5',
          hint: 'You need a jump with check, and from there your knight should also reach b1.',
          wrong: { 'Nd4+': ['A check, but I step aside and your knight can’t reach b1.', 'Kc3'] },
          say: 'Check, and your knight also guards b1.',
        },
        { move: 'Kb3', say: 'I attack it.' },
        { move: 'Nb1', ask: 'Where now?', hint: 'Which square does my pawn need?', say: 'Right in front of my pawn. That’s the best place in the house.' },
      ],
    },
    {
      part: 'help',
      fen: '4K3/8/8/8/8/4N1k1/7p/8 w - - 0 1',
      turns: [
        {
          move: 'Nf1+',
          ask: 'A pawn on the edge, one step from home. Hopeless?',
          draw: 'red h2',
          hint: 'Look at every check your knight can give.',
          wrong: { Ng4: ['Close, but it isn’t a check. My pawn walks in.', 'h1=Q'] },
          say: 'Another fork: my king and my pawn. This time the edge didn’t help me.',
        },
        { move: 'Kg2', say: 'I guard my pawn and attack your knight.' },
        { move: 'Nxh2', ask: 'And now?', hint: 'What’s my last pawn worth to you?', say: 'Again you give your knight for my last pawn. A draw!' },
      ],
    },
    {
      part: 'help',
      fen: 'K7/8/8/8/8/4N3/kp6/8 w - - 0 1',
      turns: [
        {
          move: 'Nd1',
          ask: 'This time you have no good check, and you can’t get in front of my pawn. So let me have my queen! But where should your knight wait?',
          draw: 'red b1, gold a2',
          hint: 'My queen will stand on b1, and my king on a2. From which square could you fork them?',
          hintDraw: 'gold c3',
          say: 'You attack my pawn. Of course I run.',
        },
        { move: 'b1=Q', say: 'A new queen! What now?' },
        { move: 'Nc3+', ask: 'Your turn.', hint: 'One jump attacks my king and my queen.', say: 'A fork! My king has to move, and my new queen is lost at once.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: '8/1P6/4k2p/P1n5/7P/6P1/7K/3n4 b - - 0 47',
      turns: [
        { move: 'Nxb7', say: 'Now the other side. I have two knights, and I just took one of your pawns.' },
        {
          move: 'a6',
          ask: 'What’s your best chance?',
          draw: 'gold a5',
          hint: 'What do knights hate?',
          say: 'A pawn on the edge! My knight can’t get in front of it in time.',
        },
        { move: 'Nd6', say: 'I run away, or your pawn takes me.' },
        { move: 'a7', ask: 'Go on.', hint: 'Count: can one of my knights reach a8 or take on a7?', say: 'Two knights, and neither of them can stop one pawn on the edge.' },
      ],
    },
    {
      part: 'own',
      fen: '7K/8/8/8/8/2pkN3/8/8 w - - 0 1',
      turns: [
        {
          move: 'Nd5',
          ask: 'My king attacks your knight, and my pawn wants to run. Where do you jump?',
          hint: 'Attack my pawn. And think ahead: if it steps to c2, do you have a fork?',
          say: 'You attack my pawn, and you’re ready for more.',
        },
        { move: 'c2', say: 'I run past you.' },
        { move: 'Nb4+', ask: 'And now?', hint: 'My king and my pawn can both be attacked by one jump.', say: 'Caught! Check, and my pawn falls next.' },
      ],
    },
    {
      part: 'own',
      fen: '8/8/8/8/3N4/8/p1K5/k7 w - - 0 1',
      turns: [
        {
          move: 'Nb3#',
          ask: 'My king hides in the corner behind his own pawn. A draw? Look again.',
          hint: 'My king has no squares left. What’s missing?',
          say: 'Checkmate, with one single knight! My own pawn took my king’s last square.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '6k1/6P1/5K2/8/pp6/8/P1p5/2N5 w - - 1 53',
      turns: [
        { move: 'Nd3', say: 'My knight has to stop three pawns. It’s doing its best.' },
        {
          move: 'b3',
          ask: 'How do you break through?',
          hint: 'My knight can’t look after two pawns far ahead at the same time. Make a second one.',
          say: 'If I take, you take back, and then two pawns are ready to run.',
        },
        { move: 'axb3', say: 'I take.' },
        { move: 'axb3', ask: 'Go on.', hint: 'Take back.', say: 'Two pawns side by side, and one tired knight. One of them gets through.' },
      ],
    },
    {
      part: 'own',
      fen: '7K/5N2/8/8/8/1kp5/8/8 w - - 0 1',
      turns: [
        {
          move: 'Ne5',
          ask: 'The last one. Your knight is far away, and my pawn has two steps left. Find the way back!',
          hint: 'You need to get in front of my pawn, or guard c1. Which jump leads there with your next one?',
          hintDraw: 'gold c1',
          say: 'From here your knight can reach the squares around my pawn.',
        },
        { move: 'c2', say: 'One step left!' },
        { move: 'Nd3', ask: 'Can you still stop it?', hint: 'Which square does my pawn need? Guard it.', say: 'You guard c1. Just in time.' },
        { move: 'Kc3', say: 'I chase your knight.' },
        { move: 'Nc1', ask: 'Where to?', hint: 'The best place in the house.', say: 'Right in front of my pawn. One horse, all alone, and it held me up. Well ridden!' },
      ],
    },
  ],
}

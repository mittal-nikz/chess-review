export default {
  id: 'rookmate',
  version: 2,
  title: 'Mate with one rook',
  about: 'Your king does half the work',
  icon: 'r',
  miss: 'You’re still winning, but there’s something better. Think of your wall, and look at our two kings.',
  remember: [
    'Your rook builds a wall, and your king comes up behind it.',
    'Kings face to face? Give check. If not, wait with your rook.',
    'In the corner, always leave me a square until it’s checkmate.',
  ],
  boards: [
    {
      part: 'see',
      fen: '3k4/8/3K4/8/8/8/8/7R w - - 0 1',
      turns: [
        {
          ask: 'A rook can do it too, but only with your king’s help. Look: our kings stand face to face, with one row between them. Check me from the side.',
          draw: 'gold d6, gold d8, green h1h8',
          move: 'Rh8#',
          say: 'Checkmate! Your rook takes the whole last row, and your king takes the three squares in front of me.',
          sayDraw: 'red c7, red d7, red e7',
        },
      ],
    },
    {
      part: 'see',
      fen: '3k4/8/4K3/8/8/8/8/7R w - - 0 1',
      turns: [
        {
          ask: 'Now your king stands one step to the side. Give the same check, and see what happens.',
          draw: 'gold e6, green h1h8',
          move: 'Rh8+',
          any: true,
          say: 'Check. But this time I have a free square…',
        },
        { move: 'Kc7', say: '…and I just walk away. So wait with your check until our kings stand face to face.', sayDraw: 'gold c7' },
      ],
    },
    {
      part: 'see',
      fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
      turns: [
        {
          ask: 'But my king usually stands in the middle. So first you build a wall. Put your rook on the row right below me.',
          draw: 'green a1a4',
          move: 'Ra4',
          say: 'I can’t step on that row, and I can’t jump over it. Now I have to stay above your wall.',
          sayDraw: 'red b4, red c4, red d4, red e4, red f4, red g4, red h4',
        },
        { move: 'Kd5', say: 'I walk along the wall.', sayDraw: 'green e1d2' },
        {
          ask: 'Your rook can stay where it is. Now bring your king, step by step.',
          move: 'Kd2',
          say: 'That’s the plan: your rook holds the wall, and your king comes up behind it.',
        },
      ],
    },
    {
      part: 'see',
      fen: '8/8/8/4k3/R7/4K3/8/8 w - - 0 1',
      turns: [
        {
          ask: 'Your king has arrived, and look: we stand face to face again. That’s the moment. Check me!',
          draw: 'gold e3, gold e5, green a4a5',
          move: 'Ra5+',
          say: 'Your king takes the three squares below me. So I can only go up.',
          sayDraw: 'red d4, red e4, red f4',
        },
        {
          move: 'Ke6',
          say: 'One row back, and your wall comes after me. Do this a few times, and I’m on the edge.',
          sayDraw: 'red d5, red e5, red f5',
        },
      ],
    },
    {
      part: 'see',
      fen: '8/8/8/5k2/R7/4K3/8/8 w - - 0 1',
      turns: [
        {
          ask: 'Now we don’t stand face to face. If you check me, I slip past your king. So just wait: move your rook one step along the wall.',
          draw: 'gold g4, green a4b4',
          move: 'Rb4',
          say: 'The wall is still there. But now it’s my move, and I have to go somewhere.',
        },
        { move: 'Ke5', say: 'I step in front of your king.', sayDraw: 'green b4b5' },
        {
          ask: 'Face to face. You know what to do.',
          move: 'Rb5+',
          say: 'Exactly. Wait until I stand in front of your king, and then check. You have more time than I do.',
        },
      ],
    },
    {
      part: 'help',
      fen: '8/8/3k4/R7/8/4K3/8/8 w - - 0 1',
      turns: [
        {
          ask: 'Your wall is on the fifth row now. Your king should come closer. But where does he stand best?',
          draw: 'gold d6, gold e3',
          hint: 'Go right up to the wall, one step to the side of my king. Then I’m the one who has to step in front of you.',
          hintDraw: 'gold c4, gold e4',
          move: 'Ke4',
          say: 'Just right. Now it’s my turn, and every step helps you.',
          also: { Kd4: 'That’s good too. But now I step to the side. If you stand next to my line, I may have to step in front of you.' },
        },
        { move: 'Ke6', say: 'I step in front of your king. And now?' },
        {
          hint: 'We stand face to face. What does your rook do then?',
          hintDraw: 'gold e4, gold e6',
          move: 'Ra6+',
          say: 'That was the moment. I have to go back again.',
        },
        { move: 'Kd7', say: 'Now I have only two rows left. The same trick once more, and I’m on the edge.', sayDraw: 'red c6, red d6, red e6' },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: '8/8/1k6/8/R7/4K3/8/8 b - - 0 1',
      turns: [
        { move: 'Kb5', say: 'I walk up to your wall and attack your rook. What do you do?', sayDraw: 'red b5a4' },
        {
          hint: 'The wall should stay. Where on the same row can’t I reach your rook?',
          hintDraw: 'gold a4',
          move: 'Rh4',
          say: 'Far away, and the wall still stands. I walked all the way over there for nothing.',
          also: {
            Rg4: 'Far away, and the wall still stands. I walked all the way over there for nothing.',
            Rf4: 'Good. The wall still stands, and your king guards your rook there.',
            Re4: 'Good. The wall still stands, and your king guards your rook there.',
            Rd4: 'Very good. The wall still stands, and your king guards your rook there.',
          },
          safe: 'Good, your rook is safe. It’s even better if it stays on the fourth row, because then I can’t come down.',
          wrong: {
            Kd3: ['Your king comes closer, but I take your rook. Now nobody can win any more.', 'Kxa4'],
            'Ra5+': ['My king stands right next to that square, so he takes your rook.', 'Kxa5'],
          },
        },
      ],
    },
    {
      part: 'help',
      me: 'w',
      fen: '2k5/7R/3K4/8/8/8/8/8 b - - 0 1',
      turns: [
        { move: 'Kb8', say: 'My king is stuck on the last row, so he runs along it. What do you do?' },
        {
          hint: 'Your rook already does its job. Let your king follow, always one step to the side of mine.',
          hintDraw: 'gold d6',
          move: 'Kc6',
          say: 'Good, you follow me. If I turn around now, I step right in front of your king.',
        },
        { move: 'Ka8', say: 'The corner. I can’t run any further. And now?' },
        {
          hint: 'Come closer, but leave me one square. If I can’t move and it’s not check, it’s stalemate, only a draw.',
          hintDraw: 'gold b8',
          move: 'Kb6',
          say: 'Now I have only one square, and that’s right in front of your king.',
          wrong: { Rb7: ['Now I can’t move, and I’m not in check. Stalemate, only a draw!'] },
        },
        { move: 'Kb8', say: 'I have no choice.' },
        {
          hint: 'We stand face to face, and my king is on the edge.',
          hintDraw: 'gold b6, gold b8',
          move: 'Rh8#',
          say: 'Checkmate. I can run along the edge, but in the corner I have to turn around.',
        },
      ],
    },
    {
      part: 'help',
      fen: 'k7/8/8/K7/8/8/8/1R6 w - - 0 1',
      turns: [
        {
          ask: 'I’m in the corner again, and your rook shuts the b-line. My only free square is a7. Bring your king closer, but be careful!',
          draw: 'gold a7, red b7, red b8',
          hint: 'I need one square to go to, or it’s stalemate. Where can your king stand so that I still have one?',
          hintDraw: 'gold a6, gold b6',
          move: 'Kb6',
          say: 'Clever. You took a7 away, but your king stands in front of your rook now, so b8 is free.',
          sayDraw: 'gold b8',
          wrong: { Ka6: ['Now I have no square left, and I’m not in check. Stalemate, only a draw!'] },
        },
        { move: 'Kb8', say: 'I have to go there. But your rook isn’t ready to check me yet. What do you do?' },
        {
          hint: 'Make a quiet move that sends me back into the corner. Which line should your rook shut?',
          hintDraw: 'gold c7, gold c8',
          move: 'Rc1',
          say: 'A quiet move, and a strong one. The c-line is shut.',
        },
        { move: 'Ka8', say: 'So I have to go back.' },
        {
          hint: 'Your king takes a7 and b7. What’s left is my own row.',
          hintDraw: 'red a7, red b7, gold b8',
          move: 'Rc8#',
          say: 'Checkmate. Near the corner, count my free squares before every move.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '3k4/7R/2pK4/8/2B5/2r4p/8/8 b - - 5 66',
      turns: [
        { move: 'Rxc4', say: 'A real game. I take your bishop, and my pawn on h3 wants to become a queen. You only have a rook. What do you do?' },
        {
          hint: 'Don’t look at my pawn. Look at our two kings.',
          hintDraw: 'gold d6, gold d8',
          move: 'Rh8#',
          say: 'Checkmate! My pawn needed two more moves, and you needed only one. Did you see our kings?',
          wrong: { Rxh3: ['My pawn is gone, but now it’s just a draw. You had something much better.'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '6K1/6P1/4k3/8/8/r7/p7/5R2 w - - 4 71',
      turns: [
        { move: 'Kf8', say: 'Now you have the black pieces. My pawn needs only one more step to become a queen. What do you do?' },
        {
          hint: 'How many squares does my king still have? Your king takes some of them, and my own pawn takes another.',
          hintDraw: 'gold f8',
          move: 'Ra8#',
          say: 'Checkmate! We didn’t stand face to face, but my own pawn was in my way.',
          wrong: { 'a1=Q': ['You get a queen, but so do I, and mine gives check.', 'g8=Q+'] },
        },
      ],
    },
    {
      part: 'own',
      fen: '4k3/7R/8/8/8/8/8/4K3 w - - 0 1',
      play: { goal: 'mate' },
      ask: 'Now play it out against me. My king is already stuck on the edge. So your rook can stay, and your king has to walk.',
      tips: [
        { until: 'close', say: 'Bring your king closer. The rook only moves if I attack it, and then it goes far away on the same row.' },
        { say: 'If we stand face to face, check me. If not, follow my king, or wait with your rook on its row.' },
      ],
      say: 'Checkmate! Your king really did half the work.',
    },
    {
      part: 'own',
      fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
      play: { goal: 'mate' },
      ask: 'And now everything, from the middle of the board. It takes a while, so be patient. How do you start?',
      tips: [
        { until: 'close', say: 'Build your wall right below me, and bring your king up. If I attack your rook, it runs along the wall.' },
        { until: 'edge', say: 'Face to face? Then check me, and I have to go back. If not, wait with your rook along the wall.' },
        { say: 'I’m on the edge. Keep me there, follow me with your king, and check when we stand face to face.' },
      ],
      say: 'Checkmate! This is one of the hardest things for a beginner, and you did it all by yourself.',
    },
  ],
}

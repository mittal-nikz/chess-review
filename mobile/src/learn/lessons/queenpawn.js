// Queen against a pawn that's one step from becoming a queen itself.
const CHECKED = 'Good, a check. My pawn can’t move while my king is in danger.'

export default {
  id: 'queenpawn',
  version: 2,
  title: 'Queen against pawn',
  about: 'Stop it, then bring your king',
  icon: 'q',
  topic: 'endgame',
  miss: 'Careful, my pawn needs only one free move. What can you do that gives me no time?',
  remember: [
    'Give checks until the king has to stand in front of his own pawn.',
    'That’s your free move: bring your king one step closer, and start again.',
    'Is the pawn on the edge, or two files from it? Then watch out for stalemate.',
  ],
  boards: [
    {
      part: 'see',
      fen: '8/8/1K6/8/8/8/3pk3/7Q w - - 0 1',
      open: 'My pawn is one step away from becoming a queen. Your queen can hold it up, but she can’t win alone. Your king is far away, and he has to help.',
      openDraw: 'red d2, red d1, gold b6',
    },
    {
      part: 'see',
      fen: '8/8/1K6/8/8/8/3pk3/7Q w - - 0 1',
      turns: [
        { move: 'Qe4+', ask: 'Start with a check, close to my king.', draw: 'green h1e4', say: 'While I’m in check, my pawn can’t move.' },
        { move: 'Kf2', say: 'I stay near my pawn.' },
        { move: 'Qd3', ask: 'Now attack my pawn from behind.', draw: 'green e4d3', say: 'If it steps forward now, you just take it.' },
        { move: 'Ke1', say: 'So I guard it.' },
        { move: 'Qe3+', ask: 'And another check.', draw: 'green d3e3', say: 'I can’t leave my pawn, so there’s only one square for my king.' },
        { move: 'Kd1', say: 'Look where I am now: in front of my own pawn!' },
        { move: 'Kc5', ask: 'My pawn is blocked, so you have a free move. Bring your king.', draw: 'green b6c5', say: 'One step closer. Do the same again and again, until your king arrives.' },
      ],
    },
    {
      part: 'see',
      fen: '8/8/8/8/2K5/4Q3/3p4/3k4 w - - 0 1',
      turns: [
        { move: 'Kc3', ask: 'Here your king has nearly arrived. One more step.', draw: 'green c4c3', say: 'Now they attack my pawn together.' },
        { move: 'Kc1', say: 'I have to move.' },
        { move: 'Qxd2+', ask: 'Take the pawn.', draw: 'green e3d2', say: 'The pawn is gone, and I’m still in check.' },
        { move: 'Kb1', say: 'My last square.' },
        { move: 'Qb2#', ask: 'And finish it, right next to my king.', draw: 'green d2b2', say: 'Checkmate. Your king guards the queen, just like you know it.' },
      ],
    },
    {
      part: 'see',
      fen: '8/8/1K6/8/8/1Q6/2p5/k7 w - - 0 1',
      open: 'Some pawns are special. Here I hid in the corner. If you take my pawn, I have no move left and I’m not in check. That’s stalemate, only a draw!',
      openDraw: 'red b3c2, gold a1',
    },
    {
      part: 'help',
      fen: '8/8/8/1K6/8/4Q3/3p4/3k4 w - - 0 1',
      turns: [
        {
          move: 'Kc4',
          ask: 'What do you do with this moment?',
          draw: 'gold d1, gold d2',
          hint: 'My king blocks his own pawn. So you don’t need a check right now.',
          wrong: { 'Qxd2+': ['My king guards that pawn. Now your queen is gone, and it’s a draw.', 'Kxd2'] },
          also: { Kb4: 'Yes, use the free move for your king. He’s coming closer.' },
          say: 'Exactly, a free move for your king. Every time I block my pawn, he comes closer.',
        },
      ],
    },
    {
      part: 'help',
      fen: '8/8/8/3K4/8/8/1pk5/7Q w - - 0 1',
      turns: [
        {
          move: 'Qe4+',
          ask: 'My pawn is ready to step to b1. Your king isn’t there yet. What now?',
          draw: 'red b2, red b1',
          hint: 'First you need time. What stops my pawn from moving at once?',
          wrong: { Kc4: ['Your king is on his way, but my pawn gets there first.', 'b1=Q'] },
          also: { 'Qg2+': CHECKED, 'Qh2+': CHECKED, 'Qh7+': CHECKED },
          say: CHECKED,
        },
        { move: 'Kc1', say: 'I hide next to my pawn.' },
        {
          move: 'Qc4+',
          ask: 'Go on. Where should my king end up?',
          hint: 'You want him in front of his own pawn, on b1. Which check drives him there?',
          say: 'I can run away from my pawn, or step in front of it. Both are good for you.',
        },
      ],
    },
    {
      part: 'help',
      fen: '8/8/8/4K3/8/8/p7/1k4Q1 b - - 0 1',
      turns: [
        {
          move: 'Kb2',
          ask: 'Now the other side: the pawn is yours, and it’s on the edge. I’m checking you. Can you save the game?',
          draw: 'gold a2',
          hint: 'Stay next to your pawn, so that it can still become a queen.',
          wrong: { Kc2: ['You leave your pawn alone, so I stop it for good.', 'Qa1'] },
          say: 'You stay close, and your pawn is ready to go.',
        },
        { move: 'Qf2+', say: 'Another check.' },
        {
          move: 'Kb1',
          ask: 'And again.',
          hint: 'Don’t run away. Which squares are next to your pawn?',
          say: 'I can check you all day. If I drive you into the corner, you have no move left, and that’s stalemate. So my king never gets a free move.',
        },
      ],
    },
    {
      part: 'own',
      fen: '8/8/8/8/2K3Q1/8/p7/1k6 w - - 0 1',
      turns: [
        {
          move: 'Kb3',
          ask: 'A pawn on the edge is usually a draw. But this time your king is close. Can you win?',
          hint: 'Let my pawn become a queen! Then look at my king.',
          hintDraw: 'gold b1, gold c4b3',
          say: 'You let me have my queen? How brave.',
        },
        { move: 'a1=Q', say: 'Here she is!' },
        { move: 'Qd1#', ask: 'And now?', hint: 'My new queen stands in my own king’s way. Look along the first row.', say: 'Checkmate! My new queen even took my king’s last square.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '8/6K1/6P1/1p6/3p4/2k5/7Q/q7 b - - 0 51',
      turns: [
        { move: 'd3', say: 'Both of us have a queen here, and I have two dangerous pawns.' },
        {
          move: 'Qe5+',
          ask: 'What do you see?',
          hint: 'My king and my queen stand on the same long diagonal.',
          say: 'Check, and my queen is behind my king.',
          sayDraw: 'gold c3, gold a1',
        },
        { move: 'Kc2', say: 'My king has to move.' },
        { move: 'Qxa1', ask: 'Take your prize.', hint: 'What did my king leave behind?', say: 'And now it’s your queen against my pawns. That’s a fight you know how to win.' },
      ],
    },
    {
      part: 'own',
      fen: '8/8/8/1K6/8/8/4pk2/Q7 w - - 0 1',
      ask: 'Now all of it, on your own. Stop my pawn, bring your king, and give checkmate.',
      play: { goal: 'mate' },
      tips: [
        { until: 'close', say: 'Check me until I stand in front of my pawn. Then use the free move for your king.' },
        { say: 'Your king is here. Take my pawn when it’s safe, or look for checkmate.' },
      ],
      hint: 'Start with a check, so that my pawn has no time.',
      say: 'Checkmate! Queen and king together, that’s the whole secret.',
    },
  ],
}

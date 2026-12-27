export default {
  id: 'guards',
  version: 2,
  title: 'Enough guards',
  about: 'Attacked twice? Guard it twice',
  icon: 'k',
  topic: 'defence',
  miss: 'Count again. How many of my pieces attack it, and how many of yours really guard it?',
  remember: [
    'Attacked twice? Then you need two guards.',
    'A guard that can’t move, or has another job, doesn’t count.',
    'Not enough guards? Take an attacker, or take something else for it.',
  ],
  boards: [
    {
      part: 'see',
      fen: '3r2k1/5ppp/2n5/8/3N4/8/2P2PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'My knight and my rook both attack your knight. Only your rook guards it. Is one guard enough? Push your pawn to h3, and see.',
          draw: 'red c6d4, red d8d4, green h2h3',
          move: 'h3',
          any: true,
          say: 'A quiet move. So I start taking.',
        },
        { move: 'Nxd4', say: 'I take your knight.', sayDraw: 'green d1d4' },
        { ask: 'Take back.', move: 'Rxd4', any: true, say: 'One for one, so far. But look who’s behind.' },
        { move: 'Rxd4', say: 'I had a second attacker, and you had no second guard. Two against one, and that cost you a rook.' },
      ],
    },
    {
      part: 'see',
      fen: '3r2k1/5ppp/2n5/8/3N4/8/2P2PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'The same board again. I attack your knight twice, so you need two guards. Who can help your rook?',
          draw: 'red c6d4, red d8d4, green c2c3',
          move: 'c3',
          say: 'Two against two! If I take now, we only trade a knight for a knight. That’s fair, so I win nothing.',
          sayDraw: 'green c3d4, green d1d4',
        },
      ],
    },
    {
      part: 'see',
      fen: '6k1/5ppp/5n2/8/1b2B3/2N5/PP3PPP/4K3 w - - 0 1',
      turns: [
        {
          ask: 'My knight attacks your bishop, and your knight guards it. One against one. Is that enough? Push your pawn to h3, and find out.',
          draw: 'red f6e4, gold c3, green h2h3',
          move: 'h3',
          any: true,
          say: 'One against one. It sounds fine…',
        },
        {
          move: 'Nxe4',
          say: '…but your knight can’t take back! My bishop looks at your king behind it. A guard that can’t move doesn’t count.',
          sayDraw: 'red b4e1',
        },
      ],
    },
    {
      part: 'see',
      fen: '2r3k1/5ppp/1b6/8/3N4/8/P4PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'One attacker and one guard again. Your rook can move, so all is well, isn’t it? Push your pawn to a3.',
          draw: 'red b6d4, gold d1, green a2a3',
          move: 'a3',
          any: true,
          say: 'You trust your rook. Let’s see.',
        },
        { move: 'Bxd4', say: 'I take your knight.', sayDraw: 'green d1d4' },
        { ask: 'Take back with your rook.', move: 'Rxd4', any: true, say: 'It did its job. But it had another job too: guarding your first row!' },
        { move: 'Rc1+', say: 'Check, and on my next move it’s checkmate. One guard can’t do two jobs at the same time.' },
      ],
    },
    {
      part: 'help',
      fen: '6k1/5ppp/5n2/8/1b2B3/2N5/PP3PPP/4K3 w - - 0 1',
      turns: [
        {
          ask: 'You know this one. My knight attacks your bishop, and your knight can’t really guard it. What do you do this time?',
          draw: 'red f6e4, red b4e1',
          hint: 'Find a guard that’s free to take back. Or move your bishop to a safe square.',
          hintDraw: 'gold e4, gold f2',
          move: 'f3',
          say: 'That’s a real guard! If I take your bishop now, your pawn takes back.',
          sayDraw: 'green f3e4',
          safe: 'Good, your bishop is out of danger. You could also have given it a real guard, with your pawn to f3.',
          wrong: {
            a3: ['You attack my bishop, but it takes your knight, with check. You take back, and then I take your bishop.', 'Bxc3+'],
            Kd2: ['Your king is still behind your knight, so it still can’t take back. And this is check, too.', 'Nxe4+'],
          },
        },
      ],
    },
    {
      part: 'help',
      fen: '5r1k/1p4pp/p4q2/8/8/1Q6/P4PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'My queen and my rook both look at your pawn on f2, and only your king guards it. My pawn on b7 is free, by the way. What now?',
          draw: 'red f6f2, gold b7',
          hint: 'If my queen takes on f2, my rook guards her there. So your king can’t take her. Who can help him?',
          hintDraw: 'red f8f2, gold d1',
          move: 'Rf1',
          say: 'Good, now f2 has a real guard. Your king can only take a piece when nobody guards it.',
          sayDraw: 'green f1f2',
          safe: 'Good, you saw the danger. Your king alone was no real guard, because my rook stands behind my queen.',
          wrong: { Qxb7: ['You get a pawn, and I get your king! After this check, checkmate comes very soon.', 'Qxf2+'] },
        },
      ],
    },
    {
      part: 'help',
      fen: '2br2k1/1p3ppp/2n5/1B6/3N4/8/5PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'I attack your knight twice, and it has only one guard. This time there’s no pawn to help. What else can you do?',
          draw: 'red c6d4, red d8d4',
          hint: 'If you can’t add a guard, take away an attacker.',
          hintDraw: 'gold c6, gold b5',
          move: 'Bxc6',
          say: 'One attacker is gone! Now it’s one against one, and your knight holds.',
          wrong: {
            Nxc6: ['Your knight takes something, but it opens the line to your rook.', 'Rxd1+'],
            Nf3: ['Your knight runs away, and now nobody stands between my rook and yours.', 'Rxd1+'],
          },
          miss: 'I still have two attackers, and you have one guard. Can you take one of my attackers?',
        },
        { move: 'bxc6', say: 'I take back. A bishop for a knight is a fair trade, and you didn’t lose anything.' },
      ],
    },
    {
      part: 'help',
      fen: '3r2k1/4nppp/1b6/5N2/3B4/8/P4PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'Two attackers and only one guard, once more. Your bishop is in danger. But before you look for a guard, can you take something?',
          draw: 'red b6d4, red d8d4',
          hint: 'Your knight can take a piece with check. Then I have no time to take your bishop.',
          hintDraw: 'gold f5, gold e7',
          move: 'Nxe7+',
          say: 'A free knight, and it’s check! So I have no time to take your bishop.',
          wrong: {
            Bxb6: ['Your bishop was closing the line between our rooks. That’s checkmate.', 'Rxd1#'],
            Be3: ['Your bishop was closing the line between our rooks. I take yours, and that’s checkmate.', 'Rxd1#'],
          },
          miss: 'You can win something here. Which of my pieces has no guard?',
        },
        { move: 'Kf8', say: 'My king attacks your knight. And your bishop still needs a second guard!' },
        {
          hint: 'Your knight has to go anyway. From where can it guard your bishop?',
          hintDraw: 'gold e7, gold d4',
          move: 'Nf5',
          say: 'Safe, and a guard again. Sometimes the best answer is to take something first, and count later.',
          sayDraw: 'green f5d4',
          also: { Nc6: 'Safe, and a guard again. Sometimes the best answer is to take something first, and count later.' },
          safe: 'Good, you’re a whole knight ahead. Sometimes the best answer is to take something first, and count later.',
        },
      ],
    },
    {
      part: 'help',
      fen: '4k3/pp1n1ppp/8/1B2n3/8/5N2/PP3PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Now you’re attacking. Your knight looks at mine on e5, and my other knight guards it. Can you take it anyway?',
          draw: 'gold e5, gold d7',
          hint: 'Your bishop, my knight on d7 and my king all stand in one line.',
          hintDraw: 'gold d7, green b5d7',
          move: 'Nxe5',
          say: 'Yes! My knight on d7 can’t take back, because my king stands behind it. My only guard didn’t count.',
          wrong: { 'Bxd7+': ['That’s only a fair trade, because my other knight takes back. You could have won a whole knight.', 'Nxd7'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '6k1/p1p2rp1/1p5p/4p1q1/2Q5/P1P5/1P4PP/5RK1 b - - 5 28',
      turns: [
        {
          ask: 'Real games now, and you’re on your own, with the black pieces. My queen and my rook both attack your rook. What do you do?',
          hint: 'Your rook can’t move, because your king is behind it. He’s its only guard. Who else can help?',
          hintDraw: 'gold f7, gold g5',
          move: 'Qe7',
          say: 'Two against two. I can take your rook now, but then we only trade, and nobody wins anything.',
          also: { Qg6: 'Two against two. I can take your rook now, but then we only trade, and nobody wins anything.' },
          wrong: {
            'Qe3+': ['A check, but my king just steps aside. And your rook still has only one guard.', 'Kh1'],
            Kh7: ['Now your king doesn’t guard your rook any more, and it’s my turn.', 'Qxf7'],
            Kh8: ['Now your king doesn’t guard your rook any more, and it’s my turn.', 'Rxf7'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r2q2rk/1p2R2n/p1pp1p2/8/2P1Q3/PP3P2/6BK/R7 b - - 1 32',
      turns: [
        {
          ask: 'You’re Black again. My queen and my rook attack your knight on h7, and only your king guards it. What’s your answer?',
          hint: 'You don’t need a new guard if one of my attackers can’t get through any more.',
          hintDraw: 'red e4h7, red e7h7, gold g8',
          move: 'Rg6',
          say: 'You closed my queen’s line! Now it’s one attacker against one guard, and your knight holds.',
          also: { Rg7: 'You closed my rook’s line, and your rook guards the knight as well. Now it holds.' },
          wrong: {
            Ng5: ['Your knight attacks my queen, but she comes in with check. Checkmate is next.', 'Qh4+'],
            Nf8: ['Your knight runs, and leaves the door open. After this check, checkmate is next.', 'Qh4+'],
            Qxe7: ['A queen for a rook, that’s too expensive.', 'Qxe7'],
          },
          miss: 'I still have two attackers. Can you shut one of them out?',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '2r2rk1/p3ppbp/3pb1p1/qP6/3Bn3/1PN2P2/P2QB1PP/R4RK1 w - - 0 15',
      turns: [
        {
          ask: 'You’re White. My knight attacks your queen, and three of my pieces attack your knight on c3. That’s too many! What do you do?',
          hint: 'You can’t bring enough guards. So take an attacker, but choose well who takes it.',
          hintDraw: 'gold e4',
          move: 'fxe4',
          say: 'Right! My knight attacked two of your pieces, so it had to go. I still win your knight on c3, but that’s a fair trade.',
          wrong: { Nxe4: ['Your knight was standing between my queen and yours. Now that line is open.', 'Qxd2'] },
          miss: 'My knight on e4 is the biggest problem. Who can take it, without opening a line for me?',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '5rk1/1b3qpp/p3nb2/1pp1p3/4P1Q1/2PPB2P/PP3RP1/5RK1 b - - 8 24',
      turns: [
        {
          ask: 'You’re Black. My two rooks attack your bishop on f6. Your queen and your pawn on g7 guard it. So is everything fine?',
          hint: 'My queen looks at g7, and your king stands behind that pawn. Can it really take back?',
          hintDraw: 'gold g7, red g4g8',
          move: 'Qe7',
          say: 'Your pawn on g7 can’t move, so it was no guard. But now your queen and your rook both guard the bishop, and that’s enough.',
          also: {
            Kh8: 'Good! Your king leaves my queen’s line, so your pawn on g7 can take back again.',
            h5: 'Good! You attack my queen, so I have no time to take anything.',
          },
          wrong: {
            Nd4: ['Your knight looks great there. But I take your bishop, and your pawn on g7 can’t take back.', 'Rxf6'],
            Bc8: ['My rook takes, and your pawn on g7 can’t take back. My queen looks at your king behind it.', 'Rxf6'],
            Bc6: ['My rook takes, and your pawn on g7 can’t take back. My queen looks at your king behind it.', 'Rxf6'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '6r1/k4p2/p1p2p2/2Pqr3/1P1PR2Q/P6P/7K/R7 w - - 4 38',
      turns: [
        {
          ask: 'The last one, and the hardest. You’re White. My queen and my rook attack your rook on e4. You could take my rook. Do you?',
          hint: 'Your rook stands between my queen and your king. So it has to stay there. Who can guard it a second time?',
          hintDraw: 'gold e4, red d5g2',
          move: 'Rae1',
          say: 'Your rook stays, and now it has two guards. Count my attackers, count your guards, and check that they’re free. That’s all!',
          wrong: {
            Rxe5: ['You take my rook, and open the way for my queen. That’s checkmate!', 'Qg2#'],
            dxe5: ['You take my rook with your pawn. But that opens the way for my queen, and you can’t stop her any more.', 'Qd2+'],
            Qf4: ['Your queen still guards your rook. But that’s one guard against two attackers.', 'Rxe4'],
          },
        },
      ],
    },
  ],
}

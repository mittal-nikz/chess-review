// The bishop takes the way out, and the rook gives checkmate.
export default {
  id: 'bishoprook',
  version: 2,
  title: 'Rook and bishop',
  about: 'The bishop closes the last way out',
  icon: 'b',
  topic: 'mate2',
  miss: 'My king gets away after that. Which diagonal does your bishop cover?',
  remember: [
    'Does your bishop cover the king’s way out? Then look for a square for your rook.',
    'The rook strikes on the last row or on the edge, where the king can’t step back.',
    'Often one of his pieces guards that row. Pull it away first, even with your queen.',
  ],
  boards: [
    {
      part: 'see',
      fen: '4k3/5pp1/8/6B1/8/8/5PPP/3R2K1 w - - 0 1',
      turns: [
        { move: 'Rd8#', ask: 'My king would like to step to e7 or d7. Your bishop covers e7 and guards d8. So where does your rook go?', draw: 'green d1d8, gold g5d8', say: 'Checkmate. The bishop guards your rook and closes the way to e7.' },
      ],
    },
    {
      part: 'see',
      fen: '4k3/5pp1/8/8/8/6B1/5PPP/3R2K1 w - - 0 1',
      open: 'Now your bishop stands on another diagonal. If your rook goes to d8, my king just takes it. A small difference, and no checkmate.',
      openDraw: 'red e8d8, gold g3',
    },
    {
      part: 'see',
      fen: '6k1/5p2/5Bp1/8/8/8/5PP1/6KR w - - 0 1',
      turns: [
        { move: 'Rh8#', ask: 'A king behind his pawns, and a bishop on the long diagonal. Your rook has the whole h-file. Use it!', draw: 'green h1h8, gold f6h8', say: 'Checkmate. The bishop guards h8 and g7. Holes near a king are dangerous when a bishop lives there.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: '4k3/2R1b2p/3pBpp1/3Pp3/2P5/3r2P1/5P1P/6K1 b - - 1 35',
      turns: [
        { move: 'Kd8', say: 'My king attacks your rook.' },
        { move: 'Rc8#', ask: 'Does your rook have to run away?', draw: 'gold e6, gold c7', hint: 'What does your bishop on e6 cover?', say: 'Checkmate. Your bishop guards c8 and d7, and my own bishop is in my way.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'w',
      fen: 'r1k4r/pppb2q1/6n1/3R2Bp/6pP/8/PPP1QPP1/2K4R b - - 0 23',
      turns: [
        { move: 'Re8', say: 'My rook attacks your queen.' },
        {
          move: 'Qxe8+',
          ask: 'Your bishop looks at d8. What’s stopping your rook?',
          draw: 'gold g5d8, gold d5',
          hint: 'My bishop on d7 stands in the way, and my rook guards the row. Which move changes both?',
          say: 'Your queen for a rook? My bishop has to take her.',
        },
        { move: 'Bxe8', say: 'And now the d-file is open.' },
        { move: 'Rd8#', ask: 'Go on.', hint: 'It’s the first board again.', say: 'Checkmate. My bishop had to move, and that was the whole idea.' },
      ],
    },
    {
      part: 'help',
      real: true,
      me: 'b',
      fen: '8/3k4/1b1Pp2p/1P2Bp2/5Pp1/1R4P1/2r3KP/8 w - - 5 35',
      turns: [
        { move: 'Kh1', say: 'You gave check with your rook, and I hide in the corner.' },
        { move: 'Rc1+', ask: 'You’re Black. Is the corner a good place?', draw: 'gold b6, gold h1', hint: 'Which square next to my king does your bishop cover?', say: 'Check on my first row.' },
        { move: 'Kg2', say: 'I step up again.' },
        { move: 'Rg1#', ask: 'And now?', hint: 'Go close. Your bishop guards you from far away.', say: 'Checkmate. A bishop can help from the other end of the board.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'b',
      fen: '1r4k1/p1b2ppp/Q7/3br3/8/4N1P1/P4P1q/3R1RK1 w - - 0 26',
      turns: [
        { move: 'Kxh2', say: 'You gave me your queen. How kind!' },
        { move: 'Rh5+', ask: 'Were you just being kind?', hint: 'My king stands on the h-file, and your bishop on d5 looks at h1.', say: 'Check. Hm.' },
        { move: 'Kg1', say: 'Back home.' },
        { move: 'Rh1#', ask: 'And now?', hint: 'Your bishop guards the corner.', say: 'Checkmate. The queen was only there to pull my king out.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '5r1k/r3qpp1/2b1pN1Q/pp1pP3/3P3R/n1P4P/6P1/1B3RK1 b - - 0 28',
      turns: [
        { move: 'gxh6', say: 'I take your queen with my pawn.' },
        { move: 'Rxh6+', ask: 'How does it go on?', hint: 'Your rook has the h-file now. What does your bishop on b1 look at?', say: 'Check from your rook.' },
        { move: 'Kg7', say: 'I step up to attack it.' },
        { move: 'Rh7#', ask: 'And now?', hint: 'Look at the long diagonal from b1.', say: 'Checkmate. Your bishop guarded h7 all the way from b1.' },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '4rrk1/pp3qBp/3p1Pp1/3p4/4n2Q/1P3R2/P5PP/5RK1 b - - 5 28',
      turns: [
        { move: 'Nd2', say: 'My knight attacks both of your rooks. A fork!' },
        { move: 'Qxh7+', ask: 'Impressed?', hint: 'Your bishop on g7 covers h8. Which file does your rook need?', say: 'You’re not impressed at all.' },
        { move: 'Kxh7', say: 'I have to take her.' },
        { move: 'Rh3+', ask: 'Go on.', hint: 'My king stands on the h-file now.', say: 'Check.' },
        { move: 'Kg8', say: 'My only square.' },
        { move: 'Rh8#', ask: 'Finish it.', hint: 'Who guards h8?', say: 'Checkmate. When your bishop sits next to my king, every open line is deadly.' },
      ],
    },
  ],
}

// What to do when there's nothing to take: four questions that find a plan.
export default {
  id: 'plan',
  version: 2,
  title: 'Nothing to take?',
  about: 'Wake up your laziest piece',
  icon: 'b',
  miss: 'There’s something better. What do I want? And which of your pieces does nothing yet?',
  remember: [
    'First ask what I want. Stop it, best with a move that also helps you.',
    'Then find your laziest piece and give it something to do.',
    'Rooks need open lines. And weak pawns, which no other pawn can guard, need visitors.',
  ],
  boards: [
    {
      part: 'see',
      fen: '5rk1/pb3ppp/8/8/6q1/2N1P3/PP3PPP/1Q3RK1 w - - 0 1',
      turns: [
        {
          ask: 'Often there’s nothing to take. Then four questions help. The first one: what do I want? Here it’s checkmate on g2. Close the line!',
          draw: 'red g4g2, gold b7, green f2f3',
          move: 'f3',
          say: 'My bishop sees only your pawn now, and my queen has to move. You stopped me and won time as well.',
          sayDraw: 'gold f3g4',
        },
      ],
    },
    {
      part: 'see',
      fen: 'r5k1/pp3ppp/2n5/8/8/2P2N2/PP3PPP/R5K1 w - - 0 1',
      turns: [
        {
          ask: 'Second question: which of your pieces is the laziest? Your rook sleeps in the corner. Give it the open file.',
          draw: 'gold a1, green a1d1',
          move: 'Rd1',
          say: 'From here it looks all the way up the board. That’s a job for a rook!',
        },
        { move: 'Kf8', say: 'I don’t see the danger yet.' },
        {
          ask: 'Go in!',
          draw: 'gold b7, green d1d7',
          move: 'Rd7',
          say: 'Now it attacks my pawn on b7, and my pieces have to look after it. One lazy piece became your best one.',
        },
      ],
    },
    {
      part: 'see',
      fen: 'r5k1/p4ppp/1pn5/8/2P5/5N2/P4PPP/2R3K1 w - - 0 1',
      turns: [
        {
          ask: 'Third question: can you open a line? Your rook stands behind its own pawn and sees nothing. Push the pawn against mine.',
          draw: 'gold c1, red b6, green c4c5',
          move: 'c5',
          say: 'If the pawns are traded, the file is open.',
        },
        { move: 'bxc5', say: 'I take.' },
        {
          ask: 'And your rook takes back.',
          draw: 'green c1c5',
          move: 'Rxc5',
          say: 'What a difference! Your rook came out, and it even attacks my knight. A pawn can open the door for a bigger piece.',
        },
      ],
    },
    {
      part: 'see',
      fen: '3r2k1/pp3ppp/8/3p4/5N2/8/PP3PPP/R5K1 w - - 0 1',
      turns: [
        {
          ask: 'Fourth question: which of my pawns is weak? My pawn on d5 has no pawn next to it that could guard it. Attack it once more!',
          draw: 'red d5, green a1d1',
          move: 'Rd1',
          say: 'Two attackers, and only my rook guards it.',
        },
        {
          move: 'd4',
          say: 'It steps forward, but it’s just as weak there. My rook has to stay and watch it, and can’t do anything else.',
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: '4r1k1/pR3pp1/1bp3bp/8/6n1/1BN3B1/PPP2PPP/6K1 w - - 0 1',
      turns: [
        {
          ask: 'Now a real game. First question: what do I want? My knight is annoying, but look at my rook too, before you chase it.',
          draw: 'gold g4, gold e8',
          hint: 'Your king has no way out of the first row, and my rook can go there at once.',
          hintDraw: 'red e8e1',
          move: 'Kf1',
          say: 'Your king guards e1 now, and your pawn on f2 as well. Next you can really chase my knight away.',
          sayDraw: 'gold e1, gold f2',
          wrong: {
            h3: ['It attacks my knight, but I don’t need it. My rook gives checkmate on the first row.', 'Re1#'],
          },
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: 'rnbq1rk1/pp2npp1/2p1p3/4P1Q1/3PN3/3B4/PP3PPP/R4RK1 b - - 0 1',
      turns: [
        {
          ask: 'You’re Black. My knight wants to jump to f6 and give check. And two of your pieces next to your queen are still asleep. What helps?',
          draw: 'red e4f6',
          hint: 'Wake up a piece that can take my knight if it jumps to f6.',
          hintDraw: 'gold f6',
          move: 'Nd7',
          say: 'Awake at last! From here your knight guards f6, and it hits my pawn on e5 as well.',
          sayDraw: 'gold d7f6, gold d7e5',
          wrong: {
            Nf5: ['Now nobody watches f6. I give check, and your queen has to give herself up.', 'Nf6+'],
            Qxd4: ['A free pawn? No, my knight gives check, and on the next move I give checkmate.', 'Nf6+'],
          },
        },
      ],
    },
    {
      part: 'help',
      fen: 'r1bqk2r/pp1n1ppp/2pbpn2/8/2BP4/2N1PN2/PPQ2PPP/R1B1R1K1 w kq - 0 1',
      turns: [
        {
          ask: 'You’re White. Your bishop on c1 and your rook on e1 both stare at the same pawn. Can you open a line for them?',
          draw: 'gold c1, gold e1',
          hint: 'It’s your pawn on e3 that shuts them both in.',
          hintDraw: 'gold e3',
          move: 'e4',
          say: 'Your bishop can see again, and your rook helps the pawn. Next it wants to go on and attack my bishop and my knight.',
          sayDraw: 'gold c1h6, gold e4e5',
          safe: 'That’s fine too. But a push with your e-pawn wakes up your bishop and your rook at once.',
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: 'r4rk1/pp1q1ppp/3b4/3p2B1/8/5Q1P/PP3PP1/R3R1K1 w - - 0 1',
      turns: [
        {
          ask: 'White now. My pawn on d5 is weak, and it looks as if nobody guards it. Do you take it, or bring more help first?',
          draw: 'gold d5',
          hint: 'Don’t hurry. Which of your pieces isn’t helping yet?',
          hintDraw: 'gold a1',
          move: 'Rad1',
          say: 'Good. Your last sleeping piece joins in, and my pawn has a new problem.',
          sayDraw: 'gold d1d5',
          wrong: { Qxd5: ['Too soon! My bishop gives check and opens the line for my queen. She takes yours next.', 'Bh2+'] },
          safe: 'That’s playable. But your rook in the corner still sleeps, and d1 would be a good place for it.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '5r1k/pp4pp/4Q3/b3p3/8/7P/P1r2PP1/RN4K1 w - - 0 1',
      turns: [
        {
          ask: 'You’re on your own now, as White. My pawn on e5 is free, or so it seems. What do you do?',
          hint: 'Your queen plays alone. Two of your pieces are still at home.',
          hintDraw: 'gold a1, gold b1',
          move: 'Na3',
          say: 'Your knight comes out, attacks my rook, and makes room for your own rook. Three good things in one move!',
          sayDraw: 'gold a3c2',
          wrong: { Qxe5: ['Now I give check, your king has to step to h2, and my bishop pins your queen there.', 'Rc1+'] },
          safe: 'Good enough. But your knight and your rook still sleep. The knight could come out and attack my rook.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r1b2rk1/ppp2ppp/3q1b2/3P4/2Bn2n1/2N2N2/PP3PPP/R1BQ1RK1 w - - 0 1',
      turns: [
        {
          ask: 'White again. My knights have come very close. Before you do anything else, find out what I want.',
          hint: 'My queen looks at h2. Which of your pieces guards it, and which of mine attacks that piece?',
          hintDraw: 'red d6h2, red d4f3',
          move: 'g3',
          say: 'Right! My queen’s line to h2 is closed, and your king is safe for now. First my plan, then yours.',
          sayDraw: 'gold g3',
          wrong: { h3: ['You attack my knight, but I take the guard of h2 with check. Then my queen gives checkmate.', 'Nxf3+'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r2q1r1k/ppp3p1/2npQ2p/2b5/8/5N2/PP1B1PPP/2R2RK1 w - - 0 1',
      turns: [
        {
          ask: 'White once more. My king stands in the corner behind two pawns. Which of your pieces could do more than it does now?',
          hint: 'One of your pieces would love a long, open line that ends at my king.',
          hintDraw: 'gold g7, gold h8',
          move: 'Bc3',
          say: 'One small step, and your bishop looks through the whole board at my king. That’s its best line.',
          sayDraw: 'gold c3g7',
          wrong: { Bxh6: ['That’s one pawn for a bishop. My rook attacks your queen, and then I take your bishop.', 'Rf6'] },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '3r1b2/1pk2p2/p2p1p2/3Rp2r/4BP2/2P3K1/PP5P/7R b - - 0 1',
      turns: [
        {
          ask: 'You’re Black. My king stands out in the open, and your rook on d8 would love to give him a check. What’s in the way?',
          hint: 'Your bishop does nothing on f8, and it blocks the whole row. Where does it stand safely?',
          hintDraw: 'gold f8, gold d8g8',
          move: 'Be7',
          say: 'Your bishop steps aside, and your rook is awake too. Sometimes one lazy piece keeps another one asleep.',
          sayDraw: 'gold d8g8',
          wrong: { Bh6: ['That opens the row too, but my king attacks your rook, and I come out ahead.', 'Kg4'] },
          safe: 'Not bad. But your bishop on f8 still blocks the row for your rook.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r2qk2r/p3np2/2pp1bpp/4p3/B3P3/2N2P1P/PPPQ1P2/R3K2R w KQkq - 0 1',
      turns: [
        {
          ask: 'The last one, as White. Nothing to take, but one of my pawns is weak. How do you attack it once more?',
          hint: 'My pawn on d6 can’t be guarded by another pawn. Your queen already looks at it.',
          hintDraw: 'red d6',
          move: 'Rd1',
          say: 'Your rook wakes up behind your queen, and together they press on d6.',
          sayDraw: 'gold d1d6',
          wrong: {
            'O-O-O': ['Your rook comes to d1 too, but your king stands behind your queen. Now my bishop pins her.', 'Bg5'],
          },
        },
        { move: 'O-O', say: 'I bring my king to safety.' },
        {
          ask: 'Did I forget something?',
          hint: 'Count who attacks d6, and who guards it.',
          hintDraw: 'gold d6',
          move: 'Qxd6',
          say: 'The weak pawn is yours. What do I want? Who’s lazy? Which line? Which pawn? Now you always have a plan!',
        },
      ],
    },
  ],
}

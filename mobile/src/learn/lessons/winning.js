// What to do when you're already ahead: trade, keep your king safe, don't be
// greedy, and play it to the end.
export default {
  id: 'winning',
  version: 2,
  title: 'Win a won game',
  about: 'Ahead? Trade, and keep it simple',
  icon: 'k',
  miss: 'You’re ahead, so you don’t need anything wild. What do I threaten, and how can you make it simpler?',
  remember: [
    'Ahead? Trade pieces, but keep your pawns. You need one to make a queen.',
    'Before you take one more pawn, look at what I threaten.',
    'If I attack your king, trade queens or give a little back.',
  ],
  boards: [
    {
      part: 'see',
      fen: '4rk2/5pp1/7p/8/8/3B4/5PPP/4R1K1 w - - 0 1',
      turns: [
        {
          ask: 'You have one bishop more than I do. When you’re ahead, every trade of pieces helps you. So trade the rooks!',
          draw: 'gold d3, green e1e8',
          move: 'Rxe8+',
          say: 'Your rook and bishop were fighting against my rook…',
        },
        {
          move: 'Kxe8',
          say: '…and now your bishop fights against nothing. The fewer pieces there are, the more your extra one counts.',
          sayDraw: 'gold d3',
        },
      ],
    },
    {
      part: 'see',
      fen: '8/8/6k1/7p/6P1/5NK1/8/8 w - - 0 1',
      turns: [
        {
          ask: 'But be careful with pawns. You have a knight more, and we have one pawn each. Trade them and see what happens.',
          draw: 'green g4h5',
          move: 'gxh5+',
          any: true,
          say: 'One pawn for you…',
        },
        {
          move: 'Kxh5',
          say: '…one for me, and it’s a draw! A knight alone can’t give checkmate. Without a pawn, you can’t win any more.',
        },
      ],
    },
    {
      part: 'see',
      fen: '8/8/6k1/7p/6P1/5NK1/8/8 w - - 0 1',
      turns: [
        {
          ask: 'The same board again. This time, don’t trade your last pawn. Push past mine, to a square that your knight guards.',
          draw: 'gold f3g5, green g4g5',
          move: 'g5',
          say: 'Now your pawn lives, and one day it becomes a queen. So trade pieces, but look after your pawns.',
          wrong: { 'gxh5+': ['That’s the draw from before. You need this pawn!', 'Kxh5'] },
        },
      ],
    },
    {
      part: 'help',
      fen: '3rk3/p4ppp/2p5/1p6/2P5/1N6/PP3PPP/3R2K1 w - - 0 1',
      turns: [
        {
          ask: 'You’re a knight ahead again. You can trade rooks, or you can trade pawns. Which one comes first?',
          draw: 'gold d8, gold b5',
          hint: 'Bigger pieces first. And what does my rook want to do if you leave it on the board?',
          hintDraw: 'red d8d1',
          move: 'Rxd8+',
          say: 'Right. That was my last piece, and the only one that could still hurt you.',
          wrong: { cxb5: ['One pawn for you, and checkmate for me! My rook was still there.', 'Rxd1#'] },
          safe: 'Not bad, you’re still far ahead. But a trade of rooks makes it much easier.',
        },
        { move: 'Kxd8', say: 'Now I have only pawns and my king, and you still have your knight. That’s easy to play.' },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: '2r3k1/1q3ppp/4P2b/n1Bp4/2pP4/P4RP1/5QKP/8 b - - 0 1',
      turns: [
        {
          ask: 'You’re Black here, in a real game, and a knight ahead. My pawn on e6 attacks yours on f7. Take it, or do something else?',
          draw: 'gold e6, gold f7',
          hint: 'Your pawn on f7 is a closed door. Who stands behind it on the f-file?',
          hintDraw: 'red f3f7',
          move: 'f6',
          say: 'The door stays shut! My rook and my queen can’t get in, and you’re still a knight ahead.',
          wrong: {
            fxe6: ['One more pawn, but you opened the f-file. This check is the start of a checkmate.', 'Rf8+'],
          },
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: 'r2qk3/pp1n1pQ1/2pBp2r/P6p/1P1Pn3/2P5/5PPP/R4RK1 b q - 0 19',
      turns: [
        {
          ask: 'Black again, and a whole piece ahead. But my queen attacks your rook, and your king is stuck in the middle. How do you calm things down?',
          draw: 'red g7h6, gold e8',
          hint: 'My queen is almost my whole attack. Where could your queen offer her a trade?',
          move: 'Qg5',
          say: 'You offer a trade of queens, and you guard your rook. If I say no, you just take mine.',
          sayDraw: 'gold g5g7, gold g5h6',
          wrong: { Rg6: ['Your rook attacks my queen, but she goes behind your lines with check, and your king is in trouble.', 'Qh8+'] },
          safe: 'You’re still ahead. But the simplest way was to offer a trade of queens on g5.',
        },
        { move: 'Qxg5', say: 'I take your queen.' },
        {
          ask: 'Take back.',
          hint: 'One of your knights guards g5.',
          move: 'Nxg5',
          say: 'Without my queen, my attack is over, and you’re still a piece ahead. Is your king in danger? Trade the queens!',
        },
      ],
    },
    {
      part: 'help',
      real: true,
      fen: 'r3r1k1/p4p1p/2p2BpQ/1p2Pb2/1q1b4/5R2/P5PP/3R3K b - - 3 23',
      turns: [
        {
          ask: 'Black again. You’re a bishop and a pawn ahead, but I want to give checkmate on g7. Only one move helps. Find it!',
          draw: 'red h6g7',
          hint: 'Which of your pieces can guard g7? Look along the rows and the diagonals.',
          hintDraw: 'gold g7',
          move: 'Qf8',
          say: 'She guards g7 and asks my queen for a trade.',
          sayDraw: 'gold f8g7, gold f8h6',
          wrong: { Bxe5: ['One more pawn for you, and checkmate for me.', 'Qg7#'] },
        },
        { move: 'Qxf8+', say: 'I trade.' },
        {
          ask: 'Take back.',
          hint: 'Your king or your rook can do it.',
          move: 'Kxf8',
          say: 'No queens, no checkmate.',
          also: { Rxf8: 'No queens, no checkmate.' },
        },
        {
          move: 'Rxd4',
          say: 'I get my bishop back. But you’re safe now, and still a pawn ahead. Giving a little back is often the best defence.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '1r4k1/p1p2ppp/2pqb3/4p1N1/3p3P/P1P5/K1PQ1PP1/3R3R w - - 0 17',
      turns: [
        {
          ask: 'You’re on your own now, with the white pieces. You’re ahead, but my bishop gives check. What do you do?',
          hint: 'There are three answers to a check: run, block or take. Which one leaves me with fewer attackers?',
          hintDraw: 'gold e6',
          move: 'Nxe6',
          say: 'You trade one of my attackers. That’s the simplest answer, and the only one that works.',
          wrong: {
            Ka1: ['You step away, but now my queen comes in. Checkmate!', 'Qxa3#'],
            c4: ['My bishop takes this pawn with check, and then my queen gives checkmate on a3.', 'Bxc4+'],
          },
        },
        { move: 'Qxe6+', say: 'Check again. Only my queen is left near your king.' },
        {
          hint: 'Step off my queen’s line.',
          move: 'Ka1',
          say: 'One attacker alone can’t do much. You have two rooks against one, and your king can breathe.',
          also: { c4: 'That holds too. You give a pawn, but you still have two rooks against one.' },
        },
      ],
    },
    {
      part: 'own',
      fen: '7k/5K2/8/7p/6P1/3B4/8/8 w - - 0 1',
      turns: [
        {
          ask: 'A bishop ahead, and I have one pawn left. It’s almost done. What’s your move?',
          hint: 'Can my king move at all? So which piece do I have to move next?',
          hintDraw: 'gold h8, gold h5',
          move: 'g5',
          say: 'You leave me my pawn, so I still have a move. And your own pawn walks on.',
          wrong: {
            gxh5: ['Now my king can’t move, and I have nothing else. That’s stalemate, so it’s a draw!'],
          },
        },
        { move: 'h4', say: 'I can only push.' },
        { hint: 'How many more steps until your pawn attacks my king?', move: 'g6', say: 'One more step…', safe: 'That works too. Just always leave me a move.' },
        { move: 'h3', say: 'My pawn runs too. Is it quick enough?' },
        {
          hint: 'My king has no free square. One check is enough.',
          move: 'g7#',
          say: 'Checkmate with a pawn! When I have almost nothing left, first ask yourself: can I still move?',
          safe: 'Still winning, but there was a checkmate with your pawn.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r4r1k/4Q1pp/p1p5/2pn4/2Pq4/3P4/PP3PPP/R1B1R1K1 w - - 0 1',
      turns: [
        {
          ask: 'You’re two pawns ahead. My knight attacks your queen, but your pawn on c4 can simply take it. What do you play?',
          hint: 'Before you take, look what my queen and my rook on f8 want. Which of your squares do they both see?',
          hintDraw: 'gold f2',
          move: 'Qe2',
          say: 'Home to safety! Your queen guards f2 and your rook, and my attack is over.',
          sayDraw: 'gold f2, gold e1',
          wrong: {
            cxd5: ['You have my knight, but I take on f2 with check, and it ends in checkmate.', 'Qxf2+'],
            'Qxf8+': ['You get a rook for your queen. That’s much too much to give back.', 'Rxf8'],
          },
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: 'r1b2rk1/ppp1q2p/4pn1Q/3p2Np/3P4/2NB4/PPP3P1/2K2R2 b - - 3 17',
      turns: [
        {
          ask: 'Black again. You’re ahead, but your king has lost most of his pawns, and four of my pieces look his way. What now?',
          hint: 'Which of my pieces is the most dangerous one? Can you make me trade it?',
          hintDraw: 'gold h6',
          move: 'Qg7',
          say: 'You walk right up to my queen. If I trade, my attack is gone. If I don’t, you take her.',
          wrong: {
            Ne4: ['It looks active, but your knight was guarding h7. I take on f8 first, and then comes checkmate.', 'Rxf8+'],
            Bd7: ['A good move on a quiet day. But now I take your knight, and then I come in on h7.', 'Rxf6'],
          },
        },
        { move: 'Qxg7+', say: 'So I trade.' },
        {
          hint: 'Only your king can take.',
          move: 'Kxg7',
          say: 'And suddenly your king is quite safe. You still have a rook for a knight, and two pawns more.',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      fen: '6r1/pp4q1/2kp4/3p4/P2P4/8/7Q/6RK b - - 7 36',
      turns: [
        {
          ask: 'You’re Black, with two pawns more. But with queens and rooks on the board, much can still happen. What’s the simplest way to win?',
          hint: 'Imagine the board without queens and rooks. Who wins with pawns only?',
          move: 'Qxg1+',
          say: 'You give your queen? Oh. My queen has to take, and then your rook takes her.',
          wrong: { Qxd4: ['One more pawn, but your queen was guarding your rook. Now I take it.', 'Rxg8'] },
        },
        { move: 'Qxg1', say: 'I have to take.' },
        {
          hint: 'Your rook looks down the open file.',
          move: 'Rxg1+',
          say: 'All the big pieces are gone.',
        },
        {
          move: 'Kxg1',
          say: 'Now it’s four pawns against two, and there are no tricks left for me. Trade everything, if you’ve counted first!',
        },
      ],
    },
    {
      part: 'own',
      fen: '2r3k1/p4pp1/7p/8/8/4PN2/PP3PPP/3R2K1 w - - 0 1',
      play: { goal: 'promote' },
      ask: 'Now win one yourself. You’re a knight ahead. Play until one of your pawns becomes a queen, and take your time.',
      tips: [
        { until: 'ahead', say: 'Offer me a trade of rooks, bring your king out, and attack my pawns with king and knight together.' },
        { say: 'Your king is deep in my camp. Win my pawns, and help your own pawn to the last row.' },
      ],
      hint: 'Offer a trade of rooks if you can. If not, attack one of my pawns twice, and don’t leave your first row open.',
      say: 'A new queen, and I give up! No tricks, no hurry, one good trade after the other. That’s how you win a won game.',
    },
  ],
}

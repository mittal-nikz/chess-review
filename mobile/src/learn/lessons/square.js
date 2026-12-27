// Can the king catch a running pawn? Everything here is about the square you
// can draw from the pawn to its last row.

// All squares between two corners, for a drawing: box('d5', 'g8').
const box = (from, to) => {
  const squares = []
  for (let file = from.charCodeAt(0); file <= to.charCodeAt(0); file++) {
    for (let row = Number(from[1]); row <= Number(to[1]); row++) squares.push(`gold ${String.fromCharCode(file)}${row}`)
  }
  return squares.join(', ')
}

export default {
  id: 'square',
  version: 2,
  title: 'Can the king catch it?',
  about: 'Count, or draw a square',
  icon: 'k',
  topic: 'pawns',
  miss: 'Every step counts here, and that one costs too much time. Think of the square again.',
  remember: [
    'Draw a square from the pawn to its last row. If the king can step inside, he catches it.',
    'Always check whose move it is, and what stands in the king’s way.',
    'Before you trade the last pieces, count which pawn will be faster.',
  ],
  boards: [
    {
      part: 'see',
      fen: '8/8/8/3P4/7k/8/8/7K w - - 0 1',
      open: 'Your pawn wants to become a queen, and my king wants to stop it. Draw a square from the pawn to the last row, as wide as it is high.',
      openDraw: box('d5', 'g8'),
    },
    {
      part: 'see',
      fen: '8/8/8/3P4/7k/8/8/7K w - - 0 1',
      turns: [
        {
          move: 'd6',
          ask: 'It’s your move, and my king is outside. Your pawn needs three steps, my king needs four. Run!',
          draw: `${box('d5', 'g8')}, green d5d6`,
          say: 'With every step, the square gets smaller.',
          sayDraw: box('d6', 'f8'),
        },
        { move: 'Kg5', say: 'I hurry as fast as I can.' },
        { move: 'd7', ask: 'Keep running.', draw: 'green d6d7', say: 'One more step.' },
        { move: 'Kf6', say: 'So close!' },
        { move: 'd8=Q+', ask: 'But I’m too late.', draw: 'green d7d8', say: 'A new queen! When my king is outside the square, your pawn needs no help at all.' },
      ],
    },
    {
      part: 'see',
      me: 'w',
      fen: '8/8/8/3P4/7k/8/8/7K b - - 0 1',
      open: 'The same position, but now it’s my move. That changes everything.',
      openDraw: box('d5', 'g8'),
      turns: [
        { move: 'Kg5', say: 'One step, and I’m inside the square.' },
        { move: 'd6', ask: 'Run anyway, and see what happens.', draw: `${box('d5', 'g8')}, green d5d6`, any: true, say: 'A brave pawn.' },
        { move: 'Kf6', say: 'I’m still inside.' },
        { move: 'd7', ask: 'Go on.', draw: `${box('d6', 'f8')}, green d6d7`, any: true, say: 'Now I only have to stand next to it.' },
        { move: 'Ke7', say: 'Your pawn is lost now, whatever you do. So always look whose move it is.' },
      ],
    },
    {
      part: 'help',
      fen: '7k/8/8/5K2/1p6/8/8/8 w - - 0 1',
      turns: [
        {
          move: 'Ke4',
          ask: 'Now my pawn runs, and you’re the one who has to catch it. Where does your king go?',
          draw: 'red b4',
          hint: 'Draw the square from my pawn down to the first row. Which step takes you inside?',
          hintDraw: box('b1', 'e4'),
          wrong: {
            Ke5: ['Closer, but still outside the square. Now I run, and you’re one step too late.', 'b3'],
            Kf4: ['That’s one row down, but still outside the square. Now I run away from you.', 'b3'],
          },
          say: 'You only reach the corner of the square, but that’s enough.',
          sayDraw: box('b1', 'e4'),
        },
        { move: 'b3', say: 'I’ll try anyway.' },
        {
          move: 'Kd3',
          ask: 'Stay with me.',
          hint: 'The square is smaller now. A step on the diagonal brings you closer in two directions at once.',
          hintDraw: box('b1', 'd3'),
          say: 'On the diagonal your king moves sideways and down at the same time.',
        },
        { move: 'b2', say: 'One step to go!' },
        { move: 'Kc2', ask: 'Can you still stop me?', hint: 'Stand next to my pawn, so that you can take it on its last square.', say: 'Caught! Even if it becomes a queen now, you take her at once.' },
      ],
    },
    {
      part: 'help',
      fen: '8/8/8/8/8/1k6/7P/1K6 w - - 0 1',
      turns: [
        {
          move: 'h4',
          ask: 'Your pawn has a long way to go, and my king is already inside its square. Is there still a chance?',
          draw: 'gold h2',
          hint: 'Your pawn hasn’t moved yet. What can it do only once in its life?',
          wrong: { h3: ['Only one step, and my king stays inside the square. I’m in time.', 'Kc4'] },
          say: 'Two steps at once, and I’m outside! So for a pawn on its first square, draw the square one row higher.',
        },
      ],
    },
    {
      part: 'help',
      fen: '8/8/2p5/P2k4/8/8/6K1/8 w - - 0 1',
      turns: [
        {
          move: 'a6',
          ask: 'My king is close to your pawn. Is he close enough? Look at every step on his way.',
          hint: 'My king would love to go to c6. But what stands there?',
          hintDraw: 'gold c6, red d5c6',
          wrong: { Kf3: ['That gives me the time I needed. Now I walk around, and I get your pawn.', 'Kc5'] },
          say: 'My own pawn is in my way! I have to walk around it.',
        },
        { move: 'Kd6', say: 'This way, then.' },
        { move: 'a7', ask: 'What now?', hint: 'You’re faster. Don’t give me any time.', say: 'I’m one step too late. So also look at what stands in the king’s way.' },
      ],
    },
    {
      part: 'help',
      fen: '8/8/3k3p/1P6/5P2/8/K7/8 w - - 0 1',
      turns: [
        {
          move: 'b6',
          ask: 'My king can catch either of your pawns. But can he catch both? Be quick, my own pawn wants to run too.',
          draw: 'gold b5, gold f4',
          hint: 'Run with one of them. When my king goes there, run with the other one.',
          also: { f5: 'Yes! Your pawns are far apart. If my king goes to one of them, the other one runs.' },
          say: 'I have to stop this one first.',
        },
        { move: 'Kc6', say: 'Here I come.' },
        { move: 'f5', ask: 'And now?', hint: 'My king has left the other side of the board.', say: 'Your pawns pull my king in two directions.' },
        { move: 'Kxb6', say: 'I got one of them.' },
        { move: 'f6', ask: 'Where is the square of your other pawn now?', hint: 'From f5 it goes up to f8, and over to c8. My king is on b6.', say: 'I’m outside, so this one gets through. Two pawns far apart are too much for one king.' },
      ],
    },
    {
      part: 'own',
      fen: '3r4/ppk5/8/7P/8/8/4KP2/3R4 w - - 0 1',
      turns: [
        {
          move: 'Rxd8',
          ask: 'Your pawn on h5 would love to run, but my rook can always stop it. What do you do?',
          hint: 'Imagine the board without the rooks. Where would my king be?',
          wrong: { h6: ['Too early. My rook comes back and stops your pawn.', 'Rh8'] },
          say: 'You trade the only piece that could stop your pawn.',
        },
        { move: 'Kxd8', say: 'I take back.' },
        { move: 'h6', ask: 'Is my king in time?', hint: 'Draw the square from h6 to h8 and across. Can I step inside?', say: 'He isn’t. You counted before you traded, and that’s how endings are won.' },
      ],
    },
    {
      part: 'own',
      fen: '8/8/8/p7/2k4P/8/6K1/8 w - - 0 1',
      turns: [
        { move: 'h5', ask: 'A race! Count the steps of both pawns before you decide.', hint: 'Both pawns need four steps, and it’s your move. Every step of your king costs time.', say: 'And they’re off!' },
        { move: 'a4', say: 'Three steps to go for me.' },
        { move: 'h6', ask: 'Your turn.', hint: 'Keep running, you’re one step ahead.', say: 'Two to go for you.' },
        { move: 'a3', say: 'And two for me.' },
        { move: 'h7', ask: 'Your turn.', hint: 'Keep running.', say: 'One to go.' },
        { move: 'a2', say: 'One for me too.' },
        {
          move: 'h8=Q',
          ask: 'You’re first. But will I get a queen too?',
          hint: 'Your new queen will look down the long diagonal. Which corner is at the end of it?',
          say: 'From h8 your queen guards a1, my pawn’s last square. First is good, first with a view is better!',
          sayDraw: 'red a1, gold h8a1',
        },
      ],
    },
    {
      part: 'own',
      real: true,
      me: 'w',
      fen: '8/4K1p1/5p2/4pk1P/8/8/8/8 b - - 3 49',
      turns: [
        { move: 'g6', say: 'My pawn attacks yours, and my king stands right next to it.' },
        {
          move: 'h6',
          ask: 'What do you do?',
          hint: 'You don’t have to take. How many steps does your pawn need, and what stands around my king?',
          wrong: { hxg6: ['Now my king simply takes your pawn, and you can’t win any more.', 'Kxg6'] },
          say: 'My king is so close, but my own pawns on f6 and g6 stand in his way.',
        },
        { move: 'e4', say: 'Then I run too.' },
        { move: 'h7', ask: 'Who will be faster?', hint: 'Your pawn needs two steps. Mine needs three.', say: 'You will. A king next to a pawn isn’t always near it.' },
      ],
    },
    {
      part: 'own',
      me: 'w',
      fen: '8/7p/6k1/6p1/P1p4P/5KP1/8/8 b - - 0 1',
      turns: [
        { move: 'g4+', say: 'Check! Or is it a present?' },
        {
          move: 'Ke3',
          ask: 'What do you do?',
          hint: 'Before you take, look at my other pawn. Where is its square, and where would your king be?',
          hintDraw: 'gold c4, red g4',
          wrong: {
            Kxg4: ['You took the bait and left the square. Now my other pawn runs, and nobody can catch it.', 'c3'],
            Kg2: ['That’s the wrong way. My pawn on c4 runs, and you’re too far away.', 'c3'],
          },
          also: {
            Ke2: 'You didn’t take the bait. Your king stays close enough to stop my c-pawn.',
            Ke4: 'You didn’t take the bait. Your king stays close enough to stop my c-pawn.',
          },
          say: 'Well seen, it was bait. From here your king is in time to catch my c-pawn.',
        },
        { move: 'c3', say: 'Let me see if that’s true.' },
        { move: 'Kd3', ask: 'Is it?', hint: 'Step inside the square, right next to my pawn.', say: 'It is. Now you win this pawn, and then your own pawn runs.' },
      ],
    },
    {
      part: 'own',
      fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1',
      turns: [
        {
          move: 'Kg7',
          ask: 'A famous one to finish. My pawn runs away, and yours looks lost. Your king needs to do two jobs at once. Save the game!',
          hint: 'On the long diagonal, every step brings your king closer to my pawn and also closer to your own.',
          hintDraw: 'gold g7, gold f6, gold e5',
          wrong: {
            c7: ['I stop your pawn easily, and then mine runs alone.', 'Kb7'],
            Kh7: ['Straight behind my pawn you’ll never catch it.', 'h4'],
          },
          say: 'It looks hopeless, but every step has two ideas.',
        },
        { move: 'h4', say: 'I just run.' },
        { move: 'Kf6', ask: 'Go on.', hint: 'Stay on the diagonal.', say: 'Now you’re coming close to your own pawn, too.' },
        { move: 'Kb6', say: 'So I have to stop your pawn first.' },
        { move: 'Ke5', ask: 'And now?', hint: 'One more step on the diagonal. Then you threaten two things.', hintDraw: 'gold d6, gold f4', say: 'Now you want to help your pawn from d6, or catch mine from f4. I can’t stop both!' },
        { move: 'Kxc6', say: 'I take your pawn, then.' },
        {
          move: 'Kf4',
          ask: 'What’s left to do?',
          hint: 'Step inside the square of my pawn.',
          also: { Ke4: 'You’re inside the square, and you catch my last pawn. A lost game, saved by one king with two ideas!' },
          say: 'You’re inside the square, and you catch my last pawn. A lost game, saved by one king with two ideas!',
        },
      ],
    },
  ],
}

"""Drives the app on an Android emulator: sign in, review a game, step through
it, try moves, show the engine's lines, open a lesson and a puzzle, and use the
free board, saving screenshots and the screen's text along the way.

    python3 emulator-test.py app.apk output-folder [--dev]

With --dev, checks the development build instead: that it loads the app from
this machine's server, and that an edit to the code shows up by itself.
Signs in as "erik", the example account in chess.com's API documentation.
"""
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

DEV = '--dev' in sys.argv
PACKAGE = 'io.github.mittalnikz.chessreview.app' + ('.dev' if DEV else '')
ACCOUNT = 'erik'
SECOND = 'jay'
apk, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
report = []


def note(line):
    print(line, flush=True)
    report.append(line)
    (out / 'report.txt').write_text('\n'.join(report) + '\n')


def adb(*args, check=True):
    return subprocess.run(['adb', *args], check=check, capture_output=True, text=True, errors='replace').stdout


def shot(name):
    png = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], check=True, capture_output=True).stdout
    (out / f'{name}.png').write_bytes(png)


def nodes():
    for _ in range(5):
        adb('shell', 'rm', '-f', '/sdcard/ui.xml', check=False)
        adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml', check=False)
        try:
            return list(ET.fromstring(adb('shell', 'cat', '/sdcard/ui.xml', check=False)).iter('node'))
        except ET.ParseError:
            time.sleep(1)  # The screen was still changing.
    return []


def labels(node):
    return [v for v in (node.get('text'), node.get('content-desc')) if v]


def screen_text():
    return ' | '.join(v for node in nodes() for v in labels(node))


def find(pattern=None, kind=None, screen=None):
    for node in nodes() if screen is None else screen:
        if kind and node.get('class') == kind:
            return node
        if pattern and any(re.search(pattern, v) for v in labels(node)):
            return node
    return None


def overlay_button(screen):
    """The button that clears whatever is covering the app, if something is."""
    # A slow emulator sometimes claims a system app is stuck.
    if find(r"isn't responding", screen=screen) is not None:
        return find(r'^Wait$', screen=screen)
    # The development build introduces its developer menu the first time,
    # then leaves it open over the app.
    if DEV and find(r'developer menu', screen=screen) is not None:
        return find(r'^Continue$', screen=screen)
    if DEV and find(r'^Runtime version', screen=screen) is not None:
        return find(r'^Close$', screen=screen)
    return None


def wait(pattern=None, kind=None, timeout=90):
    end = time.time() + timeout
    while time.time() < end:
        screen = nodes()
        button = overlay_button(screen)
        if button is not None:
            tap(button)
            continue
        node = find(pattern, kind, screen)
        if node is not None:
            return node
        time.sleep(1)
    shot('failed')
    note(f'FAILED: never saw {pattern or kind}')
    note(f'On screen: {screen_text()}')
    finish(1)


def bounds(node):
    return [int(n) for n in re.findall(r'\d+', node.get('bounds'))]


def tap_at(x, y):
    adb('shell', 'input', 'tap', str(round(x)), str(round(y)))
    time.sleep(1.2)


def tap(node):
    x1, y1, x2, y2 = bounds(node)
    tap_at((x1 + x2) / 2, (y1 + y2) / 2)


def hold(node):
    x1, y1, x2, y2 = bounds(node)
    x, y = str((x1 + x2) // 2), str((y1 + y2) // 2)
    adb('shell', 'input', 'swipe', x, y, x, y, '900')
    time.sleep(1.5)


def back():
    adb('shell', 'input', 'keyevent', '4')
    time.sleep(1.5)


def square(name):
    """The centre of a square such as "e2", whichever way up the board is."""
    board = wait(r'^Chessboard')
    x1, y1, x2, _ = bounds(board)
    size = (x2 - x1) / 8
    file, rank = 'abcdefgh'.index(name[0]), int(name[1])
    flipped = 'black at the bottom' in ' '.join(labels(board))
    col = 7 - file if flipped else file
    row = rank - 1 if flipped else 8 - rank
    return x1 + (col + 0.5) * size, y1 + (row + 0.5) * size


# One of the engine's lines above the board, like "Nf3, +0.4".
LINE = r'^\S+, ([+-]?[\d.]+|[+-]M\d+)$'


def check_lines(where, count):
    """Once the engine has finished looking: `count` lines, each with another move."""
    time.sleep(9)
    shown = [v for node in nodes() for v in labels(node) if re.search(LINE, v)]
    moves = {v.split(',')[0] for v in shown}
    note(f'{where}: {shown} {"worked" if len(shown) == len(moves) == count else "FAILED"}')


def paste(text):
    tap(wait(r'^More$'))
    tap(wait(r'^Paste a game$'))
    tap(wait(kind='android.widget.EditText'))
    adb('shell', f"input text '{text.replace(' ', '%s')}'")
    tap(wait(r'^Open it$'))


def engines_running():
    return [line.strip() for line in adb('shell', 'ps', '-A', '-o', 'NAME').splitlines() if 'stockfish' in line]


def finish(code):
    log = adb('logcat', '-d', '-v', 'brief', check=False)
    (out / 'logcat.txt').write_text(log)
    errors = [
        line for line in log.splitlines()
        if 'FATAL EXCEPTION' in line or re.match(r'E/ReactNativeJS', line)
    ]
    note(f'Errors in the log: {len(errors)}')
    for line in errors[:20]:
        note(f'  {line}')
    sys.exit(code or (1 if errors else 0))


def start():
    if not DEV:
        adb('shell', 'am', 'start', '-W', '-n', f'{PACKAGE}/.MainActivity')
        return
    # The development build opens on a list of computers; this link picks the
    # one running the emulator.
    link = 'exp+chess-review://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081'
    adb('shell', f"am start -W -a android.intent.action.VIEW -d '{link}' {PACKAGE}")


def check_live_reload():
    """Edits a button's text on this machine and waits for the app to show it."""
    screen = Path('mobile/app/report.js')
    screen.write_text(screen.read_text(encoding='utf8').replace("'Walk through the game'", "'Walk through this game'"), encoding='utf8')
    began = time.time()
    wait(r'^Walk through this game$', timeout=120)
    note(f'An edit on the computer showed on the phone after about {time.time() - began:.0f}s')
    shot('05-after-edit')


adb('install', '-r', apk)
adb('logcat', '-c')
start()

wait(r'^Show my games$', timeout=300)
shot('01-welcome')
tap(wait(kind='android.widget.EditText'))
adb('shell', 'input', 'text', ACCOUNT)
adb('shell', 'input', 'keyevent', '66')

wait(r'^Review latest game$', timeout=120)
time.sleep(3)
shot('02-home')
note(f'Home: {screen_text()[:600]}')

tap(wait(r'^Review latest game$'))
began = time.time()
time.sleep(3)
note(f'Engines while reviewing: {engines_running()}')
shot('03-reviewing')
wait(r'^Walk through the game$', timeout=420)
note(f'Review finished after about {time.time() - began:.0f}s')
time.sleep(2)
shot('04-report')
note(f'Report: {screen_text()}')

if DEV:
    check_live_reload()
    finish(0)

tap(wait(r'^Walk through the game$'))
wait(r'^Next move$')
shot('05-board-start')
for _ in range(7):
    tap(wait(r'^Next move$'))
shot('06-board-move-7')
note(f'After seven moves: {screen_text()[:300]}')
for name in ('07-flipped', '07-flipped-back'):
    tap(wait(r'^More$'))
    tap(wait(r'^Flip the board$'))
    shot(name)

# Try a move by dragging, then one by tapping. Holding the button goes back to
# the start.
hold(wait(r'^Previous move$'))
tap(wait(r'^Show the best moves$'))
wait(LINE)
check_lines('Lines in the review', 3)
shot('07-lines')
tap(wait(r'^Show 5 lines$'))
check_lines('Five lines', 5)
shot('07-five-lines')
tap(wait(r'^Show 3 lines$'))
tap(wait(r'^Hide the best moves$'))
(ax, ay), (bx, by) = square('e2'), square('e4')
adb('shell', 'input', 'swipe', *(str(round(v)) for v in (ax, ay, bx, by)), '600')
time.sleep(3)
shot('08-dragged')
note(f'Drag e2-e4: {"worked" if find(r"^Your own line$") is not None else "FAILED"}')
tap(wait(r'^Back to the game$'))
tap_at(*square('d2'))
shot('09-selected')
tap_at(*square('d4'))
time.sleep(3)
shot('10-tapped')
note(f'Tap d2-d4: {"worked" if find(r"^Your own line$") is not None else "FAILED"}')
tap(wait(r'^Back to the game$'))
hold(wait(r'^Next move$'))
wait(r'^Back to the report$')
shot('11-board-end')
rows = [label for node in nodes() for label in labels(node) if ' has taken ' in label]
note(f'Taken pieces: {"worked" if len(set(rows)) == 2 else "FAILED"} {rows}')
back()
wait(r'^Walk through the game$')
back()

# The lessons and the puzzles.
tap(wait(r'^Learn(, \d+ to practise)?$'))
wait(r'^(Start|Continue)$')
time.sleep(2)
shot('12-learn')
note(f'Learn: {screen_text()[:400]}')
tap(wait(r'^(Start|Continue)$'))
wait(r'^Chessboard')
time.sleep(2)
shot('13-lesson')
note(f'Lesson: {screen_text()[:400]}')
back()
tap(wait(r'^Practice$'))
shot('14-practice')
tap(wait(r'^Puzzles$'))
wait(r'^Chessboard')
time.sleep(3)
shot('15-puzzle')
note(f'Puzzle: {screen_text()[:300]}')

# Signed in and saved reviews should survive a restart.
adb('shell', 'am', 'force-stop', PACKAGE)
start()
wait(r'^Review latest game$', timeout=120)
time.sleep(3)
shot('16-reopened')
tap(wait(r'^Review latest game$'))
wait(r'^Walk through the game$', timeout=30)
note(f'Saved review reopened: {screen_text()[:200]}')

# The free board: a move from a line, a mistake, a pasted position, and one put
# together by hand.
back()
tap(wait(r'^Free board$'))
wait(LINE)
check_lines('Lines on the free board', 3)
shot('19-free')
tap(wait(LINE))
time.sleep(3)
note(f'A move from a line: {"worked" if find(r"^Black to move$|Pawn|Game|Opening|Defence") is not None else "FAILED"}')
shot('19-free-moved')
paste('1. e4 e5 2. Nf3 f6')
wait(r'^Your game is ready$')
hold(wait(r'^Next move$'))
wait(r'^f6 is a (mistake|blunder)$|^f6 is inaccurate$', timeout=30)
time.sleep(2)
shot('19-free-mistake')
note(f'Free board: {screen_text()[:500]}')
tap(wait(r'^Place pieces$'))
back()
wait(r'^Play best move$')
tap(wait(r'^Place pieces$'))
tap(wait(r'^Empty$'))
wait(r'^Both sides need a king\.$')
for piece, spot in (('White king', 'g1'), ('Black king', 'g8'), ('Black pawn', 'f7'), (None, 'g7'), (None, 'h7')):
    if piece:
        tap(wait(f'^{piece}$'))
    tap_at(*square(spot))
x1, y1, x2, y2 = bounds(wait(r'^White rook$'))
ax, ay = square('a1')
# A dragged piece is held a little above the finger.
adb('shell', 'input', 'swipe', *(str(round(v)) for v in ((x1 + x2) / 2, (y1 + y2) / 2, ax, ay + (x2 - x1) * 0.3)), '700')
time.sleep(1.5)
shot('20-place')
tap(wait(r'^Analyse this$'))
wait(r'^Ra8#, \+M1$', timeout=30)
shot('20-placed')
tap(wait(r'^Play best move$'))
wait(r'^Ra8# is checkmate$')
time.sleep(2)
shot('20-mate')
note('Placing pieces: worked')

# A second player, and back to the first.
back()
tap(wait(f'^{ACCOUNT}, switch player$'))
tap(wait(r'^Add a username$'))
tap(wait(kind='android.widget.EditText'))
adb('shell', 'input', 'text', SECOND)
time.sleep(1)
shot('22-add-player')
tap(wait(r'^Add$'))
tap(wait(f'^{SECOND}, switch player$', timeout=30))
time.sleep(3)
shot('22-players')
tap(wait(f'^{ACCOUNT}$'))
wait(f'^{ACCOUNT}, switch player$')
wait(r'^Review latest game$')
note('Switching player: worked')

# Every look: the app starts itself again each time.
for name in ('Classic', 'Night', 'Fresh'):
    tap(wait(r'^Choose a look$'))
    tap(wait(f'^{name}$'))
    time.sleep(4)
    wait(r'^Review latest game$', timeout=60)
    time.sleep(3)
    shot(f'17-{name.lower()}')
    tap(wait(r'^Learn(, \d+ to practise)?$'))
    tap(wait(r'^(Start|Continue)$'))
    wait(r'^Chessboard')
    time.sleep(2)
    shot(f'18-{name.lower()}-lesson')
    back()
    back()
    tap(wait(r'^Free board$'))
    wait(LINE)
    check_lines(f'Lines in {name}', 3)
    shot(f'21-{name.lower()}-free')
    back()
note('All looks: worked')
finish(0 if not any('FAILED' in line for line in report) else 1)

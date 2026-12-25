import Avatar from './Avatar'
import { CrownIcon } from './Icons'
import { gameResult } from '../format'

function Player({ player, profile }) {
  const won = player.result === 'win'
  return (
    <div className={won ? 'versus-player won' : 'versus-player'}>
      <div className="versus-avatar">
        <Avatar name={player.username} url={profile?.avatar} size={60} />
        {won && (
          <span className="crown">
            <CrownIcon />
          </span>
        )}
      </div>
      <div className="versus-name">{player.username}</div>
      <div className="muted">{player.rating}</div>
    </div>
  )
}

export default function PlayersRow({ game, whiteProfile, blackProfile }) {
  return (
    <div className="versus">
      <Player player={game.white} profile={whiteProfile} />
      <div className="versus-middle">
        <div className="versus-result">{gameResult(game)}</div>
        <div className="muted capitalize">{game.timeClass}</div>
      </div>
      <Player player={game.black} profile={blackProfile} />
    </div>
  )
}

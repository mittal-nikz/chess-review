function Avatar({ username, url }) {
  if (url) {
    return <img className="player-avatar" src={url} alt="" />
  }
  return <div className="player-avatar player-avatar-fallback">{username[0]?.toUpperCase()}</div>
}

export default function PlayersRow({ game, whiteProfile, blackProfile }) {
  return (
    <div className="players-row">
      <div className="player-chip">
        <Avatar username={game.white.username} url={whiteProfile?.avatar} />
        <div>
          <div className="player-name">{game.white.username}</div>
          <div className="subtle">{game.white.rating}</div>
        </div>
      </div>
      <div className="subtle">vs</div>
      <div className="player-chip player-chip-reverse">
        <div>
          <div className="player-name">{game.black.username}</div>
          <div className="subtle">{game.black.rating}</div>
        </div>
        <Avatar username={game.black.username} url={blackProfile?.avatar} />
      </div>
    </div>
  )
}

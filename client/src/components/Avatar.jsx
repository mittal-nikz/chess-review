import { useState } from 'react'

export default function Avatar({ name, url, size = 48 }) {
  const [failed, setFailed] = useState(null)
  const style = { width: size, height: size, fontSize: size * 0.42 }
  if (url && failed !== url) {
    return <img className="avatar" style={style} src={url} alt="" onError={() => setFailed(url)} />
  }
  return (
    <span className="avatar avatar-letter" style={style}>
      {name[0]?.toUpperCase()}
    </span>
  )
}

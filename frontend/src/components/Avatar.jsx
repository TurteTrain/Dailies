import './avatar.css'

// A colored circle with someone's initials. The color is picked from the name, so the same
// person always gets the same color everywhere in the app.
const HUES = [152, 200, 262, 330, 24, 45, 178, 290]

function hueFor(name) {
    let h = 0
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    return HUES[h % HUES.length]
}

function initials(name) {
    const parts = name.trim().split(/[\s._-]+/).filter(Boolean)
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
    return name.trim().slice(0, 2).toUpperCase()
}

export default function Avatar({ name = '?', size = 32, className = '' }) {
    const hue = hueFor(name)
    return (
        <span className = {`avatar ${className}`} aria-hidden = "true"
              style = {{ '--size': `${size}px`, '--hue': hue }}>
            {initials(name)}
        </span>
    )
}

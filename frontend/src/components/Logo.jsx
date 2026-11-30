import './logo.css'

// The Dailies mark (three equalizer bars on a green tile) plus the wordmark.
export default function Logo({ size = 30, withText = true, className = '' }) {
    return (
        <span className = {`logo ${className}`}>
            <svg width = {size} height = {size} viewBox = "0 0 32 32" aria-hidden = "true">
                <rect width = "32" height = "32" rx = "9" fill = "#1DB954" />
                <g fill = "#06240f">
                    <rect x = "8" y = "12" width = "3.4" height = "8" rx = "1.7" />
                    <rect x = "14.3" y = "7.5" width = "3.4" height = "17" rx = "1.7" />
                    <rect x = "20.6" y = "10" width = "3.4" height = "12" rx = "1.7" />
                </g>
            </svg>
            {withText && <span className = "logo-text">Dailies</span>}
        </span>
    )
}

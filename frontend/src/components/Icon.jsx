// Small inline icon set (24x24, stroke = currentColor) so buttons and lists can carry icons
// without pulling in an icon library. Usage: <Icon name = "users" size = {16} />
const PATHS = {
    home: <><path d = "M3 10.5 12 3l9 7.5" /><path d = "M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" /></>,
    users: <><circle cx = "9" cy = "8" r = "3.5" /><path d = "M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5" /><path d = "M16 4.8a3.5 3.5 0 0 1 0 6.4" /><path d = "M18 14.8c1.9.7 3.2 2.5 3.5 5.2" /></>,
    group: <><circle cx = "12" cy = "7.5" r = "3" /><circle cx = "5" cy = "10" r = "2.2" /><circle cx = "19" cy = "10" r = "2.2" /><path d = "M6.5 20c.4-3.2 2.7-5.3 5.5-5.3s5.1 2.1 5.5 5.3" /><path d = "M1.5 18.5c.3-2 1.6-3.4 3.5-3.6" /><path d = "M22.5 18.5c-.3-2-1.6-3.4-3.5-3.6" /></>,
    user: <><circle cx = "12" cy = "8" r = "4" /><path d = "M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5" /></>,
    mail: <><rect x = "3" y = "5" width = "18" height = "14" rx = "2" /><path d = "m4 7 8 6 8-6" /></>,
    lock: <><rect x = "4.5" y = "10.5" width = "15" height = "10" rx = "2" /><path d = "M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
    logout: <><path d = "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d = "M10 17l-5-5 5-5" /><path d = "M5 12h11" /></>,
    download: <><path d = "M12 4v11" /><path d = "m7 10 5 5 5-5" /><path d = "M5 20h14" /></>,
    chevronLeft: <path d = "m15 5-7 7 7 7" />,
    chevronRight: <path d = "m9 5 7 7-7 7" />,
    arrowRight: <><path d = "M5 12h14" /><path d = "m13 6 6 6-6 6" /></>,
    arrowLeft: <><path d = "M19 12H5" /><path d = "m11 6-6 6 6 6" /></>,
    plus: <><path d = "M12 5v14" /><path d = "M5 12h14" /></>,
    check: <path d = "m5 12.5 4.5 4.5L19 7.5" />,
    x: <><path d = "M6 6l12 12" /><path d = "M18 6 6 18" /></>,
    calendar: <><rect x = "3.5" y = "5" width = "17" height = "15.5" rx = "2" /><path d = "M3.5 10h17" /><path d = "M8 3v4" /><path d = "M16 3v4" /></>,
    music: <><path d = "M9 18V5.5l11-2V16" /><circle cx = "6.5" cy = "18" r = "2.5" /><circle cx = "17.5" cy = "16" r = "2.5" /></>,
    sparkles: <><path d = "M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18l-1.8-5.4L4.5 10.8 10.2 9z" /><path d = "M19 3v4" /><path d = "M17 5h4" /></>,
    shield: <><path d = "M12 3 4.5 6v5.5c0 4.6 3.1 8.3 7.5 9.5 4.4-1.2 7.5-4.9 7.5-9.5V6z" /><path d = "m9 12 2 2 4-4" /></>,
    trash: <><path d = "M4 7h16" /><path d = "M10 11v6" /><path d = "M14 11v6" /><path d = "M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" /><path d = "M9 7V4.5h6V7" /></>,
    star: <path d = "m12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3.5 9.7l5.9-.9z" />,
    clock: <><circle cx = "12" cy = "12" r = "8.5" /><path d = "M12 7.5V12l3 2" /></>,
    chart: <><path d = "M4 20h16" /><path d = "M7 16v-5" /><path d = "M12 16V7" /><path d = "M17 16v-8" /></>,
    share: <><circle cx = "18" cy = "5.5" r = "2.5" /><circle cx = "6" cy = "12" r = "2.5" /><circle cx = "18" cy = "18.5" r = "2.5" /><path d = "m8.2 10.8 7.6-4" /><path d = "m8.2 13.2 7.6 4" /></>,
    userPlus: <><circle cx = "10" cy = "8" r = "3.8" /><path d = "M3 20.5c.8-3.8 3.7-6 7-6 1.6 0 3 .4 4.2 1.2" /><path d = "M18.5 14v6" /><path d = "M15.5 17h6" /></>,
    github: <path d = "M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />,
    alert: <><circle cx = "12" cy = "12" r = "9" /><path d = "M12 7.5v5" /><path d = "M12 16.2v.3" /></>,
    spotify: <><circle cx = "12" cy = "12" r = "9.5" /><path d = "M7 9.5c3.5-1 7.3-.6 10.3 1.1" /><path d = "M7.6 12.6c2.9-.8 5.8-.4 8.2 1" /><path d = "M8.2 15.5c2.2-.6 4.3-.3 6.1.7" /></>,
}

export default function Icon({ name, size = 18, strokeWidth = 2, className = '', ...rest }) {
    return (
        <svg width = {size} height = {size} viewBox = "0 0 24 24" fill = "none" stroke = "currentColor"
             strokeWidth = {strokeWidth} strokeLinecap = "round" strokeLinejoin = "round"
             aria-hidden = "true" focusable = "false" className = {`icon ${className}`} {...rest}>
            {PATHS[name]}
        </svg>
    )
}

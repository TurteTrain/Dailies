import { lazy, Suspense, useEffect, useState } from 'react'
import { api } from '../api.js'
import { moodStyle } from './scene/moods.js'
import useCan3D from './useCan3D.js'
import './rewind.css'
import { RewindSummary } from './RewindSummary.jsx'
import Icon from '../components/Icon.jsx'

// three.js is big, so it downloads only when the 3D scene is actually shown
const RewindScene = lazy(() => import('./scene/RewindScene.jsx'))

// The browser's timezone decides which calendar day a play belongs to.
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

const pad = (n) => String(n).padStart(2, '0')
// "YYYY-MM-DD" for a Date, using the browser's local calendar day
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromISO = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(y, m - 1, d)
}
const shiftDay = (iso, delta) => {
    const d = fromISO(iso)
    d.setDate(d.getDate() + delta)
    return toISO(d)
}
const prettyDate = (iso) =>
    fromISO(iso).toLocaleDateString(undefined, {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    })
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// `endpoint` lets the same component show a group's rewind (e.g. 'groups/3/rewind').
const Rewind = ({ endpoint = 'rewind', title = 'Daily rewind' }) => {
    const today = toISO(new Date())
    const [date, setDate] = useState(today)
    const [result, setResult] = useState(null)   // {date, data} or {date, error}

    // Re-fetch whenever the chosen day changes. The "ignore" flag drops answers that arrive
    // after the user has already clicked to another day.
    useEffect(() => {
        let ignore = false
        api(`${endpoint}?date=${date}&tz=${encodeURIComponent(TZ)}`)
            .then((data) => { if (!ignore) setResult({ date, data }) })
            .catch((e) => { if (!ignore) setResult({ date, error: e.message }) })
        return () => { ignore = true }
    }, [date, endpoint])

    const loading = result === null || result.date !== date
    const data = !loading ? result.data : null
    const hasPlays = Boolean(data && data.connected && data.total_plays > 0)
    const mood = hasPlays ? data.mood_of_the_day : null
    const show3D = useCan3D()

    // The mood's colors also tint the page (CSS variables), so HTML and 3D match
    const [moodA, moodB] = moodStyle(mood).colors

    function pickDate(e) {
        const v = e.target.value
        if (v && v <= today) setDate(v)      // ignore cleared input and future days
    }

    return (
        <section className = "rw" style = {{ '--mood-a': moodA, '--mood-b': moodB }}>
            <header className = "rw-header">
                <div className = "rw-heading">
                    <h2>{title}</h2>
                    <p className = "rw-date">{prettyDate(date)} <span className = "rw-tz">· {TZ}</span></p>
                </div>

                <div className = "rw-controls">
                    {date !== today && (
                        <button className = "hp-button gray sm" onClick = {() => setDate(today)}>Today</button>
                    )}
                    <div className = "rw-stepper">
                        <button className = "rw-step" onClick = {() => setDate(shiftDay(date, -1))}>
                            <Icon name = "chevronLeft" size = {16} /><span className = "sr-only">Previous day</span>
                        </button>
                        <input type = "date" value = {date} max = {today} onChange = {pickDate}
                               aria-label = "Rewind date" />
                        <button className = "rw-step" disabled = {date >= today}
                                onClick = {() => setDate(shiftDay(date, 1))}>
                            <Icon name = "chevronRight" size = {16} /><span className = "sr-only">Next day</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className = "rw-hero">
                {show3D ? (
                    <Suspense fallback = {<div className = "rw-canvas rw-backdrop" />}>
                        <RewindScene mood = {mood} plays = {hasPlays ? data.total_plays : 0}
                                     tracks = {hasPlays ? data.top_tracks : []}
                                     dayKey = {loading ? 'loading' : date} />
                    </Suspense>
                ) : (
                    <div className = "rw-canvas rw-backdrop" aria-hidden = "true" />
                )}

                <div className = "rw-hero-content">
                    {loading && <p className = "rw-status" role = "status"><span className = "spinner" /><span className = "sr-only">Loading...</span></p>}
                    {!loading && result.error && <p className = "errorMessage">{result.error}</p>}

                    {data && data.connected === false && (
                        <p className = "rw-status">Connect your Spotify account to see your rewind.</p>
                    )}

                    {data && data.connected && data.total_plays === 0 && (
                        <p className = "rw-status rw-empty">No listening recorded for this day.</p>
                    )}

                    {/* key = date: a new day remounts these, which replays their entrance animations */}
                    {hasPlays && (
                        <div className = "rw-stats" key = {date}>
                            <div><strong>{data.total_plays}</strong><span>plays</span></div>
                            <div><strong>~{data.approx_minutes}</strong><span>minutes</span></div>
                            {mood && (
                                <div className = "rw-mood">
                                    <strong>{capitalize(mood)}</strong><span>mood of the day</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* the hero above already shows plays / minutes / mood, so the summary is cards only */}
            {hasPlays && <RewindSummary key = {date} data = {data} showStats = {false} />}
        </section>
    )
}

export default Rewind

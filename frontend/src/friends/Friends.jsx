import { useEffect, useState } from 'react'
import { api } from '../api.js'
import FriendDashboard from './FriendDashboard.jsx'
import '../homepage/dashboard.css'
import './friends.css'
import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'

// One list of people. `action` (optional) renders a button for each row.
function PeopleList({ title, people, emptyText, action, className = '' }) {
    return (
        <section className = {`dash-card fr-card ${className}`}>
            <h3>{title} <span className = "fr-count">{people.length}</span></h3>
            {people.length === 0 ? (
                <p className = "fr-empty">{emptyText}</p>
            ) : (
                <ul className = "fr-list">
                    {people.map((p) => (
                        <li key = {p.id}>
                            <Avatar name = {p.username} size = {36} />
                            <span className = "fr-name">{p.username}</span>
                            {action && action(p)}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}

const Friends = ({ onBack }) => {
    const [data, setData] = useState(null)        // {friends, incoming, outgoing}
    const [error, setError] = useState('')
    const [username, setUsername] = useState('')
    const [notice, setNotice] = useState('')
    const [busy, setBusy] = useState(false)
    const [viewing, setViewing] = useState(null)  // the friend whose dashboard is open

    useEffect(() => {
        api('friends').then(setData).catch((e) => setError(e.message))
    }, [])

    async function sendRequest(e) {
        e.preventDefault()
        const name = username.trim()
        if (!name) { setError('Enter a username.'); return }
        setBusy(true); setError(''); setNotice('')
        try {
            const res = await api('friends/request', { method: 'POST', body: { username: name } })
            setData(res)
            setUsername('')
            setNotice(res.status === 'accepted'
                ? `You and ${name} are now friends!`
                : `Friend request sent to ${name}.`)
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    async function accept(p) {
        setBusy(true); setError(''); setNotice('')
        try {
            setData(await api('friends/accept', { method: 'POST', body: { request_id: p.id } }))
            setNotice(`You and ${p.username} are now friends!`)
        } catch (err) {
            setError(err.message)
            api('friends').then(setData).catch(() => {})      // the request may be gone: resync
        } finally {
            setBusy(false)
        }
    }

    if (viewing) {
        return <FriendDashboard friend = {viewing} onBack = {() => setViewing(null)} />
    }

    return (
        <div className = "dash">
            <div>
                <button className = "hp-button ghost sm dash-back" onClick = {onBack}>&lsaquo; Back to dashboard</button>
            </div>
            <div className = "dash-head">
                <div>
                    <p className = "dash-eyebrow">People</p>
                    <h1>Friends</h1>
                </div>
            </div>

            <section className = "dash-card">
                <div className = "dash-card-head">
                    <div>
                        <h2>Add a friend</h2>
                        <p className = "dash-sub">Friends can see each other’s daily rewind.</p>
                    </div>
                </div>
                <form className = "fr-add" onSubmit = {sendRequest}>
                    <div className = "fr-add-input">
                        <Icon name = "userPlus" size = {17} />
                        <input type = "text" placeholder = "Enter a username" aria-label = "Friend's username"
                               value = {username} autoComplete = "off"
                               onChange = {(e) => { setUsername(e.target.value); setError(''); setNotice('') }} />
                    </div>
                    <button type = "submit" className = "hp-button" disabled = {busy}>Send request</button>
                </form>
            </section>

            {error && <p className = "errorMessage" role = "alert">{error}</p>}
            {notice && <p className = "fr-notice" role = "status">{notice}</p>}
            {data === null && !error && <div className = "dash-loading"><span className = "spinner" /></div>}

            {data && (
                <div className = "fr-grid">
                    <PeopleList title = "Your friends" people = {data.friends} className = "fr-main"
                        emptyText = "No friends yet. Send a request above!"
                        action = {(p) => (
                            <button className = "hp-button gray sm" aria-label = {`View ${p.username}'s dashboard`}
                                    onClick = {() => setViewing(p)}>View dashboard</button>
                        )} />
                    <div className = "fr-side">
                        <PeopleList title = "Friend requests" people = {data.incoming}
                            emptyText = "No pending requests."
                            action = {(p) => (
                                <button className = "hp-button sm" disabled = {busy}
                                        aria-label = {`Accept ${p.username}`}
                                        onClick = {() => accept(p)}>Accept</button>
                            )} />
                        <PeopleList title = "Sent requests" people = {data.outgoing}
                            emptyText = "No requests waiting on a reply."
                            action = {() => <span className = "pill fr-wait">Waiting</span>} />
                    </div>
                </div>
            )}
        </div>
    )
}

export default Friends

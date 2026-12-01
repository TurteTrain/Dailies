import { useEffect, useState } from 'react'
import { api } from '../api.js'
import GroupDashboard from './GroupDashboard.jsx'
import UsernameInvites from './UsernameInvites.jsx'
import '../homepage/dashboard.css'
import '../friends/friends.css'
import Icon from '../components/Icon.jsx'
import './groups.css'

const plural = (n) => `${n} ${n === 1 ? 'member' : 'members'}`

// The list of groups you're in, invitations waiting for you, and the "create a group" form.
const Groups = ({ onBack }) => {
    const [data, setData] = useState(null)          // {groups, invites}
    const [friends, setFriends] = useState([])      // accepted friends, used to mark/suggest invitees
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const [busy, setBusy] = useState(false)
    const [creating, setCreating] = useState(false)
    const [name, setName] = useState('')
    const [invitees, setInvitees] = useState([])
    const [viewing, setViewing] = useState(null)    // the group whose dashboard is open

    function reload() {
        api('groups').then(setData).catch((e) => setError(e.message))
    }

    useEffect(() => {
        reload()
        api('friends').then((d) => setFriends(d.friends)).catch(() => {})
    }, [])

    async function create(e) {
        e.preventDefault()
        if (!name.trim()) { setError('Give your group a name.'); return }
        setBusy(true); setError(''); setNotice('')
        try {
            const g = await api('groups', { method: 'POST', body: { name: name.trim(), usernames: invitees } })
            setName(''); setInvitees([]); setCreating(false)
            reload()
            setViewing({ id: g.id, name: g.name, member_count: g.member_count, is_owner: true })
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    async function answer(invite, action) {
        setBusy(true); setError(''); setNotice('')
        try {
            setData(await api(`groups/invites/${action}`, { method: 'POST', body: { invite_id: invite.id } }))
            setNotice(action === 'accept' ? `You joined ${invite.group_name}.` : `Declined ${invite.group_name}.`)
        } catch (err) {
            setError(err.message)
            reload()
        } finally {
            setBusy(false)
        }
    }

    if (viewing) {
        return <GroupDashboard group = {viewing} friends = {friends} onChanged = {reload}
                               onBack = {() => { setViewing(null); reload() }} />
    }

    return (
        <div className = "dash">
            <div>
                <button className = "hp-button ghost sm dash-back" onClick = {onBack}>&lsaquo; Back to dashboard</button>
            </div>
            <div className = "dash-head hp-bar gr-pagehead">
                <div>
                    <p className = "dash-eyebrow">People</p>
                    <h1>Groups</h1>
                </div>
                <button className = {creating ? "hp-button gray" : "hp-button"}
                        onClick = {() => { setCreating(!creating); setError('') }}>
                    {!creating && <Icon name = "plus" size = {16} />}
                    {creating ? 'Cancel' : 'Create group'}
                </button>
            </div>

            {creating && (
                <form className = "gr-form dash-card" onSubmit = {create}>
                    <div>
                        <h3>New group</h3>
                        <p className = "gr-hint">You join automatically. Everyone you invite has to accept first.</p>
                    </div>
                    <label className = "gr-label" htmlFor = "gr-name">Name</label>
                    <input id = "gr-name" type = "text" placeholder = "e.g. Road trip" aria-label = "Group name" maxLength = {50}
                           value = {name} autoComplete = "off" disabled = {busy}
                           onChange = {(e) => { setName(e.target.value); setError('') }} />
                    <span className = "gr-label">Invite people</span>
                    <UsernameInvites names = {invitees} onChange = {(n) => { setInvitees(n); setError('') }}
                                     friends = {friends} disabled = {busy} />
                    <div className = "gr-form-actions">
                        <button type = "submit" className = "hp-button" disabled = {busy}>Create group</button>
                    </div>
                </form>
            )}

            {error && <p className = "errorMessage" role = "alert">{error}</p>}
            {notice && <p className = "fr-notice" role = "status">{notice}</p>}
            {data === null && !error && <div className = "dash-loading"><span className = "spinner" /></div>}

            {data && (
                <div className = "gr-stack">
                    {data.invites.length > 0 && (
                        <section className = "dash-card fr-card gr-wide gr-invites-card">
                            <h3>Invitations <span className = "fr-count">{data.invites.length}</span></h3>
                            <ul className = "fr-list">
                                {data.invites.map((i) => (
                                    <li key = {i.id} className = "gr-row">
                                        <span className = "gr-tile"><Icon name = "group" size = {18} /></span>
                                        <span className = "gr-info">
                                            <span className = "gr-title">{i.group_name}</span>
                                            {i.invited_by && <span className = "gr-meta">Invited by {i.invited_by}</span>}
                                        </span>
                                        <span className = "gr-btns">
                                            <button className = "hp-button sm" disabled = {busy}
                                                    aria-label = {`Accept invite to ${i.group_name}`}
                                                    onClick = {() => answer(i, 'accept')}>Accept</button>
                                            <button className = "hp-button gray sm" disabled = {busy}
                                                    aria-label = {`Decline invite to ${i.group_name}`}
                                                    onClick = {() => answer(i, 'decline')}>Decline</button>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    <section className = "dash-card fr-card gr-wide">
                        <h3>Your groups <span className = "fr-count">{data.groups.length}</span></h3>
                        {data.groups.length === 0 ? (
                            <p className = "fr-empty">You're not in any groups yet. Create one above!</p>
                        ) : (
                            <ul className = "fr-list">
                                {data.groups.map((g) => (
                                    <li key = {g.id} className = "gr-row">
                                        <span className = "gr-tile"><Icon name = "group" size = {18} /></span>
                                        <span className = "gr-info">
                                            <span className = "gr-title">{g.name}</span>
                                            <span className = "gr-meta">
                                                {plural(g.member_count)}
                                                {g.is_owner && <span className = "gr-owner">Owner</span>}
                                            </span>
                                        </span>
                                        <button className = "hp-button gray sm" aria-label = {`Open ${g.name}`}
                                                onClick = {() => setViewing(g)}>
                                            Open <Icon name = "chevronRight" size = {14} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            )}
        </div>
    )
}

export default Groups

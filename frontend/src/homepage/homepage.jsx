import React, { useEffect, useState } from 'react'
import { api } from '../api.js'
import Rewind from '../rewind/Rewind.jsx'
import Friends from '../friends/Friends.jsx'
import Groups from '../groups/Groups.jsx'
import './homepage.css'
import html2canvas from "html2canvas";
import AppHeader from '../components/AppHeader.jsx'
import Icon from '../components/Icon.jsx'
import Avatar from '../components/Avatar.jsx'
import './dashboard.css'

const Homepage = ({ user, onLogout, onUserDeletion, onAdminDeletion }) => {

    const [data, setData] = useState(null);          // {connected, total, listens: [...]}
    const [adminUsers, setAdminUsers] = useState(null);
    const [error, setError] = useState('');
    const [view, setView] = useState('dashboard');      // 'dashboard' | 'friends' | 'groups'
    const [pendingCount, setPendingCount] = useState(0); // incoming friend requests, for the button badge
    const printRef = React.useRef(); // for image downloading
    const [inviteCount, setInviteCount] = useState(0);   // group invitations waiting for an answer

    useEffect(() => {
        api('listens').then(setData).catch((e) => setError(e.message));
        if (user.is_staff) {
            api('admin/users').then(setAdminUsers).catch((e) => setError(e.message));
        }
    }, [user.is_staff]);

    // Refresh the nav badges every time the user switches tabs (e.g. after accepting a request)
    useEffect(() => {
        api('friends').then((d) => setPendingCount(d.incoming.length)).catch(() => {});
        api('groups').then((d) => setInviteCount(d.invites.length)).catch(() => {});
    }, [view]);

    const handleDownloadImage = async () => {
        const element = printRef.current;
        const canvas = await html2canvas(element, {
           backgroundColor: '#ffffff',
           scale: 2,
           onclone: (doc) => {
                const style = doc.createElement('style');
                style.textContent = `
                .rw * {
                    animation: none !important;
                    transition: none !important;
                }
    
                .rw-stats div, .rw-card, .rw-bar {
                    opacity: 1 !important;
                    transform: none !important;
                    filter: none !important;
                }
    
                .rw-mood strong {
                    background: none !important;
                    color: #191414 !important;
                }
    
                .rw-bar {
                    background: #ccebd0 !important;
                }

                /* the exported image is the recap only: no buttons, flat white card */
                .rw-controls {
                    display: none !important;
                }

                .dash-rewind, .rw-hero, .rw-card {
                    box-shadow: none !important;
                }

                .dash-rewind {
                    border: none !important;
                    border-radius: 0 !important;
                }

                .rw-hero {
                    border-radius: 0 !important;
                }
            `;
                doc.head.appendChild(style);
            }
        });

        const data = canvas.toDataURL('image/png');
        const link = document.createElement('a');

        if (typeof link.download === 'string') {
            link.href = data;
            link.download = 'dailies-rewind.png';

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            window.open(data);
        }
    };



    //popup to confirm account deletion
    function deletePopup(){
        const confirm = window.confirm(
            "Are you sure you want to delete your account?\n"
            + "---\n"
            + "This will delete your song history stored by Dailies.\n"
            + "To use Dailies again another account will\n"
            + "have to be created and linked to Spotify.\n"
            + "---"
        )
        if(confirm){
            onUserDeletion();
        }
    }

    function deletePopupAdmin(u){
        const confirm = window.confirm(
            "DELETE " + u.username + "?\n"
            + "---\n"
            + "THIS CANNOT BE UNDONE!\n"
            + "MAKE SURE THIS IS THE ACCOUNT YOU INTENDED TO DELETE!\n"
            + "---"
        )
        if(confirm){
            onAdminDeletion(u);
        }
    }

    const header = (
        <AppHeader user = {user} view = {view} onNavigate = {setView} onLogout = {onLogout}
                   counts = {{ friends: pendingCount, groups: inviteCount }} />
    )

    if (view === 'friends' || view === 'groups') {
        return (
            <>
                {header}
                <main className = "app-main">
                    {view === 'friends'
                        ? <Friends onBack = {() => setView('dashboard')} />
                        : <Groups onBack = {() => setView('dashboard')} />}
                </main>
            </>
        )
    }

    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
    const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

    return (
        <>
        {header}
        <main className = "app-main">
        <div className = "dash">
            <div className = "dash-head">
                <div>
                    <p className = "dash-eyebrow">{today}</p>
                    <h1>{greeting}, {user.username}</h1>
                </div>
                {data && data.connected && (
                    <button className = "hp-button gray" onClick={handleDownloadImage}>
                        <Icon name = "download" size = {16} /> Export PNG
                    </button>
                )}
            </div>

            {error && <p className = "errorMessage" role = "alert"><Icon name = "alert" size = {16} />{error}</p>}

            {/* The rewind only makes sense once Spotify is connected */}
            {data && data.connected && (
                <section className = "dash-card dash-rewind" ref={printRef}>
                    <Rewind />
                </section>
            )}

            {data && !data.connected && (
                <section className = "dash-card dash-connect">
                    <span className = "dash-connect-icon"><Icon name = "spotify" size = {28} /></span>
                    <div>
                        <h2>Connect your Spotify account</h2>
                        <p>Dailies needs access to your recently played tracks to build your daily rewind.
                           We check for new plays every hour.</p>
                    </div>
                    {/* A normal link (not fetch): the browser must follow the redirect to Spotify */}
                    <a className = "hp-button" href = "/spotify/login">Connect Spotify <Icon name = "arrowRight" size = {16} /></a>
                </section>
            )}

            <section className = "dash-card">
                <div className = "dash-card-head">
                    <div>
                        <h2>Your listening history</h2>
                        {data && data.connected && (
                            <p className = "dash-sub">{data.total.toLocaleString()} plays stored · newest {data.listens.length} shown</p>
                        )}
                    </div>
                    <Icon name = "clock" size = {20} className = "dash-head-icon" />
                </div>
                {data === null && !error && <div className = "dash-loading"><span className = "spinner" /></div>}

                {data && !data.connected && (
                    <p className = "dash-muted">Your history will appear here once Spotify is connected.</p>
                )}

                {data && data.connected && (
                    <div className = "hp-scroll">
                        <table className = "hp-table dash-table">
                            <thead>
                                <tr><th>Track</th><th className = "dash-col-artist">Artist</th><th className = "dash-time">Played</th></tr>
                            </thead>
                            <tbody>
                                {data.listens.map((l, i) => (
                                    <tr key = {i}>
                                        <td className = "dash-track">{l.track}<span className = "dash-artist-sm">{l.artist}</span></td>
                                        <td className = "dash-artist dash-col-artist">{l.artist}</td>
                                        <td className = "dash-time">{new Date(l.played_at).toLocaleString(undefined, {
                                            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {user.is_staff && (
                <section className = "dash-card">
                    <div className = "dash-card-head">
                        <div>
                            <h2>All users</h2>
                            <p className = "dash-sub">Only administrators can see this section.</p>
                        </div>
                        <span className = "pill pill-dark"><Icon name = "shield" size = {13} /> Admin</span>
                    </div>
                    {adminUsers === null && !error && <div className = "dash-loading"><span className = "spinner" /></div>}
                    {adminUsers && (
                        <div className = "hp-scroll">
                            <table className = "hp-table">
                                <thead>
                                    <tr><th>User</th><th>Role</th><th>Spotify</th><th className = "num">Listens</th><th></th></tr>
                                </thead>
                                <tbody>
                                    {adminUsers.map((u) => (
                                        <tr key = {u.id}>
                                            <td>
                                                <span className = "dash-user">
                                                    <Avatar name = {u.username} size = {28} />
                                                    <span>{u.username}<span className = "dash-id">#{u.id}</span></span>
                                                </span>
                                            </td>
                                            <td>{u.is_staff ? <span className = "pill pill-dark">Admin</span> : <span className = "pill">User</span>}</td>
                                            <td>{u.spotify_connected
                                                ? <span className = "pill pill-green">Connected</span>
                                                : <span className = "pill">Not connected</span>}</td>
                                            <td className = "num">{u.listen_count.toLocaleString()}</td>
                                            <td className = "num">{!u.is_staff && (
                                                <button className = "hp-button deleteS" onClick = {() => deletePopupAdmin(u)}
                                                        aria-label = {`Delete ${u.username}`}>
                                                    <Icon name = "trash" size = {14} /> Delete
                                                </button>
                                            )}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            <section className = "dash-card dash-danger">
                <div>
                    <h2>Delete {user.is_staff ? "admin " : ""}account</h2>
                    <p className = "dash-sub">Permanently removes your account and the song history Dailies stored. This can’t be undone.</p>
                </div>
                <button className = "hp-button delete" onClick = {deletePopup}>
                    <Icon name = "trash" size = {16} /> Delete account
                </button>
            </section>
        </div>
        </main>
        </>
    );

}

export default Homepage;

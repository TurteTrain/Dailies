import React, { useEffect, useState } from 'react'
import { api } from '../api.js'
import Rewind from '../rewind/Rewind.jsx'
import Friends from '../friends/Friends.jsx'
import Groups from '../groups/Groups.jsx'
import './homepage.css'
import html2canvas from "html2canvas";
import AppHeader from '../components/AppHeader.jsx'
import Icon from '../components/Icon.jsx'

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
            `;
                doc.head.appendChild(style);
            }
        });

        const data = canvas.toDataURL('image/png');
        const link = document.createElement('a');

        if (typeof link.download === 'string') {
            link.href = data;
            link.download = 'image.png';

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

    return (
        <>
        {header}
        <main className = "app-main">
        <div className = "hp-container">
            <div className = "hp-bar">
                <h2>Dashboard</h2>
                <div className = "hp-actions">
                    <button className = "hp-button gray" onClick={handleDownloadImage}>
                        <Icon name = "download" size = {16} /> Export PNG
                    </button>
                </div>
            </div>

            {error && <p className = "errorMessage">{error}</p>}

            {/* The rewind only makes sense once Spotify is connected */}
            {data && data.connected && (
                <section className = "hp-section" ref={printRef}>
                    <Rewind />
                </section>
            )}

            <section className = "hp-section">
                <h2>Your listening history</h2>
                {data === null && !error && <p>Loading...</p>}

                {data && !data.connected && (
                    <>
                        <p>Connect your Spotify account to start collecting your history.</p>
                        {/* A normal link (not fetch): the browser must follow the redirect to Spotify */}
                        <a className = "hp-button" href = "/spotify/login">Connect Spotify</a>
                    </>
                )}

                {data && data.connected && (
                    <>
                        <p>{data.total} plays stored (newest {data.listens.length} shown)</p>
                        <div className = "hp-scroll">
                            <table className = "hp-table">
                                <thead>
                                    <tr><th>Played at</th><th>Track</th><th>Artist</th></tr>
                                </thead>
                                <tbody>
                                    {data.listens.map((l, i) => (
                                        <tr key = {i}>
                                            <td>{new Date(l.played_at).toLocaleString()}</td>
                                            <td>{l.track}</td>
                                            <td>{l.artist}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>

            {user.is_staff && (
                <section className = "hp-section">
                    <h2>Admin: all users</h2>
                    {adminUsers === null && !error && <p>Loading...</p>}
                    {adminUsers && (
                        <table className = "hp-table">
                            <thead>
                                <tr><th>ID</th><th>Username</th><th>Admin</th><th>Spotify</th><th>Listens</th><th>Deletion</th></tr>
                            </thead>
                            <tbody>
                                {adminUsers.map((u) => (
                                    <tr key = {u.id}>
                                        <td>{u.id}</td>
                                        <td>{u.username}</td>
                                        <td>{u.is_staff ? "yes" : "no"}</td>
                                        <td>{u.spotify_connected ? "connected" : "-"}</td>
                                        <td>{u.listen_count}</td>
                                        <td>{!u.is_staff && (
                                            <button className = "hp-button deleteS" onClick = {() => deletePopupAdmin(u)}>
                                                delete
                                            </button>
                                        )}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </section>
            )}
            <div className = "hp-footer">
                <button className = "hp-button delete" onClick = {deletePopup}>Delete {user.is_staff ? " Admin " : ""} Account</button>
            </div>
        </div>
        </main>
        </>
    );

}

export default Homepage;

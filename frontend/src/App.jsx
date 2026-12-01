import { useEffect, useState } from 'react'

import Login from './loginPage/login.jsx'
import Homepage from './homepage/homepage.jsx'
import Entrypage from "./entrypage/entrypage.jsx";
import { api } from './api.js'

function App() {
    // user is the object returned by Django: {id, username, is_staff, spotify_connected}
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [view, setView] = useState('entry')   // 'entry' | 'login' | 'signup' (while signed out)

    // On page load, ask Django whether a session already exists (keeps you logged in on refresh,
    // and after returning from the Spotify login redirect).
    useEffect(() => {
        async function restoreSession() {
            try {
                await api('csrf')
                setUser(await api('me'))
            } catch {
                setUser(null) // 401/403 just means "not logged in"
            } finally {
                setLoading(false)
            }
        }
        restoreSession()
    }, [])

    async function logout() {
        try {
            await api('logout', { method: 'POST' })
        } finally {
            setUser(null)
        }
    }

    async function userDeletion(){
        try{
            await api('delete_user', { method: 'DELETE' })
            setUser(null)
        } catch(e){
            window.alert("Account Deletion Failed: " + e.message)
        }
    }

    async function adminDeletion(u){
        try{
            await api('delete_admin', {method: 'DELETE', body: {user_id: u.id}})
        } catch(e){
            window.alert("Account Deletion Failed: " + e.message)
        }
    }

    if (loading) {
        return <div className="app-loading" role="status" aria-label="Loading"><div className="spinner" /></div>
    }

    return (
        <>
            {user ? (<Homepage user={user} onLogout={logout} onUserDeletion={userDeletion} onAdminDeletion={adminDeletion} />)
                : view !== "entry" ? (<Login key={view} initialMode={view === "signup" ? "Sign Up" : "Login"}
                                            onSuccess={setUser} onBack={() => setView('entry')} />)
                : (<Entrypage onSignIn={() => setView('login')} onSignUp={() => setView('signup')} />)}
        </>
    )
}

export default App

import Logo from './Logo.jsx'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import './appHeader.css'

const TABS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'friends', label: 'Friends', icon: 'users' },
    { id: 'groups', label: 'Groups', icon: 'group' },
]

// Top bar shown on every signed-in page: logo, the three main sections, and the account menu.
// `counts` holds the badge numbers, e.g. {friends: 1, groups: 0}.
export default function AppHeader({ user, view, onNavigate, counts = {}, onLogout }) {
    return (
        <header className = "app-header">
            <div className = "app-header-inner">
                <button type = "button" className = "app-brand" onClick = {() => onNavigate('dashboard')}
                        aria-label = "Dailies home">
                    <Logo />
                </button>

                <nav className = "app-nav" aria-label = "Main">
                    {TABS.map((t) => {
                        const n = counts[t.id] || 0
                        return (
                            <button key = {t.id} type = "button"
                                    className = {`app-tab${view === t.id ? ' active' : ''}`}
                                    aria-current = {view === t.id ? 'page' : undefined}
                                    onClick = {() => onNavigate(t.id)}>
                                <Icon name = {t.icon} size = {17} />
                                <span>{t.label}</span>
                                {n > 0 && (
                                    <span className = "hp-badge"
                                          aria-label = {t.id === 'friends' ? `${n} pending requests` : `${n} group invitations`}>
                                        {n}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </nav>

                <div className = "app-account">
                    <div className = "app-user">
                        <Avatar name = {user.username} size = {32} />
                        <span className = "app-user-text">
                            <span className = "app-user-name">{user.username}</span>
                            <span className = "app-user-role">{user.is_staff ? 'Administrator' : 'Member'}</span>
                        </span>
                    </div>
                    <button type = "button" className = "hp-button ghost sm app-logout" onClick = {onLogout}>
                        <Icon name = "logout" size = {16} />
                        <span>Log out</span>
                    </button>
                </div>
            </div>
        </header>
    )
}

import "./entrypage.css"
import Logo from "../components/Logo.jsx"
import Avatar from "../components/Avatar.jsx"
import Icon from "../components/Icon.jsx"

const GITHUB_URL = 'https://github.com/TurteTrain/Dailies'

const FEATURES = [
    { icon: 'chart', title: 'A recap every day',
      text: 'Your top songs, artists and genres for any day, not just once a year.' },
    { icon: 'sparkles', title: 'Mood of the day',
      text: 'Our own AI model reads what you played and tags the mood of your day: upbeat, calm, sad or angry.' },
    { icon: 'users', title: 'Friends',
      text: 'Add friends by username and peek at their daily rewind.' },
    { icon: 'group', title: 'Groups',
      text: 'Start a group and see a combined rewind of everyone in it.' },
    { icon: 'share', title: 'Share as an image',
      text: 'Export your rewind as a PNG in one click and post it anywhere.' },
    { icon: 'shield', title: 'You stay in control',
      text: 'Sign in with Spotify’s official login. Delete your account and history any time.' },
]

const STEPS = [
    { title: 'Create an account', text: 'Pick a username and password. It takes a few seconds.' },
    { title: 'Connect Spotify', text: 'Authorize Dailies once through Spotify. We only read your listening history.' },
    { title: 'Check your rewind', text: 'Your plays are collected every hour. Come back any day to see your recap.' },
]

const TEAM = [
    { name: 'Alexander Tuero', role: 'Product Owner' },
    { name: 'Bernardo Lopez', role: 'Scrum Master' },
    { name: 'Cristian Ravelo', role: 'Developer' },
]

// A static preview of the dashboard for the hero. Numbers are illustrative.
function PreviewCard() {
    const rows = [
        { name: 'Feiticeira', artist: 'Deftones', w: 100, n: 4 },
        { name: 'Gravity', artist: 'A Perfect Circle', w: 75, n: 3 },
        { name: 'Flying Whales', artist: 'Gojira', w: 50, n: 2 },
    ]
    return (
        <div className = "ep-preview" aria-hidden = "true">
            <div className = "ep-preview-head">
                <span className = "ep-preview-title">Daily rewind</span>
                <span className = "ep-preview-date">Today</span>
            </div>
            <div className = "ep-preview-stats">
                <div><strong>42</strong><span>plays</span></div>
                <div><strong>~156</strong><span>minutes</span></div>
                <div><strong className = "ep-mood">Calm</strong><span>mood</span></div>
            </div>
            <div className = "ep-preview-list">
                <span className = "ep-preview-label">Top songs</span>
                {rows.map((r) => (
                    <div key = {r.name} className = "ep-preview-row">
                        <div className = "ep-preview-bar" style = {{ width: `${r.w}%` }} />
                        <span>{r.name} <em>{r.artist}</em></span>
                        <b>{r.n}x</b>
                    </div>
                ))}
            </div>
        </div>
    )
}

const Entrypage = ({ onSignIn, onSignUp = onSignIn }) => {
    const openGitHub = () => window.open(GITHUB_URL, '_blank', 'noopener,noreferrer')

    return (
        <div className = "ep">
            <header className = "ep-nav">
                <div className = "ep-wrap ep-nav-inner">
                    <Logo />
                    <nav className = "ep-nav-actions">
                        <button className = "hp-button ghost ep-hide-sm" onClick = {openGitHub}>
                            <Icon name = "github" size = {16} /> GitHub
                        </button>
                        <button className = "hp-button gray" onClick = {onSignIn}>Sign in</button>
                        <button className = "hp-button ep-hide-sm" onClick = {onSignUp}>Get started</button>
                    </nav>
                </div>
            </header>

            <main>
                <section className = "ep-hero">
                    <div className = "ep-wrap ep-hero-grid">
                        <div className = "ep-hero-copy">
                            <span className = "ep-eyebrow">
                                <Icon name = "spotify" size = {15} /> Works with your Spotify account
                            </span>
                            <h1>Your Spotify Wrapped, <span className = "ep-accent">every day.</span></h1>
                            <p className = "ep-lead">
                                Dailies turns today’s listening into a clean daily recap: top songs,
                                artists, genres and the mood of your day. Then lets you compare with friends.
                            </p>
                            <div className = "ep-cta">
                                <button className = "hp-button ep-lg" onClick = {onSignUp}>
                                    Get started, it’s free <Icon name = "arrowRight" size = {16} />
                                </button>
                                <button className = "hp-button gray ep-lg" onClick = {onSignIn}>
                                    I have an account
                                </button>
                            </div>
                        </div>
                        <PreviewCard />
                    </div>
                </section>

                <section className = "ep-section" aria-labelledby = "ep-features">
                    <div className = "ep-wrap">
                        <p className = "ep-kicker">Features</p>
                        <h2 id = "ep-features">Everything you love about Wrapped, without the wait</h2>
                        <div className = "ep-features">
                            {FEATURES.map((f) => (
                                <article key = {f.title} className = "ep-feature">
                                    <span className = "ep-feature-icon"><Icon name = {f.icon} size = {20} /></span>
                                    <h3>{f.title}</h3>
                                    <p>{f.text}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className = "ep-section ep-section-alt" aria-labelledby = "ep-how">
                    <div className = "ep-wrap">
                        <p className = "ep-kicker">How it works</p>
                        <h2 id = "ep-how">Up and running in three steps</h2>
                        <ol className = "ep-steps">
                            {STEPS.map((s, i) => (
                                <li key = {s.title} className = "ep-step">
                                    <span className = "ep-step-num">{i + 1}</span>
                                    <h3>{s.title}</h3>
                                    <p>{s.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section className = "ep-section" aria-labelledby = "ep-team">
                    <div className = "ep-wrap">
                        <p className = "ep-kicker">Our team</p>
                        <h2 id = "ep-team">Built by the ABCs</h2>
                        <div className = "ep-team">
                            {TEAM.map((m) => (
                                <div key = {m.name} className = "ep-member">
                                    <Avatar name = {m.name} size = {64} />
                                    <h3>{m.name}</h3>
                                    <p>{m.role}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className = "ep-wrap">
                    <div className = "ep-band">
                        <div>
                            <h2>Start your first daily rewind</h2>
                            <p>Create an account and connect Spotify in under a minute.</p>
                        </div>
                        <button className = "hp-button ep-lg" onClick = {onSignUp}>
                            Create your account <Icon name = "arrowRight" size = {16} />
                        </button>
                    </div>
                </section>
            </main>

            <footer className = "ep-footer">
                <div className = "ep-wrap ep-footer-inner">
                    <Logo size = {22} />
                    <p>© {new Date().getFullYear()} Dailies. Not affiliated with Spotify.</p>
                    <button className = "hp-button ghost sm" onClick = {openGitHub}>
                        <Icon name = "github" size = {15} /> Source on GitHub
                    </button>
                </div>
            </footer>
        </div>
    );
}


export default Entrypage;

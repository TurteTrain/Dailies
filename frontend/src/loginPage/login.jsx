import { useRef, useState, useEffect } from 'react';
import './login.css'
import { api } from '../api.js'
import Logo from '../components/Logo.jsx'
import Icon from '../components/Icon.jsx'

// One labeled input with a leading icon
function Field({ id, label, icon, inputRef, ...props }) {
    return (
        <div className = "auth-field">
            <label htmlFor = {id}>{label}</label>
            <div className = "auth-input">
                <Icon name = {icon} size = {17} />
                <input id = {id} ref = {inputRef} {...props} />
            </div>
        </div>
    )
}

const Login = ({ onSuccess, onBack, initialMode = "Login" }) => {

    const userRef = useRef(null);

    const [action, setAction] = useState(initialMode);   // "Sign Up" | "Login"

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrMsg] = useState('');
    const [busy, setBusy] = useState(false);

    const signingUp = action === "Sign Up";

    //focus the username box when the page loads or the mode changes
    useEffect(() => {
        userRef.current?.focus();
    }, [action])

    //changing an input also clears the error message
    function update(setter){
        return (e) => { setter(e.target.value); setErrMsg(''); };
    }

    function switchTo(mode){
        setAction(mode);
        setErrMsg('');
    }

    //sends the request to Django; on success Django has already created the session cookie
    async function send(path, body){
        setBusy(true);
        try {
            const user = await api(path, { method: 'POST', body });
            onSuccess(user);
        } catch (err) {
            setErrMsg(err.message);
        } finally {
            setBusy(false);
        }
    }

    function submit(e){
        e.preventDefault();
        if(!username.trim() || !password){
            setErrMsg("Username and password are required");
        }
        else if(signingUp && !email.includes("@")){
            setErrMsg("Invalid Email");
        }
        else if(signingUp){
            send('register', { username: username.trim(), email: email.trim(), password });
        }
        else{
            send('login', { username: username.trim(), password });
        }
    }

    return (
        <div className = "auth">
            <div className = "auth-top">
                {onBack ? (
                    <button type = "button" className = "hp-button ghost sm" onClick = {onBack}>
                        <Icon name = "arrowLeft" size = {16} /> Back to home
                    </button>
                ) : <span />}
            </div>

            <div className = "auth-card">
                <div className = "auth-head">
                    <Logo size = {40} withText = {false} />
                    <h1>{signingUp ? "Create your account" : "Welcome back"}</h1>
                    <p>{signingUp
                        ? "Start getting your Spotify recap every day."
                        : "Log in to see today’s rewind."}</p>
                </div>

                <div className = "auth-switch" role = "tablist" aria-label = "Account">
                    <button type = "button" role = "tab" aria-selected = {signingUp}
                            className = {signingUp ? "active" : ""} onClick = {() => switchTo("Sign Up")}>Sign up</button>
                    <button type = "button" role = "tab" aria-selected = {!signingUp}
                            className = {!signingUp ? "active" : ""} onClick = {() => switchTo("Login")}>Log in</button>
                </div>

                <form className = "auth-form" onSubmit = {submit} noValidate>
                    <Field id = "auth-username" label = "Username" icon = "user" inputRef = {userRef}
                           type = "text" placeholder = "yourname" autoComplete = "username"
                           value = {username} onChange = {update(setUsername)} />
                    {signingUp && (
                        <Field id = "auth-email" label = "Email" icon = "mail"
                               type = "email" placeholder = "you@example.com" autoComplete = "email"
                               value = {email} onChange = {update(setEmail)} />
                    )}
                    <Field id = "auth-password" label = "Password" icon = "lock"
                           type = "password" placeholder = "••••••••"
                           autoComplete = {signingUp ? "new-password" : "current-password"}
                           value = {password} onChange = {update(setPassword)} />

                    {/* error message for invalid inputs */}
                    <p className = {errorMessage ? "errorMessage" : "offscreen"} aria-live = "assertive">
                        {errorMessage && <Icon name = "alert" size = {16} />}{errorMessage}
                    </p>

                    <button type = "submit" className = "hp-button auth-submit" disabled = {busy}>
                        {busy ? <span className = "spinner auth-spinner" /> : null}
                        {signingUp ? "Create account" : "Log in"}
                    </button>
                </form>

                <p className = "auth-alt">
                    {signingUp ? "Already have an account?" : "New to Dailies?"}{" "}
                    <button type = "button" onClick = {() => switchTo(signingUp ? "Login" : "Sign Up")}>
                        {signingUp ? "Log in" : "Create an account"}
                    </button>
                </p>
            </div>

            <p className = "auth-legal">
                After signing up you’ll connect your Spotify account. Dailies only reads your recently played tracks.
            </p>
        </div>
    );
};

export default Login;

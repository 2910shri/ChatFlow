import { useState, useEffect } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Chat from "./components/Chat";

import {
    saveSession,
    getSession,
    clearSession,
    isTokenExpired
} from "./services/auth";

import "./App.css";

function App() {

    const [showRegister, setShowRegister] = useState(false);

    const [user, setUser] = useState(getSession);

    const handleLogin = (data) => {

        saveSession(data);
        setUser(data);
    };

    const handleLogout = () => {

        clearSession();
        setUser(null);
        setShowRegister(false);
    };

    useEffect(() => {

        if (!user) {
            return;
        }

        const interval = setInterval(() => {

            if (isTokenExpired(user.token)) {

                clearSession();
                setUser(null);
                setShowRegister(false);

                alert("Session expired. Please login again.");
            }

        }, 1000);

        return () => clearInterval(interval);

    }, [user]);

    if (user) {

        return (
            <Chat
                user={user}
                onLogout={handleLogout}
            />
        );
    }

    return (

        <div className="app">

            {showRegister ? (

               <Register
                   onBack={() => setShowRegister(false)}
               />

            ) : (

                <Login
                    onLogin={handleLogin}
                    onRegister={() => setShowRegister(true)}
                />

            )}

        </div>
    );
}

export default App;
export function isTokenExpired(token) {

    try {
        const base64 = token.split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const payload = JSON.parse(atob(base64));

        return !payload.exp ||
            payload.exp * 1000 <= Date.now();

    } catch {
        return true;
    }
}

export function saveSession(user) {

    sessionStorage.setItem(
        "chatUser",
        JSON.stringify(user)
    );
}

export function getSession() {

    try {
        const storedUser = sessionStorage.getItem("chatUser");

        if (!storedUser) {
            return null;
        }

        const user = JSON.parse(storedUser);

        if (!user.token || isTokenExpired(user.token)) {
            clearSession();
            return null;
        }

        return user;

    } catch {
        clearSession();
        return null;
    }
}

export function clearSession() {

    sessionStorage.removeItem("chatUser");
}
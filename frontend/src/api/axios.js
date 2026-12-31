import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/",
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
    xsrfCookieName: "csrftoken",
    xsrfHeaderName: "X-CSRFToken",
    withXSRFToken: true,
});

// har baar hame access token ko manually set karna padega, isliye hum ek variable banate hain jisme access token store hoga
let accessToken = null;

export function setAuthToken(token) {
    accessToken = token;
}

// Stores a callback provided by React.
let onTokenRefresh = null;

// Allows React to register its state setter.
export function setOnTokenRefresh(callback) {
    onTokenRefresh = callback;
}


// Callback for logging out the user.
let onLogout = null;

export function setOnLogout(callback) {
    onLogout = callback;
}

let refreshPromise = null;
function getCSRFToken() {
    const cookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith("csrftoken="));

    return cookie ? decodeURIComponent(cookie.split("=")[1]) : null;
}

export function setCSRFToken(token) {
    csrfToken = token;
}

api.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        if (csrfToken) {
            config.headers["X-CSRFToken"] = csrfToken;
        }
        return config;
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },

    async (error) => {
        const originalRequest = error.config;

        // Authentication endpoints should not trigger token refresh.
        const authEndpoints = [
            "auth/login/",
            "auth/refresh/",
            "auth/logout/",
        ];

        const isAuthEndpoint = authEndpoints.includes(originalRequest?.url);

        // Check whether this request is eligible for token refresh.
        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            !accessToken ||
            isAuthEndpoint ||
            originalRequest._retry
        ) {
            return Promise.reject(error);
        }

        // Mark this request as already retried.
        originalRequest._retry = true;

        try {
            // Start a refresh request only if one isn't already running.
            if (!refreshPromise) {
                refreshPromise = api.post("auth/refresh/")
                    .then((response) => {
                        const newToken = response.data.access;

                        // Update the token in Axios and React.
                        setAuthToken(newToken);
                        onTokenRefresh?.(newToken);

                        return newToken;
                    })
                    .catch((refreshError) => {
                        // Refresh failed: clear authentication.
                        setAuthToken(null);
                        onTokenRefresh?.(null);
                        onLogout?.();

                        throw refreshError;
                    })
                    .finally(() => {
                        // Allow a future refresh request.
                        refreshPromise = null;
                    });
            }

            // Wait for the shared refresh request.
            const newToken = await refreshPromise;

            // Attach the new token to the original request.
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;

            // Retry the original API request.
            return api(originalRequest);

        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default api;
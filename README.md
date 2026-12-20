# E-commerce project

This repository contains a Django REST Framework API and a React/Vite storefront. This guide focuses on authentication, especially what happens during logout, and is written as a refresher for returning to the project.

## Authentication at a glance

- The backend uses Simple JWT.
- The **access token** is returned to the frontend and kept in React memory. Axios sends it as `Authorization: Bearer <token>` on API requests. It is not persisted in local storage.
- The **refresh token** is set by Django in an HttpOnly cookie named `refresh_token`. JavaScript cannot read it; the browser sends it on requests to the API because Axios has `withCredentials: true`.
- Access tokens last 30 minutes and refresh tokens last one day, as configured in `backend/config/settings.py`.
- On page load, the frontend exchanges the cookie for a new access token, then fetches the signed-in user.
- Logout removes the refresh cookie and clears the in-memory user/access-token state. **It does not blacklist/revoke a refresh token server-side, nor can it invalidate an access token already issued.** The client discards its access token; that token could remain valid until its 30-minute expiry if separately copied.

## Authentication and logout flow

```mermaid
flowchart TD
    A[App mounts] --> B[AuthProvider runs auth check]
    B --> C[POST /api/auth/refresh/ with browser cookie]
    C -->|Refresh cookie valid| D[Receive access token]
    D --> E[GET /api/auth/me/ with Bearer access token]
    E --> F[Set user and finish loading]
    C -->|Missing or invalid cookie| G[Keep user and token empty]
    G --> H[Finish loading]

    I[Submit login form] --> J[POST /api/auth/login/]
    J --> K[Backend validates credentials]
    K --> L[Return access token and set HttpOnly refresh cookie]
    L --> M[Store access token in AuthContext]
    M --> N[GET /api/auth/me/]
    N --> O[Set user; signed in]

    P[Protected API call gets 401] --> Q{Can attempt refresh?}
    Q -->|Yes, once| R[POST /api/auth/refresh/]
    R -->|Success| S[Update token and retry original request]
    R -->|Failure| T[Clear token and trigger logout cleanup]
    S --> U[Continue request]

    V[Click Logout] --> W[Header calls AuthContext logout]
    W --> X[POST /api/auth/logout/]
    X --> Y[Backend expires refresh_token cookie]
    Y --> Z[Clear user and access token in React and Axios]
    Z --> AA[Navigate to /login]
```

### Logout, step by step

#### Functions involved in a manual logout

| File | Function or code | Role in logout |
| --- | --- | --- |
| `frontend/src/main.jsx` | `createRoot(...).render(...)` | Wraps `App` in `AuthProvider`, so the header can call the shared `logout()` function. |
| `frontend/src/pages/Header.jsx` | `Header()` and its `handleLogout(event)` | `Header()` reads `logout`, `setUser`, and `setAccessToken` from `useAuth()`. On click, `handleLogout` prevents the default event, clears the user and access token in React and Axios, calls `logout()`, then navigates to `/login`. The API call is not awaited before navigating; local logout is immediate. |
| `frontend/src/context/AuthContext.jsx` | `AuthProvider()` and its `logout()` | `AuthProvider()` owns the auth state. `logout()` sends `POST auth/logout/`; its `finally` block clears the user and access token and calls `setAuthToken(null)` whether the request succeeded or failed. |
| `frontend/src/context/AuthContext.jsx` | `useEffect(() => setOnLogout(logout), [])` | Registers the context's `logout()` with Axios. This callback is primarily used if automatic refresh fails; clicking the Logout button calls `logout()` directly. |
| `frontend/src/api/axios.js` | `api` instance and request interceptor | `api` has `withCredentials: true`, so the browser includes the HttpOnly refresh cookie on the logout request. The request interceptor adds a bearer token only if one is currently set. `handleLogout` clears it first, so logout does not need an access token. |
| `frontend/src/api/axios.js` | Response error interceptor | Explicitly excludes `auth/logout/` from automatic refresh/retry. That prevents a failed logout request from recursively trying refresh and logout again. |
| `backend/config/urls.py` | `path('api/auth/', include('accounts.urls'))` | Adds the shared `/api/auth/` prefix to account endpoints. |
| `backend/accounts/urls.py` | `path("logout/", LogoutView.as_view(), name="logout")` | Routes `POST /api/auth/logout/` to `LogoutView.post()`. |
| `backend/accounts/views.py` | `LogoutView.post(request)` | Builds a `200` response, expires the `refresh_token` cookie at `/api/auth/` with SameSite `Lax`, and returns `{"message": "Logged out successfully."}`. The view allows the request without an access token. |
| `backend/accounts/tests.py` | `LogoutTests.test_logout_clears_refresh_cookie()` | Posts to the real logout URL and checks the success response and cookie-expiry attributes. |

#### Request/response sequence

```mermaid
sequenceDiagram
    actor User
    participant Header as Header.jsx
    participant Context as AuthContext.jsx
    participant Axios as axios.js
    participant Django as LogoutView.post

    User->>Header: Click Logout
    Header->>Context: setUser(null), setAccessToken(null)
    Header->>Axios: setAuthToken(null)
    Header->>Context: logout()
    Header->>Header: navigate("/login")
    Context->>Axios: api.post("auth/logout/")
    Axios->>Django: POST /api/auth/logout/ + refresh cookie
    Django-->>Axios: 200 + expired refresh_token cookie
    Axios-->>Context: response
    Context->>Context: finally clears user and access token again
    Note over Axios,Django: Logout URL is excluded from automatic 401 refresh/retry.
```

In short: React clears the local signed-in state; the API response instructs the browser to delete its refresh cookie. The browser does not need to expose the HttpOnly cookie to JavaScript for it to be deleted.

#### Important logout code

**1. The button handler — `frontend/src/pages/Header.jsx`**

```jsx
function handleLogout(event) {
  event.preventDefault();
  setUser(null);
  setAccessToken(null);
  setAuthToken(null);
  logout();
  navigate("/login");
}
```

This immediately updates the UI and clears Axios's in-memory access token. It then asks the auth context to clear the browser's refresh cookie through the API. Navigation does not wait for that network request.

**2. The context logout function — `frontend/src/context/AuthContext.jsx`**

```jsx
async function logout() {
  try {
    await api.post("auth/logout/");
  } catch (error) {
    console.error("Logout API failed:", error);
  } finally {
    setUser(null);
    setAccessToken(null);
    setAuthToken(null);
  }
}
```

`api.post(...)` is the server-side cookie-clearing request. `finally` guarantees local state is cleared even if the request errors, so a failed network request does not leave the UI showing the user as logged in.

**3. The Axios cookie setting — `frontend/src/api/axios.js`**

```js
const api = axios.create({
  baseURL: "http://localhost:8000/api/",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});
```

`withCredentials: true` allows the browser to send the refresh cookie with this cross-origin request. The cookie is HttpOnly, so frontend JavaScript cannot read or manually delete it.

The response interceptor also excludes logout from its automatic refresh logic:

```js
error.config.url !== "auth/refresh/" &&
error.config.url !== "auth/logout/" &&
!error.config._retry
```

This prevents a failed logout request from triggering another refresh attempt and recursively calling logout. If an unrelated protected request gets a `401` and refresh fails, the interceptor calls `onLogout?.()`; `AuthProvider()` registers that callback with `setOnLogout(logout)`, so the same context cleanup runs.

**4. The backend endpoint — `backend/accounts/views.py`**

```python
class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        response = Response(
            {"message": "Logged out successfully."},
            status=status.HTTP_200_OK
        )
        response.delete_cookie(
            key="refresh_token",
            path="/api/auth/",
            samesite="Lax"
        )
        return response
```

The `AllowAny` permission is intentional: logout must still be callable if the access token has expired or is already cleared. `delete_cookie()` sends a `Set-Cookie` response that expires the browser's cookie; the path must match the path used when login created it.

**5. The URL mapping — `backend/accounts/urls.py`**

```python
path("logout/", LogoutView.as_view(), name="logout"),
```

`backend/config/urls.py` mounts these account URLs under `api/auth/`, which makes the full endpoint `POST /api/auth/logout/`.

#### Automatic logout after refresh failure

This is a separate path from clicking Logout. In `frontend/src/api/axios.js`, the response error interceptor detects an eligible `401`, makes one `POST auth/refresh/`, and retries the original request if refresh succeeds. If refresh fails, it clears the Axios token, calls the registered `onTokenRefresh(null)` callback, then calls `onLogout()`. The callback was registered by `AuthProvider()` and runs `logout()`, which attempts cookie cleanup and clears React auth state in its `finally` block. The original request still rejects after the failed refresh.

Logout is currently **client logout plus cookie deletion**, not token revocation. A server-side revocation flow would require configuring Simple JWT's blacklist app, blacklisting the refresh token before deleting the cookie, and adding appropriate tests.

## Auth-related files and functions

### Backend

| File | What it does |
| --- | --- |
| `backend/accounts/views.py` | Implements the HTTP endpoints. `CustomLoginView.post()` performs Simple JWT login, adds the username to the response, sets the refresh cookie, and removes the refresh token from the JSON body. `CustomRefreshView.post()` reads the cookie and returns a new access token (or a 401 error). `RegisterView.post()` validates and creates a user. `CurrentUserView.get()` returns the authenticated user's id, username, and email. `LogoutView.post()` expires the refresh cookie and returns a success response. |
| `backend/accounts/serializers.py` | `RegisterSerializer.validate_username()` and `validate_email()` reject duplicates. `create()` creates a Django user with a hashed password using `create_user()`. |
| `backend/accounts/urls.py` | Maps `register/`, `login/`, `refresh/`, `me/`, and `logout/` to the corresponding views. |
| `backend/config/urls.py` | Mounts the account routes at `/api/auth/`, so `login/` becomes `/api/auth/login/`. |
| `backend/config/settings.py` | Configures JWT authentication, token lifetimes, CORS origins, and credentialed cross-origin requests. |
| `backend/accounts/tests.py` | Contains account/auth tests, including a logout endpoint test that checks the success response and refresh-cookie deletion. |

### Frontend

| File | What it does |
| --- | --- |
| `frontend/src/main.jsx` | Wraps the app in `BrowserRouter` and `AuthProvider`, making auth state available throughout the UI. |
| `frontend/src/context/AuthContext.jsx` | `AuthProvider()` owns `user`, `loading`, and `accessToken`. Its effects synchronize the token with Axios, register token-refresh/logout callbacks, and run the initial refresh-then-current-user check. `logout()` calls the backend and always clears local auth state. `useAuth()` lets components read the context. |
| `frontend/src/api/axios.js` | Creates the shared Axios client. `setAuthToken()` stores the in-memory bearer token; `setOnTokenRefresh()` and `setOnLogout()` register callbacks from React. The request interceptor attaches the bearer token. The response interceptor tries one refresh after eligible 401 responses, retries the original request on success, and clears auth/starts logout cleanup if refresh fails. |
| `frontend/src/pages/Login.jsx` | `Login()` renders the form. `handleSubmit()` posts credentials, stores the returned access token, requests `/me/`, and sets the user or displays an error. |
| `frontend/src/pages/Header.jsx` | `Header()` shows the signed-in username and Logout button. `handleLogout()` starts logout and navigates to the login page. `handleSearchSubmit()` handles the product search form; it is unrelated to auth. |
| `frontend/src/App.jsx` | Declares the page routes, including `/login`. |

The backend has a registration endpoint, but there is currently no signup page/component in the frontend routes. The login page links to `/signup`, so that link does not currently lead to an implemented frontend page.

## API endpoints

All paths below are relative to `/api/auth/`.

| Method and path | Purpose | Auth |
| --- | --- | --- |
| `POST register/` | Create an account with `username`, `email`, and `password`. | No |
| `POST login/` | Accept `username` and `password`; return an access token and set the HttpOnly refresh cookie. | No |
| `POST refresh/` | Read `refresh_token` cookie and return a new access token. | No |
| `GET me/` | Return the current user's id, username, and email. | Yes, bearer access token |
| `POST logout/` | Expire the refresh cookie and return a success message. | No |

Example logout request: `POST http://localhost:8000/api/auth/logout/`. In the browser app, use the shared Axios client (`api.post("auth/logout/")`) so the refresh cookie is included.

## Run locally

Prerequisites: Python with the packages in `requirements.txt`, and Node.js/npm.

1. Start the Django API from the `backend` directory:

   ```powershell
   python manage.py migrate
   python manage.py runserver
   ```

2. In another terminal, start the frontend from the `frontend` directory:

   ```powershell
   npm install
   npm run dev
   ```

The frontend's Axios base URL is `http://localhost:8000/api/`, and the configured Vite origin is `http://localhost:5173`.

## Important configuration notes

- `backend/config/settings.py` currently has `DEBUG = True`, a development-only hard-coded Django secret, and the refresh cookie uses `secure=False`. These settings are for local development only. Before deployment, load secrets from the environment, use HTTPS and a secure cookie, set production hosts/CORS/CSRF settings, and review Django's deployment checklist.
- `CORS_ALLOW_CREDENTIALS = True` and an explicit frontend origin are required for cross-origin cookie requests. Keep the allowed origin exact; credentialed requests cannot use a wildcard origin.
- The refresh cookie is scoped to `/api/auth/`, HttpOnly, SameSite `Lax`, and currently lasts one day.
- The access token is valid for 30 minutes. Since logout does not revoke it server-side, protected endpoints may still accept a copied token until it expires.

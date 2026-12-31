import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";
import  { setCSRFToken } from "../api/axios";
import Footer from "../components/Footer";
import {
  Button,
  Notice,
  Surface,
} from "../components/ui";
import { fieldInputClasses } from "../components/uiUtils";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { setUser, setAccessToken } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setIsError(false);
    setMessage("Signing in...");
      try {
        const csrfResponse = await api.get("auth/csrf/");

        // Store token in Axios
        setCSRFToken(csrfResponse.data.csrfToken);

        // Now send login request
        const response = await api.post("auth/login/", {
          username: username,
          password: password,
        });
        const accessToken = response.data.access;
        setAccessToken(accessToken);
        try {
          const userResponse = await api.get("auth/me/", {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });
          setUser(userResponse.data);
          navigate("/", { replace: true });
        } catch (error) {
          console.error(error);
          setUser(null);
          setAccessToken(null);
          setIsError(true);
          setMessage("Login failed. Please check your credentials and try again.");
        }
      } catch (error) {
        console.error(error);
        setIsError(true);
        setMessage("Login failed. Please check your credentials and try again.");
      } finally {
        setIsSubmitting(false);
      }
    }

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] text-[#252b33]">
      <Header />

      <main className="container-page flex flex-1 items-center justify-center py-12 sm:py-16">
        <section className="w-full max-w-[440px]">
          <div className="mb-7 text-center">
            <Link
              to="/"
              className="text-[26px] font-bold tracking-[-0.025em] text-[#2563eb] no-underline"
            >
              AUREN
            </Link>
          </div>

          <Surface elevated className="p-7 sm:p-10">
            <div className="mb-7 text-center">
              <h1 className="m-0 text-[26px] font-bold tracking-[-0.025em] text-[#252b33]">
                Welcome back
              </h1>
              <p className="mt-2 text-[14px] leading-6 text-[#5f6770]">
                Sign in to access your orders and cart.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-[13px] font-semibold text-[#252b33]"
                >
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className={fieldInputClasses(false)}
                  placeholder="Enter your username"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-[13px] font-semibold text-[#252b33]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="bg-transparent p-0 text-[12px] font-semibold text-[#2563eb] hover:underline"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={fieldInputClasses(false)}
                  placeholder="Enter your password"
                />
              </div>

              {message && (
                <Notice tone={isError ? "error" : "info"}>
                  {message}
                </Notice>
              )}

              <Button
                type="submit"
                size="lg"
                fullWidth
                disabled={isSubmitting}
                className="mt-2"
              >
                {isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <p className="mt-6 text-center text-[14px] text-[#5f6770]">
              New to AUREN?{" "}
              <Link
                to="/signup"
                className="font-semibold text-[#2563eb] underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </Surface>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Login;

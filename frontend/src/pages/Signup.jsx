import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "./Header";
import Footer from "../components/Footer";
import {
  Button,
  Notice,
  Surface,
} from "../components/ui";
import { fieldInputClasses } from "../components/uiUtils";
import api from "../api/axios";

function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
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
    setMessage("");

    try {
      const response = await api.post("auth/register/", {
        username: username.trim(),
        email: email.trim(),
        password,
      });
      setMessage(
        response.data?.message || "Account created. You can now sign in.",
      );
      setUsername("");
      setEmail("");
      setPassword("");
    } catch (requestError) {
      setIsError(true);
      const data = requestError.response?.data;
      if (data && typeof data === "object") {
        const combined = Object.entries(data)
          .flatMap(([, value]) => (Array.isArray(value) ? value : [value]))
          .join(" ");
        setMessage(combined || "Could not create your account.");
      } else {
        setMessage("Could not create your account. Please try again.");
      }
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
                Create an account
              </h1>
              <p className="mt-2 text-[14px] leading-6 text-[#5f6770]">
                Register to manage orders and save items in your cart.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="signup-username"
                  className="mb-1.5 block text-[13px] font-semibold text-[#252b33]"
                >
                  Username
                </label>
                <input
                  id="signup-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className={fieldInputClasses(false)}
                  placeholder="Choose a username"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1.5 block text-[13px] font-semibold text-[#252b33]"
                >
                  Email
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={fieldInputClasses(false)}
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="signup-password"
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
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={fieldInputClasses(false)}
                  placeholder="Create a password"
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
                {isSubmitting ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-[14px] text-[#5f6770]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#2563eb] underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </Surface>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Signup;

import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import authService from "../services/authService";
import { setLogin } from "../store/slices/AuthSlice";
import "../styles/Auth.css";

function Signin() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onTouched" });
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleFormSubmit = async ({ email, password }) => {
    try {
      const user = await authService.signin(email, password);
      dispatch(setLogin({ user }));
      toast.success(`Welcome back, ${user.name}`);
      navigate(location.state?.from?.pathname || "/");
    } catch (error) {
      toast.error(error.message || "Unable to sign in. Please try again.");
    }
  };

  return (
    <section className="auth-page">
      <div className="signin-container auth-card">
        <p className="auth-eyebrow">YOUR NEXT FAVORITE FIND</p>
        <h1>Welcome back</h1>
        <p className="auth-intro">Sign in to sync your cart and account.</p>
        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
              },
            })}
          />
          {errors.email && <p className="form-error">{errors.email.message}</p>}

          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              autoComplete="current-password"
              placeholder="Your password"
              aria-invalid={Boolean(errors.password)}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
              })}
            />
            <button
              className="password-icons"
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </section>
  );
}

export default Signin;

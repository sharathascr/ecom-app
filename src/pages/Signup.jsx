import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import authService from "../services/authService";
import { setLogin } from "../store/slices/AuthSlice";
import "../styles/Auth.css";

function Signup() {
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onTouched" });
  const [passwordShow, setPasswordShow] = useState(false);
  const [confirmPasswordShow, setConfirmPasswordShow] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleFormSubmit = async (data) => {
    try {
      const user = await authService.signup(data);
      dispatch(setLogin({ user }));
      reset();
      toast.success("Your account is ready.");
      navigate("/");
    } catch (error) {
      if (error.status === 409) {
        setError("email", {
          type: "server",
          message: "This email is already registered",
        });
      } else {
        for (const fieldError of error.errors || []) {
          const field = fieldError.field?.split(".")[0];
          if (["name", "email", "password", "confirmPassword"].includes(field)) {
            setError(field, { type: "server", message: fieldError.message });
          }
        }
      }
      toast.error(error.message || "Unable to create your account.");
    }
  };

  return (
    <section className="auth-page">
      <div className="signup-container auth-card">
        <p className="auth-eyebrow">JOIN THE STORE</p>
        <h1>Create your account</h1>
        <p className="auth-intro">Save your cart and make checkout easier.</p>
        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            {...register("name", {
              required: "Name is required",
              minLength: { value: 2, message: "Name must be at least 2 characters" },
              maxLength: { value: 100, message: "Name must be under 100 characters" },
            })}
          />
          {errors.name && <p className="form-error">{errors.name.message}</p>}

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
              type={passwordShow ? "text" : "password"}
              id="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              aria-invalid={Boolean(errors.password)}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
                maxLength: { value: 100, message: "Password must be under 100 characters" },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                  message: "Use uppercase and lowercase letters and a number",
                },
                deps: "confirmPassword",
              })}
            />
            <button
              className="password-icons"
              type="button"
              aria-label={passwordShow ? "Hide password" : "Show password"}
              onClick={() => setPasswordShow((visible) => !visible)}
            >
              {passwordShow ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {errors.password && <p className="form-error">{errors.password.message}</p>}

          <label htmlFor="confirmPassword">Confirm password</label>
          <div className="password-field">
            <input
              type={confirmPasswordShow ? "text" : "password"}
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) =>
                  value === getValues("password") || "Passwords do not match",
              })}
            />
            <button
              className="password-icons"
              type="button"
              aria-label={confirmPasswordShow ? "Hide password" : "Show password"}
              onClick={() => setConfirmPasswordShow((visible) => !visible)}
            >
              {confirmPasswordShow ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="form-error">{errors.confirmPassword.message}</p>
          )}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/signin">Sign in</Link>
        </p>
      </div>
    </section>
  );
}

export default Signup;

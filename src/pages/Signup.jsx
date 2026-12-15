import { useForm } from "react-hook-form";
import "../styles/Signup.css";
import { FaEye } from "react-icons/fa";
import { FaEyeSlash } from "react-icons/fa";
import { useState } from "react";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

function Signup() {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { errors },
  } = useForm({ mode: "onTouched" });
  const [passwordShow, setPasswordShow] = useState(false);
  const [cfmpasswordShow, setCfmPasswordShow] = useState(false);
  const handleFormSubmit = async (data) => {
    try {
      const response = await axios.get("http://localhost:7071/users", {
        params: { email: data.email },
      });
      if (response.data.length > 0) {
        setError("email", {
          type: "manual",
          message: "This email is already registered",
        });
      } else {
        const response = await axios.post("http://localhost:7071/users", {
          id: uuidv4(),
          username: data.username,
          email: data.email,
          password: data.password,
        });
        if (response.status === 201) {
          alert("user registrated successfully");
          reset();
        }
      }
    } catch (err) {
      console.log("Could not check whether the email is registered: ", err);
      setError("email", {
        type: "server",
        message: "Could not checj email. Please try again.",
      });
    }
  };
  return (
    <div className="signup-container">
      <h2>Sign Up</h2>
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
        <label htmlFor="name">Name:</label>
        <input
          type="text"
          id="name"
          placeholder="Name"
          {...register("name", {
            required: { value: true, message: "Name is required" },
            minLength: {
              value: 2,
              message: "Name must be at least 2 characters",
            },
          })}
        />
        {errors.name && <p className="form-error">{errors.name.message}</p>}
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          placeholder="Email"
          {...register("email", {
            required: { value: true, message: "Email is required" },
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Invalid email address",
            },
          })}
        />
        {errors.email && <p className="form-error">{errors.email.message}</p>}
        <label htmlFor="password">Password:</label>
        <div className="password-field">
          <input
            type={passwordShow ? "text" : "password"}
            id="password"
            placeholder="Password"
            {...register("password", {
              required: { value: true, message: "Password is required" },
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
              maxLength: {
                value: 100,
                message: "Password must not exceed 100 characters",
              },
              pattern: {
                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message:
                  "Password must contain at least one uppercase letter, one lowercase letter, and one digit",
              },
            })}
          />
          <span
            className="password-icons"
            onClick={() => setPasswordShow(!passwordShow)}
          >
            {!passwordShow ? <FaEye /> : <FaEyeSlash />}
          </span>
        </div>
        {errors.password && (
          <p className="form-error">{errors.password.message}</p>
        )}
        <label htmlFor="confirmPassword">Confirm Password:</label>
        <div className="password-field">
          <input
            type={cfmpasswordShow ? "text" : "password"}
            id="confirmPassword"
            placeholder="Confirm Password"
            {...register("confirmPassword", {
              required: {
                value: true,
                message: "Confirm Password is required",
              },
              validate: (value) =>
                value === getValues("password").value ||
                "Passwords do not match",
            })}
          />
          <span
            className="password-icons"
            onClick={() => setCfmPasswordShow(!cfmpasswordShow)}
          >
            {!cfmpasswordShow ? <FaEye /> : <FaEyeSlash />}
          </span>
        </div>
        {errors.confirmPassword && (
          <p className="form-error">{errors.confirmPassword.message}</p>
        )}
        <button type="submit">Sign Up</button>
      </form>
    </div>
  );
}

export default Signup;

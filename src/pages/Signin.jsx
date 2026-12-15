import { useForm } from "react-hook-form";
import "../styles/Signin.css";
import axios from "axios";
import { FaEye } from "react-icons/fa";
import { FaEyeSlash } from "react-icons/fa";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { setLogin } from "../store/slices/AuthSlice";

function Signin() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ mode: "onTouched" });
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const handleFormSubmit = async (user) => {
    try {
      const response = await axios.get("http://localhost:7071/users", {
        params: { email: user.email },
      });
        if(response.data.length<=0){
        toast.error("username/password is invalid", {
          autoClose: 1000,
        });
        return;
      }
      if (response.data[0].password === user.password) {
        dispatch(setLogin({user:response.data[0].username}))
        toast.success("signin successfull", {
          autoClose: 1000,
        });
        setTimeout(() => {
          navigate("/");
        }, 1000);
        reset();
      } else {
        toast.error("username/password is invalid",{
          autoClose: 1000,
        });
      }
    } catch (err) {
      console.log("Error while signin...", err);
    }
  };
  return (
    <div className="signin-container">
      <h2>Sign In</h2>
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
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
            type={!showPassword ? "password" : "text"}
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
            onClick={() => setShowPassword(!showPassword)}
          >
            {!showPassword ? <FaEye /> : <FaEyeSlash />}
          </span>
        </div>
        {errors.password && (
          <p className="form-error">{errors.password.message}</p>
        )}
        <button type="submit">Sign In</button>
      </form>
      <ToastContainer />
    </div>
  );
}

export default Signin;

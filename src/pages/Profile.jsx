import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import authService from "../services/authService";
import { setLogin } from "../store/slices/AuthSlice";
import "../styles/Profile.css";

function Profile() {
  const [loadingProfile, setLoadingProfile] = useState(true);
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.auth.user);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: currentUser?.name || "", email: currentUser?.email || "" } });

  useEffect(() => {
    let active = true;
    authService.getProfile()
      .then((user) => {
        if (active) {
          reset({ name: user.name, email: user.email });
          dispatch(setLogin({ user }));
        }
      })
      .catch((error) => toast.error(error.message || "Could not load your profile."))
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, [dispatch, reset]);

  const saveProfile = async (changes) => {
    try {
      const user = await authService.updateProfile(changes);
      dispatch(setLogin({ user }));
      reset({ name: user.name, email: user.email });
      toast.success("Profile updated.");
    } catch (error) {
      if (error.status === 409) {
        toast.error("That email address is already in use.");
      } else {
        toast.error(error.message || "Could not update your profile.");
      }
    }
  };

  if (loadingProfile) {
    return <div className="profile-page"><p className="page-loading">Loading your profile...</p></div>;
  }

  return (
    <section className="profile-page">
      <div className="profile-card">
        <p className="auth-eyebrow">YOUR ACCOUNT</p>
        <h1>Profile details</h1>
        <p className="auth-intro">Keep your account information up to date.</p>
        <form onSubmit={handleSubmit(saveProfile)} noValidate>
          <label htmlFor="profile-name">Name</label>
          <input
            id="profile-name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register("name", {
              required: "Name is required",
              minLength: { value: 2, message: "Name must be at least 2 characters" },
              maxLength: { value: 100, message: "Name must be under 100 characters" },
            })}
          />
          {errors.name && <p className="form-error">{errors.name.message}</p>}

          <label htmlFor="profile-email">Email address</label>
          <input
            id="profile-email"
            type="email"
            autoComplete="email"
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

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Profile;

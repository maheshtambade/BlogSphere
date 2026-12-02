import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "../Auth.css";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();
const [showPassword, setShowPassword] = useState(false);

const {
register,
handleSubmit,
watch,
reset,
formState: { errors, isValid }
} = useForm({
mode: "onChange"
});

const password = watch("password");

/*const onSubmit = (data) => {
console.log(data);
alert("Registration Successful");
};*/
const onSubmit = async (data) => {

    try {

       const userData = {
      name: data.name,
      email: data.email,
      password: data.password
                            };

        const response = await api.post(

            "/auth/register",

            data

        );

        toast.success(
            response.data.message
        );

        reset();

        setTimeout(() => {

            navigate("/login");

        }, 2000);

    }

    catch (error) {

        toast.error(

            error.response?.data?.message ||

            "Registration Failed"

        );

    }

};

return ( <div className="auth-container"> <form
     className="auth-form"
     onSubmit={handleSubmit(onSubmit)}
   > <h2>Create Account</h2>

```
    {/* Full Name */}

    <input
      type="text"
      placeholder="Full Name"
      className={
        errors.name
          ? "error-input"
          : watch("name")
          ? "success-input"
          : ""
      }
      {...register("name", {
        required: "Name is required",
        minLength: {
          value: 3,
          message: "Minimum 3 characters"
        },
        pattern: {
          value: /^[A-Za-z\s]+$/,
          message: "Only letters allowed"
        }
      })}
    />

    <small>{errors.name?.message}</small>

    {/* Email */}

    <input
      type="email"
      placeholder="Email Address"
      className={
        errors.email
          ? "error-input"
          : watch("email")
          ? "success-input"
          : ""
      }
      {...register("email", {
        required: "Email is required",
        pattern: {
          value:
            /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
          message: "Invalid Email Address"
        }
      })}
    />

    <small>{errors.email?.message}</small>

    {/* Password */}

    <div className="password-wrapper">
      <input
        type={showPassword ? "text" : "password"}
        placeholder="Password"
        className={
          errors.password
            ? "error-input"
            : watch("password")
            ? "success-input"
            : ""
        }
        {...register("password", {
          required: "Password required",
          pattern: {
            value:
              /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/,
            message:
              "8+ chars, uppercase, lowercase, number & symbol required"
          }
        })}
      />

      <span
        className="toggle-btn"
        onClick={() =>
          setShowPassword(!showPassword)
        }
      >
        {showPassword ? "Hide" : "Show"}
      </span>
    </div>

    <small>{errors.password?.message}</small>

    {/* Confirm Password */}

    <input
      type="password"
      placeholder="Confirm Password"
      className={
        errors.confirmPassword
          ? "error-input"
          : watch("confirmPassword")
          ? "success-input"
          : ""
      }
      {...register("confirmPassword", {
        required: "Confirm Password required",
        validate: (value) =>
          value === password ||
          "Passwords do not match"
      })}
    />

    <small>
      {errors.confirmPassword?.message}
    </small>

    <button
      type="submit"
      disabled={!isValid}
    >
      Register
    </button>
  </form>
</div>


);
}

export default Register;

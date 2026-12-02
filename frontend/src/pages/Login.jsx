import React, { useState } from "react";
import { useForm } from "react-hook-form";
import "../Auth.css";
import api from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
const [showPassword, setShowPassword] =
useState(false);

const {
register,
handleSubmit,
watch,
reset,
formState: { errors, isValid }
} = useForm({
mode: "onChange"
});

/*const onSubmit = (data) => {
console.log(data);
alert("Login Successful");
};*/
const onSubmit = async (data) => {

    try {

        const response = await api.post("/auth/login",data);

        // Store token

       // localStorage.setItem("token",response.data.token);
       //keep comment two line above and below line
        //localStorage.setItem("user",JSON.stringify(response.data.user));

        
        login(
          response.data.token,
          response.data.user
             );

         toast.success(response.data.message);

         reset();

       // Redirect according to the logged-in user's role.
      if (response.data.user.role === "admin") {
         navigate("/admin");
     } else {
       navigate("/");
        }

       

    }

    catch (error) {

        toast.error(error.response?.data?.message || "Login Failed" );

    }

};

return ( <div className="auth-container"> <form
     className="auth-form"
     onSubmit={handleSubmit(onSubmit)}
   > <h2>Welcome Back</h2>

```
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
          minLength: {
            value: 8,
            message:
              "Password must be at least 8 characters"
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

    <button
      type="submit"
      disabled={!isValid}
    >
      Login
    </button>
  </form>
</div>


);
}

export default Login;

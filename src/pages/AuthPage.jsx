import { useState } from "react";
import Icon from "../components/Icon";
import {
  authApi,
  extractMessage,
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
} from "../logic";

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [showPw, setShowPw] = useState(false);
  const [showResetPw, setShowResetPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiInfo, setApiInfo] = useState("");
  const [errors, setErrors] = useState({});
  const [loginForm, setLoginForm] = useState({
    clinicId: "",
    email: "",
    password: "",
  });
  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phoneNumber: "",
    InterestedInAnimals: "",
    PreferedSpecies: "",
    AgeRange: "",
    Radius: "",
    role: "user",
  });
  const [forgotForm, setForgotForm] = useState({ email: "" });
  const [resetForm, setResetForm] = useState({ token: "", newPassword: "" });

  const updateField = (setter, key) => (event) =>
    setter((prev) => ({ ...prev, [key]: event.target.value }));

  const resetFeedback = () => {
    setApiError("");
    setApiInfo("");
    setErrors({});
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    resetFeedback();
  };

  const submitLogin = async () => {
    const validation = validateLogin(loginForm);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    try {
      setLoading(true);
      resetFeedback();
      const session = await authApi.login(loginForm);
      onLogin?.(session);
    } catch (error) {
      setApiError(
        extractMessage(error?.payload) ||
          error?.message ||
          "Unable to sign in right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submitRegister = async () => {
    const validation = validateRegister(registerForm);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    try {
      setLoading(true);
      resetFeedback();
      await authApi.register(registerForm);
      setApiInfo("Account created successfully. You can sign in now.");
      setLoginForm((prev) => ({ ...prev, email: registerForm.email }));
      setMode("login");
    } catch (error) {
      setApiError(
        extractMessage(error?.payload) ||
          error?.message ||
          "Could not create account.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submitForgot = async () => {
    const validation = validateForgotPassword(forgotForm);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    try {
      setLoading(true);
      resetFeedback();
      await authApi.forgotPassword(forgotForm.email);
      setApiInfo("Reset instructions sent if the account exists.");
    } catch (error) {
      setApiError(
        extractMessage(error?.payload) ||
          error?.message ||
          "Unable to process request.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async () => {
    const validation = validateResetPassword(resetForm);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    try {
      setLoading(true);
      resetFeedback();
      await authApi.resetPassword(resetForm);
      setApiInfo(
        "Password has been reset. Please sign in with your new password.",
      );
      setMode("login");
    } catch (error) {
      setApiError(
        extractMessage(error?.payload) ||
          error?.message ||
          "Unable to reset password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden flex  bg-gray-50  items-center justify-center ">
      <div className=" rounded-3xl p-10 w-full w-full lg:max-w-[55%] lg:px-22 ">
        <h1 className="text-3xl font-extrabold text-center text-navy mb-2 tracking-tight">
          {mode === "register"
            ? "Create your account"
            : "Sign in to your account"}
        </h1>
        <p className="text-center text-gray-400 text-sm mb-7 leading-relaxed">
          {mode === "register"
            ? "Create a secure account to manage pets, bookings, and clinic workflows."
            : "Welcome back! Let's manage your veterinary clinic more flexibly and smoothly."}
        </p>

        {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
        {apiInfo && <p className="text-sm text-green-600 mb-4">{apiInfo}</p>}

        {mode === "register" && (
          <>
            <div className="mb-4">
              <label className="block text-sm font-bold text-navy mb-2">
                Full Name *
              </label>
              <input
                className="form-input !pl-4"
                placeholder="Enter your full name"
                value={registerForm.fullName}
                onChange={updateField(setRegisterForm, "fullName")}
              />
              {errors.fullName && (
                <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-bold text-navy mb-2">
                Phone Number *
              </label>
              <input
                className="form-input !pl-4"
                placeholder="+1 555 555 5555"
                value={registerForm.phoneNumber}
                onChange={updateField(setRegisterForm, "phoneNumber")}
              />
              {errors.phoneNumber && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            <div className="mb-5">
              <label className="block text-sm font-bold text-navy mb-2">
                Account Type *
              </label>
              <select
                className="form-input !pl-4"
                value={registerForm.role}
                onChange={updateField(setRegisterForm, "role")}
              >
                <option value="user">Client (User)</option>
                <option value="admin">Admin</option>
                <option value="vet">Veterinarian (Vet)</option>
                <option value="store">Seller (Store)</option>
              </select>
              {errors.role && (
                <p className="text-xs text-red-500 mt-1">{errors.role}</p>
              )}
            </div>
          </>
        )}

        {mode === "login" && (
          <div className="mb-5">
            <label className="block text-sm font-bold text-navy mb-2">
              Clinic ID
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                <Icon name="clinic" size={16} />
              </span>
              <input
                className="form-input"
                placeholder="Optional clinic ID"
                value={loginForm.clinicId}
                onChange={updateField(setLoginForm, "clinicId")}
              />
            </div>
          </div>
        )}

        <div className="mb-5">
          <label className="block text-sm font-bold text-navy mb-2">
            Email *
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <Icon name="user" size={15} />
            </span>
            <input
              className="form-input"
              placeholder="Enter your email"
              value={
                mode === "register"
                  ? registerForm.email
                  : mode === "login"
                    ? loginForm.email
                    : forgotForm.email
              }
              onChange={
                mode === "register"
                  ? updateField(setRegisterForm, "email")
                  : mode === "login"
                    ? updateField(setLoginForm, "email")
                    : updateField(setForgotForm, "email")
              }
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-500 mt-1">{errors.email}</p>
          )}
        </div>

        {mode !== "forgot" && (
          <div className="mb-5">
            <label className="block text-sm font-bold text-navy mb-2">
              {mode === "reset" ? "New Password *" : "Password *"}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                <Icon name="lock" size={16} />
              </span>
              <input
                className="form-input"
                type={
                  mode === "reset"
                    ? showResetPw
                      ? "text"
                      : "password"
                    : showPw
                      ? "text"
                      : "password"
                }
                placeholder={
                  mode === "reset"
                    ? "Enter your new password"
                    : "Enter your password"
                }
                value={
                  mode === "register"
                    ? registerForm.password
                    : mode === "reset"
                      ? resetForm.newPassword
                      : loginForm.password
                }
                onChange={
                  mode === "register"
                    ? updateField(setRegisterForm, "password")
                    : mode === "reset"
                      ? updateField(setResetForm, "newPassword")
                      : updateField(setLoginForm, "password")
                }
              />
              <button
                type="button"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 bg-transparent border-none cursor-pointer hover:text-teal transition-colors"
                onClick={() =>
                  mode === "reset"
                    ? setShowResetPw((prev) => !prev)
                    : setShowPw((prev) => !prev)
                }
              >
                <Icon name="eye" size={16} />
              </button>
            </div>
            {(errors.password || errors.newPassword) && (
              <p className="text-xs text-red-500 mt-1">
                {errors.password || errors.newPassword}
              </p>
            )}
          </div>
        )}

        {mode === "reset" && (
          <div className="mb-5">
            <label className="block text-sm font-bold text-navy mb-2">
              Reset Token *
            </label>
            <input
              className="form-input !pl-4"
              placeholder="Paste reset token"
              value={resetForm.token}
              onChange={updateField(setResetForm, "token")}
            />
            {errors.token && (
              <p className="text-xs text-red-500 mt-1">{errors.token}</p>
            )}
          </div>
        )}

        {mode === "login" && (
          <div className="flex justify-between items-center mb-5">
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input type="checkbox" className="accent-teal" />
              Remember me
            </label>
            <button
              className="text-sm text-teal font-semibold hover:underline bg-transparent border-none cursor-pointer"
              onClick={() => switchMode("forgot")}
            >
              Forgot password?
            </button>
          </div>
        )}

        {mode === "forgot" && (
          <div className="mb-5 text-right">
            <button
              className="text-sm text-teal font-semibold hover:underline bg-transparent border-none cursor-pointer"
              onClick={() => switchMode("reset")}
            >
              Have token? Reset now
            </button>
          </div>
        )}

        <button
          className="btn btn-teal w-full justify-center py-3.5 tracking-wider rounded-xl text-base"
          onClick={
            mode === "register"
              ? submitRegister
              : mode === "forgot"
                ? submitForgot
                : mode === "reset"
                  ? submitReset
                  : submitLogin
          }
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : mode === "register"
              ? "CREATE ACCOUNT"
              : mode === "forgot"
                ? "SEND RESET LINK"
                : mode === "reset"
                  ? "RESET PASSWORD"
                  : "SIGN IN"}
        </button>

        <div className="text-center mt-4 text-sm text-gray-400">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                className="text-teal font-bold hover:underline bg-transparent border-none cursor-pointer"
                onClick={() => switchMode("register")}
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                className="text-teal font-bold hover:underline bg-transparent border-none cursor-pointer"
                onClick={() => switchMode("login")}
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
      <div className="min-w-[45%] hidden lg:block w-[45%] h-screen bg-black ">
        <div className="flex absolute z-10 bottom-2 w-[45%] scale-75 p-3 min-w-[250px] bg-gray-100 rounded-3xl p-1 gap-1 mb-6">
          <button
            className={`py-3 text-lg tab-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
            style={{ flex: 1 }}
          >
            Sign In
          </button>
          <button
            className={`py-3 text-lg tab-btn ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
            style={{ flex: 1 }}
          >
            Register
          </button>
        </div>
        <video src="../../public/video.mp4" autoPlay loop muted />
        <div className="absolute w-[45%] top-0 right-0 h-full bg-green-600/20   ">
          {" "}
        </div>
      </div>
    </div>
  );
}

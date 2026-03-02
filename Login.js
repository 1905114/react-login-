import React, { useState, useEffect } from "react";
import "./Login.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  
  // Sign Up states
  const [showSignUp, setShowSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  
  // Sign Up validation states
  const [fullNameError, setFullNameError] = useState("");
  const [signupEmailError, setSignupEmailError] = useState("");
  const [signupPasswordError, setSignupPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [termsError, setTermsError] = useState("");
  
  // Forgot password states
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetEmailError, setResetEmailError] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailNotFound, setEmailNotFound] = useState(false);
  
  // Backend connection status
  const [backendStatus, setBackendStatus] = useState('Checking...');

  // API Base URL
  const API_BASE_URL = "http://localhost:5000/api";

  // Check backend connection on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/test`);
        const data = await response.json();
        setBackendStatus('✅ Connected to backend');
        console.log('Backend response:', data);
      } catch (error) {
        setBackendStatus('❌ Cannot connect to backend');
        console.error('Backend connection failed:', error);
      }
    };
    checkBackend();
  }, []);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\]{};':"\\|,.<>?]/.test(password);
    
    return minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
  };

  const getEmailWarning = (email) => {
    if (email.length === 0) return "";
    
    if (!email.includes("@")) {
      return "⚠️ Email must contain '@' symbol";
    }
    if (!email.includes(".")) {
      return "⚠️ Email must contain a domain (e.g., .com, .org)";
    }
    if (email.indexOf("@") === 0) {
      return "⚠️ Email cannot start with '@'";
    }
    if (email.lastIndexOf(".") < email.indexOf("@") + 2) {
      return "⚠️ Domain must be after '@' symbol";
    }
    if (email.split("@").length > 2) {
      return "⚠️ Email cannot contain multiple '@' symbols";
    }
    if (email.indexOf("@") > email.lastIndexOf(".")) {
      return "⚠️ '.' must come after '@'";
    }
    
    return "";
  };

  const getPasswordRequirements = (password) => {
    const requirements = [
      { test: password.length >= 8, text: "At least 8 characters" },
      { test: /[A-Z]/.test(password), text: "One uppercase letter" },
      { test: /[a-z]/.test(password), text: "One lowercase letter" },
      { test: /[0-9]/.test(password), text: "One number" },
      { test: /[!@#$%^&*()_+\-=\]{};':"\\|,.<>?]/.test(password), text: "One special character" }
    ];
    return requirements;
  };

  const getPasswordErrorMessage = (password) => {
    if (password.length === 0) return "";
    
    const errors = [];
    if (password.length < 8) errors.push("at least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("one uppercase letter");
    if (!/[a-z]/.test(password)) errors.push("one lowercase letter");
    if (!/[0-9]/.test(password)) errors.push("one number");
    if (!/[!@#$%^&*()_+\-=\]{};':"\\|,.<>?]/.test(password)) errors.push("one special character");
    
    if (errors.length === 0) return "";
    return "⚠️ Password must contain " + errors.join(", ");
  };

  const checkEmailExists = async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/check-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      return data.exists;
    } catch (error) {
      console.error("Error checking email:", error);
      return false;
    }
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    
    if (value) {
      if (!validateEmail(value)) {
        setEmailError(getEmailWarning(value) || "⚠️ Please enter a valid email address");
      } else {
        setEmailError("");
      }
    } else {
      setEmailError("");
    }
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    if (value && !validatePassword(value)) {
      setPasswordError(getPasswordErrorMessage(value));
    } else {
      setPasswordError("");
    }
  };

  const handleRememberMeChange = (e) => {
    setRememberMe(e.target.checked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let isValid = true;

    if (!validateEmail(email)) {
      setEmailError(getEmailWarning(email) || "⚠️ Please enter a valid email address");
      isValid = false;
    }

    if (!validatePassword(password)) {
      setPasswordError(getPasswordErrorMessage(password));
      isValid = false;
    }

    if (isValid) {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password, rememberMe }),
        });

        const data = await response.json();

        if (response.ok) {
          if (data.token) {
            localStorage.setItem('token', data.token);
          }
          alert(`✓ Welcome back${data.user?.name ? `, ${data.user.name}` : ''}! Login successful!`);
        } else {
          setEmailError(data.message || "⚠️ Invalid credentials");
        }
      } catch (error) {
        console.error("Login error:", error);
        setEmailError("⚠️ Network error. Please make sure the backend server is running on port 5000");
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Sign Up Handlers
  const handleSignUpClick = (e) => {
    e.preventDefault();
    setShowSignUp(true);
    setShowForgotPassword(false);
  };

  const handleSignInClick = (e) => {
    e.preventDefault();
    setShowSignUp(false);
    setShowForgotPassword(false);
  };

  const handleFullNameChange = (e) => {
    const value = e.target.value;
    setFullName(value);
    
    if (value) {
      if (value.length < 2) {
        setFullNameError("⚠️ Name must be at least 2 characters");
      } else if (/[0-9]/.test(value)) {
        setFullNameError("⚠️ Name should not contain numbers");
      } else if (/[!@#$%^&*()_+\-=\]{};':"\\|,.<>?]/.test(value)) {
        setFullNameError("⚠️ Name should not contain special characters");
      } else {
        setFullNameError("");
      }
    } else {
      setFullNameError("");
    }
  };

  const handleSignupEmailChange = (e) => {
    const value = e.target.value;
    setSignupEmail(value);
    
    if (value && !validateEmail(value)) {
      setSignupEmailError(getEmailWarning(value) || "⚠️ Please enter a valid email address");
    } else {
      setSignupEmailError("");
    }
  };

  const handleSignupPasswordChange = (e) => {
    const value = e.target.value;
    setSignupPassword(value);
    
    if (value && !validatePassword(value)) {
      setSignupPasswordError(getPasswordErrorMessage(value));
    } else {
      setSignupPasswordError("");
    }
    
    if (confirmPassword && value !== confirmPassword) {
      setConfirmPasswordError("⚠️ Passwords do not match");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);
    
    if (value && signupPassword !== value) {
      setConfirmPasswordError("⚠️ Passwords do not match");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleAgreeTermsChange = (e) => {
    setAgreeTerms(e.target.checked);
    if (e.target.checked) {
      setTermsError("");
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    let isValid = true;

    // Validate full name
    if (!fullName) {
      setFullNameError("⚠️ Full name is required");
      isValid = false;
    } else if (fullName.length < 2) {
      setFullNameError("⚠️ Name must be at least 2 characters");
      isValid = false;
    } else if (/[0-9]/.test(fullName)) {
      setFullNameError("⚠️ Name should not contain numbers");
      isValid = false;
    } else if (/[!@#$%^&*()_+\-=\]{};':"\\|,.<>?]/.test(fullName)) {
      setFullNameError("⚠️ Name should not contain special characters");
      isValid = false;
    }

    // Validate email
    if (!signupEmail) {
      setSignupEmailError("⚠️ Email is required");
      isValid = false;
    } else if (!validateEmail(signupEmail)) {
      setSignupEmailError(getEmailWarning(signupEmail) || "⚠️ Please enter a valid email address");
      isValid = false;
    }

    // Validate password
    if (!signupPassword) {
      setSignupPasswordError("⚠️ Password is required");
      isValid = false;
    } else if (!validatePassword(signupPassword)) {
      setSignupPasswordError(getPasswordErrorMessage(signupPassword));
      isValid = false;
    }

    // Validate confirm password
    if (!confirmPassword) {
      setConfirmPasswordError("⚠️ Please confirm your password");
      isValid = false;
    } else if (signupPassword !== confirmPassword) {
      setConfirmPasswordError("⚠️ Passwords do not match");
      isValid = false;
    }

    // Validate terms agreement
    if (!agreeTerms) {
      setTermsError("⚠️ You must agree to the Terms of Service and Privacy Policy");
      isValid = false;
    }

    if (isValid) {
      setIsLoading(true);
      try {
        const emailExists = await checkEmailExists(signupEmail);
        if (emailExists) {
          setSignupEmailError("⚠️ Email already registered. Please login instead.");
          setIsLoading(false);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: fullName,
            email: signupEmail,
            password: signupPassword,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          alert(`✓ Welcome, ${fullName}! Your account has been created successfully.`);
          setShowSignUp(false);
          setEmail(signupEmail);
        } else {
          setSignupEmailError(data.message || "⚠️ Registration failed");
        }
      } catch (error) {
        console.error("Signup error:", error);
        setSignupEmailError("⚠️ Network error. Please make sure the backend server is running on port 5000");
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Forgot Password Handlers
  const handleForgotPasswordClick = (e) => {
    e.preventDefault();
    setShowForgotPassword(true);
    setShowSignUp(false);
    setResetSuccess(false);
    setResetEmail("");
    setResetEmailError("");
    setEmailNotFound(false);
  };

  const handleResetEmailChange = (e) => {
    const value = e.target.value;
    setResetEmail(value);
    setEmailNotFound(false);
    
    if (value && !validateEmail(value)) {
      setResetEmailError(getEmailWarning(value) || "⚠️ Please enter a valid email address");
    } else {
      setResetEmailError("");
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (!resetEmail) {
      setResetEmailError("⚠️ Email is required");
      return;
    }
    
    if (!validateEmail(resetEmail)) {
      setResetEmailError(getEmailWarning(resetEmail) || "⚠️ Please enter a valid email address");
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: resetEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        setResetSuccess(true);
        setResetEmailError("");
        setEmailNotFound(false);
        window.open(data.resetUrl, "_blank");
        alert(`✓ Password reset link has been sent to ${resetEmail}`);
      } else {
        if (response.status === 404) {
          setEmailNotFound(true);
          setResetEmailError("⚠️ Email not found in our database. Please check or create a new account.");
        } else {
          setResetEmailError(data.message || "⚠️ Failed to send reset link");
        }
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      setResetEmailError("⚠️ Network error. Please make sure the backend server is running on port 5000");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseForgotPassword = () => {
    setShowForgotPassword(false);
    setResetEmail("");
    setResetEmailError("");
    setResetSuccess(false);
    setEmailNotFound(false);
  };

  const handleGoogleLogin = () => {
    window.open("https://accounts.google.com", "_blank");
  };

  const handleAppleLogin = () => {
    window.open("https://appleid.apple.com", "_blank");
  };

  const handleTermsClick = () => {
    window.open("https://example.com/terms", "_blank");
  };

  const handlePrivacyClick = () => {
    window.open("https://example.com/privacy", "_blank");
  };

  return (
    <div className="welcome-wrapper">
      {/* Backend status indicator - you can remove this in production */}
      <div style={{ 
        position: 'fixed', 
        top: 10, 
        right: 10, 
        padding: '8px 16px', 
        background: backendStatus.includes('✅') ? '#d4edda' : '#f8d7da',
        color: backendStatus.includes('✅') ? '#155724' : '#721c24',
        borderRadius: '20px',
        fontSize: '14px',
        zIndex: 1000
      }}>
        {backendStatus}
      </div>

      <div className="welcome-card">
        <div className="split-layout">
          {/* Left Column - Welcome Community */}
          <div className="left-column green-bg">
            <h1 className="welcome-title">Welcome to the Community</h1>
            <p className="welcome-subtext">
              Join over 50,000+ satisfied shoppers and enjoy exclusive member benefits,
              early access to sales, and faster checkout.
            </p>
            
            <div className="features-grid">
              <div className="feature">
                <div className="feature-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L3 7V12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12V7L12 2Z" stroke="#0a1a2b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 12L11 14L15 10" stroke="#0a1a2b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="feature-content">
                  <span className="feature-title">Secure Payments</span>
                  <span className="feature-desc">256-bit SSL encryption</span>
                </div>
              </div>
              
              <div className="feature">
                <div className="feature-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 9H21M3 9V16C3 17.1046 3.89543 18 5 18H19C20.1046 18 21 17.1046 21 16V9M3 9L5 5H19L21 9" stroke="#0a1a2b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="7" cy="18" r="2" stroke="#0a1a2b" strokeWidth="1.5"/>
                    <circle cx="17" cy="18" r="2" stroke="#0a1a2b" strokeWidth="1.5"/>
                  </svg>
                </div>
                <div className="feature-content">
                  <span className="feature-title">Fast Delivery</span>
                  <span className="feature-desc">Next day shipping available</span>
                </div>
              </div>
              
              <div className="feature">
                <div className="feature-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 4V9H9" stroke="#0a1a2b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4C14.8084 4 17.2542 5.39605 18.8 7.5" stroke="#0a1a2b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 12H12V8" stroke="#0a1a2b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="feature-content">
                  <span className="feature-title">Easy Returns</span>
                  <span className="feature-desc">30-day no-questions-asked</span>
                </div>
              </div>
            </div>
            
            <hr className="divider-line" />
            
            <p className="trusted-text">Trusted by modern shoppers worldwide.</p>
          </div>

          {/* Right Column - Dynamic Content */}
          <div className="right-column white-bg">
            {!showForgotPassword && !showSignUp ? (
              /* Login Form */
              <>
                <h2 className="welcome-back-title">Welcome Back</h2>
                <p className="welcome-back-subtitle">Login to manage your orders and profile.</p>

                <form className="login-form" onSubmit={handleSubmit}>
                  <div className="input-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      placeholder="user@example.com" 
                      value={email}
                      onChange={handleEmailChange}
                      className={emailError ? "input-error" : (email && !emailError ? "input-success" : "")}
                      disabled={isLoading}
                    />
                    {emailError && <span className="error-message">{emailError}</span>}
                  </div>

                  <div className="input-group password-group">
                    <label>Password</label>
                    <div className="password-input-wrapper">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        placeholder="**********" 
                        value={password}
                        onChange={handlePasswordChange}
                        className={passwordError ? "input-error" : (password && !passwordError && validatePassword(password) ? "input-success" : "")}
                        disabled={isLoading}
                      />
                      <button 
                        type="button" 
                        className="eye-icon"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                      >
                        {showPassword ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="12" r="3" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C5 20 1 12 1 12C2.24389 9.68197 3.96914 7.65663 6.06 6.06M9.9 4.24C10.5883 4.07888 11.2931 3.99834 12 4C19 4 23 12 23 12C22.393 13.1356 21.6691 14.2047 20.84 15.19M14.12 14.12C13.8454 14.4148 13.5141 14.6512 13.1462 14.8151C12.7782 14.9791 12.3809 15.0673 11.9781 15.0744C11.5753 15.0815 11.1752 15.0074 10.8016 14.8565C10.4281 14.7056 10.0887 14.4811 9.80385 14.1962C9.51897 13.9113 9.29439 13.5719 9.14351 13.1984C8.99262 12.8248 8.91853 12.4247 8.92563 12.0219C8.93274 11.6191 9.02091 11.2218 9.18488 10.8538C9.34884 10.4858 9.58525 10.1546 9.88 9.88" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M1 1L23 23" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        )}
                      </button>
                    </div>
                    
                    {password && !validatePassword(password) && (
                      <div className="password-checklist">
                        {getPasswordRequirements(password).map((req, index) => (
                          <div key={index} className={req.test ? "req-met" : "req-not-met"}>
                            {req.test ? "✓" : "○"} {req.text}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {passwordError && <span className="error-message">{passwordError}</span>}
                    {password && !passwordError && validatePassword(password) && (
                      <span className="success-message">✓ Password meets all requirements</span>
                    )}
                  </div>

                  <div className="remember-me-container">
                    <label className="remember-me-label">
                      <input 
                        type="checkbox"
                        checked={rememberMe}
                        onChange={handleRememberMeChange}
                        disabled={isLoading}
                      />
                      <span>Remember me</span>
                    </label>
                    
                    <button 
                      type="button" 
                      className="forgot-password-link-btn"
                      onClick={handleForgotPasswordClick}
                      disabled={isLoading}
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button type="submit" className="login-button" disabled={isLoading}>
                    {isLoading ? "Signing in..." : "Sign In"}
                  </button>
                </form>

                <div className="divider">
                  <span>OR CONTINUE WITH</span>
                </div>

                <div className="social-buttons">
                  <button type="button" className="social-btn google-btn" onClick={handleGoogleLogin} disabled={isLoading}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H18.02C17.74 15.63 16.92 16.79 15.73 17.55V20.34H19.28C21.36 18.42 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
                      <path d="M12 23C14.97 23 17.46 22.02 19.28 20.34L15.73 17.55C14.73 18.22 13.46 18.63 12 18.63C9.14 18.63 6.71 16.7 5.84 14.1H2.18V16.96C4 20.64 7.7 23 12 23Z" fill="#34A853"/>
                      <path d="M5.84 14.09C5.62 13.42 5.49 12.71 5.49 12C5.49 11.29 5.62 10.58 5.84 9.91V7.05H2.18C1.43 8.55 1 10.22 1 12C1 13.78 1.43 15.45 2.18 16.95L5.84 14.09Z" fill="#FBBC05"/>
                      <path d="M12 5.38C13.62 5.38 15.06 5.94 16.21 7.02L19.36 3.87C17.45 2.09 14.97 1 12 1C7.7 1 4 3.36 2.18 7.05L5.84 9.91C6.71 7.3 9.14 5.38 12 5.38Z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                  <button type="button" className="social-btn apple-btn" onClick={handleAppleLogin} disabled={isLoading}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.05 20.28C16.07 21.23 15 21.08 13.97 20.63C12.87 20.17 11.88 20.15 10.73 20.63C9.29 21.25 8.53 21.07 7.67 20.28C2.79 15.25 3.51 7.59 9.05 7.31C10.4 7.38 11.34 8.05 12.13 8.11C13.31 7.87 14.44 7.18 15.68 7.27C17.16 7.39 18.28 7.97 19 9.07C15.86 10.94 16.53 15.05 19.3 16.18C18.8 17.36 18.14 18.49 17.05 20.28V20.28ZM12.03 7.25C11.88 5.02 13.69 3.18 15.77 3C16.06 5.58 13.43 7.5 12.03 7.25Z" fill="#1e2a3a"/>
                    </svg>
                    Apple
                  </button>
                </div>

                <p className="signup-link">
                  New here? <button type="button" className="link-btn" onClick={handleSignUpClick} disabled={isLoading}>Create an account</button>
                </p>
              </>
            ) : !showForgotPassword && showSignUp ? (
              /* Sign Up Form */
              <>
                <h2 className="welcome-back-title">Create Your Account</h2>
                <p className="welcome-back-subtitle">Enter your details below to get started.</p>

                <form className="login-form" onSubmit={handleSignUpSubmit}>
                  <div className="input-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      placeholder="John Doe" 
                      value={fullName}
                      onChange={handleFullNameChange}
                      className={fullNameError ? "input-error" : (fullName && !fullNameError ? "input-success" : "")}
                      disabled={isLoading}
                    />
                    {fullNameError && <span className="error-message">{fullNameError}</span>}
                    {fullName && !fullNameError && (
                      <span className="success-message">✓ Valid name format</span>
                    )}
                  </div>

                  <div className="input-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      placeholder="john@example.com" 
                      value={signupEmail}
                      onChange={handleSignupEmailChange}
                      className={signupEmailError ? "input-error" : (signupEmail && !signupEmailError ? "input-success" : "")}
                      disabled={isLoading}
                    />
                    {signupEmailError && <span className="error-message">{signupEmailError}</span>}
                    {signupEmail && !signupEmailError && validateEmail(signupEmail) && (
                      <span className="success-message">✓ Valid email format</span>
                    )}
                  </div>

                  <div className="input-group password-group">
                    <label>Password</label>
                    <div className="password-input-wrapper">
                      <input 
                        type={showSignupPassword ? "text" : "password"} 
                        placeholder="**********" 
                        value={signupPassword}
                        onChange={handleSignupPasswordChange}
                        className={signupPasswordError ? "input-error" : (signupPassword && !signupPasswordError && validatePassword(signupPassword) ? "input-success" : "")}
                        disabled={isLoading}
                      />
                      <button 
                        type="button" 
                        className="eye-icon"
                        onClick={() => setShowSignupPassword(!showSignupPassword)}
                        disabled={isLoading}
                      >
                        {showSignupPassword ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="12" r="3" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C5 20 1 12 1 12C2.24389 9.68197 3.96914 7.65663 6.06 6.06M9.9 4.24C10.5883 4.07888 11.2931 3.99834 12 4C19 4 23 12 23 12C22.393 13.1356 21.6691 14.2047 20.84 15.19M14.12 14.12C13.8454 14.4148 13.5141 14.6512 13.1462 14.8151C12.7782 14.9791 12.3809 15.0673 11.9781 15.0744C11.5753 15.0815 11.1752 15.0074 10.8016 14.8565C10.4281 14.7056 10.0887 14.4811 9.80385 14.1962C9.51897 13.9113 9.29439 13.5719 9.14351 13.1984C8.99262 12.8248 8.91853 12.4247 8.92563 12.0219C8.93274 11.6191 9.02091 11.2218 9.18488 10.8538C9.34884 10.4858 9.58525 10.1546 9.88 9.88" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M1 1L23 23" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        )}
                      </button>
                    </div>
                    
                    {signupPassword && !validatePassword(signupPassword) && (
                      <div className="password-checklist">
                        {getPasswordRequirements(signupPassword).map((req, index) => (
                          <div key={index} className={req.test ? "req-met" : "req-not-met"}>
                            {req.test ? "✓" : "○"} {req.text}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {signupPasswordError && <span className="error-message">{signupPasswordError}</span>}
                    {signupPassword && !signupPasswordError && validatePassword(signupPassword) && (
                      <span className="success-message">✓ Password meets all requirements</span>
                    )}
                  </div>

                  <div className="input-group">
                    <label>Confirm Password</label>
                    <input 
                      type="password" 
                      placeholder="**********" 
                      value={confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      className={confirmPasswordError ? "input-error" : (confirmPassword && !confirmPasswordError && signupPassword === confirmPassword ? "input-success" : "")}
                      disabled={isLoading}
                    />
                    {confirmPasswordError && <span className="error-message">{confirmPasswordError}</span>}
                    {confirmPassword && !confirmPasswordError && signupPassword === confirmPassword && (
                      <span className="success-message">✓ Passwords match</span>
                    )}
                  </div>

                  <div className="terms-container">
                    <label className="terms-label">
                      <input 
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={handleAgreeTermsChange}
                        disabled={isLoading}
                      />
                      <span>
                        I agree to the{" "}
                        <button type="button" className="terms-link-btn" onClick={handleTermsClick} disabled={isLoading}>
                          Terms of Service
                        </button>{" "}
                        and{" "}
                        <button type="button" className="terms-link-btn" onClick={handlePrivacyClick} disabled={isLoading}>
                          Privacy Policy
                        </button>.
                      </span>
                    </label>
                    {termsError && <span className="error-message">{termsError}</span>}
                  </div>

                  <button type="submit" className="login-button" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </button>
                </form>

                <div className="divider">
                  <span>OR SIGN UP WITH</span>
                </div>

                <div className="social-buttons">
                  <button type="button" className="social-btn google-btn" onClick={handleGoogleLogin} disabled={isLoading}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H18.02C17.74 15.63 16.92 16.79 15.73 17.55V20.34H19.28C21.36 18.42 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
                      <path d="M12 23C14.97 23 17.46 22.02 19.28 20.34L15.73 17.55C14.73 18.22 13.46 18.63 12 18.63C9.14 18.63 6.71 16.7 5.84 14.1H2.18V16.96C4 20.64 7.7 23 12 23Z" fill="#34A853"/>
                      <path d="M5.84 14.09C5.62 13.42 5.49 12.71 5.49 12C5.49 11.29 5.62 10.58 5.84 9.91V7.05H2.18C1.43 8.55 1 10.22 1 12C1 13.78 1.43 15.45 2.18 16.95L5.84 14.09Z" fill="#FBBC05"/>
                      <path d="M12 5.38C13.62 5.38 15.06 5.94 16.21 7.02L19.36 3.87C17.45 2.09 14.97 1 12 1C7.7 1 4 3.36 2.18 7.05L5.84 9.91C6.71 7.3 9.14 5.38 12 5.38Z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                  <button type="button" className="social-btn apple-btn" onClick={handleAppleLogin} disabled={isLoading}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.05 20.28C16.07 21.23 15 21.08 13.97 20.63C12.87 20.17 11.88 20.15 10.73 20.63C9.29 21.25 8.53 21.07 7.67 20.28C2.79 15.25 3.51 7.59 9.05 7.31C10.4 7.38 11.34 8.05 12.13 8.11C13.31 7.87 14.44 7.18 15.68 7.27C17.16 7.39 18.28 7.97 19 9.07C15.86 10.94 16.53 15.05 19.3 16.18C18.8 17.36 18.14 18.49 17.05 20.28V20.28ZM12.03 7.25C11.88 5.02 13.69 3.18 15.77 3C16.06 5.58 13.43 7.5 12.03 7.25Z" fill="#1e2a3a"/>
                    </svg>
                    Apple
                  </button>
                </div>

                <p className="signup-link">
                  Already have an account? <button type="button" className="link-btn" onClick={handleSignInClick} disabled={isLoading}>Sign in</button>
                </p>
              </>
            ) : (
              /* Forgot Password Form */
              <div className="forgot-password-container">
                <button className="back-to-login-btn" onClick={handleCloseForgotPassword} disabled={isLoading}>
                  ← Back to Login
                </button>
                
                <h2 className="forgot-password-title">Reset Password</h2>
                <p className="forgot-password-subtitle">
                  Enter your email address and we'll send you a link to reset your password.
                </p>

                <form onSubmit={handleResetPasswordSubmit}>
                  <div className="input-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      placeholder="user@example.com" 
                      value={resetEmail}
                      onChange={handleResetEmailChange}
                      className={resetEmailError ? "input-error" : (resetEmail && !resetEmailError && validateEmail(resetEmail) ? "input-success" : "")}
                      disabled={isLoading}
                    />
                    {resetEmailError && <span className="error-message">{resetEmailError}</span>}
                  </div>

                  {resetSuccess && (
                    <div className="success-message-box">
                      ✓ Password reset link has been sent to your email!
                    </div>
                  )}

                  {emailNotFound && (
                    <div className="error-message-box">
                      ⚠️ This email is not registered in our system. Please check or create a new account.
                    </div>
                  )}

                  <button 
                    type="submit" 
                    className="reset-button"
                    disabled={isLoading || !resetEmail || resetEmailError}
                  >
                    {isLoading ? "Sending..." : "Send Reset Link"}
                  </button>
                </form>

                <div className="forgot-password-footer">
                  <p>
                    Remember your password?{" "}
                    <button className="link-btn" onClick={handleCloseForgotPassword} disabled={isLoading}>
                      Sign in
                    </button>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
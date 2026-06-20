import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { account, appwriteConfigError } from '../appwrite/appwriteConfig';
import { v4 as uuidv4 } from 'uuid';
import '../css/signup.css'
import {Link} from 'react-router-dom'
import {useDispatch} from 'react-redux'
import {login as authlogin} from '../store/authSlice'

function Signup() {
  const location = useLocation();
  const [activeForm, setActiveForm] = useState('');
  const [showRecoveryForm, setShowRecoveryForm] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [recoveryData, setRecoveryData] = useState({
    userId: '',
    secret: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const form = searchParams.get('form');
    const userId = searchParams.get('userId');
    const secret = searchParams.get('secret');

    if (userId && secret) {
      setRecoveryData((prev) => ({
        ...prev,
        userId,
        secret
      }));
    }

    if (form === 'login') {
      setActiveForm('login');
    } else {
      setActiveForm('signup');
    }
  }, [location.search]);

  useEffect(() => {
    const container = document.getElementById("signupcontainer");
    const registerBtn = document.getElementById("register");
    const loginBtn = document.getElementById("login");

    if (!container || !registerBtn || !loginBtn) {
      return undefined;
    }

    const handleRegisterClick = () => {
      container.classList.add("active");
    };

    const handleLoginClick = () => {
      container.classList.remove("active");
    };

    // Initially toggle the form based on the activeForm state
    if (activeForm === 'signup') {
      handleRegisterClick();
    } else {
      handleLoginClick();
    }

    registerBtn.addEventListener("click", handleRegisterClick);
    loginBtn.addEventListener("click", handleLoginClick);

    return () => {
      registerBtn.removeEventListener("click", handleRegisterClick);
      loginBtn.removeEventListener("click", handleLoginClick);
    };
  }, [activeForm]);


  const navigate = useNavigate()
  const loginnavigate = useNavigate();
  const dispatch = useDispatch()
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: ""
  })

  useEffect(() => {
    if (appwriteConfigError) {
      return undefined;
    }

    const checkSessionAfterOAuth = async () => {
      try {
        const currentUser = await account.get();
        if (currentUser?.$id) {
          dispatch(authlogin(currentUser.$id));
          if (!recoveryData.userId || !recoveryData.secret) {
            navigate("/", { replace: true });
          }
        }
      } catch (error) {
        // ignore when user is not logged in
      }
    };

    checkSessionAfterOAuth();
    return undefined;
  }, [dispatch, navigate, recoveryData.userId, recoveryData.secret, appwriteConfigError]);

  //Signup
  const signupUser = async (e) => {
    e.preventDefault()
    setErrorMessage('');
    setStatusMessage('');
    if (appwriteConfigError) {
      setErrorMessage(appwriteConfigError);
      return;
    }

    const promise = account.create(
      uuidv4(),
      user.email,
      user.password,
      user.name
    );

    promise.then(
      async function (response) {
        // After successful signup, create session and get current user
        await account.createEmailPasswordSession(user.email, user.password);
        const currentUser = await account.get();
        
        // Dispatch action with current user ID
        dispatch(authlogin(currentUser.$id));
        
        // Navigate to desired location
        navigate("/");
      },
      function (error) {
        setErrorMessage(error.message || "Unable to sign up right now.");
      }
    );

  }
  const [loginuser, setLoginUser] = useState({
    email: "",
    password: ""
  })

  // Login
  const loginUser = async (e) => {
    e.preventDefault()
    setErrorMessage('');
    setStatusMessage('');
    if (appwriteConfigError) {
      setErrorMessage(appwriteConfigError);
      return;
    }
    try {
      await account.createEmailPasswordSession(loginuser.email, loginuser.password)
      const r = await account.get()
      dispatch(authlogin(r.$id))
      loginnavigate("/")
    } catch (error) {
      setErrorMessage(error.message || "Unable to login right now.");
    }
  }

  const getAuthRedirectUrl = () => {
    const fallbackBaseUrl = 'http://127.0.0.1:4173';
    const envBaseUrl = import.meta.env.VITE_APP_BASE_URL;
    const baseUrl = window.location.protocol.startsWith('http')
      ? window.location.origin
      : (envBaseUrl || fallbackBaseUrl);

    try {
      return new URL('/signup?form=login', baseUrl).toString();
    } catch (error) {
      return null;
    }
  };

  const socialLogin = (provider) => {
    setErrorMessage('');
    setStatusMessage('');
    if (appwriteConfigError) {
      setErrorMessage(appwriteConfigError);
      return;
    }
    const redirectUrl = getAuthRedirectUrl();
    if (!redirectUrl) {
      setErrorMessage("Please open the app on http://localhost or http://127.0.0.1, not directly as a file.");
      return;
    }
    account.createOAuth2Session(
      provider,
      redirectUrl,
      redirectUrl
    );
  };

  const sendRecoveryLink = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    if (appwriteConfigError) {
      setErrorMessage(appwriteConfigError);
      return;
    }

    const emailForRecovery = recoveryEmail || loginuser.email;
    if (!emailForRecovery) {
      setErrorMessage("Please enter your email first.");
      return;
    }

    const redirectUrl = getAuthRedirectUrl();
    if (!redirectUrl) {
      setErrorMessage("Please open the app on http://localhost or http://127.0.0.1, not directly as a file.");
      return;
    }

    try {
      await account.createRecovery(
        emailForRecovery,
        redirectUrl
      );
      setStatusMessage("Password reset link sent. Check your email inbox.");
      setShowRecoveryForm(false);
    } catch (error) {
      setErrorMessage(error.message || "Unable to send password reset link.");
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    if (appwriteConfigError) {
      setErrorMessage(appwriteConfigError);
      return;
    }

    if (!recoveryData.password || !recoveryData.confirmPassword) {
      setErrorMessage("Please fill both password fields.");
      return;
    }

    if (recoveryData.password !== recoveryData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    try {
      await account.updateRecovery(
        recoveryData.userId,
        recoveryData.secret,
        recoveryData.password,
        recoveryData.confirmPassword
      );
      setStatusMessage("Password reset successful. Please login now.");
      navigate('/signup?form=login', { replace: true });
      setRecoveryData({
        userId: '',
        secret: '',
        password: '',
        confirmPassword: ''
      });
    } catch (error) {
      setErrorMessage(error.message || "Unable to reset password.");
    }
  };

  if (recoveryData.userId && recoveryData.secret) {
    return (
      <div className='signupMainContainer'>
        <div className="signupcontainer reset-password-view">
          <form onSubmit={resetPassword}>
            <h1>Reset Password</h1>
            <span>Enter your new password to continue.</span>
            <input
              type="password"
              placeholder="New Password"
              value={recoveryData.password}
              onChange={(e) => setRecoveryData({
                ...recoveryData,
                password: e.target.value
              })}
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={recoveryData.confirmPassword}
              onChange={(e) => setRecoveryData({
                ...recoveryData,
                confirmPassword: e.target.value
              })}
            />
            {errorMessage ? <p className="auth-message auth-error">{errorMessage}</p> : null}
            {statusMessage ? <p className="auth-message auth-success">{statusMessage}</p> : null}
            <button type="submit">Update Password</button>
            <Link to={{ pathname: '/signup', search: '?form=login' }} className='signuplink'>Back to Login</Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className='signupMainContainer'>
      <div className="signupcontainer" id="signupcontainer">
        <div className="signupform-container sign-up">
          <form onSubmit={signupUser}>
            <h1>Create Account</h1>
            <div className="social-icons">
              <button type="button" className="icons" onClick={() => socialLogin('google')}><i className="fa-brands fa-google-plus-g"></i></button>
              <button type="button" className="icons" onClick={() => socialLogin('facebook')}><i className="fa-brands fa-facebook-f"></i></button>
              <button type="button" className="icons" onClick={() => socialLogin('linkedin')}><i className="fa-brands fa-linkedin-in"></i></button>
            </div>
            <span>or use your email for registeration</span>
            <input type="text" placeholder="Name" onChange={(e) => {
              setUser({
                ...user,
                name: e.target.value
              })
            }} />
            <input type="email" placeholder="Email" onChange={(e) => {
              setUser({
                ...user,
                email: e.target.value
              })
            }} />
            <input type="password" placeholder="Password" onChange={(e) => {
              setUser({
                ...user,
                password: e.target.value
              })
            }} />
            {errorMessage ? <p className="auth-message auth-error">{errorMessage}</p> : null}
            {statusMessage ? <p className="auth-message auth-success">{statusMessage}</p> : null}
            <button type="submit">Sign Up</button>
          </form>
        </div>
        <div className="signupform-container sign-in">
          <form onSubmit={loginUser}>
            <h1>Sign In</h1>
            <div className="social-icons">
              <button type="button" className="icons" onClick={() => socialLogin('google')}><i className="fa-brands fa-google-plus-g"></i></button>
              <button type="button" className="icons" onClick={() => socialLogin('facebook')}><i className="fa-brands fa-facebook-f"></i></button>
              <button type="button" className="icons" onClick={() => socialLogin('linkedin')}><i className="fa-brands fa-linkedin-in"></i></button>
            </div>
            <span>or use your email password</span>
            <input type="email" placeholder="Email" onChange={(e)=>{
                        setLoginUser({
                            ...loginuser,
                            email:e.target.value
                        })
                    }} />
            <input type="password" placeholder="Password" onChange={(e)=>{
                        setLoginUser({
                            ...loginuser,
                            password:e.target.value
                        })
                    }} />
            <button
              type="button"
              className="forgot-link-button"
              onClick={() => setShowRecoveryForm(!showRecoveryForm)}
            >
              Forget Your Password?
            </button>
            {showRecoveryForm ? (
              <div className="recovery-box">
                <input
                  type="email"
                  placeholder="Recovery Email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                />
                <button type="button" className="recovery-send-btn" onClick={sendRecoveryLink}>
                  Send Reset Link
                </button>
              </div>
            ) : null}
            {errorMessage ? <p className="auth-message auth-error">{errorMessage}</p> : null}
            {statusMessage ? <p className="auth-message auth-success">{statusMessage}</p> : null}
            <button type="submit">Sign In</button>
          </form>
        </div>
        <div className="toggle-container">
          <div className="toggle">
            <div className="toggle-panel toggle-left">
              <h1>Welcome Back !</h1>
              <p>Enter your personal details to use all of site features</p>
              <Link to={{ pathname: '/signup', search: '?form=login' }} className='signuplink'><button className="hidden" id="login">Sign in</button></Link>
            </div>
            <div className="toggle-panel toggle-right">
              <h1>Welcome, Friend!</h1>
              <p>Enter your personal details to use all of site features</p>
              <Link to={{ pathname: '/signup', search: '?form=signup' }} className='signuplink'><button className="hidden" id="register">Sign Up</button></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup

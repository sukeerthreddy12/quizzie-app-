import React, { useState } from 'react';
import axios from 'axios';
import Styles from './login.module.css';
import { useNavigate } from 'react-router-dom';

function Register() {
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    setIsRegistering(true);
  };

  const handleLoginClick = () => {
    setIsRegistering(false);
  };

  const registeringuser = async (formData) => {
    try {
      const response = await axios.post('http://localhost:7000/signupusers', formData);
      const dataname = formData.email;
      console.log(dataname);
  
      localStorage.setItem('useremail', dataname);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error during signing up user:', error.response?.data?.error || error.message);
    }
  };
  
  const loginuser = async (formData) => {
    try {
      const loginResponse = await axios.post('http://localhost:7000/loginuser', formData);
      const token = loginResponse.data.token;
      const email = formData.email;
  
      // Store token in local storage with proper Bearer prefix
      localStorage.setItem('authToken', `Bearer ${token}`);
      localStorage.setItem('useremail', email);
      console.log(email);
  
      // Optionally, fetch additional user details here if needed
      // const searchResponse = await axios.get(`http://localhost:7000/searchbyusername?email=${formData.email}`, {
      //   headers: { 'Authorization': `Bearer ${token}` }
      // });
  
      // const dataname = searchResponse.data.name;
      // console.log(dataname);
  
      navigate('/dashboard');
    } catch (error) {
      console.error('Error during logging in user:', error.response?.data?.error || error.message);
    }
  };
  

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isRegistering) {
      const formData = {
        name: event.target.name.value,
        email: event.target.email.value,
        password: event.target.password.value,
        confirmpassword: event.target.confirmPassword.value
      };

      registeringuser(formData);
    } else {
      const formData = {
        email: event.target.email.value,
        password: event.target.password.value,
      };

      loginuser(formData);
    }
  };

  return (
    <div className={Styles.loginpage}>
      <div className={Styles.headinglogin}>
        <h1>QUIZZIE</h1>
      </div>
      
      {/* Toggle Section */}
      <div className={Styles.toggleSection}>
        <span
          className={isRegistering ? Styles.inactiveOption : Styles.activeOption}
          onClick={handleLoginClick}
        >
          Login
        </span>
        <span> | </span>
        <span
          className={isRegistering ? Styles.activeOption : Styles.inactiveOption}
          onClick={handleRegisterClick}
        >
          Sign Up
        </span>
      </div>

      <div className={Styles.buttons}>
        <h2>{isRegistering ? 'Register' : 'Login'}</h2>

        {/* Form Section */}
        <form onSubmit={handleSubmit}>
          {isRegistering && (
            <div className={Styles.inputGroup}>
              <label htmlFor="name">Name:</label>
              <input type="text" id="name" name="name" required />
            </div>
          )}
          <div className={Styles.inputGroup}>
            <label htmlFor="email">Email:</label>
            <input type="email" id="email" name="email" required />
          </div>
          <div className={Styles.inputGroup}>
            <label htmlFor="password">Password:</label>
            <input type="password" id="password" name="password" required />
          </div>
          {isRegistering && (
            <div className={Styles.inputGroup}>
              <label htmlFor="confirmPassword">Confirm Password:</label>
              <input type="password" id="confirmPassword" name="confirmPassword" required />
            </div>
          )}
          <button type="submit" className={Styles.submitButton}>
            {isRegistering ? 'Sign Up' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;


import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../app/api';

const loginEndpoints = {
  admin: '/auth/login',
  donor: '/auth/donor/login',
  recipient: '/auth/recipient/login',
};

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    accountType: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage('');
    setError('');
    setIsSubmitting(true);

    try {
      const response = await API.post(
        loginEndpoints[formData.accountType],
        {
          email: formData.email,
          password: formData.password,
        }
      );

      const loginData = response.data.data;
      const user = loginData[formData.accountType];

      if (!loginData.token || !user) {
        setError('The server returned an incomplete login response.');
        return;
      }

      sessionStorage.setItem('authToken', loginData.token);

      sessionStorage.setItem(
        'authUser',
        JSON.stringify({
          ...user,
          role: formData.accountType,
        })
      );

      setMessage(`Login successful as ${formData.accountType}.`);

      // Redirect according to account type
      navigate(`/${formData.accountType}/dashboard`);

    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Login failed. Check your details and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h1>Welcome Back!</h1>
        <p>Login to your BloodConnect Account</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="accountType">Account Type</label>

            <select
              id="accountType"
              name="accountType"
              value={formData.accountType}
              onChange={handleChange}
              required
            >
              <option value="">Select account type</option>
              <option value="admin">Admin</option>
              <option value="donor">Donor</option>
              <option value="recipient">Recipient</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}

        <p className="signup-text">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

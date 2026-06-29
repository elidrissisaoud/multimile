import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Envelope, Lock, WarningCircle, ArrowLeft } from 'phosphor-react';
import { Container, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { APIURL } from '../data/dynamiqueData';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setApiError(null);
    setErrors({});

    try {
      const response = await fetch(APIURL+'login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 422) {
          setErrors(data.errors || {});
        } else if (response.status === 401) {
          setApiError(data.error || 'Invalid credentials');
        } else {
          setApiError('An error occurred during login');
        }
        return;
      }

      // Store token and redirect on successful login
      localStorage.setItem('authToken', data.token);
      navigate('/dashboard');
    } catch (error) {
      setApiError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center p-3"
      style={{
        background: 'linear-gradient(135deg, #f0f9f0 0%, #ffffff 100%)'
      }}>
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-4 shadow-card p-4 p-md-5"
        style={{ 
          maxWidth: '500px',
          width: '100%'
        }}
      >
        <div className="text-center mb-4">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center mb-3">
            <ArrowLeft size={20} className="me-2" />
            <span style={{ color: '#28a745' }}>Back to home</span>
          </Link>
          
          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="h3 fw-bold mb-3"
            style={{ color: '#28a745' }}
          >
            Welcome back
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-muted mb-4"
          >
            Enter your credentials to access your account
          </motion.p>
        </div>

        {apiError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4"
          >
            <Alert variant="danger" className="d-flex align-items-center">
              <WarningCircle size={20} className="me-2" />
              {apiError}
            </Alert>
          </motion.div>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Email address</Form.Label>
            <div className="input-group">
              <span className="input-group-text">
                <Envelope size={20} color="#6c757d" />
              </span>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                isInvalid={!!errors.email}
                placeholder="Enter your email"
                className="py-2"
              />
            </div>
            {errors.email && (
              <Form.Text className="text-danger d-flex align-items-center mt-1">
                <WarningCircle size={16} className="me-1" />
                {errors.email}
              </Form.Text>
            )}
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <div className="input-group">
              <span className="input-group-text">
                <Lock size={20} color="#6c757d" />
              </span>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                isInvalid={!!errors.password}
                placeholder="Enter your password"
                className="py-2"
              />
            </div>
            {errors.password && (
              <Form.Text className="text-danger d-flex align-items-center mt-1">
                <WarningCircle size={16} className="me-1" />
                {errors.password}
              </Form.Text>
            )}
          </Form.Group>

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mb-3"
          >
            <Button
              variant="success"
              type="submit"
              disabled={isLoading}
              className="w-100 py-2 fw-semibold border-0 shadow-sm"
              style={{ 
                background: 'linear-gradient(90deg, #28a745, #218838)',
                height: '45px'
              }}
            >
              {isLoading ? (
                <Spinner as="span" animation="border" size="sm" role="status" />
              ) : (
                'Login'
              )}
            </Button>
          </motion.div>
        </Form>
      </motion.div>

      {/* Custom styles */}
      <style jsx>{`
        .shadow-card {
          box-shadow: 0 4px 20px rgba(40, 167, 69, 0.08);
        }
        .input-group-text {
          background-color: #f8f9fa;
          border-right: none;
        }
        .form-control {
          border-left: none;
        }
        .form-control:focus {
          box-shadow: none;
          border-color: #ced4da;
        }
        .form-control.is-invalid {
          border-left: none;
        }
      `}</style>
    </div>
  );
}
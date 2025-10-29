import axios from 'axios';
import React, { useState } from 'react';
import './style.css';

const Profile = () => {
  const [admin, setAdmin] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  //const navigate = useNavigate();

  // Fetch admin email on component mount
  React.useEffect(() => {
    axios.get('http://localhost:3000/auth/admin')
      .then(result => {
        if (result.data.Status) {
          setAdmin(prev => ({ 
            ...prev, 
            email: result.data.Result.email 
          }));
        } else {
          setError(result.data.Error);
        }
      })
      .catch(err => {
        console.log(err);
        setError('Failed to fetch admin data');
      });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!admin.currentPassword) {
      setError('Current password is required');
      return;
    }

    if (!admin.newPassword) {
      setError('New password is required');
      return;
    }

    if (admin.newPassword.length < 6) {
      setError('New password must be at least 6 characters long');
      return;
    }

    if (admin.newPassword !== admin.confirmPassword) {
      setError('New password and confirm password do not match');
      return;
    }

    const formData = new FormData();
    formData.append('currentPassword', admin.currentPassword);
    formData.append('newPassword', admin.newPassword);

    axios.put('http://localhost:3000/auth/update_admin_password', formData)
      .then(result => {
        if (result.data.Status) {
          setSuccess("Password updated successfully!");
          // Clear password fields
          setAdmin(prev => ({
            ...prev,
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          }));
        } else {
          setError(result.data.Error);
        }
      })
      .catch(err => {
        console.log(err);
        setError("Error updating password. Please check console for details.");
      });
  };

  return (
    <div className='profile_box d-flex justify-content-center align-items-center mt-3'>
      <div className='p-3 rounded w-50 border'>
        <h3 className='text-center'>Admin Profile</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        
        <form className='row g-1' onSubmit={handleSubmit}>
          {/* Email Display (Read-only) */}
          <div className='col-12'>
            <label htmlFor='inputEmail' className='form-label'><strong>Email:</strong></label>
            <input
              type="email"
              className='form-control rounded-0 bg-light'
              id='inputEmail' 
              value={admin.email}
              readOnly
              disabled
            />
            <small className="text-muted">Email cannot be changed</small>
          </div>

          {/* Current Password */}
          <div className='col-12'>
            <label htmlFor='inputCurrentPassword' className='form-label'><strong>Current Password:</strong></label>
            <input
              type="password"
              className='form-control rounded-0'
              id='inputCurrentPassword' 
              placeholder='Enter Current Password'
              value={admin.currentPassword}
              onChange={(e) => setAdmin({...admin, currentPassword: e.target.value})}
              autoComplete="current-password"
            />
          </div>

          {/* New Password */}
          <div className='col-12'>
            <label htmlFor='inputNewPassword' className='form-label'><strong>New Password:</strong></label>
            <input
              type="password"
              className='form-control rounded-0'
              id='inputNewPassword' 
              placeholder='Enter New Password'
              value={admin.newPassword}
              onChange={(e) => setAdmin({...admin, newPassword: e.target.value})}
              autoComplete="new-password"
            />
          </div>

          {/* Confirm Password */}
          <div className='col-12'>
            <label htmlFor='inputConfirmPassword' className='form-label'><strong>Confirm New Password:</strong></label>
            <input
              type="password"
              className='form-control rounded-0'
              id='inputConfirmPassword' 
              placeholder='Confirm New Password'
              value={admin.confirmPassword}
              onChange={(e) => setAdmin({...admin, confirmPassword: e.target.value})}
              autoComplete="new-password"
            />
          </div>

          <div className='col-12 mt-3'>
            <button type='submit' className='btn btn-primary w-100 rounded-0 mb-2'>
              Change Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
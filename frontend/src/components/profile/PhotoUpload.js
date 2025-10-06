import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import './PhotoUpload.css';

const PhotoUpload = ({ onPhotoUploaded }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);
  const { user, updateUser } = useAuth();

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      const formData = new FormData();
      formData.append('photo', file);

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/users/upload-photo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        // Update user context with new photo
        const profileResponse = await fetch('http://localhost:5000/api/users/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          updateUser(profileData.user);
        }

        if (onPhotoUploaded) {
          onPhotoUploaded(data.photo);
        }
      } else {
        setUploadError(data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/users/photos/${photoId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        // Refresh user data
        const profileResponse = await fetch('http://localhost:5000/api/users/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          updateUser(profileData.user);
        }
      } else {
        setUploadError(data.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Delete error:', error);
      setUploadError('Delete failed. Please try again.');
    }
  };

  const handleSetMainPhoto = async (photoId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/users/photos/${photoId}/main`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        // Refresh user data
        const profileResponse = await fetch('http://localhost:5000/api/users/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          updateUser(profileData.user);
        }
      } else {
        setUploadError(data.message || 'Update failed');
      }
    } catch (error) {
      console.error('Set main photo error:', error);
      setUploadError('Update failed. Please try again.');
    }
  };

  return (
    <div className="photo-upload">
      <h3>Your Photos</h3>
      
      <div className="photo-grid">
        {user?.photos?.map((photo) => (
          <div key={photo._id} className={`photo-item ${photo.isMain ? 'main-photo' : ''}`}>
            <img 
              src={`http://localhost:5000${photo.url}`} 
              alt="Profile" 
              className="photo-preview"
            />
            <div className="photo-actions">
              {!photo.isMain && (
                <button 
                  onClick={() => handleSetMainPhoto(photo._id)}
                  className="btn-set-main"
                  title="Set as main photo"
                >
                  ⭐
                </button>
              )}
              <button 
                onClick={() => handleDeletePhoto(photo._id)}
                className="btn-delete"
                title="Delete photo"
              >
                🗑️
              </button>
            </div>
            {photo.isMain && <div className="main-badge">Main Photo</div>}
          </div>
        ))}
        
        {(!user?.photos || user.photos.length < 6) && (
          <div className="photo-upload-slot" onClick={handleFileSelect}>
            {isUploading ? (
              <div className="uploading">
                <div className="spinner"></div>
                <span>Uploading...</span>
              </div>
            ) : (
              <div className="upload-placeholder">
                <span className="upload-icon">📷</span>
                <span>Add Photo</span>
              </div>
            )}
          </div>
        )}
      </div>

      {uploadError && (
        <div className="error-message">{uploadError}</div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      
      <p className="photo-info">
        You can upload up to 6 photos. The first photo will be your main profile picture.
      </p>
    </div>
  );
};

export default PhotoUpload;

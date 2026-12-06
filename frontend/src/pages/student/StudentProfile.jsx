import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { studentProfileService } from '../../api/apiServices';
import { UPLOADS_BASE_URL } from '../../api/axiosClient';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineUser,
  HiOutlinePhone,
  HiOutlineLocationMarker,
  HiOutlineCalendar,
  HiOutlineCamera,
  HiOutlineCheckCircle,
  HiOutlineInformationCircle,
} from 'react-icons/hi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';

const StudentProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    mobile_number: '',
    date_of_birth: '',
    address: '',
    github_url: '',
    linkedin_url: '',
  });

  const [currentPhoto, setCurrentPhoto] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const userId = user?.id || 1;
        const res = await studentProfileService.getProfile(userId);
        const prof = res.data?.profile || res.data;
        if (prof) {
          setHasProfile(true);
          setFormData({
            mobile_number: prof.mobile_number || '',
            date_of_birth: prof.date_of_birth ? prof.date_of_birth.substring(0, 10) : '',
            address: prof.address || '',
            github_url: prof.github_url || '',
            linkedin_url: prof.linkedin_url || '',
          });
          if (prof.profile_photo) {
            setCurrentPhoto(`${UPLOADS_BASE_URL}/${prof.profile_photo}`);
          }
        }
      } catch (err) {
        // Profile not found yet is normal for newly registered students
        if (err.response?.status === 404) {
          setHasProfile(false);
        } else {
          console.error('Error fetching profile:', err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handlePhotoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    const userId = user?.id || 1;

    try {
      const data = new FormData();
      data.append('mobile_number', formData.mobile_number);
      data.append('date_of_birth', formData.date_of_birth);
      data.append('address', formData.address);
      data.append('github_url', formData.github_url);
      data.append('linkedin_url', formData.linkedin_url);
      if (photoFile) {
        data.append('profile_photo', photoFile);
      }

      if (hasProfile) {
        await studentProfileService.updateProfile(userId, data);
        setMessage({ type: 'success', text: 'Student profile updated successfully!' });
      } else {
        await studentProfileService.createProfile(userId, data);
        setHasProfile(true);
        setMessage({ type: 'success', text: 'Student profile created successfully!' });
      }
    } catch (err) {
      console.error('Profile update error:', err);
      const msg = err.response?.data?.message || 'Failed to save profile. Please try again.';
      setMessage({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading student profile..." />;

  const displayPhoto = photoPreview || currentPhoto;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          My Student Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal details, contact coordinates, social profiles, and profile photo
        </p>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-xl text-sm flex items-start gap-2.5 ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
          }`}
        >
          {message.type === 'success' ? (
            <HiOutlineCheckCircle className="h-5 w-5 shrink-0 text-emerald-500 mt-0.5" />
          ) : (
            <HiOutlineInformationCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Photo & Basic Details Card */}
        <Card>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative group">
              <div className="h-28 w-28 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-700 border-2 border-primary-500/40 flex items-center justify-center text-slate-400 shadow-sm">
                {displayPhoto ? (
                  <img
                    src={displayPhoto}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <HiOutlineUser className="h-16 w-16" />
                )}
              </div>
              <label
                htmlFor="photo-upload"
                className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-primary-600 text-white shadow-md hover:bg-primary-700 cursor-pointer transition-colors"
                title="Change Photo"
              >
                <HiOutlineCamera className="h-4 w-4" />
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="space-y-1 text-center sm:text-left">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {user?.username || 'Student User'}
              </h2>
              <p className="text-xs uppercase font-semibold text-primary-600 dark:text-primary-400">
                CDAC WPT Student
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                JPEG, PNG or WebP files accepted (Max 10MB)
              </p>
            </div>
          </div>
        </Card>

        {/* Detailed Fields Card */}
        <Card title="Personal Information & Contact">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <HiOutlinePhone className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={formData.mobile_number}
                  onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value })}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Date of Birth
              </label>
              <div className="relative">
                <HiOutlineCalendar className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
                <input
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Residential Address
              </label>
              <div className="relative">
                <HiOutlineLocationMarker className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
                <textarea
                  rows="3"
                  placeholder="Enter your current street, city and pin code"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                ></textarea>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                GitHub Profile URL
              </label>
              <div className="relative">
                <FaGithub className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
                <input
                  type="url"
                  placeholder="https://github.com/username"
                  value={formData.github_url}
                  onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                LinkedIn Profile URL
              </label>
              <div className="relative">
                <FaLinkedin className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={formData.linkedin_url}
                  onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-end">
            <Button type="submit" variant="primary" size="lg" loading={saving}>
              {hasProfile ? 'Update Profile Information' : 'Create Profile'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};

export default StudentProfile;

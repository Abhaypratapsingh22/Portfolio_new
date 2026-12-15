const Profile = require('../models/Profile');

const seedAdmin = async () => {
  const existingProfile = await Profile.findOne();
  if (existingProfile) {
    return existingProfile;
  }

  const defaultProfile = {
    fullName: 'Portfolio Owner',
    headline: 'Full-Stack Software Engineer',
    bio: 'Building reliable web applications, APIs, and intelligent software systems.',
    location: 'Remote',
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    resumeUrl: '',
    avatarUrl: '',
    availabilityBadge: 'Open to opportunities',
    socialLinks: {
      github: '',
      linkedin: '',
      twitter: '',
      leetcode: '',
    },
  };

  try {
    const created = await Profile.create(defaultProfile);
    console.log('Seeded default starter Profile document.');
    return created;
  } catch (error) {
    // Handle race condition if another instance seeded concurrently
    if (error.code === 11000) {
      return Profile.findOne();
    }
    throw error;
  }
};

module.exports = seedAdmin;

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateSecret, generateURI, verifySync, generateSync } from 'otplib';
import QRCode from 'qrcode';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'estate_finder_super_secret_key_2026_jwt';

// Helper to normalize user object returned to client
const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  phoneNumber: user.phoneNumber,
  isTwoFactorEnabled: !!user.isTwoFactorEnabled
});

export const register = async (req, res) => {
  try {
    const { name, email, password, role, phoneNumber } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing user case-insensitively
    const users = await User.find({});
    const existingUser = users.find(u => u.email && u.email.toLowerCase().trim() === cleanEmail);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: role || 'buyer',
      phoneNumber: phoneNumber || '',
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      isTwoFactorEnabled: false,
      twoFactorSecret: ''
    });

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error registering user.', error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();

    const users = await User.find({});
    const user = users.find(u => u.email && u.email.toLowerCase().trim() === cleanEmail);
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    // Check if Google Authenticator 2FA is enabled for this user
    if (user.isTwoFactorEnabled) {
      const tempToken = jwt.sign(
        { id: user._id, isTemp2FA: true },
        JWT_SECRET,
        { expiresIn: '5m' }
      );

      return res.status(200).json({
        twoFactorRequired: true,
        tempToken,
        email: user.email,
        message: 'Google Authenticator 2FA required. Please enter 6-digit code.'
      });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in.', error: error.message });
  }
};

export const verify2FALogin = async (req, res) => {
  try {
    const { tempToken, code } = req.body;
    if (!tempToken || !code) {
      return res.status(400).json({ message: 'Temporary token and 6-digit 2FA code are required.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(tempToken, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: '2FA session expired. Please sign in again.' });
    }

    if (!decoded.isTemp2FA) {
      return res.status(400).json({ message: 'Invalid 2FA session token.' });
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.isTwoFactorEnabled || !user.twoFactorSecret) {
      return res.status(400).json({ message: '2FA is not configured for this account.' });
    }

    // Verify TOTP code
    const cleanCode = code.toString().trim();
    const result = verifySync({ secret: user.twoFactorSecret, token: cleanCode });

    if (!result || !result.valid) {
      return res.status(400).json({ message: 'Invalid Google Authenticator code. Please try again.' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error verifying 2FA login code.', error: error.message });
  }
};

export const setup2FA = async (req, res) => {
  try {
    const user = req.user;
    const secret = generateSecret();
    const otpAuthUrl = generateURI({ issuer: 'EstateFinder', label: user.email, secret });
    const qrCodeUrl = await QRCode.toDataURL(otpAuthUrl);

    res.status(200).json({
      secret,
      qrCodeUrl,
      otpAuthUrl
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating 2FA setup details.', error: error.message });
  }
};

export const verify2FASetup = async (req, res) => {
  try {
    const { secret, code } = req.body;
    if (!secret || !code) {
      return res.status(400).json({ message: 'Secret and 6-digit code are required.' });
    }

    const cleanCode = code.toString().trim();
    const result = verifySync({ secret, token: cleanCode });

    if (!result || !result.valid) {
      return res.status(400).json({ message: 'Invalid verification code. Please check your Google Authenticator app.' });
    }

    await User.findByIdAndUpdate(req.user._id, {
      isTwoFactorEnabled: true,
      twoFactorSecret: secret
    });

    const updatedUser = await User.findById(req.user._id);

    res.status(200).json({
      message: 'Google Authenticator 2FA successfully enabled!',
      user: formatUserResponse(updatedUser)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error confirming 2FA setup.', error: error.message });
  }
};

export const disable2FA = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      isTwoFactorEnabled: false,
      twoFactorSecret: ''
    });

    const updatedUser = await User.findById(req.user._id);

    res.status(200).json({
      message: 'Google Authenticator 2FA disabled.',
      user: formatUserResponse(updatedUser)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error disabling 2FA.', error: error.message });
  }
};

// Helper endpoint for testing/generating demo TOTP code
export const getDemo2FACode = async (req, res) => {
  try {
    const { email, tempToken } = req.body;
    let targetUser = null;

    if (tempToken) {
      try {
        const decoded = jwt.verify(tempToken, JWT_SECRET);
        targetUser = await User.findById(decoded.id);
      } catch (e) {
        // ignore
      }
    }

    if (!targetUser && email) {
      const cleanEmail = email.toLowerCase().trim();
      const users = await User.find({});
      targetUser = users.find(u => u.email && u.email.toLowerCase().trim() === cleanEmail);
    }

    if (!targetUser || !targetUser.twoFactorSecret) {
      return res.status(400).json({ message: 'No 2FA secret found for this account.' });
    }

    const currentToken = generateSync({ secret: targetUser.twoFactorSecret });
    res.status(200).json({ code: currentToken });
  } catch (error) {
    res.status(500).json({ message: 'Error generating demo 2FA code.', error: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = req.user;
    res.status(200).json({
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile.', error: error.message });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { email, name, avatar, googleId } = req.body;
    const cleanEmail = email ? email.toLowerCase().trim() : '';

    const users = await User.find({});
    let user = users.find(u => u.email && u.email.toLowerCase().trim() === cleanEmail);

    if (!user) {
      const dummyPassword = await bcrypt.hash(Math.random().toString(36), 10);
      user = await User.create({
        name,
        email: cleanEmail,
        password: dummyPassword,
        role: 'buyer',
        avatar: avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
        googleId,
        isTwoFactorEnabled: false,
        twoFactorSecret: ''
      });
    }

    if (user.isTwoFactorEnabled) {
      const tempToken = jwt.sign(
        { id: user._id, isTemp2FA: true },
        JWT_SECRET,
        { expiresIn: '5m' }
      );

      return res.status(200).json({
        twoFactorRequired: true,
        tempToken,
        email: user.email,
        message: 'Google Authenticator 2FA required for account access.'
      });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error during Google sign-in.', error: error.message });
  }
};

import User from "../models/User.js";
import googleClient from "../config/Google.js";
import jwt from "jsonwebtoken";


// Generate Application JWT
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
};


// Google Login
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
    }

    // Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    // Get information from Google ID token
    const payload = ticket.getPayload();

    const {
      sub: googleId,
      name,
      email,
      email_verified,
      picture,
    } = payload;

    if (!email || !email_verified) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified",
      });
    }

    // Find user using Google ID
    let user = await User.findOne({
      googleId,
    });

    // If not found, check using email
    if (!user) {
      user = await User.findOne({
        email: email.toLowerCase(),
      });

      // Link existing account with Google
      if (user) {
        if (user.googleId && user.googleId !== googleId) {
          return res.status(409).json({
            success: false,
            message: "This email is linked to another Google account",
          });
        }

        user.googleId = googleId;

        await user.save();
      }
    }

    // Create new user if not found
    if (!user) {
      user = await User.create({
        name: name || "Google User",
        email: email.toLowerCase(),
        googleId,
        password: null,
        role: "user",
      });
    }

    // Check whether account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled",
      });
    }

    // Generate our application JWT
    const token = generateToken(user._id);

    // Send public user information
    res.status(200).json({
      success: true,
      message: "Google login successful",

      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Google authentication failed",
      error: error.message,
    });
  }
};
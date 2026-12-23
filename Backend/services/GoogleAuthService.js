import googleClient from "../config/Google.js";
import User from "../models/User.js";

// Verify Google Credential
export const verifyGoogleCredential = async (credential) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email || !payload.email_verified) {
    throw new Error("Google email is not verified");
  }

  return {
    googleId: payload.sub,
    name: payload.name || "Google User",
    email: payload.email.toLowerCase(),
  };
};

// Find or Create Google User
export const findOrCreateGoogleUser = async (googleData) => {
  let user = await User.findOne({
    googleId: googleData.googleId,
  });

  if (!user) {
    user = await User.findOne({
      email: googleData.email,
    });

    if (user) {
      if (
        user.googleId &&
        user.googleId !== googleData.googleId
      ) {
        throw new Error(
          "Email is linked to another Google account"
        );
      }

      user.googleId = googleData.googleId;

      await user.save();
    }
  }

  if (!user) {
    user = await User.create({
      name: googleData.name,
      email: googleData.email,
      googleId: googleData.googleId,
      password: null,
      role: "user",
    });
  }

  if (!user.isActive) {
    throw new Error("Your account has been disabled");
  }

  return user;
};
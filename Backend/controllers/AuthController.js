import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
};

// Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide name, email and password.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists with this email.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);   //10 is no of salt rounds

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    const token = generateToken(user._id); //mongodb id 

    res.status(201).json({
      message: "Registration successful.",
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
      message: "Registration failed.",
      error: error.message,
    });
  }
};

// Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+password");      //includes pass

    if (!user || !user.password) {
      return res.status(401).json({           //authentication error
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account has been deactivated.",
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      message: "Login successful.",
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
      message: "Login failed.",
      error: error.message,
    });
  }
};

// Google Login
// export const googleLogin = async (req, res) => {
//   try {
//     const { credential } = req.body;

//     if (!credential) {
//       return res.status(400).json({
//         message: "Google credential is required.",
//       });
//     }

//     const ticket = await googleClient.verifyIdToken({
//       idToken: credential,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });

//     const payload = ticket.getPayload();

//     if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
//       return res.status(401).json({
//         message: "Invalid Google account.",
//       });
//     }

//     const { sub, email, name } = payload;

//     let user = await User.findOne({
//       googleId: sub,
//     });

//     if (!user) {
//       user = await User.findOne({
//         email: email.toLowerCase(),
//       });

//       if (user) {
//         if (user.googleId && user.googleId !== sub) 
//           {
//           return res.status(409).json({
//             message: "This email is linked to another Google account.",
//           });
//         }

//         user.googleId = sub;
//         await user.save();
//       } else {
//         user = await User.create({
//           name: name || "Google User",
//           email: email.toLowerCase(),
//           googleId: sub,
//         });
//       }
//     }





//     if (!user.isActive) {
//       return res.status(403).json({
//         message: "Your account has been deactivated.",         //for already existing
//       });
//     }

//     const token = generateToken(user._id);

//     res.status(200).json({
//       message: "Google login successful.",
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//       },
//     });
//   } catch (error) {
//     res.status(401).json({
//       message: "Google authentication failed.",
//       error: error.message,
//     });
//   }
// };

// Get Logged-in User
export const getMe = async (req, res) => {
  try {
    res.status(200).json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        phone: req.user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch user details.",
    });
  }
};
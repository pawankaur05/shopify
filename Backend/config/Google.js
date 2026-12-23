import "dotenv/config";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID                    //configures a google auth client which performs authentication operations.
);

export default googleClient;
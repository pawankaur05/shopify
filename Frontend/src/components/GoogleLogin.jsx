import { GoogleLogin as GoogleLoginButton } from "@react-oauth/google";       //googleloginbutton displays signin button
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function GoogleLogin() 
{
  const navigate = useNavigate();
  const { googleLogin } = useAuth();




  const handleSuccess = async (response) => {                           //googles response
    try {
      await googleLogin(response.credential);

      // Redirect after successful Google login or registration
      navigate("/");
    } catch (error) {
      console.error("Google Login Error:", error);

      alert(
        error.response?.data?.message ||
        error.message ||
        "Google login failed"
      );
    }
  };




  return (
    <div className="mt-4 flex justify-center">
      <GoogleLoginButton
        onSuccess={handleSuccess}
        onError={() => alert("Google Login Failed")}
      />
    </div>
  );
}
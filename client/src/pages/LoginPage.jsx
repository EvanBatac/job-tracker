import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
export default function LoginPage() {
  const { user, token, isLoading, login, logout} = useAuth();
  
  return (
    <div>
      Login page
      
    </div>
  );
}

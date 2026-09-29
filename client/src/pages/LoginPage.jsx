import { api } from "../api/client.js";

export default function LoginPage() {
  async function handleTest() {
    try {
      const data = await api("/api/auth/login", {
        method: "POST",
        body: { email: "gab@test.com", password: "password1234" },
      });
      console.log("Success: ", data);
    } catch (error) {
      console.log(error.message);
    }
  }
  return (
    <div>
      Login page
      <button onClick={handleTest}>Test APi</button>
    </div>
  );
}

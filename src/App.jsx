import Login from "./pages/Login";
import { AuthProvider } from "./contexts/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <div>
        <h1>Portfolio App en construcción</h1>
        <Login />
      </div>
    </AuthProvider>
  );
}

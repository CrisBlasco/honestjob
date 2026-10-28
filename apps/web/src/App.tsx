import { RequireAuth } from "@/providers/RequireAuth";
import { CheckEmail } from "@/screens/CheckEmail";
import { GameStarted } from "@/screens/GameStarted";
import { JoinRoom } from "@/screens/JoinRoom";
import { Landing } from "@/screens/Landing";
import { Lobby } from "@/screens/Lobby";
import { Signup } from "@/screens/Signup";
import { Verify } from "@/screens/Verify";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />

        {/* Onboarding */}
        <Route path="/signup" element={<Signup mode="create" />} />
        <Route path="/signup/join" element={<Signup mode="join" />} />
        <Route path="/login" element={<Signup mode="login" />} />
        <Route path="/check-email" element={<CheckEmail />} />
        <Route path="/auth/verify" element={<Verify />} />

        {/* Unirse por codigo */}
        <Route path="/join" element={<JoinRoom />} />
        <Route path="/join/:code" element={<JoinRoom />} />

        {/* Sala (requieren sesion) */}
        <Route
          path="/room/:code"
          element={
            <RequireAuth>
              <Lobby />
            </RequireAuth>
          }
        />
        <Route
          path="/room/:code/started"
          element={
            <RequireAuth>
              <GameStarted />
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

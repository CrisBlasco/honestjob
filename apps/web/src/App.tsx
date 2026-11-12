import { RequireAuth } from "@/providers/RequireAuth";
import { Account } from "@/screens/Account";
import { CheckEmail } from "@/screens/CheckEmail";
import { JoinRoom } from "@/screens/JoinRoom";
import { Landing } from "@/screens/Landing";
import { Lobby } from "@/screens/Lobby";
import { PlayerStats } from "@/screens/PlayerStats";
import { Ranking } from "@/screens/Ranking";
import { Signup } from "@/screens/Signup";
import { Verify } from "@/screens/Verify";
import { Board } from "@/screens/game/Board";
import { Game } from "@/screens/game/Game";
import { AutoIntroContext } from "@/screens/game/GuideSheet";
import { Privacy } from "@/screens/legal/Privacy";
import { Terms } from "@/screens/legal/Terms";
import { BoardMock } from "@/screens/mockups/BoardMock";
import { ChatMock } from "@/screens/mockups/ChatMock";
import { CodeLockPoc } from "@/screens/mockups/CodeLockPoc";
import { DawnMock } from "@/screens/mockups/DawnMock";
import { ConclaveMock, ReckoningMock } from "@/screens/mockups/DeliberationMock";
import { DossierMock } from "@/screens/mockups/DossierMock";
import { ExpulsionRevealMock } from "@/screens/mockups/ExpulsionRevealMock";
import { FallenMock } from "@/screens/mockups/FallenMock";
import { FinaleMock } from "@/screens/mockups/FinaleMock";
import { GetawayPoc } from "@/screens/mockups/GetawayPoc";
import { HudMock } from "@/screens/mockups/HudMock";
import { LookoutMock } from "@/screens/mockups/LookoutMock";
import { LoyalVaultMock } from "@/screens/mockups/LoyalVaultMock";
import { MockupsIndex } from "@/screens/mockups/MockupsIndex";
import { ReconMock } from "@/screens/mockups/ReconMock";
import { RecruitmentMock } from "@/screens/mockups/RecruitmentMock";
import { RevealMock } from "@/screens/mockups/RevealMock";
import { VaultMock } from "@/screens/mockups/VaultMock";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";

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

        {/* Paginas legales (bilingues; ambas rutas resuelven a la misma pagina por locale) */}
        <Route path="/privacidad" element={<Privacy />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terminos" element={<Terms />} />
        <Route path="/terms" element={<Terms />} />

        {/* Cuenta (requiere sesion): datos + borrado RGPD. Ambas rutas localizadas. */}
        <Route
          path="/cuenta"
          element={
            <RequireAuth>
              <Account />
            </RequireAuth>
          }
        />
        <Route
          path="/account"
          element={
            <RequireAuth>
              <Account />
            </RequireAuth>
          }
        />

        {/* Ranking y estadísticas (públicos, sin sesión). Ambas rutas localizadas del ranking. */}
        <Route path="/clasificacion" element={<Ranking />} />
        <Route path="/leaderboard" element={<Ranking />} />
        <Route path="/players/:userId" element={<PlayerStats />} />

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
          path="/room/:code/play"
          element={
            <RequireAuth>
              <Game />
            </RequireAuth>
          }
        />
        <Route
          path="/room/:code/board"
          element={
            <RequireAuth>
              <Board />
            </RequireAuth>
          }
        />

        {/* Maquetas de pantallas (primera versión visual; datos mock, sin backend). Sin tarjetas de entrada a
            fase automáticas: no deben gastar las «primeras partidas» del dispositivo. */}
        <Route
          element={
            <AutoIntroContext.Provider value={false}>
              <Outlet />
            </AutoIntroContext.Provider>
          }
        >
          <Route path="/mockups" element={<MockupsIndex />} />
          <Route path="/mockups/hud" element={<HudMock />} />
          <Route path="/mockups/reveal" element={<RevealMock />} />
          <Route path="/mockups/recon" element={<ReconMock />} />
          <Route path="/mockups/codelock" element={<CodeLockPoc />} />
          <Route path="/mockups/getaway" element={<GetawayPoc />} />
          <Route path="/mockups/lookout" element={<LookoutMock />} />
          <Route path="/mockups/vault-loyal" element={<LoyalVaultMock />} />
          <Route path="/mockups/vault" element={<VaultMock />} />
          <Route path="/mockups/conclave" element={<ConclaveMock />} />
          <Route path="/mockups/reckoning" element={<ReckoningMock />} />
          <Route path="/mockups/recruitment" element={<RecruitmentMock />} />
          <Route path="/mockups/dawn" element={<DawnMock />} />
          <Route path="/mockups/board" element={<BoardMock />} />
          <Route path="/mockups/chat" element={<ChatMock />} />
          <Route path="/mockups/expulsion-reveal" element={<ExpulsionRevealMock />} />
          <Route path="/mockups/finale" element={<FinaleMock />} />
          <Route path="/mockups/dossier" element={<DossierMock />} />
          <Route path="/mockups/fallen" element={<FallenMock />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

import { Navigate } from "react-router-dom";
import Dashboard from "./Dashboard";
import Landing from "./Landing";
import { useAuth } from "../hooks/useAuth";
import { useTrack } from "../hooks/useTrack";

// Logged-out visitors see the landing page; learners see their dashboard.
// Learners who last chose Spoken English go to its home page instead (the
// course switch saves the choice; choosing Saudi Arabic brings them back here).
export default function Home() {
  const { user } = useAuth();
  const track = useTrack();
  if (user && track === "english") return <Navigate to="/english" replace />;
  return user ? <Dashboard user={user} /> : <Landing />;
}

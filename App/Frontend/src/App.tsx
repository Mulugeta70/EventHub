import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation, matchPath } from "react-router-dom";
import { useAuth } from "./context/useAuth";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import Home from "./components/Pages/Home";
import EventList from "./components/Events/EventList";
import EventDetails from "./components/Events/EventDetails";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import CreateEvent from "./components/Events/CreateEvent";
import MyTickets from "./components/Tickets/MyTickets";
import Profile from "./components/Pages/Profile";
import About from "./components/Pages/About";
import Terms from "./components/Pages/Terms";
import Privacy from "./components/Pages/Privacy";
import Notfound from "./components/Pages/Notfound";
import ForgotPassword from "./components/Auth/ForgotPassword";
import ResetPassword from "./components/Auth/ResetPassword";
import SavedEvents from "./components/SavedEvents/SavedEvents";
import AdminReports from "./components/Admin/AdminReports";
import "./App.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const knownRoutes = [
  "/",
  "/explore",
  "/event/:id",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/create",
  "/tickets",
  "/saved",
  "/profile",
  "/about",
  "/terms",
  "/privacy",
  "/admin/reports",
];

export default function App() {
  const { currentUser } = useAuth();
  const location = useLocation();
  const isKnownRoute = knownRoutes.some(r => matchPath(r, location.pathname));

  return (
    <div className="app-layout">
      {isKnownRoute && <Navbar />}
      <ScrollToTop />
      <main className={isKnownRoute ? "app-main" : ""}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<EventList />} />
          <Route path="/event/:id" element={<EventDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={!currentUser ? <ForgotPassword /> : <Navigate to="/explore" />} />
          <Route path="/reset-password" element={!currentUser ? <ResetPassword /> : <Navigate to="/explore" />} />
          <Route
            path="/create"
            element={
              currentUser?.user_type === "organizer" ? (
                <CreateEvent />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route path="/tickets" element={currentUser ? <MyTickets /> : <Navigate to="/login" />} />
          <Route path="/saved" element={currentUser ? <SavedEvents /> : <Navigate to="/login" />} />
          <Route path="/profile" element={currentUser ? <Profile /> : <Navigate to="/login" />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route
            path="/admin/reports"
            element={
              currentUser?.user_type === "admin" ? (
                <AdminReports />
              ) : (
                <Navigate to="/explore" />
              )
            }
          />
          <Route path="*" element={<Notfound />} />
        </Routes>
      </main>
      {isKnownRoute && <Footer />}
    </div>
  );
}
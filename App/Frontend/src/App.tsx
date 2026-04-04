import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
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
import "./App.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { currentUser } = useAuth();
  return (
    <div className="app-layout">
      <Navbar />
      <ScrollToTop />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<EventList />} />
          <Route path="/event/:id" element={<EventDetails />} />
          {/* <Route path="/login" element={!currentUser ? <Login /> : <Navigate to="/explore" />}/>
          <Route path="/register" element={!currentUser ? <Register /> : <Navigate to="/explore" />}/> */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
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
          <Route path="/tickets" element={currentUser ? <MyTickets /> : <Navigate to="/login" />}/>
          <Route path="/profile" element={currentUser ? <Profile /> : <Navigate to="/login" />}/>
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
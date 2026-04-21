import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">

        <div className="footer-links">
          <Link to="/about">About</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </div>

        <div className="footer-social">
          {/*
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
            <FaTwitter />
          </a>
          */}
          

          <a href="https://github.com/gopinathsjsu/team-project-cmpe202-01-spring2026-alpha" target="_blank" rel="noopener noreferrer">
            <FaGithub />
          </a>

          {/*
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
            <FaLinkedin />
          </a>
          */}

        </div>

        <div className="footer-copy">
          © 2026 EventHub. Built for discovering events.
        </div>

      </div>
    </footer>
  );
}
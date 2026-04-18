import "./page.css";

export default function Privacy() {
  return (
    <div className="legal-page">
      <div className="legal-card">

        <div className="legal-header">
          <span className="legal-badge">Legal</span>
          <h1 className="legal-heading">Privacy Policy</h1>
          <p className="legal-updated">Last updated: April 2026</p>
        </div>

        <div className="legal-sections">
          <div className="legal-section">
            <div className="legal-section-icon">📋</div>
            <div>
              <h3>Information We Collect</h3>
              <p>
                We collect basic account information such as your name, email address,
                and event registration details when you create an account or register
                for events.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-icon">⚙️</div>
            <div>
              <h3>How We Use Your Data</h3>
              <p>
                Your information is used to manage event registrations, improve your
                experience on the platform, send event confirmations, and deliver
                reminder notifications before events you've registered for.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-icon">🗄️</div>
            <div>
              <h3>Data Storage</h3>
              <p>
                Your data is stored securely using industry-standard encryption and
                hosted on protected cloud infrastructure. We retain your data only
                as long as necessary to provide our services.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-icon">🔒</div>
            <div>
              <h3>Security</h3>
              <p>
                We implement reasonable technical and organizational measures to protect
                your personal data against unauthorized access, alteration, disclosure,
                or destruction.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-icon">🤝</div>
            <div>
              <h3>Third-Party Sharing</h3>
              <p>
                We do not sell your personal information. Data is only shared with
                event organizers as necessary for event management, and with service
                providers that help us operate the platform.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-icon">✋</div>
            <div>
              <h3>Your Rights</h3>
              <p>
                You may request access to, correction of, or deletion of your personal
                data at any time. To exercise these rights, contact us through your
                account profile or email us directly.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
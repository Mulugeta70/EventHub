import "./page.css";

export default function Privacy() {
  return (
    <div className="legal-page">
    <div className="legal-card">
      <h1>Privacy Policy</h1>

      <h3>Information We Collect</h3>
      <p>
        We collect basic account information such as name, email, and event
        registration details.
      </p>

      <h3>How We Use Your Data</h3>
      <p>
        Your information is used to manage registrations, improve user
        experience, and send event notifications.
      </p>

      <h3>Data Storage</h3>
      <p>
        This demo version stores data locally in your browser. Future versions
        may securely store data in cloud infrastructure.
      </p>

      <h3>Security</h3>
      <p>
        We take reasonable steps to protect user data against unauthorized
        access.
      </p>

      <h3>Your Rights</h3>
      <p>
        You may request deletion of your account and associated data at any
        time.
      </p>
     </div>
    </div>
  );
}
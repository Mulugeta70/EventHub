import "./page.css";

export default function Terms() {
  return (
    <div className="legal-page">
      <div className="legal-card">

        <div className="legal-header">
          <span className="legal-badge">Legal</span>
          <h1 className="legal-heading">Terms & Conditions</h1>
          <p className="legal-updated">Last updated: April 2026</p>
        </div>

        <div className="legal-sections">
          <div className="legal-section">
            <div className="legal-section-number">1</div>
            <div>
              <h3>Acceptance of Terms</h3>
              <p>
                By accessing or using EventHub, you agree to comply with and be bound
                by these Terms and Conditions. If you do not agree with any part of these
                terms, you may not use the platform.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-number">2</div>
            <div>
              <h3>User Responsibilities</h3>
              <p>
                Users are responsible for maintaining the confidentiality of their
                account credentials and for all activities that occur under their account.
                You agree to notify us immediately of any unauthorized use.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-number">3</div>
            <div>
              <h3>Event Listings</h3>
              <p>
                Organizers are solely responsible for the accuracy of event details,
                including time, location, pricing, and descriptions. EventHub does not
                verify or endorse any event listed on the platform.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-number">4</div>
            <div>
              <h3>Limitation of Liability</h3>
              <p>
                EventHub is not responsible for cancellations, damages, or losses
                arising from events hosted on this platform. Users attend events
                at their own risk.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-number">5</div>
            <div>
              <h3>Prohibited Conduct</h3>
              <p>
                Users may not use EventHub for unlawful purposes, post misleading event
                information, harass other users, or attempt to gain unauthorized access
                to the platform's systems.
              </p>
            </div>
          </div>

          <div className="legal-section">
            <div className="legal-section-number">6</div>
            <div>
              <h3>Modifications</h3>
              <p>
                We reserve the right to update these terms at any time. Continued use of
                the platform after changes constitutes acceptance of the revised terms.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
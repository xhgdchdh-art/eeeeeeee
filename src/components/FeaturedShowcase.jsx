import Reveal from "./Reveal";
import ReviewsPanel from "./ReviewsPanel";
import { Container, Section } from "./Section";

export default function FeaturedShowcase() {
  return (
    <Section id="featured" className="border-y border-white/[0.05]">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-6">
            <Reveal>
              <div className="location-block">
                <div className="location-header">
                  <p className="location-label">OUR LOCATION</p>
                  <h3 className="location-title">ISM Auto Repairs</h3>
                  <p className="location-address">Unit 4, 7 Askews Farm Ln, Grays RM17 5XR</p>
                  <p className="location-phone">+44 7915 124891</p>
                </div>

                <div className="location-map-wrapper">
                  <iframe
                    className="location-map-frame"
                    src="https://maps.google.com/maps?q=Unit%204%2C%207%20Askews%20Farm%20Ln%2C%20Grays%20RM17%205XR&t=&z=16&ie=UTF8&iwloc=&output=embed"
                    title="ISM Auto Repairs Location"
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                <div className="map-button-wrapper">
                  <a
                    href="https://maps.app.goo.gl/EzRafebNagvYv8tSA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="map-button"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <Reveal>
              <ReviewsPanel />
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}

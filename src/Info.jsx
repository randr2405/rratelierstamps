import { SALON } from "./salon";

export default function Info() {
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${SALON.venueName}, ${SALON.address}`
  )}`;

  return (
    <div className="info">
      <h2>{SALON.name}</h2>
      <p className="muted">{SALON.welcome}</p>

      <div className="info-card">
        <h3>Find us</h3>
        <p>
          <strong>Inside {SALON.venueName}</strong>
        </p>
        <p>{SALON.address}</p>
        <a className="link" href={mapsLink} target="_blank" rel="noreferrer">Open in Maps</a>
      </div>

      <div className="info-card">
        <h3>Opening hours</h3>
        {SALON.hours.map((h) => (
          <div className="hours-row" key={h.days}>
            <span>{h.days}</span>
            <span>{h.time}</span>
          </div>
        ))}
      </div>

      <div className="info-card">
        <h3>Contact us</h3>
        <p>
          <a className="link" href={`tel:${SALON.phoneLink}`}>{SALON.phoneDisplay}</a>
        </p>
      </div>

      <a className="btn" href={SALON.whatsappLink} target="_blank" rel="noreferrer">
        Message us on WhatsApp
      </a>
    </div>
  );
}
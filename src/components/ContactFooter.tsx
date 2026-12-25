import { SITE } from '../data/portfolio';
import { ArrowUpRightIcon } from './Icons';

export function ContactFooter() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="contact" aria-label="Contact">
      <div className="contact__inner">
        <h2 className="contact__heading">Let’s talk.</h2>
        <p className="contact__lead">
          Happy to talk backend systems, cloud infrastructure, and applied AI.
          Seeking Summer 2028 internships.
        </p>

        <div className="contact__mail-row">
          <a href={`mailto:${SITE.email}`} className="contact__email">
            {SITE.email}
          </a>
        </div>

        <div className="contact__bar">
          <div className="contact__links">
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="u-link u-link--dark"
            >
              <span>GitHub</span>
              <ArrowUpRightIcon />
            </a>
            <a
              href={SITE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="u-link u-link--dark"
            >
              <span>LinkedIn</span>
              <ArrowUpRightIcon />
            </a>
            <a
              href={SITE.devpost}
              target="_blank"
              rel="noopener noreferrer"
              className="u-link u-link--dark"
            >
              <span>Devpost</span>
              <ArrowUpRightIcon />
            </a>
            <a
              href={SITE.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Yonathan Woldemedhin résumé (PDF)"
              className="u-link u-link--dark"
            >
              <span>Résumé</span>
              <ArrowUpRightIcon />
            </a>
          </div>

          <span className="contact__meta">
            {SITE.fullName} · {year}
          </span>
        </div>
      </div>
    </footer>
  );
}

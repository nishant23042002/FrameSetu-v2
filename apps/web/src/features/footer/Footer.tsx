import { copy } from "../header/content";
import { PinIcon } from "../header/icons";
import { Wordmark } from "../header/Wordmark";
import { FooterNavigation } from "./FooterNavigation";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <a href="#page-top" aria-label={copy.home}>
            <Wordmark label={copy.wordmark} className="footer-wordmark" />
          </a>
          <p className="footer-tagline">Every moment<br />deserves its <em>frame.</em></p>
          <p className="footer-place"><PinIcon width={18} height={18} />Raigad, Maharashtra</p>
        </div>
        <FooterNavigation year={new Date().getFullYear()} />
      </div>
    </footer>
  );
}

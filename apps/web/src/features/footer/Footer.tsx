import { copy } from "../header/content";
import { InstagramIcon, PinIcon } from "../header/icons";
import { SupportChannels } from "./SupportChannels";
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
          <p className="footer-place"><PinIcon width={18} height={18} />Mumbai, Raigad &amp; beyond</p>
          <address className="footer-contact">
            <SupportChannels />
            <a href="https://www.instagram.com/framesetu.in/" target="_blank" rel="noopener noreferrer"
              aria-label="FrameSetu Instagram, @framesetu.in (opens in a new tab)">
              <InstagramIcon width={18} height={18} />@framesetu.in
            </a>
          </address>
        </div>
        <FooterNavigation year={new Date().getFullYear()} />
      </div>
    </footer>
  );
}

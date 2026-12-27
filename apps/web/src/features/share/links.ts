export type Shared = {
  url: string;
  /** Becomes the email subject. */
  title: string;
  /** The message sent along with the link. */
  text: string;
};

/**
 * The address each app expects for a link someone wants to send. These are plain links: nothing is loaded
 * from, or told to, any of these services until one is chosen.
 */
export function shareLinks({ url, title, text }: Shared) {
  const message = encodeURIComponent(`${text}\n${url}`);
  const link = encodeURIComponent(url);
  const words = encodeURIComponent(text);
  return {
    whatsapp: `https://wa.me/?text=${message}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${link}`,
    x: `https://x.com/intent/tweet?text=${words}&url=${link}`,
    telegram: `https://t.me/share/url?url=${link}&text=${words}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${message}`,
    sms: `sms:?&body=${message}`,
  };
}

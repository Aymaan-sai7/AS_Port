import { SOCIAL_LINKS } from './social-links.data';

describe('SOCIAL_LINKS', () => {
  it('uses absolute HTTPS URLs for external profiles', () => {
    for (const social of SOCIAL_LINKS) {
      expect(new URL(social.url).protocol).toBe('https:');
    }
  });
});

import { siFacebook, siInstagram } from 'simple-icons';
import { IconName } from '../../shared/icons';

export interface SocialLinkData {
  label: string;
  url: string;
  icon: IconName;
  brandColor: string;
}

export const SOCIAL_LINKS: SocialLinkData[] = [
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/ayman-said-02192b325',
    icon: 'linkedin',
    brandColor: '#0A66C2',
  },
  {
    label: 'GitHub',
    url: 'https://github.com/Aymaan-sai7',
    icon: 'github',
    brandColor: '#f5f5f0',
  },
  {
    label: 'Facebook',
    url: 'https://www.facebook.com/ayman.said.76609',
    icon: 'facebook',
    brandColor: `#${siFacebook.hex}`,
  },
  {
    label: 'Instagram',
    url: 'https://www.instagram.com/x_ayma7.said_x/',
    icon: 'instagram',
    brandColor: `#${siInstagram.hex}`,
  },
];

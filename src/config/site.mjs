// Only verified company information belongs here. Add contact/licensing details
// when supplied; never put credentials or private API keys in this file.
export const site = {
  name: 'NJYR & Co.',
  url: 'https://njyr.com',
  language: 'en',
  locale: 'en_US',
  description:
    'A new home for NJYR & Co. Explore resources for buying, selling, and owning a home.',
  tagline: 'The world is yours.',
};

// Reference content IDs, not duplicated URLs. Unpublished links are omitted
// from production navigation automatically.
export const navigation = {
  primary: [
    { id: 'buyers-guide', label: 'Buy' },
    { id: 'seller-central', label: 'Sell' },
    { id: 'seller-resources', label: 'Resources' },
    { id: 'about-us', label: 'About' },
    { id: 'contact-us', label: 'Contact' },
  ],
  footer: [
    { id: 'home-services', label: 'Home Services' },
    { id: 'concierge', label: 'Concierge' },
    { id: 'terms', label: 'Terms' },
    { id: 'privacy-statement', label: 'Privacy Statement' },
  ],
};

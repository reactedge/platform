export const designPrompts = {
    florist: {
        label: "Independent florist",
        text: `Set up a Next.js website for an independent florist serving a local area in the UK. Create Home, Privacy and Contact pages with a consistent header, logo, navigation and footer. Show the shop's unique selling points above the navigation.

Lead the homepage with seasonal offers, then introduce the florist and the story behind the shop. Answer five common questions about ordering and caring for flowers. To the right of the FAQ, show which areas qualify for delivery within 24 hours. Stack these sections on mobile.

Let visitors send an enquiry from the Contact page. Give the logo, colours and copy the vibrant, personal character of a neighbourhood flower shop.`,
    },
    services: {
        label: "Local service business",
        text: `Create a professional website for a local garden design studio. Use a shared logo, navigation and footer across Home, Services, Contact and Privacy.

Open with a finished garden and an invitation to book a consultation. Introduce the team, then show three recent projects with the original challenge and the solution. Put the service area beside a short FAQ about timescales and site visits.

On Contact, ask for a postcode and a short project description. Use natural colours, generous spacing and a friendly, practical tone.`,
    },
    portfolio: {
        label: "Creative portfolio",
        text: `Build a portfolio for an independent photographer with Home, Work, About, Contact and Privacy pages. Keep the header compact and repeat the contact details in the footer.

Lead with one full-width photograph and a short introduction. Group the work by subject and give each collection a short story. Follow the gallery with an explanation of how a shoot works and answers to common booking questions.

Let visitors enquire about a date and location. Use an editorial layout, fine dividing lines and quiet typography so the photographs take centre stage.`,
    },
    restaurant: {
        label: "Restaurant or café",
        text: `Build a website for a family-run café with Home, Menu, Visit and Privacy pages. Include the logo and opening hours in a consistent header and a directions link in the footer.

Start with the seasonal special, then introduce the people behind the café. Group menu items by course with clear prices and dietary information. Place opening hours and travel directions alongside the location map.

Make it easy to ask about group bookings. Use warm colours, bold menu headings and welcoming language. Keep the menu easy to scan on a phone.`,
    },
    custom: {label: "Start from scratch", text: ""},
};

export type DesignChoice = keyof typeof designPrompts;
export const designChoices = Object.keys(designPrompts) as DesignChoice[];
export const designLimit = 3000;

export const integrationTemplate = `Replace the corresponding static sections with the selected ReactEdge widgets.

For each widget, extract the existing content into a ReactEdge contract. Install and integrate its ReactEdge npm package, then replace the static section with the ReactEdge component.

Preserve the content, visual identity and layout on desktop and mobile. Follow the ReactEdge integration skill.`;

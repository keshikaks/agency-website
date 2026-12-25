// Add approved client projects to the list when available.
const clients = [
  {
    name: ['Shyn', 'Signature', 'Salon'],
    service: 'Web Design & Development',
    location: 'Erode',
    url: 'https://www.shynsignaturesalon.com/',
    domain: 'shynsignaturesalon.com',
    label: 'FEATURED CLIENT',
    desktopShot: 'shyn-desktop.webp',
    mobileShot: 'shyn-mobile.webp',
  },
];
const services = [
  {name:"CRM Solutions", items:[
    "Custom CRM development",
    "CRM setup and customisation",
    "Lead and sales pipeline management",
    "Appointment, follow-up and reminder automation",
    "Data migration from Excel or other tools",
    "Reports and dashboards",
    "WhatsApp, email and SMS integration"
  ]},
  {name:"Software Development", items:[
    "Custom business software",
    "Billing, invoicing and inventory systems",
    "Booking and appointment systems",
    "Admin panels and web applications",
    "Maintenance and support"
  ]},
  {name:"Web Development", items:[
    "Business and corporate websites",
    "Landing pages for ads and campaigns",
    "E-commerce stores",
    "Portfolio and personal websites",
    "Course-selling websites with payment gateways",
    "Website redesign",
    "Domain, hosting and deployment",
    "Basic SEO, analytics and Meta Pixel setup"
  ]},
  {name:"Graphic Design", items:[
    "Logo and brand identity",
    "Brochures, flyers and posters",
    "Business cards",
    "UI/UX design for websites and apps",
    "Banners and packaging design"
  ]}
];

// One sentence per offering, in the same order as services above.
const explanations = [
 [
 "We build a customer database around the way your team handles enquiries, from the first call to the signed deal.",
 "We set up your existing CRM with the fields, permissions and sales stages your team needs.",
 "Your team can see who owns each lead, where the deal stands and what needs to happen next.",
 "We schedule appointment confirmations, reminders and follow-up tasks so your team spends less time chasing replies.",
 "We clean up duplicate entries and move contacts, notes and deal histories into your new CRM.",
 "We turn sales records into live views of revenue, conversion rates and leads that need attention.",
 "We connect your messaging channels so staff can send updates and track conversations against each customer record."
 ],
 [
 "We turn recurring tasks such as approvals, job assignments and order tracking into a shared application.",
 "We connect invoices and payments to stock records so each sale updates your inventory.",
 "Customers can reserve available slots while your staff manage changes and cancellations in one calendar.",
 "We build secure browser-based tools that give each team member access to the records and actions they need.",
 "We fix bugs, update dependencies and adapt your software as your business changes."
 ],
 [
 "We organise your services, past work and contact options so visitors can find the right person to speak to.",
 "We match the page to your ad and give visitors one clear action, such as requesting a quote.",
 "We build product catalogues, shopping carts and checkout flows with payment and order tracking.",
 "We present your projects and experience so prospective clients can explore your work and contact you.",
 "We connect course listings, online payments and enrolment so students can access the lessons they buy.",
 "We improve navigation, mobile layouts and loading speed while preserving important content and links.",
 "We connect your domain, configure hosting and launch your site with HTTPS.",
 "We set up search metadata and tracking for actions such as enquiries and purchases, with consent controls where needed."
 ],
 [
 "We design a logo, colour palette and type system with guidelines for using them consistently.",
 "We turn your message into print-ready layouts for events, launches and promotions.",
 "We prepare a print-ready card that makes your name, role and contact details easy to read.",
 "We map user journeys and prototype key screens so you can try the experience before development.",
 "We create campaign artwork and packaging layouts sized to your ad placements and print specifications."
 ]
];

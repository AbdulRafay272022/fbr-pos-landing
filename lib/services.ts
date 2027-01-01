/**
 * lib/services.ts
 *
 * Industry pages at /services/<slug>. Only list features the product really has:
 * this text is what buyers, Google and AI assistants rely on.
 */

export interface ServicePage {
  slug: string;
  label: string;
  title: string;
  description: string;
  h1: string;
  answer: string;
  featuresTitle: string;
  features: { title: string; text: string }[];
  dayTitle: string;
  day: string[];
  tax: string;
  plan: string;
  caseStudy?: { slug: string; text: string };
  faqs: { q: string; a: string }[];
  updated: string;
}

const SETUP = "Setup is done remotely and usually takes 24 to 48 hours, including staff training. Send your business name and NTN on WhatsApp to start.";
const PRAL = "Phelix sends each invoice to FBR through PRAL, an FBR licensed integrator, and prints the QR code on the bill.";

export const SERVICES: ServicePage[] = [
  {
    slug: "pos-system-for-pharmacy-pakistan",
    label: "Pharmacy POS",
    title: "Pharmacy POS Software in Pakistan with FBR Invoicing",
    description: "POS for medical stores in Pakistan: batch and expiry tracking, low-stock alerts, correct tax per medicine and FBR invoices through PRAL. From PKR 1,500 a month.",
    h1: "Pharmacy POS software with FBR invoicing",
    answer: "Phelix ERP is a cloud POS for pharmacies and medical stores in Pakistan. It tracks medicines by batch and expiry date, warns you when stock is low, applies the right tax to each item and sends invoices to FBR through PRAL. Plans start at PKR 1,500 a month.",
    featuresTitle: "What it does for a pharmacy",
    features: [
      { title: "Batch and expiry dates", text: "Record the batch number and expiry date when stock arrives, so you can see what expires first and sell it before newer stock." },
      { title: "Low-stock alerts", text: "Set a minimum level for each medicine. Stock goes down with every sale, and you are told when it is time to order." },
      { title: "Tax set per item", text: "Medicines, cosmetics and general items can have different tax treatment. You set it once on the item and the till applies it every time." },
      { title: "Supplier purchases", text: "Create purchase orders, receive stock against them and keep each supplier's bills and prices in one place." },
      { title: "More than one branch", text: "See stock and sales for every branch from one account. This is included in the Business plan." },
    ],
    dayTitle: "A normal day at the counter",
    day: [
      "Scan or search the medicine and choose the quantity.",
      "The till adds the price and the tax already set for that item.",
      "The bill prints with an FBR invoice number and QR code.",
      "Stock drops automatically for that item.",
      "At closing, check the day's sales and any invoice that did not go through.",
    ],
    tax: "Do not put one tax rate on everything in a medical store. Ask your tax adviser to confirm the treatment of each product group, then save it on the item. Phelix checks the invoice before it is sent, so missing or mismatched details are caught first.",
    plan: "A single medical store can start with Starter at PKR 1,500 a month. Choose Business at PKR 4,000 a month for up to 3 terminals, staff accounts or more than one branch.",
    caseStudy: { slug: "lahore-pharmacy-fbr-compliance", text: "Gulberg Pharmacy in Lahore went live in 24 hours and cut its monthly tax filing work from 2 days to 30 minutes." },
    faqs: [
      { q: "Which POS is good for a pharmacy in Pakistan?", a: "Look for batch and expiry tracking, tax set per item, low-stock alerts and FBR invoicing through a licensed integrator. Phelix ERP covers these from PKR 1,500 a month." },
      { q: "Does Phelix connect my pharmacy to FBR?", a: PRAL },
      { q: "Can I load my existing medicine list?", a: "Yes. Send your item list in Excel and the team helps you bring it in during setup." },
      { q: "How long does setup take?", a: SETUP },
    ],
    updated: "2027-01-02",
  },
  {
    slug: "pos-system-for-restaurant-pakistan",
    label: "Restaurant POS",
    title: "Restaurant POS Software in Pakistan with FBR Invoicing",
    description: "Restaurant POS for Pakistan: table management, kitchen display, split bills, delivery orders and a QR invoice on every bill. From PKR 1,500 a month.",
    h1: "Restaurant POS software with FBR invoicing",
    answer: "Phelix ERP is a cloud POS for restaurants and cafes in Pakistan. It handles tables, sends orders to a kitchen display, splits bills, brings in delivery orders and prints a QR invoice. Plans start at PKR 1,500 a month, and a typical restaurant goes live in about 48 hours.",
    featuresTitle: "What it does for a restaurant",
    features: [
      { title: "Table management", text: "Open a bill on a table, add to it during the meal and close it when the guests pay." },
      { title: "Kitchen display", text: "Orders go from the counter to a screen in the kitchen, so the staff do not depend on handwritten slips." },
      { title: "Split bills", text: "Divide one table's bill between guests without typing the order again." },
      { title: "Delivery orders", text: "Keep delivery orders with dine-in and takeaway orders, so the day's sales are in one report." },
      { title: "Ingredient stock", text: "Track what you buy and what is left, with an alert when an item runs low." },
    ],
    dayTitle: "How one order moves",
    day: [
      "The waiter or cashier opens a table and adds the order.",
      "The kitchen sees it on the display and prepares it.",
      "Extra items are added to the same table.",
      "The bill is split if the guests ask for it.",
      "The guest pays and gets a bill with a QR code.",
    ],
    tax: "Restaurant sales can fall under provincial sales tax on services as well as FBR rules, and the rate can depend on your province and how the guest pays. Ask your tax adviser which rules apply to you. We then set the rates in the system before you go live.",
    plan: "A small cafe with one counter can start with Starter at PKR 1,500 a month. Choose Business at PKR 4,000 a month for up to 3 terminals, staff accounts or several branches. Larger chains can ask for an Enterprise price.",
    caseStudy: { slug: "islamabad-restaurant-pos", text: "F-7 Bistro in Islamabad went live in 48 hours. Order errors fell by 40% and customer waiting time by 25%." },
    faqs: [
      { q: "Which restaurant POS in Pakistan works with FBR?", a: "Phelix ERP does. " + PRAL },
      { q: "Does it work for dine-in, takeaway and delivery?", a: "Yes. All three are billed in the same system and appear in the same sales report." },
      { q: "Do I need special hardware?", a: "No. It runs in the browser on a computer, tablet or phone. You need a printer for paper bills and a screen for the kitchen display." },
      { q: "How long does setup take?", a: SETUP },
    ],
    updated: "2027-01-02",
  },
  {
    slug: "pos-system-for-wholesale-distributors-pakistan",
    label: "Wholesale ERP",
    title: "Wholesale and Distributor Software in Pakistan with FBR",
    description: "Software for wholesalers and distributors in Pakistan: price lists, warehouses, orders, bulk invoice import and FBR digital invoicing through PRAL.",
    h1: "Wholesale and distribution software with FBR invoicing",
    answer: "Phelix ERP is cloud software for wholesalers and distributors in Pakistan. It manages price lists, warehouses, sales orders and deliveries, and sends sales tax invoices to FBR through PRAL. You can also import hundreds of invoices in one file. Plans start at PKR 1,500 a month.",
    featuresTitle: "What it does for a wholesaler",
    features: [
      { title: "Different price lists", text: "Keep separate prices for dealers, shops and direct customers, and let the system pick the right one on the order." },
      { title: "Order, delivery, invoice", text: "Turn a sales order into a delivery note and then an invoice, without typing the items three times." },
      { title: "Warehouse stock", text: "See what is in each warehouse and move stock between them." },
      { title: "Bulk invoice import", text: "Upload a file with hundreds of invoices when you bill many shops in a day." },
      { title: "HS code and unit check", text: "The system checks the unit of measure against the HS code and flags a mismatch before the invoice goes to FBR." },
      { title: "API", text: "Already have billing software? Connect it, and its invoices go to FBR through Phelix." },
    ],
    dayTitle: "From order to FBR invoice",
    day: [
      "Save the customer once with the NTN or CNIC and address.",
      "Enter the order. The customer's price list is applied.",
      "Send the goods with a delivery note.",
      "Create the invoice from the delivery and check the draft.",
      "Submit it. FBR's invoice number and QR code are added to the print.",
    ],
    tax: "Buyer details matter more in wholesale than at a retail counter. A wrong NTN, or a wrong registered or unregistered status, can lead to a rejected invoice or the wrong tax. Save these details once on the customer and review them regularly.",
    plan: "One user can start with Starter at PKR 1,500 a month. Most distributors need Business at PKR 4,000 a month for full inventory, reports, staff accounts and multiple branches. Ask for an Enterprise price if you need the API or unlimited terminals.",
    faqs: [
      { q: "Which software is good for distributors in Pakistan?", a: "Look for customer price lists, warehouse stock, delivery notes, bulk invoicing and FBR integration through a licensed integrator. Phelix ERP has all of these." },
      { q: "Can I send many invoices to FBR at once?", a: "Yes. You can import hundreds of invoices from one file, review them as drafts and then submit them." },
      { q: "How are invoices sent to FBR?", a: PRAL },
      { q: "How long does setup take?", a: SETUP },
    ],
    updated: "2027-01-02",
  },
];

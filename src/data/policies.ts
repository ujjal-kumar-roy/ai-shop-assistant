export interface Policy {
  id: string;
  title: string;
  text: string;
}

export const policies: Policy[] = [
  {
    id: "shipping",
    title: "Shipping",
    text: "Standard shipping in the US is free on orders over $75 and costs $6.95 below that; it takes 3-6 business days. Express shipping takes 1-2 business days and costs $19.95. Orders placed before 1 PM Eastern on a weekday ship the same day. We ship to the US and Canada only. Shipping to Canada is a flat $14.95, takes 5-10 business days, and duties are included. Fuel canisters ship by ground only within the contiguous US.",
  },
  {
    id: "returns",
    title: "Returns and exchanges",
    text: "You can return unused items with tags within 60 days for a refund or exchange. US returns are free with the prepaid label in your order confirmation email. Used gear can be returned within 30 days only if it is defective; otherwise it is covered by our warranty instead. Refunds go to your original payment method within 5-7 business days after we receive the item. Fuel canisters, opened food and clearance items are final sale.",
  },
  {
    id: "warranty",
    title: "Lifetime craftsmanship warranty",
    text: "Every Kestrel product is covered for its lifetime against defects in materials and workmanship. The warranty does not cover normal wear, accidents, misuse or damage from improper care. To make a claim, email support with your order number and photos of the problem. We will repair the item, replace it, or give store credit.",
  },
  {
    id: "price-match",
    title: "Price match",
    text: "If a major US retailer sells the identical item for less and has it in stock, we will match the price within 14 days of your purchase. Send the link to support. Marketplace sellers, auctions and clearance sales are not included.",
  },
  {
    id: "sizing-jackets",
    title: "Jacket sizing",
    text: "Kestrel jackets have a regular fit. If you are between sizes or want to layer a fleece or down jacket underneath, size up. Men's chest sizes: S 36-38 in, M 39-41 in, L 42-44 in, XL 45-47 in, XXL 48-50 in. Women's chest sizes: XS 31-32 in, S 33-34 in, M 35-36 in, L 37-39 in, XL 40-42 in.",
  },
  {
    id: "sizing-footwear",
    title: "Footwear sizing",
    text: "Talus hiking boots run true to size and come in regular and wide (2E) widths. Scree and Scree WP trail runners run half a size small, so order half a size up from your usual size. Exchanges for a different size are free within 60 days if the shoes are unworn.",
  },
  {
    id: "payment",
    title: "Payment methods",
    text: "We accept Visa, Mastercard, American Express, Discover, PayPal and Apple Pay. With PayPal you can pay in 4 interest-free installments on orders of $30 or more. Gift cards can be used online and never expire.",
  },
  {
    id: "care",
    title: "Gear care",
    text: "Wash rain jackets with a technical cleaner, then tumble dry on low to restore the water-repellent finish. Wash down jackets and sleeping bags with a down-specific detergent and tumble dry on low with clean tennis balls until fully dry. Never dry-clean technical gear. Store sleeping bags loose, not compressed.",
  },
  {
    id: "contact",
    title: "Contact and support hours",
    text: "Email support@kestrel-outdoor.example any time; we reply within one business day. Live chat with a person is open 8 AM-8 PM Eastern, Monday to Friday.",
  },
];

export interface Order {
  id: string;
  email: string;
  placed: string;
  status: string;
  items: string[];
  total: string;
  carrier?: string;
  tracking?: string;
  eta?: string;
  note?: string;
}

// Sample orders so visitors can try order tracking. Real orders would come from the store's API.
export const orders: Order[] = [
  {
    id: "1042", email: "sam.rivera@example.com", placed: "Dec 14", status: "Shipped",
    items: ["Skyline 2.5L Rain Jacket (M, Moss)", "Merino Hiking Socks (2-pack, L)"], total: "$161.00",
    carrier: "UPS Ground", tracking: "1Z999AA10123456784", eta: "Dec 22",
  },
  {
    id: "1057", email: "priya.n@example.com", placed: "Dec 19", status: "Processing",
    items: ["Aster UL 2 Tent"], total: "$379.00",
    note: "Will ship within 1 business day.",
  },
  {
    id: "1063", email: "jordan.lee@example.com", placed: "Dec 8", status: "Delivered",
    items: ["Talus Mid Waterproof Hiking Boot (men's US 10, wide)"], total: "$169.00",
    carrier: "USPS", tracking: "9400111899223857264837", note: "Delivered Dec 12, left at front door.",
  },
  {
    id: "1071", email: "alex.kim@example.com", placed: "Dec 13", status: "Delayed",
    items: ["Nightjar 20°F Down Sleeping Bag"], total: "$289.00",
    carrier: "FedEx Ground", tracking: "781234567890", eta: "Dec 27",
    note: "The carrier reported a weather delay. The original delivery date was Dec 19.",
  },
  {
    id: "1080", email: "maria.g@example.com", placed: "Nov 30", status: "Returned",
    items: ["Scree Trail Runner (women's US 8)"], total: "$139.00",
    note: "Return received Dec 16. Refund of $139.00 issued to the original card on Dec 18.",
  },
];

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  inStock: boolean;
  stockNote?: string;
  tags: string[];
  description: string;
  specs: Record<string, string>;
}

// Catalog of Kestrel Outdoor Co., a fictional store used for this demo.
export const products: Product[] = [
  {
    id: "P001", name: "Skyline 2.5L Rain Jacket", category: "Jackets", price: 129, rating: 4.6, inStock: true,
    tags: ["rain jacket", "raincoat", "waterproof", "shell", "hiking", "packable", "lightweight"],
    description: "A light, packable rain shell for hiking and travel. Seam-taped, with pit zips for airflow and a hood that adjusts with one hand. Packs into its own chest pocket.",
    specs: { "Waterproof rating": "20,000 mm", "Breathability": "15,000 g/m2/24h", "Weight": "310 g (men's M)", "Fit": "Regular", "Sizes": "XS-XXL", "Colors": "Slate, Moss, Ember" },
  },
  {
    id: "P002", name: "Stormline 3L Pro Shell", category: "Jackets", price: 249, rating: 4.8, inStock: true,
    tags: ["hardshell", "waterproof", "mountaineering", "ski", "alpine", "rain jacket", "storm"],
    description: "A 3-layer hardshell for alpine climbing, skiing and long days in bad weather. Helmet-compatible hood, two-way front zip and a built-in RECCO reflector.",
    specs: { "Waterproof rating": "28,000 mm", "Breathability": "25,000 g/m2/24h", "Weight": "420 g (men's M)", "Fit": "Regular, room for layers", "Sizes": "XS-XXL", "Colors": "Black, Glacier" },
  },
  {
    id: "P003", name: "Drift Packable Down Jacket", category: "Jackets", price: 179, rating: 4.7, inStock: true,
    tags: ["down jacket", "puffer", "insulated", "warm", "packable", "winter", "lightweight"],
    description: "A warm, very light down jacket that packs into its own pocket. Water-resistant finish for light snow and drizzle, but it is not waterproof: wear a shell over it in rain.",
    specs: { "Insulation": "800-fill RDS-certified down", "Weight": "290 g (men's M)", "Water protection": "DWR water-resistant, not waterproof", "Sizes": "XS-XXL", "Colors": "Black, Rust, Navy" },
  },
  {
    id: "P004", name: "Ember Synthetic Insulated Hoodie", category: "Jackets", price: 139, rating: 4.5, inStock: true,
    tags: ["insulated", "synthetic", "hoodie", "warm", "wet weather", "puffer", "layer"],
    description: "Synthetic insulation that keeps you warm even when it gets wet, so it suits damp climates and sweaty climbs better than down.",
    specs: { "Insulation": "100 g/m2 synthetic", "Weight": "380 g (men's M)", "Water protection": "DWR water-resistant", "Sizes": "XS-XXL", "Colors": "Moss, Black" },
  },
  {
    id: "P005", name: "Trailbreak Softshell Jacket", category: "Jackets", price: 99, rating: 4.3, inStock: true,
    tags: ["softshell", "windproof", "stretch", "hiking", "climbing", "wind jacket"],
    description: "A stretchy, breathable softshell that blocks wind and sheds light showers. Good for active days when a rain shell would feel too sweaty.",
    specs: { "Wind protection": "Wind-resistant", "Water protection": "DWR water-resistant, not waterproof", "Weight": "450 g (men's M)", "Sizes": "S-XXL", "Colors": "Charcoal, Olive" },
  },
  {
    id: "P006", name: "Cove Kids' Rain Jacket", category: "Jackets", price: 59, rating: 4.6, inStock: true,
    tags: ["kids", "children", "rain jacket", "raincoat", "waterproof", "reflective", "school"],
    description: "A fully waterproof rain jacket for kids, with reflective trim and a roll-away hood. Sleeves have a grow-with-me cuff that adds about 3 cm.",
    specs: { "Waterproof rating": "10,000 mm", "Weight": "240 g (size 8)", "Sizes": "Kids 4-14", "Colors": "Yellow, Teal, Red" },
  },
  {
    id: "P007", name: "Aster UL 1 Tent", category: "Tents", price: 299, rating: 4.6, inStock: true,
    tags: ["tent", "ultralight", "1 person", "solo", "backpacking", "trekking pole", "3-season", "lightweight"],
    description: "An ultralight one-person tent that pitches with trekking poles (not included), so it has no tent poles to carry. Best for solo backpackers who count every gram.",
    specs: { "Capacity": "1 person", "Trail weight": "1.05 kg", "Seasons": "3-season", "Setup": "Trekking-pole supported", "Packed size": "40 x 12 cm", "Doors": "1" },
  },
  {
    id: "P008", name: "Aster UL 2 Tent", category: "Tents", price: 379, rating: 4.7, inStock: true,
    tags: ["tent", "ultralight", "2 person", "couple", "backpacking", "3-season", "lightweight", "freestanding"],
    description: "A light two-person backpacking tent with two doors and two vestibules, so nobody climbs over anybody. Semi-freestanding with one hubbed pole.",
    specs: { "Capacity": "2 people", "Trail weight": "1.4 kg", "Seasons": "3-season", "Setup": "Semi-freestanding, 1 pole", "Packed size": "45 x 15 cm", "Doors": "2" },
  },
  {
    id: "P009", name: "Basecamp 4 Family Tent", category: "Tents", price: 449, rating: 4.4, inStock: true,
    tags: ["tent", "family", "4 person", "car camping", "large", "3-season", "standing height"],
    description: "A roomy car-camping tent with standing height, two rooms and a covered porch. Too heavy for backpacking, great for campgrounds.",
    specs: { "Capacity": "4 people", "Weight": "6.8 kg", "Seasons": "3-season", "Peak height": "195 cm", "Rooms": "2", "Doors": "2" },
  },
  {
    id: "P010", name: "Summit 2 Four-Season Tent", category: "Tents", price: 599, rating: 4.8, inStock: false, stockNote: "back in stock in early February",
    tags: ["tent", "4-season", "winter", "snow", "mountaineering", "2 person", "expedition"],
    description: "A strong two-person tent for winter camping and high, windy places. Four crossing poles and snow flaps handle heavy snow loads.",
    specs: { "Capacity": "2 people", "Weight": "2.9 kg", "Seasons": "4-season", "Poles": "4 aluminum", "Doors": "2" },
  },
  {
    id: "P011", name: "Nightjar 20°F Down Sleeping Bag", category: "Sleep", price: 289, rating: 4.7, inStock: true,
    tags: ["sleeping bag", "down", "mummy", "backpacking", "cold", "3-season", "lightweight"],
    description: "A light mummy bag for cold spring and autumn nights. Draft collar and a hood that cinches around your face.",
    specs: { "Comfort rating": "30°F / -1°C", "Limit rating": "20°F / -7°C", "Insulation": "850-fill RDS down", "Weight": "900 g", "Shape": "Mummy" },
  },
  {
    id: "P012", name: "Nightjar 40°F Quilt", category: "Sleep", price: 199, rating: 4.5, inStock: true,
    tags: ["quilt", "sleeping bag", "summer", "ultralight", "down", "warm weather"],
    description: "An open-back down quilt for summer trips and warm nights. Straps clip it to your sleeping pad so drafts stay out.",
    specs: { "Comfort rating": "45°F / 7°C", "Insulation": "800-fill down", "Weight": "560 g", "Shape": "Quilt" },
  },
  {
    id: "P013", name: "Hearth 0°F Synthetic Sleeping Bag", category: "Sleep", price: 219, rating: 4.4, inStock: true,
    tags: ["sleeping bag", "winter", "synthetic", "cold", "car camping", "warm"],
    description: "A warm synthetic winter bag that keeps insulating when damp. Heavier and bulkier than down, so it suits car camping and winter base camps.",
    specs: { "Comfort rating": "10°F / -12°C", "Limit rating": "0°F / -18°C", "Insulation": "Synthetic", "Weight": "2.1 kg", "Shape": "Mummy" },
  },
  {
    id: "P014", name: "Cloudrest Insulated Sleeping Pad", category: "Sleep", price: 149, rating: 4.6, inStock: true,
    tags: ["sleeping pad", "mattress", "inflatable", "insulated", "backpacking", "comfortable"],
    description: "A thick, insulated air pad for three-season backpacking. Comes with a pump sack and a repair kit.",
    specs: { "R-value": "4.2", "Thickness": "7 cm", "Weight": "450 g", "Size": "183 x 51 cm" },
  },
  {
    id: "P015", name: "Cloudrest Foam Pad", category: "Sleep", price: 49, rating: 4.2, inStock: true,
    tags: ["sleeping pad", "foam", "closed cell", "budget", "durable", "cheap"],
    description: "A closed-cell foam pad that can't puncture. Use it alone in summer or under an air pad in winter for extra warmth.",
    specs: { "R-value": "2.0", "Thickness": "2 cm", "Weight": "400 g", "Size": "183 x 51 cm" },
  },
  {
    id: "P016", name: "Ridge 28 Daypack", category: "Backpacks", price: 109, rating: 4.6, inStock: true,
    tags: ["daypack", "backpack", "day hike", "hiking", "28 liter", "rain cover"],
    description: "A comfortable day-hiking pack with a ventilated back panel, hydration sleeve and a rain cover tucked in the bottom pocket.",
    specs: { "Volume": "28 L", "Weight": "0.95 kg", "Hydration": "Sleeve for up to 3 L reservoir", "Rain cover": "Included" },
  },
  {
    id: "P017", name: "Ridge 45 Trekking Pack", category: "Backpacks", price: 199, rating: 4.7, inStock: true,
    tags: ["backpack", "trekking", "multi-day", "45 liter", "hiking", "adjustable"],
    description: "A 45-liter pack for 2-4 day trips. The torso length adjusts, and hip-belt pockets hold snacks and a phone.",
    specs: { "Volume": "45 L", "Weight": "1.6 kg", "Torso sizes": "S, M, L (adjustable)", "Max comfortable load": "18 kg" },
  },
  {
    id: "P018", name: "Ridge 65 Expedition Pack", category: "Backpacks", price: 279, rating: 4.5, inStock: true,
    tags: ["backpack", "expedition", "65 liter", "multi-day", "heavy load", "trekking"],
    description: "A large, supportive pack for week-long trips and heavy loads, with a removable lid that becomes a summit bag.",
    specs: { "Volume": "65 L", "Weight": "2.2 kg", "Torso sizes": "M, L", "Max comfortable load": "25 kg" },
  },
  {
    id: "P019", name: "Flyline 12 Running Vest", category: "Backpacks", price: 89, rating: 4.4, inStock: true,
    tags: ["running vest", "trail running", "hydration", "lightweight", "race"],
    description: "A snug running vest for trail runs and races. Two 500 ml soft flasks are included in the front pockets.",
    specs: { "Volume": "12 L", "Weight": "290 g", "Flasks": "2 x 500 ml included", "Sizes": "XS-XL" },
  },
  {
    id: "P020", name: "Talus Mid Waterproof Hiking Boot", category: "Footwear", price: 169, rating: 4.6, inStock: true,
    tags: ["hiking boots", "boot", "waterproof", "ankle support", "trekking", "wide"],
    description: "A waterproof mid-height hiking boot with ankle support and a grippy rubber sole. Comes in regular and wide (2E) widths.",
    specs: { "Waterproofing": "Waterproof breathable membrane", "Weight": "560 g per boot (men's US 9)", "Sizes": "Men's US 7-13, women's US 5-11, half sizes", "Widths": "Regular, wide (2E)", "Fit": "True to size" },
  },
  {
    id: "P021", name: "Scree Trail Runner", category: "Footwear", price: 139, rating: 4.5, inStock: true,
    tags: ["trail running shoes", "trail runner", "running", "lightweight", "breathable", "hiking shoes"],
    description: "A light, breathable trail running shoe with deep lugs for mud and loose rock. Not waterproof, so it dries fast.",
    specs: { "Drop": "8 mm", "Weight": "290 g per shoe (men's US 9)", "Waterproofing": "None (fast-drying mesh)", "Sizes": "Men's US 7-13, women's US 5-11", "Fit": "Runs half a size small" },
  },
  {
    id: "P022", name: "Scree WP Trail Runner", category: "Footwear", price: 159, rating: 4.3, inStock: true,
    tags: ["trail running shoes", "waterproof", "trail runner", "running", "hiking shoes", "winter"],
    description: "The Scree trail runner with a waterproof membrane, for wet and cold seasons. A little warmer and heavier than the standard Scree.",
    specs: { "Drop": "8 mm", "Weight": "320 g per shoe (men's US 9)", "Waterproofing": "Waterproof membrane", "Sizes": "Men's US 7-13, women's US 5-11", "Fit": "Runs half a size small" },
  },
  {
    id: "P023", name: "Camp Slide Sandal", category: "Footwear", price: 45, rating: 4.1, inStock: true,
    tags: ["sandals", "camp shoes", "slides", "lightweight"],
    description: "Soft foam slides for camp, the beach or after a long hike.",
    specs: { "Weight": "180 g per sandal", "Sizes": "US 5-13" },
  },
  {
    id: "P024", name: "Merino Hiking Socks (2-pack)", category: "Footwear", price: 32, rating: 4.7, inStock: true,
    tags: ["socks", "merino", "wool", "hiking", "blister"],
    description: "Cushioned merino wool socks that stay comfortable for days and help prevent blisters.",
    specs: { "Material": "70% merino wool, 28% nylon, 2% elastane", "Height": "Crew", "Sizes": "S, M, L, XL" },
  },
  {
    id: "P025", name: "Pika Canister Stove", category: "Cooking", price: 59, rating: 4.6, inStock: true,
    tags: ["stove", "camp stove", "cooking", "backpacking", "lightweight", "boil water"],
    description: "A tiny, fast backpacking stove that screws onto standard isobutane fuel canisters (sold separately). Push-button igniter.",
    specs: { "Weight": "83 g", "Boil time": "About 3.5 min for 1 L", "Fuel": "Isobutane-propane canisters (not included)" },
  },
  {
    id: "P026", name: "Titanium 750 ml Pot", category: "Cooking", price: 45, rating: 4.5, inStock: true,
    tags: ["pot", "cookware", "titanium", "ultralight", "mug"],
    description: "A light titanium pot with a lid and folding handles. A 230 g fuel canister and the Pika stove fit inside.",
    specs: { "Volume": "750 ml", "Weight": "105 g", "Material": "Titanium" },
  },
  {
    id: "P027", name: "Fuel Canister 230 g", category: "Cooking", price: 8, rating: 4.4, inStock: true,
    tags: ["fuel", "gas", "canister", "isobutane"],
    description: "Isobutane-propane fuel for canister stoves. Ships by ground only, within the contiguous US. Final sale.",
    specs: { "Net fuel": "230 g", "Shipping": "Ground only, contiguous US" },
  },
  {
    id: "P028", name: "Clearflow Squeeze Water Filter", category: "Cooking", price: 39, rating: 4.6, inStock: true,
    tags: ["water filter", "filter", "purifier", "drinking water", "hiking", "backpacking"],
    description: "A pocket-size water filter that screws onto the included pouch or most plastic water bottles.",
    specs: { "Filter size": "0.1 micron", "Removes": "Bacteria and protozoa (not viruses)", "Lifespan": "About 4,000 L", "Weight": "85 g" },
  },
  {
    id: "P029", name: "Lumen 400 Headlamp", category: "Accessories", price: 49, rating: 4.5, inStock: true,
    tags: ["headlamp", "light", "torch", "rechargeable", "usb-c", "night"],
    description: "A bright, rechargeable headlamp with a red-light mode that keeps your night vision.",
    specs: { "Brightness": "400 lumens", "Battery": "USB-C rechargeable", "Water resistance": "IPX4 (rain-proof)", "Weight": "70 g" },
  },
  {
    id: "P030", name: "Carbon Trekking Poles (pair)", category: "Accessories", price: 129, rating: 4.6, inStock: true,
    tags: ["trekking poles", "hiking poles", "carbon", "folding", "lightweight"],
    description: "Light carbon poles that fold into three sections and adjust with lever locks. They also pitch the Aster UL 1 tent.",
    specs: { "Weight": "450 g per pair", "Length": "110-130 cm adjustable", "Folded length": "38 cm" },
  },
  {
    id: "P031", name: "Pocket First Aid Kit", category: "Accessories", price: 29, rating: 4.3, inStock: true,
    tags: ["first aid", "medical", "safety", "blister kit"],
    description: "A small first aid kit for day hikes and weekend trips, with a blister care section.",
    specs: { "Weight": "180 g", "Contents": "Bandages, gauze, tape, blister pads, wipes, tweezers" },
  },
  {
    id: "P032", name: "Packable Sun Hoodie UPF 50", category: "Accessories", price: 55, rating: 4.5, inStock: false, stockNote: "sizes S and M back in stock in about 2 weeks; L and XL sold out until spring",
    tags: ["sun hoodie", "sun protection", "upf", "summer", "lightweight", "shirt"],
    description: "A thin, cool hoodie that blocks the sun on hot hikes and paddling trips.",
    specs: { "Sun protection": "UPF 50", "Weight": "190 g", "Sizes": "S-XL" },
  },
];

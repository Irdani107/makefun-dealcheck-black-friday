// DEALCHECK — deal data.
// Real Black Friday deals, price-checked by an agent on the dates shown.
// Each deal's url is the store's own search URL for the product, so the
// store page is always one click away and is the final word on price.

var STORE_SEARCH = {
  "Amazon": "https://www.amazon.com/s?k=",
  "Best Buy": "https://www.bestbuy.com/site/searchpage.jsp?st=",
  "Walmart": "https://www.walmart.com/search?q=",
  "Target": "https://www.target.com/s?searchTerm=",
  "Costco": "https://www.costco.com/CatalogSearch?kw=",
  "Kohl's": "https://www.kohls.com/search.jsp?search=",
  "B&H": "https://www.bhphotovideo.com/c/search?q=",
  "Newegg": "https://www.newegg.com/p/pl?d="
};

var STORES = ["Amazon", "Best Buy", "Walmart", "Target", "Costco", "B&H", "Newegg", "Kohl's"];

var CATEGORIES = [
  "TVs & Home Theater",
  "Audio",
  "Laptops & Computers",
  "Phones, Tablets & Wearables",
  "Smart Home & Streaming",
  "Vacuums & Floor Care",
  "Kitchen"
];

function dealUrl(store, product) {
  return STORE_SEARCH[store] + encodeURIComponent(product).replace(/%20/g, "+");
}

function mk(id, product, store, category, now, was, checked, family, note) {
  return {
    id: id,
    product: product,
    store: store,
    category: category,
    now: now,
    was: was,
    checked: checked,
    family: family,
    note: note || "",
    url: dealUrl(store, product)
  };
}

var DEALS = [
  mk("dyson-v9", "Dyson V9 Motorbar Cordless Vacuum", "Amazon", "Vacuums & Floor Care", 269.95, 599.99, "Fri 27 Nov 2026", "dyson-v9", "Lowest price this vacuum has shown all season."),
  mk("dyson-v9-target", "Dyson V9 Motorbar Cordless Vacuum", "Target", "Vacuums & Floor Care", 269.99, 599.99, "Fri 27 Nov 2026", "dyson-v9", "Same vacuum, four cents more than Amazon."),
  mk("airpods-pro-3", "Apple AirPods Pro 3", "Amazon", "Audio", 149, 249, "Fri 27 Nov 2026", "airpods-pro-3", "Amazon's lowest price ever on these, per 9to5Toys."),
  mk("tcl-65-fire-tv", "TCL 65-inch 4K Fire TV (2026)", "Best Buy", "TVs & Home Theater", 229.99, 469.99, "Fri 27 Nov 2026", "tcl-65", ""),
  mk("hisense-65-roku", "Hisense 65-inch H5R1 4K Roku TV", "Walmart", "TVs & Home Theater", 228, 398, "Fri 27 Nov 2026", "hisense-65", ""),
  mk("insignia-40-fire", "Insignia 40-inch F40 Fire TV", "Best Buy", "TVs & Home Theater", 84.98, 149.99, "Fri 27 Nov 2026", "insignia-40", "A 40-inch TV under $85."),
  mk("sony-bravia-6-65", "Sony BRAVIA 6 65-inch 4K OLED TV", "Costco", "TVs & Home Theater", 1199.99, 1999.99, "Fri 27 Nov 2026", "bravia-6", ""),
  mk("sony-xm5", "Sony WH-1000XM5 Wireless Headphones", "Best Buy", "Audio", 169, 398, "Fri 27 Nov 2026", "xm5", ""),
  mk("beats-studio-pro", "Beats Studio Pro Headphones", "Walmart", "Audio", 99, 299, "Fri 27 Nov 2026", "beats-studio", "Two-thirds off a $299 headphone."),
  mk("beats-solo-4", "Beats Solo 4 Headphones", "Target", "Audio", 79.99, 199.99, "Fri 27 Nov 2026", "beats-solo", ""),
  mk("bose-qc", "Bose QuietComfort Headphones", "Target", "Audio", 169.99, 359.99, "Fri 27 Nov 2026", "bose-qc", ""),
  mk("airpods-4", "Apple AirPods 4", "Walmart", "Audio", 89, 129, "Fri 27 Nov 2026", "airpods-4", ""),
  mk("airpods-max-2", "Apple AirPods Max 2", "Amazon", "Audio", 419, 549, "Tue 24 Nov 2026", "airpods-max", ""),
  mk("sony-xm6", "Sony WH-1000XM6 Wireless Headphones", "Amazon", "Audio", 348, 459.99, "Tue 24 Nov 2026", "xm6", "A brand-new best price, per BuzzFeed's deal trackers."),
  mk("macbook-air-m5-bestbuy", "Apple MacBook Air 13-inch (M5, 16GB / 512GB)", "Best Buy", "Laptops & Computers", 1049, 1299, "Fri 27 Nov 2026", "macbook-air-m5", ""),
  mk("macbook-air-m5-amazon", "Apple MacBook Air 13-inch (M5, 16GB / 512GB)", "Amazon", "Laptops & Computers", 989, 1299, "Mon 23 Nov 2026", "macbook-air-m5", "$60 cheaper than Best Buy's Black Friday price."),
  mk("hp-omnibook-5", "HP OmniBook 5 14-inch 2K OLED Laptop", "Best Buy", "Laptops & Computers", 449.99, 799.99, "Fri 27 Nov 2026", "omnibook-5", "An OLED laptop under $450."),
  mk("macbook-neo", "Apple MacBook Neo (256GB)", "Amazon", "Laptops & Computers", 599.99, 699, "Fri 27 Nov 2026", "macbook-neo", ""),
  mk("legion-pro-7i", "Lenovo Legion Pro 7i Gaming Laptop", "B&H", "Laptops & Computers", 3999.99, 5299.99, "Fri 27 Nov 2026", "legion-7i", "Saves $1,300 — the biggest dollar saving on this board."),
  mk("samsung-9100-pro", "Samsung 9100 Pro 2TB NVMe SSD", "Amazon", "Laptops & Computers", 349.99, 679.97, "Fri 27 Nov 2026", "9100-pro", ""),
  mk("gigabyte-z890", "Gigabyte Z890 Aorus Master Motherboard", "Newegg", "Laptops & Computers", 289.99, 499.99, "Fri 27 Nov 2026", "z890", ""),
  mk("kindle-paperwhite", "Amazon Kindle Paperwhite", "Target", "Phones, Tablets & Wearables", 129.99, 199.99, "Fri 27 Nov 2026", "paperwhite", ""),
  mk("apple-watch-12", "Apple Watch Series 12 GPS 42mm", "Amazon", "Phones, Tablets & Wearables", 329, 399, "Fri 27 Nov 2026", "watch-12", "Apple Watch discounts are always thin — this is typical, not special."),
  mk("apple-watch-se-3", "Apple Watch SE 3", "Amazon", "Phones, Tablets & Wearables", 179, 249, "Mon 23 Nov 2026", "watch-se", ""),
  mk("fire-tv-stick-4k", "Amazon Fire TV Stick 4K", "Amazon", "Smart Home & Streaming", 19.99, 59.99, "Fri 27 Nov 2026", "firestick", "Under $20 for 4K streaming."),
  mk("ring-doorbell-2k", "Ring Battery Doorbell 2K", "Amazon", "Smart Home & Streaming", 39.99, 99.99, "Fri 27 Nov 2026", "ring-2k", ""),
  mk("shark-powerdetect", "Shark PowerDetect NeverTouch Robot Vacuum & Mop", "Amazon", "Vacuums & Floor Care", 349.99, 899.99, "Fri 27 Nov 2026", "powerdetect", "The deepest robot-vacuum cut on the board."),
  mk("dyson-v15", "Dyson V15 Detect Cordless Vacuum", "Amazon", "Vacuums & Floor Care", 598.50, 849.99, "Fri 27 Nov 2026", "dyson-v15", ""),
  mk("shark-detect-walmart", "Shark Detect Lift-Away ADV Upright (LA490)", "Walmart", "Vacuums & Floor Care", 144, 379.99, "Fri 27 Nov 2026", "shark-detect", ""),
  mk("kitchenaid-artisan", "KitchenAid Artisan 5-Quart Stand Mixer", "Amazon", "Kitchen", 349, 499.99, "Fri 27 Nov 2026", "artisan", ""),
  mk("kitchenaid-bowl-lift", "KitchenAid 5.5-Quart Bowl-Lift Stand Mixer", "Target", "Kitchen", 299.99, 499.99, "Fri 27 Nov 2026", "bowl-lift", "Cheaper than the smaller Artisan at Amazon."),
  mk("instant-pot-pro", "Instant Pot Pro 6-Quart Pressure Cooker", "Amazon", "Kitchen", 99.99, 169.99, "Fri 27 Nov 2026", "ip-pro", ""),
  mk("instant-pot-bundle-target", "Instant Pot 6-Quart 9-in-1 Bundle", "Target", "Kitchen", 59.99, 139.99, "Fri 27 Nov 2026", "ip-bundle", ""),
  mk("crockpot-kohls", "Crock-Pot 7-Quart Cook & Carry Slow Cooker", "Kohl's", "Kitchen", 49.99, 99.99, "Fri 27 Nov 2026", "crockpot", ""),
  mk("hexclad-pots", "HexClad Hybrid 6-Piece Pot Set", "Amazon", "Kitchen", 299, 379, "Fri 27 Nov 2026", "hexclad", "")
];

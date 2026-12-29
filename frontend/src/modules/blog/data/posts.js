// Built-in blog posts. Each post's `body` is a list of blocks:
//   { type: "p", text }            paragraph
//   { type: "h2", text }           section heading
//   { type: "ul", items: [...] }   bullet list
//   { type: "quote", text, by }    pull quote

export const BLOG_CATEGORIES = [
  "All",
  "Seller Stories",
  "Delivery Tips",
  "Fresh Picks",
  "Platform Updates",
];

// Unsplash photo URL without size options; BlogImage adds those per use.
const img = (id) => `https://images.unsplash.com/${id}`;

const POSTS = [
  {
    id: 1,
    slug: "home-baker-pune-200-orders-a-day",
    category: "Seller Stories",
    title: "How a home baker in Pune grew into a 200-order-a-day store",
    excerpt:
      "From a single WhatsApp group to a top-rated storefront — a look at what changed once she joined the marketplace.",
    author: "Meera Joshi",
    date: "Jul 8, 2026",
    readTime: "6 min read",
    image: img("photo-1509440159596-0249088772ff"),
    body: [
      {
        type: "p",
        text: "Two years ago, Sunita Kulkarni baked twelve loaves a day in her kitchen in Kothrud and sold them to neighbours through a WhatsApp group. Orders came in as voice notes, payments arrived whenever people remembered, and on a busy Sunday she could lose track of who had ordered what.",
      },
      {
        type: "p",
        text: "Today her store, Kulkarni's Oven, ships more than 200 orders a day across Pune. The bread hasn't changed. What changed was everything around it.",
      },
      { type: "h2", text: "One menu instead of fifty messages" },
      {
        type: "p",
        text: "The first thing Sunita did after opening her Novexa store was put her whole range online: sourdough, multigrain, pav, and the cardamom buns her regulars kept asking about. Customers could see what was in stock before ordering, so the 'is the multigrain still there?' messages stopped.",
      },
      {
        type: "quote",
        text: "I used to spend two hours a day answering messages. Now I spend that time baking.",
        by: "Sunita Kulkarni, Kulkarni's Oven",
      },
      { type: "h2", text: "Letting the numbers decide" },
      {
        type: "p",
        text: "Her seller dashboard showed something she hadn't expected: cardamom buns sold out by 10 a.m. almost every day, while the rye loaf barely moved. She doubled the buns, dropped the rye, and her weekly revenue went up by a third within a month.",
      },
      {
        type: "ul",
        items: [
          "Bake to demand: check yesterday's sell-outs before planning today's batch.",
          "Mark items out of stock the moment they run out, so nobody orders what you can't deliver.",
          "Use offer prices on slow days instead of throwing bread away.",
        ],
      },
      { type: "h2", text: "What's next" },
      {
        type: "p",
        text: "Sunita now employs three people from her neighbourhood and is looking at a small commercial kitchen. Her advice to other home sellers is simple: start with what you already make well, and let your customers tell you what to make more of.",
      },
    ],
  },
  {
    id: 5,
    slug: "three-drivers-five-star-delivery",
    category: "Seller Stories",
    title: "Three drivers on what makes a five-star delivery",
    excerpt:
      "Speed matters, but it isn't the whole story. Three of our top-rated drivers share the small habits that customers remember.",
    author: "Karan Singh",
    date: "Jun 24, 2026",
    readTime: "4 min read",
    image: img("photo-1526367790999-0150786686a2"),
    body: [
      {
        type: "p",
        text: "We asked three of the highest-rated drivers on Novexa what they do differently. None of them said 'drive faster'.",
      },
      { type: "h2", text: "Ravi, Bengaluru — 4.97 average rating" },
      {
        type: "p",
        text: "Ravi checks every bag at the store before he leaves. If the eggs are packed under the watermelon, he repacks them. 'The store is busy. Thirty seconds of checking saves a complaint.'",
      },
      { type: "h2", text: "Fatima, Hyderabad — 4.95 average rating" },
      {
        type: "p",
        text: "Fatima reads the delivery note twice. Gate codes, 'don't ring the bell, baby sleeping', 'leave with the guard' — she says customers rate you on whether you listened, not on how fast you were.",
      },
      { type: "h2", text: "Joseph, Kochi — 4.94 average rating" },
      {
        type: "p",
        text: "Joseph keeps a small insulated bag on his bike even when the order doesn't need one. In the monsoon, a dry delivery is a five-star delivery.",
      },
      {
        type: "quote",
        text: "People remember how their groceries arrived, not how long it took.",
        by: "Joseph, Novexa driver",
      },
      {
        type: "ul",
        items: [
          "Check the order at pickup, not at the door.",
          "Read delivery notes before you start the ride.",
          "Keep cold items cold and dry items dry.",
          "Mark the order delivered only after it's in the customer's hands.",
        ],
      },
    ],
  },
  {
    id: 2,
    slug: "packing-produce-last-mile",
    category: "Delivery Tips",
    title: "Packing produce so it survives the last mile",
    excerpt:
      "Crushed tomatoes and bruised bananas are the top reasons for refunds. A few packing rules fix most of them.",
    author: "Arjun Rao",
    date: "Jul 5, 2026",
    readTime: "4 min read",
    image: img("photo-1543168256-418811576931"),
    body: [
      {
        type: "p",
        text: "Most refund requests for fresh produce have nothing to do with quality at the store. The fruit left in perfect condition and got squashed somewhere between the counter and the customer's door.",
      },
      { type: "h2", text: "Heavy at the bottom, soft at the top" },
      {
        type: "p",
        text: "It sounds obvious, but in a rush it's the first rule to go. Potatoes, onions, bottles and tins go in first. Tomatoes, bananas, berries, eggs and bread go in last.",
      },
      { type: "h2", text: "Separate cold, wet and dry" },
      {
        type: "ul",
        items: [
          "Dairy and frozen items in their own bag, ideally insulated.",
          "Leafy greens away from anything sharp or heavy.",
          "Cleaning products never in the same bag as food.",
        ],
      },
      { type: "h2", text: "Give delicate items a rigid home" },
      {
        type: "p",
        text: "A small cardboard tray for tomatoes or grapes costs almost nothing and prevents most crush damage. Sellers who started using trays saw produce complaints drop noticeably within weeks.",
      },
      {
        type: "quote",
        text: "Pack it the way you'd want to receive it.",
        by: "Arjun Rao, Novexa operations",
      },
    ],
  },
  {
    id: 6,
    slug: "monsoon-delivery-checklist",
    category: "Delivery Tips",
    title: "A monsoon checklist for drivers and stores",
    excerpt:
      "Rain slows everything down. Here's how stores and drivers can keep orders dry, on time and intact through the wet season.",
    author: "Arjun Rao",
    date: "Jun 18, 2026",
    readTime: "3 min read",
    image: img("photo-1586528116311-ad8dd3c8310d"),
    body: [
      {
        type: "p",
        text: "Every year the first heavy rain brings the same problems: soggy paper bags, wet bread and late orders. A little preparation before the season starts avoids most of them.",
      },
      { type: "h2", text: "For stores" },
      {
        type: "ul",
        items: [
          "Switch to plastic-lined or waterproof bags for bread, flour and anything in paper packaging.",
          "Seal the top of every bag, not just fold it.",
          "Have orders packed and ready before the driver arrives, so bags don't sit in a wet doorway.",
        ],
      },
      { type: "h2", text: "For drivers" },
      {
        type: "ul",
        items: [
          "Carry a waterproof cover for your delivery box.",
          "Allow extra time and keep the customer informed if you're running late.",
          "Never leave an order outside in the rain — hand it over or leave it with security.",
        ],
      },
      {
        type: "p",
        text: "Customers understand that rain slows things down. What they don't forgive is a wet bag of atta. Keep it dry and they'll keep ordering.",
      },
    ],
  },
  {
    id: 4,
    slug: "whats-in-season-this-month",
    category: "Fresh Picks",
    title: "What's actually in season this month, and why it's cheaper",
    excerpt:
      "Seasonal produce tastes better and costs less. Here's what's at its best right now and how to pick it.",
    author: "Divya Nair",
    date: "Jun 29, 2026",
    readTime: "5 min read",
    image: img("photo-1467003909585-2f8a72700288"),
    body: [
      {
        type: "p",
        text: "When a fruit is in season, there's more of it, it travels a shorter distance and it spends less time in cold storage. That's why it's both tastier and cheaper. Here's what's good right now.",
      },
      { type: "h2", text: "Mangoes (last of the season)" },
      {
        type: "p",
        text: "The final weeks of mango season bring Dasheri and Langra. Pick ones that smell sweet at the stem and give slightly when pressed.",
      },
      { type: "h2", text: "Jamun" },
      {
        type: "p",
        text: "Short season, so enjoy it while it lasts. Look for deep purple, almost black fruit without wrinkles.",
      },
      { type: "h2", text: "Corn, gourds and leafy greens" },
      {
        type: "ul",
        items: [
          "Bhutta: husks should be green and tight, silk slightly sticky.",
          "Bottle gourd and ridge gourd: firm, glossy and heavy for their size.",
          "Spinach and methi: crisp leaves, no yellowing — buy small quantities and use within two days.",
        ],
      },
      {
        type: "p",
        text: "Filter stores by Fruits & Vegetables on Novexa to see what your local sellers have in stock today.",
      },
    ],
  },
  {
    id: 7,
    slug: "storing-fruit-so-it-lasts",
    category: "Fresh Picks",
    title: "Store your fruit right and it lasts twice as long",
    excerpt:
      "Bananas next to apples? Tomatoes in the fridge? A quick guide to what goes where in your kitchen.",
    author: "Divya Nair",
    date: "Jun 12, 2026",
    readTime: "4 min read",
    image: img("photo-1488459716781-31db52582fe9"),
    body: [
      {
        type: "p",
        text: "A surprising amount of fruit gets thrown away simply because it was stored in the wrong place. A few simple rules make your weekly shop go much further.",
      },
      { type: "h2", text: "Keep these out of the fridge" },
      {
        type: "ul",
        items: [
          "Bananas — the cold turns the skin black and stops ripening.",
          "Tomatoes — they lose flavour and go mealy below 10°C.",
          "Whole mangoes and papayas until they're ripe.",
        ],
      },
      { type: "h2", text: "Keep these in the fridge" },
      {
        type: "ul",
        items: [
          "Grapes and berries — unwashed, in a container with a paper towel.",
          "Apples — they last weeks in the crisper drawer instead of days on the counter.",
          "Cut fruit of any kind, covered.",
        ],
      },
      { type: "h2", text: "Watch the ethylene" },
      {
        type: "p",
        text: "Apples, bananas and tomatoes release ethylene gas, which speeds up ripening in everything around them. Keep them apart from leafy greens and from fruit you want to last — or put them together on purpose when you want an avocado ripe by tomorrow.",
      },
    ],
  },
  {
    id: 3,
    slug: "faster-payouts-24-hours",
    category: "Platform Updates",
    title: "Faster payouts: sellers now get paid in 24 hours",
    excerpt:
      "Seller earnings now land in your bank account within a day of delivery, instead of at the end of the week.",
    author: "Novexa Team",
    date: "Jul 2, 2026",
    readTime: "3 min read",
    image: img("photo-1556742049-0cfed4f6a45d"),
    body: [
      {
        type: "p",
        text: "Cash flow is the number one thing small sellers asked us to improve. Starting this month, earnings from every delivered order are paid out within 24 hours.",
      },
      { type: "h2", text: "What's changing" },
      {
        type: "ul",
        items: [
          "Payouts are processed daily instead of weekly.",
          "Each payout covers orders marked delivered in the previous 24 hours.",
          "Your dashboard shows a running total of pending and paid amounts.",
        ],
      },
      { type: "h2", text: "Do I need to do anything?" },
      {
        type: "p",
        text: "No. If your bank details are already set up, daily payouts are switched on automatically. If you haven't added a bank account yet, you can do it from your profile settings.",
      },
      {
        type: "quote",
        text: "Getting paid the next day means I can restock the next day.",
        by: "A Novexa seller in Bengaluru",
      },
    ],
  },
  {
    id: 8,
    slug: "shop-multiple-stores-one-place",
    category: "Platform Updates",
    title: "New: browse every store near you by category",
    excerpt:
      "Find grocery, dairy, bakery and pharmacy stores in one place — and see who's open right now before you order.",
    author: "Novexa Team",
    date: "Jun 20, 2026",
    readTime: "2 min read",
    image: img("photo-1542838132-92c53300491e"),
    body: [
      {
        type: "p",
        text: "We've redesigned how you discover stores. Instead of scrolling one long list, you can now jump straight to the kind of shop you need.",
      },
      { type: "h2", text: "What's new" },
      {
        type: "ul",
        items: [
          "Category shortcuts on the home page take you straight to matching stores.",
          "Each store shows whether it's open right now.",
          "Search stores by name from anywhere using the search bar at the top.",
        ],
      },
      {
        type: "p",
        text: "Tap Explore Stores on the home page to try it out. If a category you need is missing, let us know through Help & Support — we read every message.",
      },
    ],
  },
];

// Newest first.
export const BLOG_POSTS = [...POSTS].sort(
  (a, b) => new Date(b.date) - new Date(a.date),
);

export const getPostBySlug = (slug) =>
  BLOG_POSTS.find((post) => post.slug === slug);

export const getRelatedPosts = (post, limit = 3) =>
  BLOG_POSTS.filter((p) => p.id !== post.id)
    .sort(
      (a, b) =>
        Number(b.category === post.category) -
        Number(a.category === post.category),
    )
    .slice(0, limit);

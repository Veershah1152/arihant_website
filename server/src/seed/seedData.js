import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Banner from '../models/Banner.js';
import BlogPost from '../models/BlogPost.js';
import GalleryItem from '../models/GalleryItem.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import Inquiry from '../models/Inquiry.js';
import Settings from '../models/Settings.js';

const IMG = {
  heroMain: '/images/hero-main.jpg',
  heroWedding: '/images/hero-wedding.jpg',
  heroCorporate: '/images/hero-corporate.jpg',
  hampers: '/images/cat-hampers.jpg',
  festival: '/images/cat-festival.jpg',
  leatherSet: '/images/prod-leather-set.jpg',
};

const defaultGiftPackaging = [
  {
    id: 'sig-emerald',
    name: 'Arihant Signature Ivory & Emerald Box',
    description: 'Rigid keepsake box with gold satin ribbon & wax-sealed card.',
    price: 0,
  },
  {
    id: 'royal-velvet',
    name: 'Royal Velvet Keepsake Wrap',
    description: 'Plush emerald velvet ribbon wrap with dried eucalyptus & calligraphy tag.',
    price: 199,
  },
  {
    id: 'heirloom-wood',
    name: 'Handcrafted Teak Presentation Crate',
    description: 'Engravable wooden keepsake chest lined with ivory raw silk.',
    price: 499,
  },
];

const policies = {
  aboutStory: `Established in 1996, Arihant Jewellers Antiques And Metal Art has been a trusted name in Nashik for exquisite antique metal art, home decor, and custom jewellery craftsmanship.

Located in Sharanpur, Nashik, our store specializes in handcrafted brass art, decorative metal pieces, and personalized jewellery. From traditional pooja items like gold-polish thalis and silver temples to modern home decor pieces including wall hangings, photo frames, and designer bowls, we bring together artistry and tradition.

We accept custom orders for gold, silver, stones, and diamonds, offering both retail and wholesale services. Our collection includes festive items for Diwali and Navratri, unique gifting options, and professional gold and silver polishing services.

At Arihant, we believe in preserving heritage while creating timeless pieces that become family heirlooms.`,

  privacy: `### Privacy Policy — Arihant Jewellers

Last updated: January 2025

At **Arihant Jewellers Antiques And Metal Art**, we respect your privacy and are committed to safeguarding your personal information.

**1. Information We Collect**
We collect information you provide directly when browsing, creating an account, placing a gift order (including recipient names, delivery addresses, phone numbers, and custom engraving/gift messages), or submitting a corporate/wedding inquiry.

**2. How We Use Your Information**
Your data is used solely to fulfill your orders, coordinate shipping, process payments securely through Razorpay or verified UPI, send order tracking updates, and respond to your inquiries.

**3. Payment Security**
Arihant never stores your credit/debit card details or UPI PINs on our servers. All online transactions are processed via PCI-DSS compliant Razorpay encryption.

**4. Cookies & Cart Persistence**
We use essential browser storage to keep your shopping bag, wishlist, and session intact across visits.

**5. Contact for Privacy Requests**
To access, correct, or delete your account information, write to us at **arihantjwels@gmail.com**.`,

  shipping: `### Shipping & Delivery Policy — Arihant

**Dispatch Timelines**
- Ready-to-ship curated hampers & gifts: Dispatched within **24–48 business hours**.
- Personalized / monogrammed / engraved gifts: Crafted and dispatched within **2–3 business days**.
- Bulk corporate & wedding orders: Timeline confirmed on quotation approval.

**Pan-India Delivery Charges**
- **Free Standard Shipping** on all orders of **₹1,999 and above**.
- Standard Shipping below ₹1,999: **₹99** (3–6 business days).
- Express Priority Air Shipping: **₹249** (1–3 business days in metro cities).
- Cash on Delivery handling fee: **₹59** (where available).

**Insured Gift Packaging**
Every Arihant parcel travels in double-walled shock-protected outer cartons so the inner luxury presentation box arrives crisp, spotless, and ready to present.

**Gift Price Privacy**
Tick *"Hide price on packing slip"* at checkout when shipping directly to a loved one — we'll send the digital GST invoice exclusively to your email.`,

  returns: `### Return & Replacement Policy — Arihant

Because gifting is time-sensitive and deeply personal, we take extraordinary care with quality checks.

**Damaged or Incorrect Items**
If any item arrives damaged in transit or differs from your order, please share an unboxing photo or short video within **48 hours of delivery** via email at **arihantjwels@gmail.com** or WhatsApp at **+91 93734 99993**. We will dispatch a complimentary replacement or arrange a pickup right away.

**Personalized & Perishable Gifts**
Due to their bespoke nature, custom-engraved, monogrammed, photo-printed, and gourmet perishable items (chocolates, teas, artisanal foods) are non-returnable unless damaged or defective on arrival.

**Standard Unopened Items**
Unused, unpersonalized gift sets in their original unopened Arihant presentation box may be returned within **7 days of delivery** for store credit or exchange.`,

  refunds: `### Refund & Cancellation Policy — Arihant

**Order Cancellations**
- Orders may be cancelled within **4 hours** of placement if personalization or dispatch has not begun.
- Once an item enters the *Personalizing* or *Packed* stage, cancellations cannot be guaranteed.

**Refund Timelines**
- **Online Payments (Razorpay / UPI / Cards)**: Approved refunds are initiated within 2 business days and reflect in your original payment method within **5–7 business days**.
- **Cash on Delivery (COD)**: Approved refunds are transferred via NEFT/IMPS or UPI within **3–5 business days** after bank details confirmation.

For urgent assistance, contact **arihantjwels@gmail.com** or call **+91 93734 99993**.`,

  terms: `### Terms & Conditions — Arihant

Welcome to **Arihant**. By accessing or purchasing from our website, you agree to the following terms:

1. **Product Presentation**: As many Arihant pieces are handcrafted, natural brass patinas, wood grains, and artisanal blooms may display subtle variations that make every gift unique.
2. **Pricing & GST**: All prices displayed on the storefront are in Indian Rupees (INR) and inclusive of applicable GST unless noted otherwise.
3. **Personalization Accuracy**: Customers are responsible for reviewing spelling, dates, and gift notes before confirming their order. Our studio engraves and prints inscriptions exactly as submitted.
4. **Intellectual Property**: All brand marks, photography, packaging designs, and copy remain the exclusive property of Arihant.
5. **Governing Law**: These terms are governed by the laws of India, with jurisdiction in Nashik, Maharashtra.`,
};

export const seedDatabase = async ({ silent = false } = {}) => {
  const existingCategories = await Category.countDocuments();
  if (existingCategories > 0) {
    if (!silent) console.log('[SEED] Database already contains data. Skipping duplicate seed.');
    return;
  }

  if (!silent) console.log('[SEED] Seeding Arihant premium gifting database...');

  // 1. Settings
  await Settings.findOneAndUpdate(
    { key: 'site_settings' },
    {
      key: 'site_settings',
      storeName: 'Arihant Jewellers Antiques And Metal Art',
      tagline: 'Antique Metal Art, Home Decor & Custom Jewellery',
      email: 'arihantjwels@gmail.com',
      phone: '+91 93734 99993',
      whatsappNumber: '919373499993',
      address: 'Shop No. 1, Riddhi Park, Rajeev Gandhi Bhavan, Sharanpur Rd, Signal, Nashik, Maharashtra 422002',
      gstNumber: '',
      businessHours: 'Open Daily · Closes 9:00 PM',
      socialLinks: {
        instagram: 'https://www.instagram.com/arihantjwels/',
        facebook: 'https://www.facebook.com/arihant.jwels/',
      },
      policies,
    },
    { upsert: true, new: true }
  );

  // 2. Users (Admin + Demo Customer)
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@arihantjwels.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@Arihant2026';
  const adminHash = await bcrypt.hash(adminPassword, 12);
  const customerHash = await bcrypt.hash('Customer@123', 12);

  await User.create([
    {
      name: process.env.ADMIN_NAME || 'Arihant Admin',
      email: adminEmail,
      passwordHash: adminHash,
      role: 'admin',
      phone: '+91 93734 99993',
      authProvider: 'local',
    },
    {
      name: 'Priya Sharma',
      email: 'priya@example.com',
      passwordHash: customerHash,
      role: 'customer',
      phone: '+91 98765 43210',
      authProvider: 'local',
      savedAddresses: [
        {
          label: 'Home',
          fullName: 'Priya Sharma',
          phone: '+91 98765 43210',
          addressLine1: 'Plot 15, Sai Nagar, College Road',
          city: 'Nashik',
          state: 'Maharashtra',
          pincode: '422005',
          isDefault: true,
        },
      ],
    },
    {
      name: 'Rahul Deshmukh',
      email: 'rahul@example.com',
      passwordHash: customerHash,
      role: 'customer',
      phone: '+91 98111 22334',
      authProvider: 'local',
    },
  ]);

  const demoCustomer = await User.findOne({ email: 'priya@example.com' });

  // 3. Categories (all 10 suggested gifting categories)
  const categoryDefs = [
    {
      name: 'Birthday Gifts',
      slug: 'birthday-gifts',
      description: 'Joyful curated keepsakes, gourmet treats & candle boxes made to celebrate their special day.',
      image: IMG.hampers,
      icon: 'Cake',
      displayOrder: 1,
      isFeatured: true,
    },
    {
      name: 'Anniversary Gifts',
      slug: 'anniversary-gifts',
      description: 'Timeless romantic hampers, heirloom frames & engraved keepsakes honoring lasting love.',
      image: IMG.heroWedding,
      icon: 'Heart',
      displayOrder: 2,
      isFeatured: true,
    },
    {
      name: 'Personalized Gifts',
      slug: 'personalized-gifts',
      description: 'Monogrammed leatherware, custom-engraved brassware & wax-sealed bespoke creations.',
      image: IMG.leatherSet,
      icon: 'PenTool',
      displayOrder: 3,
      isFeatured: true,
    },
    {
      name: 'Corporate Gifts',
      slug: 'corporate-gifts',
      description: 'Refined executive desk kits, welcome boxes & client appreciation hampers with logo branding.',
      image: IMG.heroCorporate,
      icon: 'Briefcase',
      displayOrder: 4,
      isFeatured: true,
    },
    {
      name: 'Wedding Gifts',
      slug: 'wedding-gifts',
      description: 'Royal trousseau boxes, brass heirlooms & artisanal hampers for couples and wedding guests.',
      image: IMG.heroWedding,
      icon: 'Crown',
      displayOrder: 5,
      isFeatured: true,
    },
    {
      name: 'Festival Gifts',
      slug: 'festival-gifts',
      description: 'Illuminating Diwali hampers, brass diya suites, saffron dry fruits & festive silver boxes.',
      image: IMG.festival,
      icon: 'Sparkles',
      displayOrder: 6,
      isFeatured: true,
    },
    {
      name: 'Home Decor Gifts',
      slug: 'home-decor-gifts',
      description: 'Sculpted brass accents, travertine candle sets & artisan tableware for gracious living.',
      image: IMG.heroMain,
      icon: 'Lamp',
      displayOrder: 7,
      isFeatured: false,
    },
    {
      name: 'Gift Hampers',
      slug: 'gift-hampers',
      description: 'Overflowing woven baskets & rigid keepsake boxes filled with India’s finest artisanal treats.',
      image: IMG.hampers,
      icon: 'Package',
      displayOrder: 8,
      isFeatured: true,
    },
    {
      name: 'Customized Gifts',
      slug: 'customized-gifts',
      description: 'Build-your-own curated experiences with names, milestone dates & handwritten note cards.',
      image: IMG.leatherSet,
      icon: 'Wand2',
      displayOrder: 9,
      isFeatured: false,
    },
    {
      name: 'Premium Gift Collections',
      slug: 'premium-gift-collections',
      description: 'Signature limited-edition trunks crafted for landmark celebrations & discerning connoisseurs.',
      image: IMG.heroMain,
      icon: 'Gem',
      displayOrder: 10,
      isFeatured: true,
    },
  ];

  const categories = await Category.insertMany(categoryDefs);
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  // 4. Products (12 rich Arihant luxury gifting SKUs)
  const productDefs = [
    {
      name: 'The Sovereign Executive Desk Set',
      slug: 'sovereign-executive-desk-set',
      sku: 'ARI-CORP-101',
      category: catBySlug['corporate-gifts'],
      collections: ['bestseller', 'luxury', 'corporate', 'personalized'],
      shortDescription: 'Full-grain tan leather journal, matte brass rollerball pen & cardholder in a forest-green keepsake box.',
      description:
        'Designed for leaders, mentors, and milestone promotions, The Sovereign Executive Desk Set pairs tactile full-grain vegan/tan leather essentials with a weighted brushed-brass rollerball pen. Presented inside Arihant’s suede-lined emerald presentation box with optional blind-debossed initials.',
      highlights: [
        'Blind-debossed monogram personalization available',
        'Weighted solid brass pen with smooth German ink refill',
        'Ivory suede-lined rigid keepsake box with gold clasps',
        'Ideal for CXO gifting, work anniversaries & onboarding',
      ],
      contentsIncluded: [
        'A5 stitched tan leather journal (192 ivory GSM pages)',
        'Brushed brass rollerball pen',
        'Slim 4-slot leather cardholder',
        'Signature emerald presentation box & greeting card',
      ],
      price: 3499,
      compareAtPrice: 4499,
      costPrice: 1750,
      gstRate: 18,
      stock: 42,
      images: [
        { url: IMG.leatherSet, alt: 'The Sovereign Executive Desk Set open presentation box' },
        { url: IMG.heroCorporate, alt: 'Executive desk gifting collection flatlay' },
      ],
      variants: [
        { label: 'Classic Cognac Tan', sku: 'ARI-CORP-101-TAN', price: 3499, compareAtPrice: 4499, stock: 24, colorHex: '#9A633C' },
        { label: 'Forest Emerald', sku: 'ARI-CORP-101-EMR', price: 3699, compareAtPrice: 4699, stock: 12, colorHex: '#1B3B2E' },
        { label: 'Obsidian Noir', sku: 'ARI-CORP-101-BLK', price: 3599, compareAtPrice: 4599, stock: 6, colorHex: '#1F1F1F' },
      ],
      customizationOptions: [
        {
          id: 'monogram',
          label: 'Monogram / Name for Embossing',
          type: 'text',
          required: false,
          placeholder: 'e.g. A.K. or Aarav',
          maxLength: 18,
          extraPrice: 199,
        },
        {
          id: 'foil_finish',
          label: 'Embossing Finish',
          type: 'select',
          required: false,
          options: ['Antique Gold Foil', 'Blind Deboss (No Foil)', 'Matte Silver Foil'],
          extraPrice: 0,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['leather', 'executive', 'monogram', 'pen', 'journal', 'corporate'],
      occasions: ['corporate', 'birthday', 'promotion', 'farewell'],
      isFeatured: true,
      isBestseller: true,
      averageRating: 4.9,
      reviewCount: 48,
      soldCount: 164,
    },
    {
      name: 'Royal Utsav Brass & Dry Fruit Hamper',
      slug: 'royal-utsav-brass-dry-fruit-hamper',
      sku: 'ARI-FEST-201',
      category: catBySlug['festival-gifts'],
      collections: ['bestseller', 'festival', 'luxury', 'wedding'],
      shortDescription: 'Emerald brocade box featuring hammered brass diyas, saffron-roasted nuts & Kashmiri kahwa accents.',
      description:
        'An heirloom celebration of warmth and abundance. Wrapped in shimmering emerald-and-gold brocade silk, the Royal Utsav Hamper brings together hand-hammered Moradabad brass diyas and three airtight glass jars brimming with roasted California almonds, whole cashews, and Iranian pistachios.',
      highlights: [
        'Reusable emerald-gold brocade heirloom box',
        'Artisan hand-hammered pure brass diya pair',
        'Small-batch slow-roasted dry fruits in gold-lid glass jars',
        'Complimentary festive wax-sealed card',
      ],
      contentsIncluded: [
        '2 Hand-hammered brass lotus diyas',
        'Roasted Himalayan Almond Jar (150g)',
        'Spiced Cashew Jar (150g)',
        'Salted Pistachio Jar (150g)',
        'Infused Kashmiri Saffron vial (1g)',
      ],
      price: 2899,
      compareAtPrice: 3699,
      costPrice: 1400,
      gstRate: 12,
      stock: 65,
      images: [
        { url: IMG.festival, alt: 'Royal Utsav Brass and Dry Fruit Diwali Hamper' },
        { url: IMG.heroWedding, alt: 'Festive royal gifting flatlay' },
      ],
      variants: [
        { label: 'Classic Trio (3 Jars + 2 Diyas)', sku: 'ARI-FEST-201-CLS', price: 2899, compareAtPrice: 3699, stock: 40 },
        { label: 'Grand Royal (3 Jars + 4 Diyas + Saffron)', sku: 'ARI-FEST-201-GRD', price: 3999, compareAtPrice: 4999, stock: 25 },
      ],
      customizationOptions: [
        {
          id: 'sender_band',
          label: 'Custom Ribbon Name / Family Name',
          type: 'text',
          required: false,
          placeholder: 'e.g. From The Sharma Family',
          maxLength: 32,
          extraPrice: 149,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['diwali', 'festival', 'dry fruits', 'brass diya', 'hamper'],
      occasions: ['diwali', 'wedding', 'housewarming', 'corporate'],
      isFeatured: true,
      isBestseller: true,
      isNewArrival: true,
      averageRating: 4.8,
      reviewCount: 73,
      soldCount: 289,
    },
    {
      name: 'The Atelier Artisanal Gourmet Basket',
      slug: 'atelier-artisanal-gourmet-basket',
      sku: 'ARI-HMP-301',
      category: catBySlug['gift-hampers'],
      collections: ['bestseller', 'luxury', 'featured'],
      shortDescription: 'Handwoven seagrass hamper packed with raw wildflower honey, gold-flecked dark chocolate, tea & soy candle.',
      description:
        'A lavish sensory journey woven into a reusable seagrass basket. Ideal for birthdays, housewarmings, and heartfelt thank-you notes, this curated hamper celebrates slow mornings and indulgent evenings with small-batch pantry treasures.',
      highlights: [
        'Handwoven natural seagrass keepsake basket',
        'Single-origin Darjeeling tea in emerald brass canister',
        'Pure raw wildflower honey & artisan couverture chocolates',
        'Hand-poured vanilla & sandalwood soy candle',
      ],
      contentsIncluded: [
        'Raw Wildflower Honey (250g)',
        '2 Gold-Flecked 70% Dark Chocolate Bars',
        'Emerald Brass-Lid Loose Leaf Tea Tin (100g)',
        'Botanical Ivory Soy Candle (180g)',
        'Pressed ivory linen napkin & dried floral sprig',
      ],
      price: 3999,
      compareAtPrice: 4999,
      costPrice: 1900,
      gstRate: 12,
      stock: 28,
      images: [
        { url: IMG.hampers, alt: 'The Atelier Artisanal Gourmet Basket' },
        { url: IMG.heroMain, alt: 'Luxury ivory and emerald gift boxes' },
      ],
      variants: [
        { label: 'Signature Hamper', sku: 'ARI-HMP-301-SIG', price: 3999, compareAtPrice: 4999, stock: 20 },
        { label: 'Grand Celebration (Add Sparkling Cider)', sku: 'ARI-HMP-301-GRD', price: 4899, compareAtPrice: 5999, stock: 8 },
      ],
      customizationOptions: [
        {
          id: 'tag_name',
          label: 'Calligraphy Name Tag',
          type: 'text',
          required: false,
          placeholder: 'Recipient name for hand-lettered tag',
          maxLength: 28,
          extraPrice: 99,
        },
        {
          id: 'occasion_note',
          label: 'Occasion Theme',
          type: 'select',
          required: false,
          options: ['Birthday', 'Anniversary', 'Housewarming', 'Congratulations', 'Thank You'],
          extraPrice: 0,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['hamper', 'gourmet', 'chocolate', 'tea', 'honey', 'candle'],
      occasions: ['birthday', 'anniversary', 'housewarming', 'thank you'],
      isFeatured: true,
      isBestseller: true,
      averageRating: 5.0,
      reviewCount: 39,
      soldCount: 142,
    },
    {
      name: 'Maharani Heirloom Wedding Trousseau Box',
      slug: 'maharani-heirloom-wedding-trousseau-box',
      sku: 'ARI-WED-401',
      category: catBySlug['wedding-gifts'],
      collections: ['luxury', 'wedding', 'featured'],
      shortDescription: 'Ornate brass keepsake casket paired with ivory silk scarf, gold-rimmed candle & saffron pralines.',
      description:
        'Created to mark sacred beginnings and unforgettable unions. The Maharani Trousseau Box pairs a luminous ivory silk scarf with an ornate hammered brass trinket casket, a hand-poured gold-rimmed amber candle, and artisan saffron chocolate pralines.',
      highlights: [
        'Hand-finished heirloom brass keepsake box',
        'Pure mulberry-feel ivory silk scarf',
        'Gold-rimmed scented botanical candle',
        'Custom couple initials & wedding date card',
      ],
      contentsIncluded: [
        'Ornate brass heirloom box',
        'Ivory silk scarf with emerald ribbon',
        'Gold-rimmed amber & rose candle',
        'Box of 9 saffron artisanal chocolates',
      ],
      price: 5499,
      compareAtPrice: 6999,
      costPrice: 2800,
      gstRate: 12,
      stock: 18,
      images: [
        { url: IMG.heroWedding, alt: 'Maharani Heirloom Wedding Trousseau Box' },
        { url: IMG.festival, alt: 'Brass festive accents' },
      ],
      variants: [
        { label: 'Ivory & Antique Gold', sku: 'ARI-WED-401-IVG', price: 5499, compareAtPrice: 6999, stock: 12 },
        { label: 'Emerald & Antique Gold', sku: 'ARI-WED-401-EMG', price: 5799, compareAtPrice: 7299, stock: 6 },
      ],
      customizationOptions: [
        {
          id: 'couple_names',
          label: 'Couple Names / Monogram',
          type: 'text',
          required: false,
          placeholder: 'e.g. Riya & Kabir',
          maxLength: 30,
          extraPrice: 249,
        },
        {
          id: 'wedding_date',
          label: 'Milestone Date',
          type: 'date',
          required: false,
          extraPrice: 0,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['wedding', 'trousseau', 'couple', 'brass', 'silk', 'luxury'],
      occasions: ['wedding', 'anniversary', 'engagement'],
      isFeatured: true,
      isNewArrival: true,
      averageRating: 4.9,
      reviewCount: 27,
      soldCount: 84,
    },
    {
      name: 'Maison Arihant Signature Celebration Duo',
      slug: 'maison-arihant-signature-celebration-duo',
      sku: 'ARI-PREM-501',
      category: catBySlug['premium-gift-collections'],
      collections: ['luxury', 'featured', 'bestseller'],
      shortDescription: 'Architectural rigid ivory & emerald boxes paired with crystal decanter styling and wax-sealed keepsakes.',
      description:
        'Our flagship house edition embodies the soul of Arihant gifting. Two stacked architectural gift boxes house curated home fragrances, fine tea accessories, artisanal confections, and preserved eucalyptus — finished with antique gold silk satin ribbons and a stamped wax seal.',
      highlights: [
        'Double-tier luxury keepsake box architecture',
        'Custom stamped wax seal monogram option',
        'Hand-curated small-batch Indian artisanal selection',
        'Complimentary white-glove gift presentation',
      ],
      contentsIncluded: [
        'Crystal-cut glass vessel set',
        'Artisan soy wax candle (220g)',
        'Single-origin loose leaf tea & brass infuser',
        'Box of gourmet butter shortbread & dark truffles',
        'Dried eucalyptus bouquet & wax-sealed card',
      ],
      price: 6999,
      compareAtPrice: 8499,
      costPrice: 3400,
      gstRate: 18,
      stock: 15,
      images: [
        { url: IMG.heroMain, alt: 'Maison Arihant Signature Celebration Duo' },
        { url: IMG.hampers, alt: 'Curated gourmet contents' },
      ],
      variants: [
        { label: 'Two-Tier Signature Edition', sku: 'ARI-PREM-501-2T', price: 6999, compareAtPrice: 8499, stock: 15 },
      ],
      customizationOptions: [
        {
          id: 'wax_initials',
          label: 'Wax Seal Initials (1–2 letters)',
          type: 'text',
          required: false,
          placeholder: 'e.g. AR',
          maxLength: 3,
          extraPrice: 150,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['luxury', 'signature', 'crystal', 'milestone', 'premium'],
      occasions: ['anniversary', 'wedding', 'corporate', 'housewarming'],
      isFeatured: true,
      isBestseller: true,
      averageRating: 5.0,
      reviewCount: 19,
      soldCount: 62,
    },
    {
      name: 'Birthday Bliss Velvet Treat Box',
      slug: 'birthday-bliss-velvet-treat-box',
      sku: 'ARI-BDY-601',
      category: catBySlug['birthday-gifts'],
      collections: ['bestseller', 'new-arrival'],
      shortDescription: 'Festive birthday curation with dark chocolate truffles, scented candle, artisanal honey & celebratory card.',
      description:
        'Make their birthday unboxing genuinely memorable. Packed with indulgent couverture chocolates, a soothing botanical candle, specialty gourmet preserves, and a hand-calligraphed birthday greeting card.',
      highlights: [
        'Ready-to-gift celebratory presentation',
        'Curated for both him and her',
        'Includes custom printed birthday message card',
      ],
      contentsIncluded: [
        'Artisan dark & pistachio chocolate box',
        'Warm vanilla bean scented candle',
        'Spiced honey jar & wooden dipper',
        'Birthday wax-sealed greeting card',
      ],
      price: 1899,
      compareAtPrice: 2399,
      costPrice: 880,
      gstRate: 12,
      stock: 54,
      images: [
        { url: IMG.hampers, alt: 'Birthday Bliss Velvet Treat Box' },
        { url: IMG.heroMain, alt: 'Signature birthday ribboned box' },
      ],
      variants: [
        { label: 'Classic Birthday Box', sku: 'ARI-BDY-601-CLS', price: 1899, compareAtPrice: 2399, stock: 34 },
        { label: 'Deluxe (+ Monogram Mug)', sku: 'ARI-BDY-601-DLX', price: 2499, compareAtPrice: 3099, stock: 20 },
      ],
      customizationOptions: [
        {
          id: 'birthday_name',
          label: 'Recipient First Name',
          type: 'text',
          required: false,
          placeholder: 'e.g. Ananya',
          maxLength: 24,
          extraPrice: 0,
        },
        {
          id: 'milestone_age',
          label: 'Turning Age / Milestone (Optional)',
          type: 'text',
          required: false,
          placeholder: 'e.g. Happy 30th!',
          maxLength: 20,
          extraPrice: 0,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['birthday', 'candle', 'chocolate', 'under-2000'],
      occasions: ['birthday'],
      isFeatured: true,
      isBestseller: false,
      isNewArrival: true,
      averageRating: 4.7,
      reviewCount: 61,
      soldCount: 215,
    },
    {
      name: 'Forever Yours Anniversary Keepsake Box',
      slug: 'forever-yours-anniversary-keepsake-box',
      sku: 'ARI-ANN-701',
      category: catBySlug['anniversary-gifts'],
      collections: ['luxury', 'wedding'],
      shortDescription: 'Romantic brass-trimmed keepsake chest with scented rose candle, silk scarf & saffron truffles.',
      description:
        'Celebrate another luminous year together with soft candlelight, heirloom brass accents, and decadent saffron pralines designed for quiet evenings of reflection and gratitude.',
      highlights: [
        'Custom engraved anniversary milestone tag',
        'Long-burning rose & amber soy candle (45+ hrs)',
        'Heirloom brass keepsake box for memories & letters',
      ],
      contentsIncluded: [
        'Engraved brass keepsake box',
        'Rose & oud gold-rimmed candle',
        'Ivory silk accessory scarf',
        'Box of gourmet saffron chocolates',
      ],
      price: 3299,
      compareAtPrice: 4199,
      costPrice: 1550,
      gstRate: 12,
      stock: 22,
      images: [
        { url: IMG.heroWedding, alt: 'Forever Yours Anniversary Keepsake Box' },
      ],
      customizationOptions: [
        {
          id: 'anniv_names',
          label: 'Couple Names',
          type: 'text',
          required: false,
          placeholder: 'e.g. Dev & Tara',
          maxLength: 30,
          extraPrice: 199,
        },
        {
          id: 'anniv_year',
          label: 'Years Together / Date',
          type: 'text',
          required: false,
          placeholder: 'e.g. 5th Anniversary · 12 Dec',
          maxLength: 28,
          extraPrice: 0,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['anniversary', 'romantic', 'couple', 'personalized'],
      occasions: ['anniversary', 'valentines'],
      isFeatured: false,
      isBestseller: true,
      averageRating: 4.9,
      reviewCount: 34,
      soldCount: 118,
    },
    {
      name: 'Bespoke Monogrammed Travel & Desk Duo',
      slug: 'bespoke-monogrammed-travel-desk-duo',
      sku: 'ARI-PER-801',
      category: catBySlug['personalized-gifts'],
      collections: ['personalized', 'new-arrival'],
      shortDescription: 'Personalized full-grain leather journal & cardholder combo tailored with your name in antique gold foil.',
      description:
        'A thoughtful everyday companion engraved exclusively for its owner. Crafted from supple tan leatherette with antique brass fittings, ideal for frequent flyers, creatives, and graduates.',
      highlights: [
        'Precision hot-foil monogramming in Pune studio',
        'Gift-ready forest-green magnetic rigid box',
        'Fast 48-hour personalization turnaround',
      ],
      contentsIncluded: [
        'Personalized leather journal',
        'Matching slim leather cardholder',
        'Brushed brass signature pen',
      ],
      price: 2299,
      compareAtPrice: 2999,
      costPrice: 1050,
      gstRate: 18,
      stock: 38,
      images: [
        { url: IMG.leatherSet, alt: 'Bespoke Monogrammed Travel and Desk Duo' },
      ],
      customizationOptions: [
        {
          id: 'custom_name',
          label: 'Name / Initials to Personalize (Required)',
          type: 'text',
          required: true,
          placeholder: 'e.g. VIKRAM or V.S.',
          maxLength: 20,
          extraPrice: 0,
        },
        {
          id: 'font_style',
          label: 'Typography Style',
          type: 'select',
          required: false,
          options: ['Classic Serif Caps', 'Modern Minimal Sans', 'Italic Script'],
          extraPrice: 0,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['personalized', 'monogram', 'custom', 'leather', 'travel'],
      occasions: ['birthday', 'corporate', 'graduation', 'farewell'],
      isFeatured: true,
      isNewArrival: true,
      averageRating: 4.8,
      reviewCount: 44,
      soldCount: 156,
    },
    {
      name: 'Executive Client Appreciation Vault',
      slug: 'executive-client-appreciation-vault',
      sku: 'ARI-CORP-102',
      category: catBySlug['corporate-gifts'],
      collections: ['corporate', 'luxury'],
      shortDescription: 'Curated walnut-inspired corporate kit with brushed gold tumbler, gourmet coffee tin, journal & engraved pen.',
      description:
        'Built specifically for corporate milestones, partner onboarding, and annual summits. Volume logo debossing and custom printed CEO greeting sleeves available for orders of 15+ units.',
      highlights: [
        'Supports custom company logo branding on bulk orders',
        'Double-wall insulated matte gold travel tumbler',
        'Artisan single-estate Indian roast tin',
      ],
      contentsIncluded: [
        'Brushed gold insulated tumbler (350ml)',
        'Single-estate dark roast coffee tin',
        'Linen-bound monogram notebook',
        'Engraved brass pen',
        'Forest-green magnetic corporate box',
      ],
      price: 4299,
      compareAtPrice: 5299,
      costPrice: 2150,
      gstRate: 18,
      stock: 50,
      images: [
        { url: IMG.heroCorporate, alt: 'Executive Client Appreciation Vault' },
        { url: IMG.leatherSet, alt: 'Journal and brass pen closeup' },
      ],
      customizationOptions: [
        {
          id: 'company_logo',
          label: 'Company Name / Recipient Initials',
          type: 'text',
          required: false,
          placeholder: 'Optional engraving note',
          maxLength: 30,
          extraPrice: 199,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['corporate', 'bulk', 'tumbler', 'coffee', 'client gift'],
      occasions: ['corporate', 'diwali', 'onboarding'],
      isFeatured: false,
      isBestseller: false,
      averageRating: 4.9,
      reviewCount: 22,
      soldCount: 95,
    },
    {
      name: 'Solstice Home Sanctuary Gift Set',
      slug: 'solstice-home-sanctuary-gift-set',
      sku: 'ARI-DEC-901',
      category: catBySlug['home-decor-gifts'],
      collections: ['new-arrival', 'featured'],
      shortDescription: 'Architectural home gifting set with ivory candles, brass accents, dried eucalyptus & glass vessel.',
      description:
        'Transform any living space into a calm, sunlit sanctuary. Thoughtfully curated for housewarmings, new studios, and design lovers who appreciate tactile natural materials and warm brass tones.',
      highlights: [
        'Timeless neutral palette suits any interior aesthetic',
        'Hand-poured botanical soy candle & crystal vessel',
        'Wrapped in Arihant ivory rigid box with silk ribbon',
      ],
      contentsIncluded: [
        'Hand-poured botanical soy candle',
        'Cut-glass decorative decanter',
        'Preserved eucalyptus bundle',
        'Wax-sealed housewarming blessing card',
      ],
      price: 2999,
      compareAtPrice: 3799,
      costPrice: 1450,
      gstRate: 12,
      stock: 4, // Low stock to highlight admin alert!
      images: [
        { url: IMG.heroMain, alt: 'Solstice Home Sanctuary Gift Set' },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: false,
      tags: ['home decor', 'housewarming', 'candle', 'minimalist'],
      occasions: ['housewarming', 'wedding', 'anniversary'],
      isFeatured: false,
      isNewArrival: true,
      averageRating: 4.8,
      reviewCount: 16,
      soldCount: 51,
    },
    {
      name: 'Build-Your-Own Custom Blessing Box',
      slug: 'build-your-own-custom-blessing-box',
      sku: 'ARI-CUS-950',
      category: catBySlug['customized-gifts'],
      collections: ['personalized', 'new-arrival'],
      shortDescription: 'Tailor every detail — pick your ribbon tone, engraved message, milestone date & keepsake theme.',
      description:
        'When nothing off-the-shelf feels quite right, our bespoke blessing box puts you in the curator’s chair. Select your preferred keepsake palette, provide personal inscriptions, and our studio hand-assembles your one-of-a-kind box.',
      highlights: [
        'Hand-assembled individually at Arihant Pune studio',
        'Choice of antique gold, forest emerald, or ivory satin ribbon',
        'Includes photo-quality printed note & dried botanicals',
      ],
      contentsIncluded: [
        'Signature Arihant rigid keepsake box',
        'Artisan soy candle',
        'Gourmet dark chocolate bar',
        'Brass keepsake token or tea tin',
        'Personalized keepsake greeting card',
      ],
      price: 2599,
      compareAtPrice: 3199,
      costPrice: 1200,
      gstRate: 12,
      stock: 30,
      images: [
        { url: IMG.hampers, alt: 'Build Your Own Custom Blessing Box' },
        { url: IMG.leatherSet, alt: 'Personalization options preview' },
      ],
      customizationOptions: [
        {
          id: 'recipient_name',
          label: 'Name for Box Lid Card',
          type: 'text',
          required: true,
          placeholder: 'e.g. Priya Deshmukh',
          maxLength: 30,
          extraPrice: 0,
        },
        {
          id: 'ribbon_color',
          label: 'Satin Ribbon Color',
          type: 'select',
          required: true,
          options: ['Antique Champagne Gold', 'Deep Forest Emerald', 'Warm Ivory Silk', 'Muted Terracotta Rose'],
          extraPrice: 0,
        },
        {
          id: 'special_instructions',
          label: 'Curator Instructions / Dietary Notes',
          type: 'textarea',
          required: false,
          placeholder: 'e.g. Eggless / sugar-free preference, preferred fragrance note...',
          maxLength: 180,
          extraPrice: 0,
        },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: true,
      tags: ['customized', 'bespoke', 'build your own', 'personalized'],
      occasions: ['birthday', 'anniversary', 'wedding', 'thank you'],
      isFeatured: true,
      isNewArrival: true,
      averageRating: 4.9,
      reviewCount: 31,
      soldCount: 109,
    },
    {
      name: 'Festive Brass Diya & Dry Fruit Duo',
      slug: 'festive-brass-diya-dry-fruit-duo',
      sku: 'ARI-FEST-202',
      category: catBySlug['festival-gifts'],
      collections: ['festival', 'bestseller'],
      shortDescription: 'Compact festive luxury gift box with two artisan brass diyas and premium roasted almond & pistachio jars.',
      description:
        'A luminous yet accessible festive gift perfect for friends, neighbors, and bulk team celebrations across India during Diwali, Ganesh Chaturthi, and Raksha Bandhan.',
      highlights: [
        'Affordable luxury under ₹1,500',
        'Pan-India safe festive dispatch packaging',
        'Bulk corporate pricing available from 25+ boxes',
      ],
      contentsIncluded: [
        '2 Artisan brass diya lamps',
        'Roasted Almond glass jar (100g)',
        'Roasted Pistachio glass jar (100g)',
        'Festive greeting sleeve',
      ],
      price: 1499,
      compareAtPrice: 1899,
      costPrice: 700,
      gstRate: 12,
      stock: 3, // Low stock alert demo
      images: [
        { url: IMG.festival, alt: 'Festive Brass Diya and Dry Fruit Duo' },
      ],
      giftPackagingOptions: defaultGiftPackaging,
      allowGiftMessage: true,
      isCustomizable: false,
      tags: ['diwali', 'under-1500', 'brass', 'dry fruit', 'festive'],
      occasions: ['diwali', 'rakhi', 'corporate'],
      isFeatured: false,
      isBestseller: true,
      averageRating: 4.8,
      reviewCount: 58,
      soldCount: 310,
    },
  ];

  const products = await Product.insertMany(productDefs);

  // 5. Reviews
  await Review.insertMany([
    {
      product: products[0]._id,
      user: demoCustomer._id,
      authorName: 'Meera Kulkarni',
      rating: 5,
      title: 'Unboxing felt truly five-star',
      comment: 'Ordered this with gold foil initials for my husband’s promotion. The leather quality, wax seal, and rigid emerald box blew everyone away.',
      occasion: 'Promotion',
      isVerifiedPurchase: true,
    },
    {
      product: products[1]._id,
      authorName: 'Siddharth Joshi',
      rating: 5,
      title: 'Our clients asked where we sourced these!',
      comment: 'We ordered 40 hampers for Diwali client gifting. Every single glass jar and brass diya arrived spotless in Pune and Bengaluru.',
      occasion: 'Diwali Corporate',
      isVerifiedPurchase: true,
    },
    {
      product: products[2]._id,
      authorName: 'Anjali Menon',
      rating: 5,
      title: 'Worth every rupee',
      comment: 'The calligraphy name tag and honey jar felt so thoughtful. It genuinely looked straight out of a luxury editorial magazine.',
      occasion: 'Housewarming',
      isVerifiedPurchase: true,
    },
  ]);

  // 6. Banners
  await Banner.insertMany([
    {
      eyebrow: 'Signature Gifting House · Est. India',
      title: 'Gifts That Become\nTimeless Keepsakes',
      subtitle: 'Curated luxury hampers, personalized leatherware & heirloom brassware — wrapped by hand and delivered across India.',
      image: IMG.heroMain,
      ctaText: 'Explore Collections',
      ctaLink: '/shop',
      secondaryCtaText: 'Personalize a Gift',
      secondaryCtaLink: '/shop?customizable=true',
      placement: 'hero',
      displayOrder: 1,
      isActive: true,
    },
    {
      eyebrow: 'Weddings & Anniversaries',
      title: 'Royal Trousseau &\nCelebration Editions',
      subtitle: 'Hand-finished brass caskets, ivory silk & saffron confections customized with couple monograms and milestone dates.',
      image: IMG.heroWedding,
      ctaText: 'Shop Wedding Gifts',
      ctaLink: '/shop?category=wedding-gifts',
      secondaryCtaText: 'Bulk Inquiry',
      secondaryCtaLink: '/contact?type=wedding_bulk',
      placement: 'hero',
      displayOrder: 2,
      isActive: true,
    },
    {
      eyebrow: 'Executive & Corporate Concierge',
      title: 'Leave a Lasting\nImpression at Work',
      subtitle: 'Bespoke desk vaults, logo-embossed leather journals & festive hampers crafted for clients, leadership, and teams.',
      image: IMG.heroCorporate,
      ctaText: 'Corporate Gifting',
      ctaLink: '/shop?category=corporate-gifts',
      secondaryCtaText: 'Request a Quote',
      secondaryCtaLink: '/contact?type=corporate_gifting',
      placement: 'hero',
      displayOrder: 3,
      isActive: true,
    },
    {
      eyebrow: 'Bespoke Service',
      title: 'The Art of Thoughtful Personalization',
      subtitle: 'Add embossed monograms, custom wax seals, silk ribbons, and hand-lettered notes to any eligible gift.',
      image: IMG.leatherSet,
      ctaText: 'Shop Personalized',
      ctaLink: '/shop?category=personalized-gifts',
      placement: 'mid_promo',
      displayOrder: 1,
      isActive: true,
    },
  ]);

  // 7. Blog Articles
  await BlogPost.insertMany([
    {
      title: 'The Art of Choosing a Truly Unforgettable Luxury Gift',
      slug: 'art-of-choosing-unforgettable-luxury-gift',
      excerpt: 'Why thoughtful personalization, tactile packaging, and sensory storytelling matter more than price tags alone.',
      coverImage: IMG.heroMain,
      author: 'Arihant Editorial Team',
      category: 'Gifting Guides',
      tags: ['luxury', 'personalization', 'etiquette'],
      readTimeMinutes: 4,
      isPublished: true,
      content: `A truly memorable gift is never just an object — it is a pause in someone’s busy week that says, *“I noticed, I remembered, and I chose this for you.”*

### 1. Start With a Daily Ritual
The finest gifts slip effortlessly into a person’s favorite rituals: morning Darjeeling tea in a brass-lidded tin, an evening soy candle that softens the living room, or a supple leather journal waiting on a walnut desk.

### 2. Layer Texture and Presentation
Half the emotion of gifting happens during the unboxing. Rigid keepsake boxes, silk satin ribbons, dried botanicals, and a wax-sealed note invite the recipient to slow down and savor the moment.

### 3. Add an Unmistakably Personal Mark
Blind-debossed initials, a milestone wedding date, or a short heartfelt paragraph on textured cotton cardstock transforms even a classic gift into an heirloom keepsake kept for years.

Explore Arihant’s curated personalized collections to craft your next unforgettable gesture.`,
    },
    {
      title: 'Corporate Gifting Etiquette: Elevating Client & Team Relationships',
      slug: 'corporate-gifting-etiquette-india',
      excerpt: 'A modern playbook for choosing tasteful executive gifts, subtle branding, and memorable festive hampers.',
      coverImage: IMG.heroCorporate,
      author: 'Arihant Concierge',
      category: 'Corporate',
      tags: ['corporate', 'clients', 'diwali'],
      readTimeMinutes: 5,
      isPublished: true,
      content: `Thoughtful corporate gifting is one of the highest-impact ways to deepen client trust and make employees feel genuinely valued.

### Subtle Branding Wins Every Time
Rather than oversized logos, opt for discreet blind-debossing on leather journals, engraved brass accents, or custom monogrammed sleeve bands that keep the gift elegant and genuinely usable.

### Balance Utility With Delight
Pair heirloom desk tools — pens, insulated tumblers, stitched notebooks — with a gourmet touch like single-estate coffee or saffron chocolates to spark an immediate emotional connection.

### Plan Early for Festive Seasons
For Diwali, annual offsites, and milestone onboarding cohorts, finalizing quantities 3–4 weeks early unlocks custom box colors, personalized recipient cards, and stress-free pan-India delivery.

Reach out to our concierge via the Contact page for tailored volume quotations.`,
    },
    {
      title: 'A Guide to Royal Indian Wedding & Festive Hampers',
      slug: 'royal-indian-wedding-festive-hampers',
      excerpt: 'From brass diya suites to silk-wrapped trousseau caskets — timeless ideas for celebrating family milestones.',
      coverImage: IMG.festival,
      author: 'Arihant Editorial Team',
      category: 'Celebrations',
      tags: ['wedding', 'diwali', 'hampers'],
      readTimeMinutes: 4,
      isPublished: true,
      content: `Indian celebrations are rich with color, fragrance, aroma, and hospitality. The gifts you share should echo that same generosity and warmth.

### Choose Reusable Heirloom Packaging
Instead of disposable baskets, favor brocade-wrapped keepsake chests, woven seagrass hampers, and hammered brass boxes that recipients treasure long after the festivities conclude.

### Pair Tradition With Contemporary Taste
Combine classic festive staples — brass diyas, roasted almonds, saffron, and silk — with refined modern notes such as minimalist scented candles and single-origin teas.

### Include a Family Blessing Card
A custom printed card signed with both families’ names brings a warm, gracious finish to every hamper.`,
    },
  ]);

  // 8. Gallery
  await GalleryItem.insertMany([
    {
      title: 'Signature Ivory & Emerald Keepsake Stack',
      caption: 'Rigid boxes finished with antique gold silk satin ribbons & wax seals.',
      image: IMG.heroMain,
      category: 'Unboxing',
      productLink: '/product/maison-arihant-signature-celebration-duo',
      isFeatured: true,
      displayOrder: 1,
    },
    {
      title: 'Royal Wedding Trousseau Flatlay',
      caption: 'Custom brass keepsake caskets & silk scarves for wedding celebrations.',
      image: IMG.heroWedding,
      category: 'Weddings',
      productLink: '/product/maharani-heirloom-wedding-trousseau-box',
      isFeatured: true,
      displayOrder: 2,
    },
    {
      title: 'Executive Corporate Desk Vault',
      caption: 'Blind-debossed linen journals, brass pens & gourmet roasts.',
      image: IMG.heroCorporate,
      category: 'Corporate',
      productLink: '/product/executive-client-appreciation-vault',
      isFeatured: true,
      displayOrder: 3,
    },
    {
      title: 'Brocade Diwali Dry Fruit Suite',
      caption: 'Hand-hammered brass diyas paired with saffron-spiced roasted nuts.',
      image: IMG.festival,
      category: 'Festivals',
      productLink: '/product/royal-utsav-brass-dry-fruit-hamper',
      isFeatured: true,
      displayOrder: 4,
    },
    {
      title: 'Handwoven Artisanal Gourmet Basket',
      caption: 'Small-batch honey, gold-flecked dark chocolate & Darjeeling tea.',
      image: IMG.hampers,
      category: 'Hampers',
      productLink: '/product/atelier-artisanal-gourmet-basket',
      isFeatured: true,
      displayOrder: 5,
    },
    {
      title: 'Monogrammed Tan Leather Desk Set',
      caption: 'Crafted individually with custom hot-foil initials at our studio.',
      image: IMG.leatherSet,
      category: 'Personalized',
      productLink: '/product/sovereign-executive-desk-set',
      isFeatured: true,
      displayOrder: 6,
    },
  ]);

  // 9. Coupons
  await Coupon.insertMany([
    {
      code: 'ARIHANT10',
      description: '10% off your first Arihant luxury gift order (max ₹600 off)',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 999,
      maxDiscountAmount: 600,
      usageLimit: 500,
      isActive: true,
    },
    {
      code: 'FESTIVE500',
      description: 'Flat ₹500 off orders above ₹3,499',
      discountType: 'fixed',
      discountValue: 500,
      minOrderAmount: 3499,
      usageLimit: 200,
      isActive: true,
    },
    {
      code: 'ROYAL15',
      description: '15% off grand wedding & celebration trunks above ₹5,000',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmount: 5000,
      maxDiscountAmount: 1500,
      usageLimit: 100,
      isActive: true,
    },
  ]);

  // 10. Sample Orders (so Admin Analytics, Manual Verification & Invoices shine immediately)
  const sampleDaysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  await Order.insertMany([
    {
      orderNumber: 'ARI-20261215-A101',
      invoiceNumber: 'ARI-INV/2026-27/1001',
      invoiceDate: sampleDaysAgo(6),
      user: demoCustomer._id,
      guestEmail: demoCustomer.email,
      guestPhone: demoCustomer.phone,
      items: [
        {
          product: products[0]._id,
          name: products[0].name,
          slug: products[0].slug,
          image: products[0].images[0].url,
          sku: products[0].sku,
          variantLabel: 'Classic Cognac Tan',
          quantity: 1,
          unitPrice: 3499,
          customizationData: { monogram: 'M.K.', foil_finish: 'Antique Gold Foil' },
          customizationPrice: 199,
          giftPackagingName: 'Royal Velvet Keepsake Wrap',
          packagingPrice: 199,
          giftMessage: 'So proud of everything you’ve accomplished!',
          lineTotal: 3897,
        },
      ],
      shippingAddress: {
        fullName: 'Meera Kulkarni',
        email: 'meera@example.com',
        phone: '+91 98765 43210',
        addressLine1: '402 Gulmohar Residency, Koregaon Park',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
      },
      subtotal: 3897,
      discountAmount: 390,
      couponCode: 'ARIHANT10',
      shippingCharge: 0,
      taxAmount: 535,
      totalAmount: 3507,
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      razorpayOrderId: 'order_sample_101',
      razorpayPaymentId: 'pay_sample_101',
      orderStatus: 'delivered',
      courierName: 'BlueDart Express',
      trackingNumber: 'BD784512963IN',
      statusHistory: [
        { status: 'confirmed', note: 'Online payment verified via Razorpay.', updatedBy: 'System', timestamp: sampleDaysAgo(6) },
        { status: 'personalizing', note: 'Gold foil embossing completed.', updatedBy: 'Arihant Admin', timestamp: sampleDaysAgo(5) },
        { status: 'shipped', note: 'Dispatched via BlueDart Express.', updatedBy: 'Arihant Admin', timestamp: sampleDaysAgo(4) },
        { status: 'delivered', note: 'Delivered safely to recipient.', updatedBy: 'BlueDart Express', timestamp: sampleDaysAgo(2) },
      ],
      createdAt: sampleDaysAgo(6),
    },
    {
      orderNumber: 'ARI-20261218-B204',
      invoiceNumber: 'ARI-INV/2026-27/1002',
      invoiceDate: sampleDaysAgo(3),
      isGuest: true,
      guestEmail: 'arjun.kapoor@example.com',
      guestPhone: '+91 99200 44556',
      items: [
        {
          product: products[1]._id,
          name: products[1].name,
          slug: products[1].slug,
          image: products[1].images[0].url,
          sku: products[1].sku,
          variantLabel: 'Grand Royal (3 Jars + 4 Diyas + Saffron)',
          quantity: 2,
          unitPrice: 3999,
          customizationData: { sender_band: 'With love, Kapoor Family' },
          customizationPrice: 149,
          giftPackagingName: 'Arihant Signature Ivory & Emerald Box',
          packagingPrice: 0,
          giftMessage: 'Wishing your home endless light and joy!',
          lineTotal: 8296,
        },
      ],
      shippingAddress: {
        fullName: 'Arjun Kapoor',
        email: 'arjun.kapoor@example.com',
        phone: '+91 99200 44556',
        addressLine1: '12B Sea Breeze Towers, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
      },
      subtotal: 8296,
      discountAmount: 500,
      couponCode: 'FESTIVE500',
      shippingCharge: 0,
      taxAmount: 835,
      totalAmount: 7796,
      paymentMethod: 'manual_upi',
      paymentStatus: 'verification_pending',
      manualPaymentReference: '435312894512',
      manualPaymentNote: 'Paid via Google Pay from ICICI account',
      manualPaymentSubmittedAt: sampleDaysAgo(3),
      orderStatus: 'pending',
      statusHistory: [
        { status: 'pending', note: 'Manual UPI payment submitted (Ref: 435312894512). Awaiting verification.', updatedBy: 'Customer', timestamp: sampleDaysAgo(3) },
      ],
      createdAt: sampleDaysAgo(3),
    },
    {
      orderNumber: 'ARI-20261220-C309',
      invoiceNumber: 'ARI-INV/2026-27/1003',
      invoiceDate: sampleDaysAgo(1),
      guestEmail: 'rohan@example.com',
      guestPhone: '+91 98111 22334',
      items: [
        {
          product: products[2]._id,
          name: products[2].name,
          slug: products[2].slug,
          image: products[2].images[0].url,
          sku: products[2].sku,
          quantity: 1,
          unitPrice: 3999,
          customizationData: { tag_name: 'Neha Sharma', occasion_note: 'Birthday' },
          customizationPrice: 99,
          giftPackagingName: 'Handcrafted Teak Presentation Crate',
          packagingPrice: 499,
          giftMessage: 'Happy Birthday Neha! Cheers to another bright year.',
          lineTotal: 4597,
        },
      ],
      shippingAddress: {
        fullName: 'Rohan Malhotra',
        email: 'rohan@example.com',
        phone: '+91 98111 22334',
        addressLine1: '88 DLF Phase 3, Cyber City Road',
        city: 'Gurugram',
        state: 'Haryana',
        pincode: '122002',
      },
      hidePriceOnSlip: true,
      subtotal: 4597,
      discountAmount: 0,
      shippingCharge: 249,
      codCharge: 59,
      taxAmount: 493,
      totalAmount: 4905,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      orderStatus: 'personalizing',
      statusHistory: [
        { status: 'confirmed', note: 'Order placed with Cash on Delivery.', updatedBy: 'Customer', timestamp: sampleDaysAgo(1) },
        { status: 'personalizing', note: 'Calligraphy name tag in progress.', updatedBy: 'Arihant Admin', timestamp: new Date() },
      ],
      createdAt: sampleDaysAgo(1),
    },
  ]);

  // 11. Sample Corporate & Wedding Inquiries
  await Inquiry.insertMany([
    {
      name: 'Kavita Rao',
      email: 'kavita.rao@verveconsulting.in',
      phone: '+91 98450 67890',
      company: 'Verve Consulting',
      type: 'corporate_gifting',
      occasion: 'Annual Leadership Summit',
      estimatedQuantity: '75 boxes',
      budgetRange: '₹3,000 – ₹4,500 per box',
      eventDate: '2027-01-28',
      message: 'Looking for executive desk sets with subtle debossed company logo and individual welcome cards delivered to Mumbai & Bengaluru offices.',
      status: 'new',
    },
    {
      name: 'Nikhil & Shreya Shah',
      email: 'nikhil.shah@example.com',
      phone: '+91 98250 11223',
      type: 'wedding_bulk',
      occasion: 'Destination Wedding Room Hampers',
      estimatedQuantity: '120 hampers',
      budgetRange: '₹1,800 – ₹2,500 per hamper',
      eventDate: '2027-02-14',
      message: 'Interested in custom ivory & gold boxes for wedding welcome hampers in Udaipur with saffron snacks, diyas, and personalized itinerary cards.',
      status: 'quoted',
    },
  ]);

  if (!silent) {
    console.log('[SEED] Arihant database seeded successfully!');
    console.log(`[SEED] Admin login -> Email: ${adminEmail} | Password: ${adminPassword}`);
  }
};

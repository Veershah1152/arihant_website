# Manual Settings Update Instructions

Since the database already has data, follow these steps to update the contact information:

## Option 1: Update via Admin Panel (Recommended)

1. **Open your browser** and go to: http://localhost:5173/admin

2. **Login with these credentials:**
   - Email: `admin@arihantgifts.com` (old email - still in database)
   - Password: `ChangeMe@Arihant2026`

3. **Navigate to Settings** (last item in the left sidebar)

4. **Update Brand & Contact Identity section:**
   - Store Name: `Arihant Jewellers Antiques And Metal Art`
   - GST Number: (leave empty or add if you have one)
   - Contact Email: `arihantjwels@gmail.com`
   - Phone: `+91 93734 99993`
   - WhatsApp Number: `919373499993`
   - Business Hours: `Open Daily · Closes 9:00 PM`

5. **Update Store Address:**
   ```
   Shop No. 1, Riddhi Park, Rajeev Gandhi Bhavan, Sharanpur Rd, Signal, Nashik, Maharashtra 422002
   ```

6. **Scroll down to "About & Legal Policies" section**

7. **Update "About Us Story":**
   ```
   Established in 1996, Arihant Jewellers Antiques And Metal Art has been a trusted name in Nashik for exquisite antique metal art, home decor, and custom jewellery craftsmanship.

   Located in Sharanpur, Nashik, our store specializes in handcrafted brass art, decorative metal pieces, and personalized jewellery. From traditional pooja items like gold-polish thalis and silver temples to modern home decor pieces including wall hangings, photo frames, and designer bowls, we bring together artistry and tradition.

   We accept custom orders for gold, silver, stones, and diamonds, offering both retail and wholesale services. Our collection includes festive items for Diwali and Navratri, unique gifting options, and professional gold and silver polishing services.

   At Arihant, we believe in preserving heritage while creating timeless pieces that become family heirlooms.
   ```

8. **Click "Save All Changes"** at the top of the page

9. **Refresh your website** - you should now see the updated information!

---

## Option 2: Clear Database and Re-seed

If you want to start fresh:

1. **Stop the servers** (Ctrl+C in both terminal windows)

2. **Open MongoDB Compass** or Atlas web interface

3. **Delete the `arihant_gifts` database** completely

4. **In terminal, run:**
   ```bash
   cd server
   npm run seed
   ```

5. **Start the servers again:**
   ```bash
   # Terminal 1
   npm run dev:server
   
   # Terminal 2  
   npm run dev:client
   ```

6. **New admin login:**
   - Email: `admin@arihantjwels.com`
   - Password: `ChangeMe@Arihant2026`

---

## Option 3: Update via MongoDB Compass

1. **Open MongoDB Compass**

2. **Connect to:** `mongodb+srv://arihantsilver:S6v5W4W6Wx7VXPmU@cluster0.ax9kmeh.mongodb.net/`

3. **Select database:** `arihant_gifts`

4. **Select collection:** `settings`

5. **Find the document** with `key: "site_settings"`

6. **Click Edit** and update these fields:
   - `storeName`: "Arihant Jewellers Antiques And Metal Art"
   - `email`: "arihantjwels@gmail.com"
   - `phone`: "+91 93734 99993"
   - `whatsappNumber`: "919373499993"
   - `address`: "Shop No. 1, Riddhi Park, Rajeev Gandhi Bhavan, Sharanpur Rd, Signal, Nashik, Maharashtra 422002"
   - `businessHours`: "Open Daily · Closes 9:00 PM"
   
7. **Add `socialLinks` field** (if not exists):
   ```json
   {
     "instagram": "https://www.instagram.com/arihantjwels/",
     "facebook": "https://www.facebook.com/arihant.jwels/"
   }
   ```

8. **Click Update**

9. **Refresh your website**

---

## Verification Steps

After updating, verify these pages:

### 1. Contact Page (http://localhost:5173/contact)
Should show:
- ✅ Phone: +91 93734 99993
- ✅ Email: arihantjwels@gmail.com
- ✅ Address: Nashik address
- ✅ Hours: Open Daily · Closes 9:00 PM

### 2. Footer (All pages)
Should show:
- ✅ Correct contact information
- ✅ Nashik address
- ✅ Social media links work

### 3. About Page (http://localhost:5173/about)
Should show:
- ✅ "Since 1996" badge
- ✅ Updated business story

---

## Troubleshooting

### If changes don't appear:
1. **Hard refresh** your browser: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. **Clear browser cache**
3. **Restart the development server:**
   ```bash
   # Stop with Ctrl+C, then restart
   npm run dev:server
   npm run dev:client
   ```

### If you can't login to admin:
- Use the old email: `admin@arihantgifts.com`
- After updating settings, you can create a new admin account with the new email

---

## Need Help?

If you're having issues, take a screenshot of:
1. The admin settings page
2. The contact page
3. Any error messages in the browser console (F12)

Then we can troubleshoot further!

# 🎯 Admin Panel Setup Instructions

## Current Status

✅ **Frontend code** - Updated with correct business information  
❌ **Database** - Still contains sample/fake data  

---

## 🚀 Step-by-Step Setup Process

### Step 1: Clear Sample Data (REQUIRED)

**Option A: Using the HTML Tool (Easiest)**

1. Make sure both servers are running:
   ```bash
   # Terminal 1
   npm run dev:server
   
   # Terminal 2
   npm run dev:client
   ```

2. Open `CLEAR_DATA.html` in your browser:
   - Double-click the file, OR
   - Right-click → Open with → Your browser

3. Click the red button: **"Clear All Sample Data & Update Settings"**

4. Confirm when prompted

5. Wait for success message ✅

**Option B: Using the Command (Alternative)**

```bash
cd server
npm run clear
```

**What this does:**
- ✅ Deletes ALL sample products
- ✅ Deletes ALL sample categories  
- ✅ Deletes ALL banners
- ✅ Deletes ALL blog posts
- ✅ Deletes ALL gallery items
- ✅ Deletes ALL orders
- ✅ Deletes ALL coupons
- ✅ Deletes ALL reviews
- ✅ Deletes ALL inquiries
- ✅ Updates settings with CORRECT business info

---

### Step 2: Login to Admin Panel

1. Open: **http://localhost:5173/admin**

2. Login with:
   ```
   Email: admin@arihantgifts.com
   Password: ChangeMe@Arihant2026
   ```

3. ✅ You should see a CLEAN admin panel with NO fake data!

---

### Step 3: Verify Settings

1. Click **"Settings"** in the left sidebar

2. Verify these are correct:
   - Store Name: Arihant Jewellers Antiques And Metal Art
   - Email: arihantjwels@gmail.com
   - Phone: +91 93734 99993
   - Address: Nashik location
   - Business Hours: Open Daily · Closes 9:00 PM

3. If anything is wrong, update it and click **"Save All Changes"**

---

### Step 4: Add Your Categories

1. Click **"Categories"** in left sidebar

2. Click **"+ New Category"** button

3. Add categories for your business:
   - **Jewellery** (Gold, Silver, Diamond)
   - **Antique Metal Art** (Brass items, decorative pieces)
   - **Home Decor** (Frames, bowls, wall hangings)
   - **Pooja Items** (Thalis, temples, diyas)
   - **Festive Collections** (Diwali, Navratri items)
   - **Personalized Gifts**

4. For each category:
   - Enter name
   - Add description
   - Upload image (optional)
   - Save

---

### Step 5: Add Your Products

1. Click **"Products"** in left sidebar

2. Click **"+ New Product"** button

3. Fill in product details:
   - Product name
   - Description
   - Category
   - Price
   - Stock quantity
   - Upload product images
   - Save

4. Repeat for all your products

---

### Step 6: Customize Homepage (Optional)

1. **Add Banners:**
   - Go to "Banners"
   - Click "+ New Banner"
   - Upload promotional images
   - Set link destinations

2. **Add Gallery:**
   - Go to "Gallery"
   - Click "+ Add Images"
   - Upload store/product photos

---

### Step 7: Verify Website

1. Open: **http://localhost:5173**

2. Check:
   - ✅ Contact page shows correct info
   - ✅ Footer shows correct info
   - ✅ About page has correct story
   - ✅ Products show YOUR products (not samples)
   - ✅ Categories show YOUR categories

---

## 📊 Admin Panel Features

### ✅ Working Features

1. **Overview Dashboard**
   - Revenue charts
   - Order statistics
   - Quick metrics

2. **Products Management**
   - Add/Edit/Delete products
   - Manage inventory
   - Product variants
   - Image uploads

3. **Categories**
   - Create categories
   - Organize products
   - Category images

4. **Orders**
   - View all orders
   - Update order status
   - Print invoices
   - Track shipments

5. **Customers**
   - View customer list
   - Customer details
   - Order history

6. **Inquiries**
   - Contact form submissions
   - Custom order requests
   - Bulk order inquiries

7. **Banners**
   - Homepage banners
   - Promotional slides

8. **Blog**
   - Create blog posts
   - Manage content

9. **Gallery**
   - Upload images
   - Manage photo gallery

10. **Coupons**
    - Create discount codes
    - Set expiry dates
    - Usage limits

11. **Settings**
    - Business information
    - Contact details
    - Policies
    - Shipping configuration
    - Payment methods

---

## 🎨 Adding Real Product Images

### Where to Upload:

1. **Product Images:**
   - Go to Products → Select product → Upload in image section
   - Recommended: Square images, 800x800px minimum
   - Format: JPG or PNG

2. **Category Images:**
   - Go to Categories → Select category → Upload image
   - Recommended: 600x400px
   - Format: JPG or PNG

3. **Banner Images:**
   - Go to Banners → New Banner → Upload
   - Recommended: 1920x600px for hero banners
   - Format: JPG or PNG

4. **Gallery:**
   - Go to Gallery → Add Images
   - Any size works, but keep under 2MB per image

---

## ⚙️ Important Settings to Configure

### 1. Shipping Settings
- Free shipping threshold
- Standard shipping charges
- Express shipping charges
- COD charges
- Estimated delivery time

### 2. Payment Settings
- Enable/Disable Razorpay
- Enable/Disable COD
- Enable/Disable UPI
- Add UPI ID
- Add bank details

### 3. Policies
Update these in Settings:
- Privacy Policy
- Shipping Policy
- Return Policy
- Refund Policy
- Terms & Conditions

---

## 🔐 Security Notes

### Change Admin Password:

1. After first login, go to Account/Profile
2. Change password from default
3. Use a strong password

### Create Additional Admin Users (if needed):

Currently only possible through database. If you need multiple admin accounts, let me know.

---

## 🐛 Troubleshooting

### "Cannot login to admin"
- Check email: admin@arihantgifts.com (old email still in database)
- Check password: ChangeMe@Arihant2026
- Make sure server is running

### "Sample data still showing"
- Clear data using CLEAR_DATA.html
- Hard refresh browser: Ctrl+Shift+R
- Check you're logged into admin panel

### "Changes not saving"
- Check browser console (F12) for errors
- Make sure all required fields are filled
- Try refreshing and saving again

### "Images not uploading"
- Check file size (max 5MB)
- Check file format (JPG, PNG)
- Make sure server has write permissions

---

## ✅ Verification Checklist

Before considering setup complete:

- [ ] Sample data cleared
- [ ] Can login to admin panel
- [ ] Settings show correct business info
- [ ] Added at least 3 categories
- [ ] Added at least 5 products
- [ ] Uploaded product images
- [ ] Tested creating a test order
- [ ] Homepage shows real content
- [ ] Contact page shows correct info
- [ ] Footer shows correct info

---

## 🎉 You're Ready!

Once you complete these steps:
- ✅ Admin panel will be working properly
- ✅ No fake/sample data
- ✅ Ready to manage your real inventory
- ✅ Website shows your actual business

---

## 📞 Need Help?

If you face any issues:
1. Check the error message in browser console (F12)
2. Make sure both servers are running
3. Try clearing browser cache
4. Restart the development servers

---

**Last Updated:** January 2025  
**Status:** Ready for setup

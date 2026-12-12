/* ==========================================================================
   PIZZA HUB — TV MENU DATA
   This is the only file you need to edit to fill the TV boards on the home page.

   HOW TO ADD FOOD
   1. Find the category (TV screen) the food belongs to below.
   2. Add a line inside its `items: [ ... ]` list:
        { name: 'Cheese Pizza', price: 'K35' },
   3. Optional: add a photo with  image: 'assets/images/your-photo.webp'
      The TV shows the photo of the first item on each page that has one.
      If no item has a photo, the TV uses the category photo.
   4. Optional: add a short note with  note: 'Spicy'

   `price` is free text, so write it exactly as you want it shown (K35, K12 – K40).
   Leave `price` out and the TV shows the name only.

   Each category becomes one TV. A TV shows 5 items at a time and flips to the
   next page automatically when a category has more than 5 items.
   To add another TV, add another category block.
   ========================================================================== */
window.PIZZAHUB_MENU = {
  pageSeconds: 7,
  categories: [
    {
      id: 'handmade-pizza',
      title: 'Handmade Pizza',
      tag: 'Fresh to order',
      image: 'assets/images/handmade/golden-hawaiian.webp',
      items: [
        { name: 'Gourmet Beef and Pepper Pizza', image: 'assets/images/handmade/gourmet-beef-and-pepper.webp' },
        { name: 'Glazed Rainbow Fruit Pizza', image: 'assets/images/handmade/glazed-rainbow-fruit.webp' },
        { name: 'Shrimp and Pineapple Pizza Delight', image: 'assets/images/handmade/shrimp-and-pineapple.webp' },
        { name: 'Golden Hawaiian Pizza', image: 'assets/images/handmade/golden-hawaiian.webp' },
        { name: 'Chicken & Mushroom Pizza', image: 'assets/images/handmade/chicken-mushroom.webp' }
      ]
    },
    {
      id: 'fried-chicken',
      title: 'Crispy Fried Chicken',
      tag: 'Golden and crunchy',
      image: 'assets/images/fried-chicken.webp',
      items: [
        // { name: 'Fried Chicken (2 pieces)', price: 'K0' },
      ]
    },
    {
      id: 'pasta',
      title: 'Pasta & Quick Meals',
      tag: 'Comfort food',
      image: 'assets/images/pasta.webp',
      items: [
        // { name: 'Creamy Pasta', price: 'K0' },
      ]
    },
    {
      id: 'milk-tea',
      title: 'Milk Tea & Cold Drinks',
      tag: 'Cool and refreshing',
      image: 'assets/images/milk-tea.webp',
      items: [
        // { name: 'Classic Milk Tea', price: 'K0' },
      ]
    },
    {
      id: 'snacks',
      title: 'Snacks & Bites',
      tag: 'Ready to go',
      image: 'assets/images/fried-chicken.webp',
      items: [
        // { name: 'Chips', price: 'K0' },
      ]
    }
  ]
};

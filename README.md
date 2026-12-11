[README.md](https://github.com/user-attachments/files/34608488/README.md)
# 🛞 Tire Inventory

A simple, fast tire inventory app built with **HTML, CSS, and vanilla JavaScript**. No frameworks or libraries.

I built it to solve a real problem at my job: keeping track of which tires are in stock, so anyone at the front desk can answer "Do we have a 225/55R17?" in seconds.

---

## Features

- **Add tires** with brand, size, quantity, price, and type (Summer, Winter, All Season, or Farm Implement)
- **Edit quantity** right on the tire's card. Click Edit, type the new amount, and click Apply. Handy for marking sales or logging a restock.
- **Delete tires** you no longer carry
- **Live search** by brand *or* size. Results update as you type.
- **Filter by type** with the dropdown, alongside the search
- **Low-stock warning:** any tire with 2 or fewer in stock turns yellow and shows a "Low stock" badge
- **Log in to use it:** email and password login with Firebase Authentication
- **Saved online:** the inventory is stored in a Firestore database, so every computer logged into the same account sees the same list, and changes show up on the others in real time. Each account has its own separate list.
- **Export backup:** download the whole inventory as a `.json` file
- **Import backup:** load a backup file to add its tires back in. The file is checked first, and you confirm before anything is added.
- **Card layout:** each tire shows its brand in bold with the size, quantity, price, and type listed underneath
- **Input validation:** blank entries are blocked, quantities can't go negative, and prices always show two decimals ($129.99)

---

## Built With

| Technology | Used For |
|---|---|
| HTML5 | Page structure and the add-tire form |
| CSS3 | Layout (Flexbox), card styling, color-coded buttons |
| JavaScript (ES6) | DOM updates, event listeners, search and filter logic |
| Firebase Authentication | Email and password login |
| Cloud Firestore | Saving the inventory online and syncing it between computers |

---

## How to Run It

No installation needed, but the page has to be served by a local web server (the Firebase code doesn't load from a file opened by double-clicking).

1. Download or clone this repository
2. Serve the folder, for example with the **Live Server** extension in VS Code
3. Open the page in any modern browser (Chrome, Edge, Firefox) and log in

---

## Project Structure

```
tire-inventory/
├── index.html   → page layout, add form, and search bar
├── style.css    → all styling and colors
├── favicon.svg  → the tire icon shown in the browser tab
└── script.js    → app logic: login, add, edit, delete, search, database, backups
```

---

## What I Learned

This was my first real JavaScript project. Along the way I learned:

- How to **create and update page elements** with JavaScript (`createElement`, `appendChild`, `classList`)
- How to **respond to user actions** with event listeners (`submit`, `click`, `input`)
- How to **save and load data** with `localStorage`, `JSON.stringify`, and `JSON.parse`
- How to **search and filter arrays** with `filter()` and `includes()`
- How to **debug**: reading console errors, and learning the hard way that a variable has to be created before it's used 😅
- How to **find the right item** when a search is active, using `indexOf()` instead of a list position, so Delete always removes the correct tire
- How to **connect to a real database** with Firebase, keep each account's data separate, and protect it with security rules
- How to **save and open files** in the browser with `Blob`, a download link, and a file picker

---

## Roadmap

Planned features:

- [x] **Export backup:** download the inventory as a file
- [x] **Import backup:** load a saved file back in
- [x] **Card layout upgrade:** bold brand name with details listed underneath
- [x] **Shared online database** (Firebase), so multiple computers at work can see the same inventory in real time

---

## Author

**Brennan Peterson**
Aspiring software engineer

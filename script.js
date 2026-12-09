// ---------- Firebase setup ----------
// Attribution: Firebase setup and email/password login adapted from Firebase docs
// https://firebase.google.com/docs/web/alt-setup
// https://firebase.google.com/docs/auth/web/password-auth

// Load the Firebase pieces we need from Google's servers
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Tells the app which Firebase project to connect to (not a secret)
const firebaseConfig = {
  apiKey: "AIzaSyD9kkXI-1kMXkkyEyFbBWuvNVM7LZ6gaaU",
  authDomain: "tire-app-206e8.firebaseapp.com",
  projectId: "tire-app-206e8",
  storageBucket: "tire-app-206e8.firebasestorage.app",
  messagingSenderId: "159030230801",
  appId: "1:159030230801:web:3c2b5b3b13119e6b4796b0",
};

// Connect this app to your Firebase project, and turn on login
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ---------- Login / logout ----------
const loginSection = document.getElementById("login-section");
const appSection = document.getElementById("app-section");
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginError = document.getElementById("login-error");
const logoutButton = document.getElementById("logout-button");

// When the login form is submitted, ask Firebase to check the email and password
loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  loginError.textContent = "";

  signInWithEmailAndPassword(auth, loginEmail.value, loginPassword.value)
    .then(function () {
      loginForm.reset(); // success: clear the boxes
    })
    .catch(function () {
      loginError.textContent = "Wrong email or password. Try again.";
    });
});

// Log out button
logoutButton.addEventListener("click", function () {
  signOut(auth);
});

// Firebase calls this whenever someone logs in or out,
// and also when the page loads (so you stay logged in after a refresh)
onAuthStateChanged(auth, function (user) {
  if (user) {
    loginSection.hidden = true;  // logged in: hide login, show the app
    appSection.hidden = false;
  } else {
    loginSection.hidden = false; // logged out: show login, hide the app
    appSection.hidden = true;
  }
});

const tireForm = document.getElementById("tire-form");
const tireBrand = document.getElementById("tire-brand");
const tireSize = document.getElementById("tire-size");
const tireQuantity = document.getElementById("tire-quantity");
const tirePrice = document.getElementById("tire-price");
const tireSeason = document.getElementById("tire-season");
const tireList = document.getElementById("tire-list");
const searchInput = document.getElementById("tire-search");
const tireFilter = document.getElementById("tire-finder");
const searchButton = document.getElementById("search-button");

let tires = JSON.parse(localStorage.getItem("tires")) || [];

tireForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const tire = {
    brand: tireBrand.value,
    size: tireSize.value,
    quantity: parseInt(tireQuantity.value),
    price: parseFloat(tirePrice.value),
    season: tireSeason.value,
  };

  tires.push(tire);
  tireForm.reset();
  displayTires(tires);

  localStorage.setItem("tires", JSON.stringify(tires));
});

function displayTires(list) {
  tireList.innerHTML = "";

  list.forEach(function (tire, index) {
    const tireItem = document.createElement("div");
    tireItem.classList.add("tire-card");
    if (tire.quantity <= 2) {
      tireItem.classList.add("low-stock");

      const warning = document.createElement("span");
      warning.textContent = "Low stock";
      warning.classList.add("low-stock-label");
      tireItem.appendChild(warning);
    }
    const tireInfo = document.createElement("span");
    tireInfo.classList.add("tire-info");
    tireInfo.textContent = `${tire.brand} - ${tire.size} - ${tire.quantity} - $${tire.price.toFixed(2)} - ${tire.season}`;
    tireItem.appendChild(tireInfo);
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.classList.add("edit-button");
    editButton.addEventListener("click", function () {
      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.min = "0";
      quantityInput.value = tire.quantity;

      // 2. The Apply button
      const applyButton = document.createElement("button");
      applyButton.textContent = "Apply";
      applyButton.classList.add("apply-button");

      // 3. When Apply is clicked: check the number, update, redraw, save
      applyButton.addEventListener("click", function () {
        const newQuantity = parseInt(quantityInput.value);

        // Only update if it's a real number, 0 or more
        if (!isNaN(newQuantity) && newQuantity >= 0) {
          tire.quantity = newQuantity;
          displayTires(tires);
          localStorage.setItem("tires", JSON.stringify(tires));
        }
      });

      // 4. Put the box and Apply button on the card
      tireItem.appendChild(quantityInput);
      tireItem.appendChild(applyButton);

      // Hide Edit while editing so it can't be clicked twice
      editButton.style.display = "none";
      deleteButton.style.display = "none";
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("delete-button");

    deleteButton.addEventListener("click", function () {
      tires.splice(tires.indexOf(tire), 1);
      displayTires(tires);
      localStorage.setItem("tires", JSON.stringify(tires));
    });

    tireItem.appendChild(editButton);
    tireItem.appendChild(deleteButton);
    tireList.appendChild(tireItem);
  });
}

searchInput.addEventListener("input", function () {
  const results = tires.filter(function (tire) {
    const seasonMatches =
      tireFilter.value === "all" || tire.season === tireFilter.value;

    const brandMatches = tire.brand
      .toLowerCase()
      .includes(searchInput.value.toLowerCase());
    const sizeMatches = tire.size
      .toLowerCase()
      .includes(searchInput.value.toLowerCase());

    return seasonMatches && (brandMatches || sizeMatches);
  });

  displayTires(results);
});

displayTires(tires);

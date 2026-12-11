// ---------- Firebase setup ----------
// Attribution: Firebase setup, email/password login, and Firestore database code adapted from Firebase docs
// https://firebase.google.com/docs/web/alt-setup
// https://firebase.google.com/docs/auth/web/password-auth
// https://firebase.google.com/docs/firestore/quickstart
// https://firebase.google.com/docs/firestore/query-data/listen

// Load the Firebase pieces we need from Google's servers
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Tells the app which Firebase project to connect to (not a secret)
const firebaseConfig = {
  apiKey: "AIzaSyD9kkXI-1kMXkkyEyFbBWuvNVM7LZ6gaaU",
  authDomain: "tire-app-206e8.firebaseapp.com",
  projectId: "tire-app-206e8",
  storageBucket: "tire-app-206e8.firebasestorage.app",
  messagingSenderId: "159030230801",
  appId: "1:159030230801:web:3c2b5b3b13119e6b4796b0",
};

// Connect this app to your Firebase project, and turn on login + the database
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Each account gets its own "tires" collection (like a folder) in the database:
//   users / <account id> / tires
// Every computer logged into the SAME account shares that list,
// but a different account (like a personal one) has its own separate list.
// This gets filled in when someone logs in.
let tiresCollection = null;

// ---------- Login / logout ----------
const loginSection = document.getElementById("login-section");
const appSection = document.getElementById("app-section");
const loginForm = document.getElementById("login-form");
const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");
const loginError = document.getElementById("login-error");
const loginButton = document.getElementById("login-button");
const logoutButton = document.getElementById("logout-button");

// When the login form is submitted, ask Firebase to check the email and password
loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  loginError.textContent = "";

  // Show that something is happening, and stop double-clicks
  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";

  signInWithEmailAndPassword(auth, loginEmail.value, loginPassword.value)
    .then(function () {
      loginForm.reset(); // success: clear the boxes
    })
    .catch(function () {
      loginError.textContent = "Wrong email or password. Try again.";
    })
    .finally(function () {
      loginButton.disabled = false;
      loginButton.textContent = "Log in";
    });
});

// Log out button
logoutButton.addEventListener("click", function () {
  signOut(auth);
});

// Holds the function that stops listening to the database (used on logout)
let stopListening = null;

// Firebase calls this whenever someone logs in or out,
// and also when the page loads (so you stay logged in after a refresh)
onAuthStateChanged(auth, function (user) {
  if (user) {
    loginSection.hidden = true;  // logged in: hide login, show the app
    appSection.hidden = false;
    tiresCollection = collection(db, "users", user.uid, "tires"); // this account's own list
    uploadOldLocalTires();
    startListening();
  } else {
    loginSection.hidden = false; // logged out: show login, hide the app
    appSection.hidden = true;

    // Stop listening and clear the list so nothing shows while logged out
    if (stopListening) {
      stopListening();
      stopListening = null;
    }
    tiresCollection = null;
    tires = [];
    displayTires(tires);
  }
});

// ---------- Tire inventory ----------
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

// A local copy of what's in the database. The database is the "real" list;
// this array just mirrors it so search and filter stay fast.
let tires = [];

// Ask the database to tell us about the tires now, and again every time
// anything changes (from this computer or any other one).
function startListening() {
  stopListening = onSnapshot(
    tiresCollection,
    function (snapshot) {
      tires = snapshot.docs.map(function (tireDoc) {
        // Keep the document's id so we know which one to edit or delete later
        return { id: tireDoc.id, ...tireDoc.data() };
      });
      showFilteredTires();
    },
    function (error) {
      console.error("Could not load tires:", error);
      alert("Could not load the inventory. Check your internet connection.");
    }
  );
}

// One-time move: if this computer still has tires saved the old way
// (localStorage), copy them into the shared database, then remove the old copy.
function uploadOldLocalTires() {
  const oldTires = JSON.parse(localStorage.getItem("tires")) || [];
  if (oldTires.length === 0) {
    return;
  }

  const uploads = oldTires.map(function (tire) {
    return addDoc(tiresCollection, tire);
  });

  Promise.all(uploads)
    .then(function () {
      localStorage.removeItem("tires"); // only remove once every tire is safely uploaded
    })
    .catch(function (error) {
      console.error("Could not move old tires to the database:", error);
    });
}

tireForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const tire = {
    brand: tireBrand.value,
    size: tireSize.value,
    quantity: parseInt(tireQuantity.value),
    price: parseFloat(tirePrice.value),
    season: tireSeason.value,
  };

  // Save to the database. onSnapshot will redraw the list for us,
  // on this computer and every other one that's logged in.
  addDoc(tiresCollection, tire)
    .then(function () {
      tireForm.reset();
    })
    .catch(function (error) {
      console.error("Could not add tire:", error);
      alert("Could not save the tire. Try again.");
    });
});

// Nicer names for the season values shown on each card
const seasonNames = {
  summer: "Summer",
  winter: "Winter",
  "all-season": "All Season",
  "farm-implement": "Farm Implement",
};

function displayTires(list) {
  tireList.innerHTML = "";

  list.forEach(function (tire) {
    const tireItem = document.createElement("div");
    tireItem.classList.add("tire-card");
    if (tire.quantity <= 2) {
      tireItem.classList.add("low-stock");

      const warning = document.createElement("span");
      warning.textContent = "Low stock";
      warning.classList.add("low-stock-label");
      tireItem.appendChild(warning);
    }
    // Card layout: bold brand name on top, details listed underneath
    const tireInfo = document.createElement("span");
    tireInfo.classList.add("tire-info");

    const brandName = document.createElement("span");
    brandName.classList.add("tire-brand");
    brandName.textContent = tire.brand;

    const details = document.createElement("span");
    details.classList.add("tire-details");
    details.textContent = `Size ${tire.size} · Qty ${tire.quantity} · $${tire.price.toFixed(2)} · ${seasonNames[tire.season] || tire.season}`;

    tireInfo.appendChild(brandName);
    tireInfo.appendChild(details);
    tireItem.appendChild(tireInfo);
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.classList.add("edit-button");
    editButton.addEventListener("click", function () {
      // 1. The number box
      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.min = "0";
      quantityInput.value = tire.quantity;

      // 2. The Apply button
      const applyButton = document.createElement("button");
      applyButton.textContent = "Apply";
      applyButton.classList.add("apply-button");

      // 3. When Apply is clicked: check the number, then update it in the database
      applyButton.addEventListener("click", function () {
        const newQuantity = parseInt(quantityInput.value);

        // Only update if it's a real number, 0 or more
        if (!isNaN(newQuantity) && newQuantity >= 0) {
          updateDoc(doc(tiresCollection, tire.id), { quantity: newQuantity }).catch(
            function (error) {
              console.error("Could not update quantity:", error);
              alert("Could not update the quantity. Try again.");
            }
          );
        }
      });

      // 4. Put the box and Apply button on the card
      tireItem.appendChild(quantityInput);
      tireItem.appendChild(applyButton);

      // Hide Edit and Delete while editing so they can't be clicked
      editButton.style.display = "none";
      deleteButton.style.display = "none";
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("delete-button");

    // Each tire has its own id in the database, so we always delete the right one
    deleteButton.addEventListener("click", function () {
      deleteDoc(doc(tiresCollection, tire.id)).catch(function (error) {
        console.error("Could not delete tire:", error);
        alert("Could not delete the tire. Try again.");
      });
    });

    tireItem.appendChild(editButton);
    tireItem.appendChild(deleteButton);
    tireList.appendChild(tireItem);
  });
}

// Show only the tires that match the search box and the type dropdown.
// Used when typing, when changing the dropdown, and whenever the database updates
// (so a change from another computer doesn't wipe out your search).
function showFilteredTires() {
  const searchText = searchInput.value.toLowerCase();

  const results = tires.filter(function (tire) {
    const seasonMatches =
      tireFilter.value === "all" || tire.season === tireFilter.value;

    const brandMatches = tire.brand.toLowerCase().includes(searchText);
    const sizeMatches = tire.size.toLowerCase().includes(searchText);

    return seasonMatches && (brandMatches || sizeMatches);
  });

  displayTires(results);
}

// ---------- Export / import backup ----------
const exportButton = document.getElementById("export-button");
const importButton = document.getElementById("import-button");
const importFile = document.getElementById("import-file");

// Export: download every tire in this account as a .json file
exportButton.addEventListener("click", function () {
  // Leave out the database id; it isn't needed to restore the tire
  const backup = tires.map(function (tire) {
    return {
      brand: tire.brand,
      size: tire.size,
      quantity: tire.quantity,
      price: tire.price,
      season: tire.season,
    };
  });

  // Turn the list into a file and "click" a hidden download link
  const file = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `tire-inventory-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
});

// Import: the button opens the hidden file picker
importButton.addEventListener("click", function () {
  importFile.click();
});

// Checks that one item from a backup file looks like a real tire
function isValidTire(tire) {
  return (
    tire !== null &&
    typeof tire === "object" &&
    typeof tire.brand === "string" && tire.brand.trim() !== "" &&
    typeof tire.size === "string" && tire.size.trim() !== "" &&
    Number.isInteger(tire.quantity) && tire.quantity >= 0 &&
    typeof tire.price === "number" && tire.price >= 0 &&
    seasonNames.hasOwnProperty(tire.season)
  );
}

// When a file is picked: read it, check it, then add the tires to the database
importFile.addEventListener("change", function () {
  const pickedFile = importFile.files[0];
  importFile.value = ""; // reset so the same file can be picked again later
  if (!pickedFile) {
    return;
  }

  pickedFile.text().then(function (text) {
    let backup;
    try {
      backup = JSON.parse(text);
    } catch (error) {
      alert("That file isn't a tire backup.");
      return;
    }

    if (!Array.isArray(backup) || !backup.every(isValidTire)) {
      alert("That file isn't a tire backup, or some tires in it are missing information.");
      return;
    }

    // Importing ADDS tires; it doesn't replace what's already there
    if (!confirm(`Add ${backup.length} tires from this backup to your inventory?`)) {
      return;
    }

    const uploads = backup.map(function (tire) {
      return addDoc(tiresCollection, {
        brand: tire.brand,
        size: tire.size,
        quantity: tire.quantity,
        price: tire.price,
        season: tire.season,
      });
    });

    Promise.all(uploads).catch(function (error) {
      console.error("Could not import tires:", error);
      alert("Some tires could not be imported. Try again.");
    });
  });
});

searchInput.addEventListener("input", showFilteredTires);
tireFilter.addEventListener("change", showFilteredTires);
searchButton.addEventListener("click", showFilteredTires);

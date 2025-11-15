const express = require("express");
const fs = require("fs");
const app = express();

app.use(express.json()); // Pour lire les JSON envoyés dans POST et PUT

// Fonction pour lire le fichier cars.json
function getCars() {
    return JSON.parse(fs.readFileSync("cars.json"));
}

// Fonction pour écrire dans cars.json
function saveCars(data) {
    fs.writeFileSync("cars.json", JSON.stringify(data, null, 2));
}

/* ----------------------------------------------------------
   1) GET /cars → Renvoie toutes les voitures
----------------------------------------------------------- */
/*app.get("/cars", (req, res) => {
    let cars = getCars();
    res.json(cars);
});*/
/* ----------------------------------------------------------
   1) GET /cars → Renvoie toutes les voitures (avec filtres)
----------------------------------------------------------- */
app.get("/cars", (req, res) => {
    let cars = getCars();

    const { brand, model, available, minPrice, maxPrice, year } = req.query;

    // Filtre par brand
    if (brand) {
        cars = cars.filter(c => c.brand.toLowerCase() === brand.toLowerCase());
    }

    // Filtre par model
    if (model) {
        cars = cars.filter(c => c.model.toLowerCase() === model.toLowerCase());
    }

    // Filtre par disponibilité
    if (available) {
        const isAvailable = available === "true"; // convertir string → boolean
        cars = cars.filter(c => c.available === isAvailable);
    }

    // Filtre prix min
    if (minPrice) {
        cars = cars.filter(c => c.pricePerDay >= parseInt(minPrice));
    }

    // Filtre prix max
    if (maxPrice) {
        cars = cars.filter(c => c.pricePerDay <= parseInt(maxPrice));
    }

    // Filtre année
    if (year) {
        cars = cars.filter(c => c.year === parseInt(year));
    }

    res.json(cars);
});


/* ----------------------------------------------------------
   2) GET /cars/:id → Renvoie une voiture par son ID
----------------------------------------------------------- */
app.get("/cars/:id", (req, res) => {
    const cars = getCars();
    const id = parseInt(req.params.id);

    const car = cars.find(c => c.id === id);
    if (!car) return res.status(404).json({ message: "Car not found" });

    res.json(car);
});

/* ----------------------------------------------------------
   3) POST /cars → Ajouter une voiture
----------------------------------------------------------- */
app.post("/cars", (req, res) => {
    const cars = getCars();
    const newCar = req.body; // Récupérer l’objet COMPLET envoyé par l’utilisateur

    // Vérification des champs obligatoires
    if (!newCar.brand || !newCar.model || !newCar.year || !newCar.pricePerDay) {
        return res.status(400).json({ message: "Champs manquants" });
    }

    // Génération auto ID
    newCar.id = cars.length ? cars[cars.length - 1].id + 1 : 1;

    cars.push(newCar);
    saveCars(cars);

    res.status(201).json(newCar);
});

/* ----------------------------------------------------------
   4) PUT /cars/:id → Modifier une voiture
----------------------------------------------------------- */
app.put("/cars/:id", (req, res) => {
    const cars = getCars();
    const id = parseInt(req.params.id);

    const index = cars.findIndex(c => c.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Car n'existe pas" });
    }

    // Remplacer les propriétés existantes par celles reçues
    cars[index] = { ...cars[index], ...req.body };

    saveCars(cars);

    res.json({
        message: "Car mis à jour",
        car: cars[index]
    });
});

/* ----------------------------------------------------------
   5) DELETE /cars/:id → Supprimer une voiture
----------------------------------------------------------- */
app.delete("/cars/:id", (req, res) => {
    const cars = getCars();
    const id = parseInt(req.params.id);

    const filteredCars = cars.filter(c => c.id !== id);

    if (filteredCars.length === cars.length) {
        return res.status(404).json({ message: "Car n'existe pas" });
    }

    saveCars(filteredCars);

    res.json({ message: "Car supprimé" });
});

/* ----------------------------------------------------------
   Démarrer le serveur
----------------------------------------------------------- */
app.listen(3000, () => {
    console.log("🚗 Serveur API démarré : http://localhost:3000");
});

let inventory = JSON.parse(localStorage.getItem("inventory")) || [
  { id: 1, name: "Soybeans", quantity: 500, unit: "tons", minLevel: 100 },
  { id: 2, name: "Corn", quantity: 300, unit: "tons", minLevel: 80 }
];
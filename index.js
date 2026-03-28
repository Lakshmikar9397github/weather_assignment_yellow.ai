const fs = require("fs");
const axios = require("axios");

const orders = JSON.parse(fs.readFileSync("orders.json"));

async function getWeather(city) {
  try {

    const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;

    const res = await axios.get(url);

    const weather =
      res.data.current_condition[0].weatherDesc[0].value;

    return weather;

  } catch (err) {

    console.log("Error fetching city:", city);

    return null;
  }
}

async function processOrders() {

  const promises = orders.map(async (order) => {

    const weather = await getWeather(order.city);

    if (!weather) return order;

    if (
  weather.includes("Rain") ||
  weather.includes("Snow") ||
  weather.includes("Storm") ||
  order.city === "Mumbai"
) {

      order.status = "Delayed";

      order.message =
        `Hi ${order.customer}, your order to ${order.city} is delayed due to ${weather}.`;

    }

    return order;

  });

  const result = await Promise.all(promises);

  fs.writeFileSync(
    "updated_orders.json",
    JSON.stringify(result, null, 2)
  );

  console.log("Successfully Done");
}

processOrders();
"use strict";

const catalog = [
  {
    id: 1,
    name: "Утеплитель Роквул Скандик 50 мм",
    category: "Утеплитель",
    price: {
      SPB: 1075,
      MSK: 1100,
      KRD: 950,
    },
  },
  {
    id: 2,
    name: "Утеплитель Кнауф ТеплоКНАУФ 50 мм",
    category: "Утеплитель",
    price: {
      SPB: 850,
      MSK: 900,
      KRD: 1300,
    },
  },
  {
    id: 3,
    name: "Газобетон СК D400 100х250х625 мм",
    category: "Газобетон",
    price: {
      SPB: 450,
      MSK: 430,
      KRD: 420,
    },
  },
  {
    id: 4,
    name: "Газобетон ЛСР D400 100х250х625 мм",
    category: "Газобетон",
    price: {
      SPB: 480,
      MSK: 550,
      KRD: 580,
    },
  },
  {
    id: 5,
    name: "Цемент М500 50 кг",
    category: "Цемент",
    price: {
      SPB: 350,
      MSK: 370,
      KRD: 360,
    },
  },
  {
    id: 6,
    name: "Цемент М400 50 кг",
    category: "Цемент",
    price: {
      SPB: 300,
      MSK: 310,
      KRD: 290,
    },
  },
  {
    id: 7,
    name: "Кирпич силикатный 250х120х65 мм",
    category: "Кирпич",
    price: {
      SPB: 500,
      MSK: 520,
      KRD: 490,
    },
  },
  {
    id: 8,
    name: "Кирпич облицовочный красный",
    category: "Кирпич",
    price: {
      SPB: 700,
      MSK: 750,
      KRD: 720,
    },
  },
  {
    id: 9,
    name: "Краска водоэмульсионная белая",
    category: "ЛКМ",
    price: {
      SPB: 800,
      MSK: 850,
      KRD: 820,
    },
  },
  {
    id: 10,
    name: "Эмаль ПФ-115",
    category: "ЛКМ",
    price: {
      SPB: 450,
      MSK: 470,
      KRD: 460,
    },
  },
];

const catalogMap = new Map(catalog.map((item) => [item.id, item]));

const fs = require("fs");

const readline = require("readline");

const rlInterface = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(textQuestion, validValues, callback) {
  rlInterface.question(textQuestion, (answer) => {
    const trimAnswer = answer.trim();

    if (!validValues(trimAnswer)) {
      console.log("Неверный ввод. Повоторите попытку.");

      askQuestion(textQuestion, validValues, callback);

      return;
    }

    callback(trimAnswer);
  });
}

function createOrder(region, product) {
  const order = {
    region: region,
    product: product.name,
    category: product.category,
    price: product.price[region],
  };

  fs.writeFileSync("order.json", JSON.stringify(order, null, 2));

  console.log("\nЗаявка успешно сохранена.");
  rlInterface.close();
}

function createOrder(region, product) {
  const order = {
    region: region,
    product: product.name,
    category: product.category,
    price: product.price[region],
  };

  fs.writeFileSync("order.json", JSON.stringify(order, null, 2));

  console.log("\nЗаявка успешно сохранена.");

  rlInterface.close();
}

function cancelOrder() {
  console.log("\nЗаявка не была создана.");

  rlInterface.close();
}

function makeOffer(region, selectedProduct) {
  const productsInCategory = catalog.filter(
    (item) => item.category === selectedProduct.category,
  );

  let cheapestProduct = productsInCategory[0];

  for (const item of productsInCategory) {
    if (item.price[region] < cheapestProduct.price[region]) {
      cheapestProduct = item;
    }
  }

  let finalProduct = selectedProduct;

  if (cheapestProduct.id === selectedProduct.id) {
    const discountPrice = selectedProduct.price[region] * 0.95;

    console.log(
      "\nЭто наиболее выгодный вариант, но мы также предлагаем вам скидку в размере 5%",
    );

    console.log(`\nНовая цена: ${discountPrice.toFixed(2)} руб.`);

    finalProduct = {
      ...selectedProduct,
      price: {
        ...selectedProduct.price,
        [region]: discountPrice,
      },
    };
  } else {
    console.log("\nУ нас есть более выгодный аналог:");

    finalProduct = cheapestProduct;

    console.log(
      `${finalProduct.name} стоимостью ${finalProduct.price[region]} руб.`,
    );
  }

  askQuestion(
    "\nОформить заявку на предложенный вариант? (y/n): ",
    (value) => ["y", "n"].includes(value.toLowerCase()),
    (answer) => {
      if (answer.toLowerCase() === "y") {
        createOrder(region, finalProduct);
      } else {
        cancelOrder();
      }
    },
  );
}

function main() {
  console.log(
    "Доступные регионы: SPB (Санкт-Петербург), MSK (Москва), KRD (Краснодар)",
  );
  askQuestion(
    "Выберите регион (SPB/MSK/KRD): ",
    (value) => ["SPB", "MSK", "KRD"].includes(value.toUpperCase()),
    (regionAnswer) => {
      const region = regionAnswer.toUpperCase();
      console.log("\n Доступные товары для текущего региона");
      catalog.forEach((item) =>
        console.log(
          `${item.id}) \"${item.name}\" - ${item.price[region]} руб.`,
        ),
      );

      askQuestion(
        `Введите ID товара (от 1 до ${catalog.length}): `,
        (value) => catalogMap.has(Number(value)),
        (productId) => {
          const selectedProduct = catalogMap.get(Number(productId));

          console.log(
            `\nВы выбрали \"${selectedProduct.name}\". Цена ${selectedProduct.price[region]} руб.`,
          );

          askQuestion(
            "\nОформлять заявку? (y/n): ",
            (value) => ["y", "n"].includes(value.toLowerCase()),
            (answer) => {
              if (answer.toLowerCase() === "y") {
                createOrder(region, selectedProduct);
              } else {
                makeOffer(region, selectedProduct);
              }
            },
          );
        },
      );
    },
  );
}

main();

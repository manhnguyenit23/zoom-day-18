
const orders = [
  { id: 1, product: "Laptop", time: 1000 },
  { id: 2, product: "Chuột", time: 2000 },
  { id: 3, product: "Bàn phím", time: 1500 },
];

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function processOrder(order) {
  if (!order.product) {
    throw new Error(`Đơn hàng ${order.id} không hợp lệ`);
  }
  await delay(order.time);

  return `Đơn hàng ${order.id} - ${order.product}: hoàn thành`;
}

async function runSequential(orders) {
  const results = [];
  for (const order of orders) {
    const result = await processOrder(order);
    results.push(result);
  }

  return results;
}

async function runParallel(orders) {
  return Promise.all(
    orders.map((order) => processOrder(order))
  );
}

async function main() {
  console.log("--- Chạy tuần tự ---");
  let start = Date.now();
  try {
    const results = await runSequential(orders);
    results.forEach((result) => console.log(result));
    console.log(`Tổng thời gian: ${Date.now() - start}ms`);
  } catch (error) {
    console.log(error.message);
  }

  console.log("\n--- Chạy song song ---");
  start = Date.now();

  try {
    const results = await runParallel(orders);
    results.forEach((result) => console.log(result));
    console.log(`Tổng thời gian: ${Date.now() - start}ms`);
  } catch (error) {
    console.log(error.message);
  }
}

async function retry(fn, times) {
  let lastError;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < times - 1) {
        await delay(500);
      }
    }
  }

  throw lastError;
}

let count = 0;
async function unstableTask() {
  count++;
  if (count < 3) {
    throw new Error(`Lần ${count} thất bại`);
  }

  return `Thành công ở lần ${count}`;
}

async function start() {
  await main();
  console.log("\n--- Kiểm tra retry ---");

  try {
    const result = await retry(unstableTask, 3);
    console.log(result);
  } catch (error) {
    console.log(error.message);
  }
}

start();

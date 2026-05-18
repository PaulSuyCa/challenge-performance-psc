export function buildUniqueProductPayload(tps) {
  const uniqueTitle = [
    'k6',
    `${tps}tps`,
    'product',
    Date.now(),
    `vu${__VU}`,
    `iter${__ITER}`,
    Math.floor(Math.random() * 1000000000),
  ].join('-');

  return {
    title: uniqueTitle,
    price: Number((Math.random() * 100 + 1).toFixed(2)),
  };
}

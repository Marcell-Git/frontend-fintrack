// Transaksi yang baru dicatat, supaya Beranda bisa langsung menampilkannya
// sambil menunggu data terbaru dari server.
let items = [];

export const getJustSaved = () => items;

export const addJustSaved = (item) => {
  items = [...items, item];
};

export const dropJustSaved = (ids) => {
  items = items.filter((t) => !ids.includes(t.id));
};

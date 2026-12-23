const KEY = 'gaimingba_favorites_v1';

function read() {
  const value = wx.getStorageSync(KEY);
  return Array.isArray(value) ? value.filter((item) => item && item.n && item.profile) : [];
}

function write(items) {
  wx.setStorageSync(KEY, items);
}

function list() {
  return read();
}

function isSaved(name, profile) {
  return read().some((item) => item.n === name && item.profile.surname === profile.surname);
}

function toggle(name, profile) {
  const items = read();
  const index = items.findIndex((item) => item.n === name && item.profile.surname === profile.surname);
  if (index >= 0) {
    items.splice(index, 1);
    write(items);
    return false;
  }
  items.unshift({ n: name, profile, at: Date.now() });
  write(items);
  return true;
}

function remove(name, surname) {
  write(read().filter((item) => !(item.n === name && item.profile.surname === surname)));
}

module.exports = {
  list,
  isSaved,
  toggle,
  remove,
};

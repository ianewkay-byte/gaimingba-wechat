const engine = require('../../utils/engine');
const store = require('../../utils/store');

function dateText(ts) {
  const date = new Date(ts);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

Page({
  data: {
    items: [],
  },

  onShow() {
    this.load();
  },

  load() {
    const items = store.list()
      .map((fav) => {
        const score = engine.scoreFavorite(fav.n, fav.profile);
        if (!score) return null;
        return {
          ...fav,
          score,
          dateText: dateText(fav.at),
        };
      })
      .filter(Boolean);
    this.setData({ items });
  },

  onOpen(event) {
    const index = event.currentTarget.dataset.index;
    const item = this.data.items[index];
    if (!item) return;
    const app = getApp();
    app.globalData.detail = {
      score: item.score,
      profile: item.profile,
      from: 'favorites',
    };
    wx.navigateTo({ url: '/pages/detail/detail' });
  },

  onRemove(event) {
    const index = event.currentTarget.dataset.index;
    const item = this.data.items[index];
    if (!item) return;
    store.remove(item.n, item.profile.surname);
    this.load();
    wx.showToast({ title: `已取消收藏「${item.score.full}」`, icon: 'none' });
  },

  onShareAppMessage() {
    return {
      title: '搞个好名字吧 · 从字义与音律里挑一个好名字',
      path: '/pages/index/index',
    };
  },
});

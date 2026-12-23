const config = require('../../utils/config');
const engine = require('../../utils/engine');
const usage = require('../../utils/usage');
const store = require('../../utils/store');
const ad = require('../../utils/ad');

Page({
  data: {
    profile: { surname: '', mode: 'baby' },
    list: [],
    who: '',
    total: 0,
    batch: 0,
    favoriteCount: 0,
    remaining: 0,
    summary: { meaning: 0, sound: 0, unique: 0, headline: '' },
    bannerEnabled: false,
    adConfig: config.ad,
  },

  onLoad() {
    this.load();
  },

  onShow() {
    this.refreshSaved();
    this.refreshUsage();
  },

  load() {
    const app = getApp();
    const result = app.globalData.result;
    if (!result) {
      wx.navigateBack();
      return;
    }
    wx.setNavigationBarTitle({
      title: result.profile.mode === 'adult' ? '改名结果' : '起名结果',
    });
    const p = result.profile;
    const who = p.mode === 'baby'
      ? (p.gender === 'm' ? '男宝宝' : p.gender === 'f' ? '女宝宝' : '宝宝')
      : (p.gender === 'm' ? '先生' : p.gender === 'f' ? '女士' : '朋友');
    this.setData({
      profile: p,
      who,
      total: result.total,
      batch: result.batch,
      summary: engine.summarize(result.list),
      bannerEnabled: ad.bannerEnabled(),
    });
    this.refreshSaved();
    this.refreshUsage();
  },

  refreshSaved() {
    const app = getApp();
    const result = app.globalData.result;
    if (!result) return;
    const list = result.list.map((item, index) => ({
      ...item,
      rankText: (index + 1 < 10 ? '0' : '') + (index + 1),
      saved: store.isSaved(item.n, result.profile),
    }));
    this.setData({
      list,
      favoriteCount: store.list().length,
    });
  },

  refreshUsage() {
    this.setData({ remaining: usage.remaining() });
  },

  onNext() {
    const app = getApp();
    const result = app.globalData.result;
    if (!result) return;

    usage.ensureGeneration().then((ok) => {
      if (!ok) return;
      const next = engine.generateNames(result.profile, result.batch + 1);
      const newResult = { ...result, ...next };
      app.globalData.result = newResult;

      let count = Number(wx.getStorageSync('gaimingba_generation_count') || 0) + 1;
      wx.setStorageSync('gaimingba_generation_count', count);
      if (count % config.interstitialEvery === 0) ad.showInterstitial();

      this.setData({
        total: next.total,
        batch: next.batch,
        summary: engine.summarize(next.list),
      });
      this.refreshSaved();
      this.refreshUsage();
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
    });
  },

  onOpenDetail(event) {
    const index = event.currentTarget.dataset.index;
    const item = this.data.list[index];
    if (!item) return;
    const app = getApp();
    app.globalData.detail = {
      score: item,
      profile: this.data.profile,
      from: 'results',
    };
    wx.navigateTo({ url: '/pages/detail/detail' });
  },

  onToggleSave(event) {
    const index = event.currentTarget.dataset.index;
    const item = this.data.list[index];
    if (!item) return;
    const saved = store.toggle(item.n, this.data.profile);
    this.refreshSaved();
    wx.showToast({
      title: saved ? `已收藏「${item.full}」` : `已取消收藏「${item.full}」`,
      icon: 'none',
    });
  },

  onFavorites() {
    wx.navigateTo({ url: '/pages/favorites/favorites' });
  },

  onEdit() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    const result = getApp().globalData.result;
    const first = result && result.list && result.list[0];
    return {
      title: first ? `给姓${result.profile.surname}的宝宝，挑到「${first.full}」` : '搞个好名字吧 · 好名字从这里开始',
      path: '/pages/index/index',
    };
  },

  onShareTimeline() {
    return { title: '搞个好名字吧 · 从字义与音律里挑一个好名字' };
  },
});

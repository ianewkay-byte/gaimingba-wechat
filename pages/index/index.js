const config = require('../../utils/config');
const engine = require('../../utils/engine');
const usage = require('../../utils/usage');
const store = require('../../utils/store');
const ad = require('../../utils/ad');
const { STYLES } = require('../../utils/data');

function han(value) {
  return String(value || '').replace(/[^\u4e00-\u9fa5]/g, '');
}

Page({
  data: {
    mode: 'baby',
    surname: '',
    gender: 'm',
    currentName: '',
    banned: '',
    styleOptions: STYLES.map((name) => ({ name, active: name === '清雅' })),
    remaining: config.freeLimit,
    favoriteCount: 0,
    usageSub: '',
    showReward: false,
    rewardBonus: config.rewardBonus,
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const remaining = usage.remaining();
    this.setData({
      remaining,
      favoriteCount: store.list().length,
      usageSub: remaining > 0
        ? `每次生成或换一批消耗 1 次，还可使用 ${remaining} 次`
        : `免费次数已用完，看一段视频再获得 ${config.rewardBonus} 次`,
      showReward: remaining === 0,
    });
  },

  onMode(event) {
    this.setData({ mode: event.currentTarget.dataset.mode });
  },

  onSurname(event) {
    const value = han(event.detail.value).slice(0, 2);
    this.setData({ surname: value });
    return value;
  },

  onCurrentName(event) {
    const value = han(event.detail.value).slice(0, 2);
    this.setData({ currentName: value });
    return value;
  },

  onBanned(event) {
    const value = han(event.detail.value).slice(0, 4);
    this.setData({ banned: value });
    return value;
  },

  setGender(event) {
    this.setData({ gender: event.currentTarget.dataset.gender });
  },

  toggleStyle(event) {
    const name = event.currentTarget.dataset.name;
    this.setData({
      styleOptions: this.data.styleOptions.map((item) => (
        item.name === name ? { ...item, active: !item.active } : item
      )),
    });
  },

  onFavorites() {
    wx.navigateTo({ url: '/pages/favorites/favorites' });
  },

  onAbout() {
    wx.navigateTo({ url: '/pages/about/about' });
  },

  onReward() {
    usage.reward().then((granted) => {
      if (granted) this.refresh();
    });
  },

  onSubmit() {
    const surname = han(this.data.surname).slice(0, 2);
    if (!surname) {
      wx.showToast({ title: '先填写姓氏', icon: 'none' });
      return;
    }

    let currentName = this.data.mode === 'adult' ? han(this.data.currentName).slice(0, 2) : '';
    if (currentName.startsWith(surname)) {
      currentName = currentName.slice(surname.length).slice(0, 2);
    }

    const profile = {
      surname,
      gender: this.data.gender,
      mode: this.data.mode,
      styles: this.data.styleOptions.filter((item) => item.active).map((item) => item.name),
      banned: han(this.data.banned).slice(0, 4),
      currentName,
    };

    const trial = engine.generateNames(profile, 0);
    if (!trial.list.length) {
      wx.showToast({ title: '没有合适候选，试试减少避讳字', icon: 'none' });
      return;
    }

    usage.ensureGeneration().then((ok) => {
      if (!ok) return;
      const app = getApp();
      app.globalData.result = { profile, ...trial };

      let count = Number(wx.getStorageSync('gaimingba_generation_count') || 0) + 1;
      wx.setStorageSync('gaimingba_generation_count', count);
      if (count % config.interstitialEvery === 0) ad.showInterstitial();

      this.refresh();
      wx.navigateTo({ url: '/pages/results/results' });
    });
  },

  onShareAppMessage() {
    return {
      title: '搞个好名字吧 · 从字义与音律里挑一个好名字',
      path: '/pages/index/index',
    };
  },

  onShareTimeline() {
    return {
      title: '搞个好名字吧 · 从字义与音律里挑一个好名字',
    };
  },
});

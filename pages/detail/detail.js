const config = require('../../utils/config');
const store = require('../../utils/store');
const ad = require('../../utils/ad');

Page({
  data: {
    score: null,
    profile: null,
    saved: false,
    bannerEnabled: false,
    adConfig: config.ad,
  },

  onLoad() {
    const app = getApp();
    const detail = app.globalData.detail;
    if (!detail || !detail.score) {
      wx.navigateBack();
      return;
    }
    this.setData({
      score: detail.score,
      profile: detail.profile,
      saved: store.isSaved(detail.score.n, detail.profile),
      bannerEnabled: ad.bannerEnabled(),
    });
  },

  onShow() {
    if (this.data.score) {
      this.setData({
        saved: store.isSaved(this.data.score.n, this.data.profile),
      });
    }
  },

  onToggleSave() {
    const score = this.data.score;
    if (!score) return;
    const saved = store.toggle(score.n, this.data.profile);
    this.setData({ saved });
    wx.showToast({
      title: saved ? `已收藏「${score.full}」` : `已取消收藏「${score.full}」`,
      icon: 'none',
    });
  },

  onShareAppMessage() {
    const score = this.data.score;
    return {
      title: score ? `「${score.full}」——${score.reason}` : '搞个好名字吧 · 好名字从这里开始',
      path: '/pages/index/index',
    };
  },

  onShareTimeline() {
    return { title: '搞个好名字吧 · 从字义与音律里挑一个好名字' };
  },
});

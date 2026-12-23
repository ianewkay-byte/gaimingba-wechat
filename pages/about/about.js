const config = require('../../utils/config');

Page({
  data: {
    version: '1.0.3',
    githubUrl: config.githubUrl,
    privacyUrl: config.privacyUrl,
  },

  copySource() {
    wx.setClipboardData({
      data: this.data.githubUrl,
      success() {
        wx.showToast({ title: '源码地址已复制', icon: 'none' });
      },
    });
  },

  copyPrivacy() {
    wx.setClipboardData({
      data: this.data.privacyUrl,
      success() {
        wx.showToast({ title: '隐私政策地址已复制', icon: 'none' });
      },
    });
  },
});

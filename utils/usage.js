const config = require('./config');
const ad = require('./ad');

const KEY = 'gaimingba_usage_v1';

function getUsed() {
  const raw = wx.getStorageSync(KEY);
  const value = Number(raw);
  if (!Number.isFinite(value)) return 0;
  return Math.min(config.freeLimit, Math.max(0, value));
}

function setUsed(value) {
  wx.setStorageSync(KEY, Math.min(config.freeLimit, Math.max(0, value)));
}

function remaining() {
  return Math.max(0, config.freeLimit - getUsed());
}

function consumeOne() {
  setUsed(getUsed() + 1);
}

function showAdThen(callback) {
  wx.showModal({
    title: '免费次数用完了',
    content: `看一段视频，再获得 ${config.rewardBonus} 次起名机会。`,
    confirmText: '看广告',
    cancelText: '先不用',
    success(res) {
      if (!res.confirm) return;
      ad.showRewarded()
        .then(() => {
          setUsed(Math.max(0, getUsed() - config.rewardBonus));
          wx.showToast({ title: `已获得 ${config.rewardBonus} 次`, icon: 'none' });
          callback(true);
        })
        .catch((error) => {
          wx.showToast({ title: (error && error.message) || '广告加载失败', icon: 'none' });
          callback(false);
        });
    },
    fail() {
      callback(false);
    },
  });
}

function ensureGeneration() {
  if (getUsed() < config.freeLimit) {
    consumeOne();
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    showAdThen((granted) => {
      if (!granted) {
        resolve(false);
        return;
      }
      if (getUsed() < config.freeLimit) {
        consumeOne();
        resolve(true);
      } else {
        resolve(false);
      }
    });
  });
}

function reward() {
  return new Promise((resolve) => {
    showAdThen((granted) => {
      resolve(granted);
    });
  });
}

module.exports = {
  getUsed,
  remaining,
  ensureGeneration,
  reward,
};

const config = require('./config');

let rewardedAd = null;
let interstitialAd = null;

function bannerEnabled() {
  return !!config.ad.banner;
}

function showRewarded() {
  return new Promise((resolve, reject) => {
    if (config.testMode && !config.ad.rewardedVideo) {
      setTimeout(() => resolve(true), 600);
      return;
    }
    if (!config.ad.rewardedVideo) {
      reject(new Error('广告位尚未配置'));
      return;
    }
    if (!wx.createRewardedVideoAd) {
      reject(new Error('当前微信版本不支持激励视频'));
      return;
    }
    if (!rewardedAd) {
      rewardedAd = wx.createRewardedVideoAd({ adUnitId: config.ad.rewardedVideo });
    }
    const onClose = (res) => {
      if (rewardedAd && rewardedAd.offClose) rewardedAd.offClose(onClose);
      if (res && res.isEnded) resolve(true);
      else reject(new Error('广告未看完'));
    };
    rewardedAd.onClose(onClose);
    rewardedAd.show().catch(() => {
      rewardedAd.load().then(() => rewardedAd.show()).catch(() => {
        if (rewardedAd && rewardedAd.offClose) rewardedAd.offClose(onClose);
        reject(new Error('广告加载失败'));
      });
    });
  });
}

function showInterstitial() {
  if (!config.ad.interstitial) return;
  if (!wx.createInterstitialAd) return;
  if (!interstitialAd) {
    interstitialAd = wx.createInterstitialAd({ adUnitId: config.ad.interstitial });
  }
  interstitialAd.show().catch(() => {});
}

module.exports = {
  bannerEnabled,
  showRewarded,
  showInterstitial,
};

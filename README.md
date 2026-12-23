# 搞个好名字吧 · 微信小程序版

这是「搞个好名字吧」的微信小程序版本，定位为中文姓名文化工具。

为了适配微信审核，这个版本已经移除了八字、五行、三才五格、生肖、排盘等命理内容，只保留：

- 新生儿起名 / 成人改名
- 字义、音律、独特度
- 诗词典故与名字出处
- 避讳字
- 成人“承旧名一字”
- 收藏、换一批、详解

请不要在后续版本里重新加入“算命/运势/五行/八字”等词或逻辑。

## 导入微信开发者工具

1. 打开微信开发者工具，选择“导入项目”。
2. 项目目录选择这个文件夹。
3. AppID 可以先填 `touristappid` 预览，正式开发换成你的小程序 AppID。
4. 编译、预览，然后在开发者工具里上传体验版/正式版。

## 广告配置

打开 `utils/config.js`：

```js
ad: {
  rewardedVideo: '',
  interstitial: '',
  banner: '',
},
testMode: true,
```

- 先保持 `testMode: true`，完成免费次数和付费页流程测试。
- 流量主开通后，把三个广告位 ID 填进去。
- 填完 ID 后把 `testMode` 改成 `false`，否则没有广告位时激励视频会按测试模式直接发次数。

广告位建议：

- 激励视频：免费 2 次用完后，每看完整视频 +1 次
- Banner：结果页和详解页底部
- 插屏：每 3 次生成出现一次，带频控

微信流量主的开通条件以后台显示的当期要求为准（不同文档/时期有 100、500、1000 UV 等口径）。抖音个人开发者的激励视频/插屏要求前一日 DAU 超过 50。

## 目录

```
pages/index      首页表单
pages/results    候选结果
pages/detail     名字详解
pages/favorites  收藏
pages/about      关于 / 开发者信息
utils/data.js    精选名字与字库
utils/engine.js  字义 / 音律 / 独特度评分
utils/usage.js   免费次数与激励视频
utils/ad.js      广告封装
utils/store.js   收藏存储
utils/config.js  免费次数、广告位 ID
```

## 上线前

- 完成小程序备案
- 绑定 AppID
- 填写广告位 ID 并关闭 testMode
- 在微信公众平台上传代码、提交审核
- 隐私政策地址：请把 `PRIVACY.md` 放到可访问的网页，或使用 GitHub 页面链接
- 名称、简介、类目统一按“姓名文化/工具”填写

## 手机扫码预览（GitHub Actions）

仓库带 `WeChat Preview` 工作流，不需要在电脑上装微信开发者工具。

1. 在微信公众平台「开发管理 → 开发设置 → 小程序代码上传」生成代码上传密钥。
2. 在 GitHub 仓库 `Settings → Secrets and variables → Actions` 添加：
   - `WECHAT_APPID`：小程序 AppID
   - `WECHAT_PRIVATE_KEY`：代码上传密钥全文
3. 打开 Actions → `WeChat Preview` → `Run workflow`。
4. 工作流会把体验版二维码发布到 `preview` 分支，手机打开：
   `https://raw.githubusercontent.com/ianewkay-byte/gaimingba-wechat/preview/preview.jpg`
   用微信扫一扫或长按识别。
5. 如果微信后台开启了代码上传 IP 白名单，需要关闭，或把 GitHub Actions 的出口 IP 加进去；否则 `miniprogram-ci` 会报 IP 不在白名单。

预览二维码有时效，重新跑一次工作流即可刷新。

## 正式上传（提交审核前）

Actions → `WeChat Upload` → `Run workflow`，填写版本号和版本描述。上传成功后，代码会出现在微信后台「版本管理 → 开发版本」。然后在微信后台点「提交审核」，审核通过后点「发布」。

注意：提交审核前先确认 `utils/config.js` 里的广告配置。没有流量主时 `testMode` 可以先保持 `true` 做体验期；拿到流量主并填好广告位 ID 后，把 `testMode` 改成 `false`，再上传一个新版本提审。

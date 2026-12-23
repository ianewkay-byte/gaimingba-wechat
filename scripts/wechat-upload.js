const path = require('path');
const ci = require('miniprogram-ci');

const appid = process.env.WECHAT_APPID;
if (!appid) {
  console.error('Missing WECHAT_APPID secret');
  process.exit(1);
}

const version = process.env.WECHAT_VERSION || '1.0.2';
const desc = process.env.WECHAT_DESC || '姓名文化工具正式版';

const project = new ci.Project({
  appid,
  type: 'miniProgram',
  projectPath: process.cwd(),
  privateKeyPath: path.join(process.cwd(), 'private.key'),
  ignores: [
    'node_modules/**/*',
    'scripts/**/*',
    '.github/**/*',
    'README.md',
    'PRIVACY.md',
    'preview.jpg',
    'private.key',
  ],
});

(async () => {
  const result = await ci.upload({
    project,
    version,
    desc,
    setting: {
      es6: true,
      es7: true,
      minify: true,
      autoPrefixWXSS: true,
    },
    onProgressUpdate: (info) => console.log(info),
  });
  console.log('upload result', result);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

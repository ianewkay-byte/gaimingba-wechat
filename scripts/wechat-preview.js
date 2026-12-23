const path = require('path');
const ci = require('miniprogram-ci');

const appid = process.env.WECHAT_APPID;
if (!appid) {
  console.error('Missing WECHAT_APPID secret');
  process.exit(1);
}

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
  const result = await ci.preview({
    project,
    desc: 'GitHub Actions preview',
    setting: {
      es6: true,
      es7: true,
      minify: true,
      autoPrefixWXSS: true,
    },
    qrcodeFormat: 'image',
    qrcodeOutputDest: 'preview.jpg',
    onProgressUpdate: (info) => console.log(info),
  });
  console.log('preview result', result);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

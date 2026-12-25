// Adds to app.json: each build needs a higher version number to install over
// the one before.
module.exports = ({ config }) => ({
  ...config,
  android: { ...config.android, versionCode: Number(process.env.APP_VERSION_CODE) || 1 },
})

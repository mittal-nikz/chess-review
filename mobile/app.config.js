// Adds to app.json what depends on the build. Each build needs a higher version
// number to install over the one before, and the development build (which
// loads the code from a computer, for trying changes) is a separate app.
const dev = process.env.APP_VARIANT === 'dev'

module.exports = ({ config }) => ({
  ...config,
  name: dev ? `${config.name} Dev` : config.name,
  android: {
    ...config.android,
    package: dev ? `${config.android.package}.dev` : config.android.package,
    versionCode: Number(process.env.APP_VERSION_CODE) || 1,
  },
})

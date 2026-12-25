const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// Grading, accuracy and the chess.com client are shared with the web app.
config.watchFolders = [path.resolve(__dirname, '../client/src')]
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')]
config.resolver.extraNodeModules = {
  'chess.js': path.resolve(__dirname, 'node_modules/chess.js'),
}

module.exports = config

const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  mode: 'development',
  devtool: 'cheap-module-source-map',
  entry: {
    popup: path.resolve(__dirname, 'src/popup/popup.jsx'),
    background: path.resolve(__dirname, 'src/background/background.jsx'),
    welcome: path.resolve(__dirname, 'src/welcome/welcome.jsx'),
    desoDetector: path.resolve(__dirname, 'src/content/desoDetector.js'),
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    chunkFilename: 'chunks/[name].[contenthash].js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: { presets: ['@babel/preset-env', '@babel/preset-react'] },
        },
      },
      {
        test: /\.(png|jpe?g|gif)$/i,
        type: 'asset/resource',
      },
      {
        test: /\.css$/i,
        use: [
          'style-loader',
          'css-loader',
        ],
      },
    ],
  },
  plugins: [
    new CopyPlugin({ patterns: [{ from: path.resolve(__dirname, 'src/static'), to: path.resolve(__dirname, 'dist'), globOptions: { ignore: ['**/welcome.html'] } }] }),
    new HtmlWebpackPlugin({
      filename: 'popup.html',
      chunks: ['popup'],
      templateContent: '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body></body></html>',
    }),
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'src/static/welcome.html'),
      filename: 'welcome.html',
      chunks: ['welcome'],
    }),
  ],
  resolve: {
    modules: ['node_modules'],
    extensions: ['.js', '.jsx'],
    fallback: { crypto: false },
  },
};
